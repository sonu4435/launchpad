import { exec, spawn } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

interface BuildOptions {
  contextPath: string;
  imageTag: string;
  onLog: (line: string) => void;
}

interface PushOptions {
  imageTag: string;
  onLog: (line: string) => void;
}

/**
 * DockerService
 *
 * Wraps the Docker CLI to build and push images.
 *
 * WHY CLI INSTEAD OF DOCKER SDK?
 * The Docker CLI is simpler to reason about and already handles all
 * the complexity of BuildKit, layer caching, etc. We spawn child
 * processes and stream stdout/stderr directly as log lines.
 *
 * HOW DOCKER BUILD WORKS:
 * 1. `docker build -t <tag> <context>` reads the Dockerfile in <context>
 * 2. Each FROM/RUN/COPY instruction creates a new layer
 * 3. Layers are cached — if nothing changed, Docker reuses the cached layer
 *    This is why we COPY package.json BEFORE copying all source code:
 *    npm install only reruns when package.json changes, not on every code change
 * 4. The final image contains only the layers needed to run the app
 *
 * HOW DOCKER PUSH WORKS:
 * 1. `docker push <tag>` sends layers to the registry (Docker Hub or ECR)
 * 2. Only new/changed layers are uploaded (deduplication)
 * 3. The EC2 instance will `docker pull` this same image to run it
 */
export class DockerService {
  /**
   * Build a Docker image from a directory.
   * Streams build output line-by-line via the onLog callback.
   */
  async buildImage(options: BuildOptions): Promise<void> {
    const { contextPath, imageTag, onLog } = options;

    return new Promise((resolve, reject) => {
      // --no-cache: always build fresh (safer for deployments)
      // --pull: always pull the latest base image
      const proc = spawn('docker', [
        'build',
        '--no-cache',
        '--pull',
        '-t', imageTag,
        contextPath,
      ]);

      // Docker sends build output to stderr (yes, really)
      proc.stderr.on('data', (chunk: Buffer) => {
        const lines = chunk.toString().split('\n').filter(Boolean);
        lines.forEach((line) => onLog(line.trim()));
      });

      proc.stdout.on('data', (chunk: Buffer) => {
        const lines = chunk.toString().split('\n').filter(Boolean);
        lines.forEach((line) => onLog(line.trim()));
      });

      proc.on('close', (code) => {
        if (code === 0) {
          resolve();
        } else {
          reject(new Error(`Docker build failed with exit code ${code}`));
        }
      });

      proc.on('error', (err) => {
        reject(new Error(`Failed to start Docker: ${err.message}. Is Docker running?`));
      });
    });
  }

  /**
   * Push a Docker image to the configured registry.
   */
  async pushImage(options: PushOptions): Promise<void> {
    const { imageTag, onLog } = options;

    // First, login to the registry
    await this.loginToRegistry(onLog);

    return new Promise((resolve, reject) => {
      const proc = spawn('docker', ['push', imageTag]);

      proc.stdout.on('data', (chunk: Buffer) => {
        chunk.toString().split('\n').filter(Boolean).forEach((line) => onLog(line.trim()));
      });

      proc.stderr.on('data', (chunk: Buffer) => {
        chunk.toString().split('\n').filter(Boolean).forEach((line) => onLog(line.trim()));
      });

      proc.on('close', (code) => {
        if (code === 0) resolve();
        else reject(new Error(`Docker push failed with exit code ${code}`));
      });

      proc.on('error', reject);
    });
  }

  /** Authenticate with Docker registry */
  private async loginToRegistry(onLog: (line: string) => void): Promise<void> {
    const { DOCKER_USERNAME, DOCKER_PASSWORD, DOCKER_REGISTRY } = process.env;

    if (!DOCKER_USERNAME || !DOCKER_PASSWORD) {
      throw new Error('DOCKER_USERNAME and DOCKER_PASSWORD must be set for image pushing');
    }

    onLog(`Logging in to registry: ${DOCKER_REGISTRY || 'docker.io'}...`);

    await execAsync(
      `echo "${DOCKER_PASSWORD}" | docker login ${DOCKER_REGISTRY || ''} -u ${DOCKER_USERNAME} --password-stdin`
    );

    onLog('Registry login successful');
  }

  /** Clean up an image from local Docker after pushing */
  async removeImage(imageTag: string): Promise<void> {
    await execAsync(`docker rmi ${imageTag}`).catch(() => {
      // Ignore — image might not exist locally
    });
  }

  /** Check if Docker daemon is running */
  async isDockerRunning(): Promise<boolean> {
    try {
      await execAsync('docker info');
      return true;
    } catch {
      return false;
    }
  }
}
