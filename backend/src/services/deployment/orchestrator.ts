import path from 'path';
import fs from 'fs/promises';
import { IDeployment, DeploymentModel, DeploymentStatus } from '../../models/Deployment';
import { UserModel } from '../../models/User';
import { DockerService } from '../docker/dockerService';
import { GitHubService } from '../github/githubService';
import { EC2Service } from '../aws/ec2Service';
import { S3Service } from '../aws/s3Service';
import { Route53Service } from '../aws/route53Service';
import { io } from '../../index';
import { logger } from '../../utils/logger';

/**
 * DeploymentOrchestrator
 *
 * This is the brain of the deployment pipeline. It coordinates:
 *   1. Clone the repo (GitHub)
 *   2. Build a Docker image
 *   3. Push the image to a registry
 *   4. Provision/reuse an EC2 instance
 *   5. Deploy the container on EC2
 *   6. Configure DNS (Route 53)
 *   7. Return the live URL
 *
 * Each step emits real-time log events via Socket.IO so the
 * frontend can display a live build log to the user.
 *
 * HOW THE PIPELINE WORKS:
 * ┌─────────────┐    ┌──────────────┐    ┌─────────────┐
 * │  Clone Repo │ → │ Build Image  │ → │  Push Image │
 * └─────────────┘    └──────────────┘    └─────────────┘
 *                                              │
 *                                              ▼
 * ┌─────────────┐    ┌──────────────┐    ┌─────────────┐
 * │  Live URL!  │ ← │  Config DNS  │ ← │ Run on EC2  │
 * └─────────────┘    └──────────────┘    └─────────────┘
 */
export class DeploymentOrchestrator {
  private deployment: IDeployment;
  private userId: string;
  private buildDir: string;
  private channel: string;

  constructor(deployment: IDeployment, userId: string) {
    this.deployment = deployment;
    this.userId = userId;
    this.buildDir = path.join(
      process.env.BUILD_DIR || '/tmp/launchpad-builds',
      deployment._id.toString()
    );
    this.channel = `deployment:${deployment._id}`;
  }

  /** Run the full pipeline */
  async run(): Promise<void> {
    const startTime = Date.now();

    try {
      await this.setStatus('cloning');

      // Step 1: Clone the repository
      await this.cloneRepo();

      // Step 2: Detect or generate Dockerfile
      await this.setStatus('building');
      await this.prepareDockerfile();

      // Step 3: Build Docker image
      await this.buildDockerImage();

      // Step 4: Push image to registry
      await this.setStatus('pushing');
      await this.pushDockerImage();

      // Step 5: Deploy to AWS EC2
      await this.setStatus('deploying');
      const { publicIp, instanceId } = await this.deployToEC2();

      // Step 6: Configure DNS
      const subdomain = await this.configureDNS(publicIp);
      const liveUrl = `https://${subdomain}.${process.env.DEPLOYMENT_BASE_DOMAIN}`;

      // Step 7: Save result
      const buildDurationMs = Date.now() - startTime;

      await DeploymentModel.findByIdAndUpdate(this.deployment._id, {
        status: 'running',
        liveUrl,
        subdomain,
        ec2InstanceId: instanceId,
        ec2PublicIp: publicIp,
        completedAt: new Date(),
        buildDurationMs,
        $push: {
          logs: {
            level: 'success',
            message: `🎉 Deployment live at ${liveUrl} (${Math.round(buildDurationMs / 1000)}s)`,
            phase: 'running',
          },
        },
      });

      this.emit('success', `🎉 Your app is live at ${liveUrl}`);
      logger.info(`Deployment ${this.deployment._id} completed in ${buildDurationMs}ms`);
    } catch (err: any) {
      logger.error(`Deployment ${this.deployment._id} failed:`, err);

      await DeploymentModel.findByIdAndUpdate(this.deployment._id, {
        status: 'failed',
        completedAt: new Date(),
        $push: {
          logs: {
            level: 'error',
            message: `❌ Deployment failed: ${err.message}`,
            phase: 'failed',
          },
        },
      });

      this.emit('error', `Deployment failed: ${err.message}`);
    } finally {
      // Always clean up the build directory
      await fs.rm(this.buildDir, { recursive: true, force: true }).catch(() => {});
    }
  }

  /** Clone the GitHub repository */
  private async cloneRepo(): Promise<void> {
    const user = await UserModel.findById(this.userId);
    if (!user?.githubAccessToken) {
      throw new Error('GitHub access token not found');
    }

    this.log('info', `Cloning ${this.deployment.repoFullName}@${this.deployment.repoBranch}...`);

    const github = new GitHubService(user.githubAccessToken);
    await github.cloneRepo({
      repoUrl: this.deployment.repoUrl,
      branch: this.deployment.repoBranch,
      destination: this.buildDir,
    });

    // Get the actual commit SHA we deployed
    const commitSha = await github.getLatestCommitSha(this.buildDir);
    await DeploymentModel.findByIdAndUpdate(this.deployment._id, { commitSha });

    this.log('success', `Repository cloned. Commit: ${commitSha.substring(0, 7)}`);
  }

