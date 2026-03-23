import {
  EC2Client,
  RunInstancesCommand,
  DescribeInstancesCommand,
  TerminateInstancesCommand,
  waitUntilInstanceRunning,
  type RunInstancesCommandInput,
} from '@aws-sdk/client-ec2';

interface AWSConfig {
  accessKeyId: string;
  secretAccessKey: string;
  region: string;
}

interface LaunchOptions {
  imageTag: string;
  port: number;
  deploymentId: string;
  onLog: (line: string) => void;
}

interface InstanceResult {
  instanceId: string;
  publicIp: string;
}

/**
 * EC2Service
 *
 * Manages AWS EC2 instances for running deployed containers.
 *
 * HOW EC2 DEPLOYMENT WORKS:
 * 1. We launch an EC2 t2.micro instance (free tier: 750 hours/month)
 * 2. The instance runs Amazon Linux 2023
 * 3. The UserData script (base64-encoded shell script) runs on first boot:
 *    - Installs Docker
 *    - Pulls our container image
 *    - Runs the container on the specified port
 * 4. We wait for the instance to be in "running" state
 * 5. We return the public IP address
 *
 * WHY USERDATA?
 * UserData is EC2's "cloud-init" mechanism. It lets us configure the
 * instance automatically without SSH-ing into it. This is how real
 * deployment platforms work at scale.
 *
 * FREE TIER LIMITS:
 * - t2.micro: 750 hours/month (enough for 1 instance running 24/7)
 * - 30 GB EBS storage
 * - 15 GB data transfer out
 */
export class EC2Service {
  private client: EC2Client;

  constructor(config?: AWSConfig) {
    this.client = new EC2Client({
      region: config?.region || process.env.AWS_REGION || 'us-east-1',
      ...(config
        ? {
            credentials: {
              accessKeyId: config.accessKeyId,
              secretAccessKey: config.secretAccessKey,
            },
          }
        : {}), // If no config, use environment variables / IAM role
    });
  }

  async launchInstance(options: LaunchOptions): Promise<InstanceResult> {
    const { imageTag, port, deploymentId, onLog } = options;

    onLog('Generating EC2 user-data startup script...');

    // This script runs on the EC2 instance when it first boots
    const userDataScript = this.buildUserDataScript(imageTag, port);
    const userDataBase64 = Buffer.from(userDataScript).toString('base64');

    const params: RunInstancesCommandInput = {
      // Amazon Linux 2023 AMI (us-east-1) — free tier eligible
      // Note: AMI IDs are region-specific. In production, look up the latest.
      ImageId: process.env.AWS_EC2_AMI_ID || 'ami-0c02fb55956c7d316',

      // t2.micro = 1 vCPU, 1 GB RAM — free tier eligible
      InstanceType: 't2.micro',

      MinCount: 1,
      MaxCount: 1,

      // The startup script
      UserData: userDataBase64,

      // Security group must allow inbound traffic on the app port + SSH
      SecurityGroupIds: process.env.AWS_EC2_SECURITY_GROUP_ID
        ? [process.env.AWS_EC2_SECURITY_GROUP_ID]
        : undefined,

      // Key pair for SSH access (useful for debugging)
      KeyName: process.env.AWS_EC2_KEY_PAIR_NAME,

      // Tag the instance so we know it belongs to this deployment
      TagSpecifications: [
        {
          ResourceType: 'instance',
          Tags: [
            { Key: 'Name', Value: `launchpad-${deploymentId}` },
            { Key: 'ManagedBy', Value: 'launchpad' },
            { Key: 'DeploymentId', Value: deploymentId },
          ],
        },
      ],

      // Enable instance metadata service (needed for IAM role credentials)
      MetadataOptions: {
        HttpTokens: 'required', // IMDSv2 only (more secure)
        HttpEndpoint: 'enabled',
      },
    };

    onLog('Launching EC2 t2.micro instance (free tier)...');

    const command = new RunInstancesCommand(params);
    const response = await this.client.send(command);

    const instance = response.Instances?.[0];
    if (!instance?.InstanceId) {
      throw new Error('EC2 launch failed: no instance ID returned');
    }

    const instanceId = instance.InstanceId;
    onLog(`Instance ${instanceId} launched. Waiting for it to be ready...`);

    // Wait until the instance is in "running" state (usually 30-60 seconds)
    await waitUntilInstanceRunning(
      { client: this.client, maxWaitTime: 300 }, // 5 minute timeout
      { InstanceIds: [instanceId] }
    );

    onLog('Instance is running. Fetching public IP...');

    // Fetch the public IP (assigned after instance is running)
    const publicIp = await this.getPublicIp(instanceId);
    onLog(`Instance ready: ${instanceId} at ${publicIp}`);

    return { instanceId, publicIp };
  }

  private async getPublicIp(instanceId: string): Promise<string> {
    const command = new DescribeInstancesCommand({
      InstanceIds: [instanceId],
    });
    const response = await this.client.send(command);
    const ip = response.Reservations?.[0]?.Instances?.[0]?.PublicIpAddress;

    if (!ip) {
      throw new Error(`Could not get public IP for instance ${instanceId}`);
    }

    return ip;
  }

  async terminateInstance(instanceId: string): Promise<void> {
    const command = new TerminateInstancesCommand({
      InstanceIds: [instanceId],
    });
    await this.client.send(command);
  }

  /**
   * Build the EC2 UserData shell script.
   * This runs as root on first boot and:
   * 1. Installs Docker
   * 2. Pulls the deployment image
   * 3. Starts the container
   */
  private buildUserDataScript(imageTag: string, port: number): string {
    const registry = process.env.DOCKER_REGISTRY || 'docker.io';
    const username = process.env.DOCKER_USERNAME || '';
    const password = process.env.DOCKER_PASSWORD || '';

    return `#!/bin/bash
set -e

# Log everything to a file for debugging
exec > >(tee /var/log/launchpad-startup.log) 2>&1

echo "=== Launchpad EC2 Startup ==="
echo "Image: ${imageTag}"
echo "Port: ${port}"

# Update system packages
yum update -y

# Install Docker
yum install -y docker
systemctl start docker
systemctl enable docker

# Install Docker Compose (for future use)
curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
chmod +x /usr/local/bin/docker-compose

echo "Docker installed: $(docker --version)"

# Login to Docker registry
echo "${password}" | docker login ${registry} -u ${username} --password-stdin

# Pull the application image
echo "Pulling image: ${imageTag}"
docker pull ${imageTag}

# Run the container
# --restart always: auto-restart on crash or reboot
# -p: map container port to host port 80 (so it's accessible via HTTP)
docker run -d \
  --name launchpad-app \
  --restart always \
  -p 80:${port} \
  ${imageTag}

echo "=== Container started ==="
docker ps
echo "=== Startup complete ==="
`;
  }
}