  /** Check for a Dockerfile, or generate one based on project type */
  private async prepareDockerfile(): Promise<void> {
    const dockerfilePath = path.join(this.buildDir, 'Dockerfile');

    try {
      await fs.access(dockerfilePath);
      this.log('info', '✅ Dockerfile detected in repository');
      await DeploymentModel.findByIdAndUpdate(this.deployment._id, {
        dockerfileDetected: true,
      });
    } catch {
      // No Dockerfile found — auto-detect project type and generate one
      this.log('info', 'No Dockerfile found. Detecting project type...');
      const dockerfile = await this.generateDockerfile();
      await fs.writeFile(dockerfilePath, dockerfile);
      await DeploymentModel.findByIdAndUpdate(this.deployment._id, {
        dockerfileDetected: false,
        autoDockerfile: true,
      });
      this.log('success', 'Auto-generated Dockerfile based on project type');
    }
  }

  /**
   * Detect project type and return appropriate Dockerfile content.
   * WHY THIS MATTERS: Most repos don't have a Dockerfile. Auto-detection
   * makes the platform much more useful — users just push code and deploy.
   */
  private async generateDockerfile(): Promise<string> {
    const files = await fs.readdir(this.buildDir);

    // Node.js / Next.js
    if (files.includes('package.json')) {
      const pkg = JSON.parse(
        await fs.readFile(path.join(this.buildDir, 'package.json'), 'utf-8')
      );

      if (pkg.dependencies?.next || pkg.devDependencies?.next) {
        this.log('info', 'Detected: Next.js application');
        return DOCKERFILES.nextjs(this.deployment.port);
      }

      this.log('info', 'Detected: Node.js application');
      return DOCKERFILES.nodejs(this.deployment.port);
    }

    // Python
    if (files.includes('requirements.txt') || files.includes('pyproject.toml')) {
      this.log('info', 'Detected: Python application');
      return DOCKERFILES.python(this.deployment.port);
    }

    // Default: serve static files with nginx
    this.log('info', 'No framework detected. Using static file server.');
    return DOCKERFILES.static();
  }

  /** Build the Docker image */
  private async buildDockerImage(): Promise<void> {
    this.log('info', `Building Docker image: ${this.deployment.dockerImageTag}`);

    const docker = new DockerService();
    await docker.buildImage({
      contextPath: this.buildDir,
      imageTag: this.deployment.dockerImageTag,
      onLog: (line) => this.log('info', line),
    });

    this.log('success', 'Docker image built successfully');
  }

  /** Push image to Docker registry */
  private async pushDockerImage(): Promise<void> {
    this.log('info', 'Pushing image to registry...');

    const docker = new DockerService();
    await docker.pushImage({
      imageTag: this.deployment.dockerImageTag,
      onLog: (line) => this.log('info', line),
    });

    this.log('success', 'Image pushed to registry');
  }

  /** Launch or reuse an EC2 instance and run the container */
  private async deployToEC2(): Promise<{ publicIp: string; instanceId: string }> {
    this.log('info', 'Provisioning EC2 instance...');

    const user = await UserModel.findById(this.userId);
    const awsConfig = this.deployment.useOwnAws && user?.awsCredentials
      ? {
          accessKeyId: user.awsCredentials.accessKeyId,
          secretAccessKey: user.awsCredentials.secretAccessKey,
          region: user.awsCredentials.region,
        }
      : undefined; // Use platform's default credentials

    const ec2 = new EC2Service(awsConfig);

    const instance = await ec2.launchInstance({
      imageTag: this.deployment.dockerImageTag,
      port: this.deployment.port,
      deploymentId: this.deployment._id.toString(),
      onLog: (line) => this.log('info', line),
    });

    this.log('success', `EC2 instance running: ${instance.instanceId} (${instance.publicIp})`);
    return instance;
  }

  /** Create a DNS record pointing subdomain → EC2 IP */
  private async configureDNS(publicIp: string): Promise<string> {
    const subdomain = `${this.deployment.repoFullName.replace('/', '-').toLowerCase()}-${
      this.deployment._id.toString().slice(-6)
    }`;

    this.log('info', `Configuring DNS: ${subdomain}.${process.env.DEPLOYMENT_BASE_DOMAIN}`);

    const route53 = new Route53Service();
    await route53.createARecord({ subdomain, ip: publicIp });

    this.log('success', `DNS configured for ${subdomain}`);
    return subdomain;
  }

  /** Update deployment status in DB */
  private async setStatus(status: DeploymentStatus): Promise<void> {
    await DeploymentModel.findByIdAndUpdate(this.deployment._id, { status });
    this.emit('status', status);
  }

  /** Add a log entry and emit via WebSocket */
  private async log(
    level: 'info' | 'warn' | 'error' | 'success',
    message: string
  ): Promise<void> {
    const logEntry = { level, message, phase: this.deployment.status, timestamp: new Date() };

    await DeploymentModel.findByIdAndUpdate(this.deployment._id, {
      $push: { logs: logEntry },
    });

    this.emit('log', logEntry);
    logger.info(`[${this.deployment._id}] ${message}`);
  }

  /** Emit a WebSocket event to all clients subscribed to this deployment */
  private emit(event: string, data: any): void {
    io.to(this.channel).emit(event, data);
  }
}

// ── Auto-generated Dockerfiles by project type ────────────────

const DOCKERFILES = {
  nextjs: (port: number) => `FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=${port}
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE ${port}
CMD ["node", "server.js"]
`,

  nodejs: (port: number) => `FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE ${port}
CMD ["node", "index.js"]
`,

  python: (port: number) => `FROM python:3.11-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE ${port}
CMD ["python", "app.py"]
`,

  static: () => `FROM nginx:alpine
COPY . /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
`,
};
