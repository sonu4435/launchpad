import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'How Deployment Works — Launchpad Docs' };

export default function DeploymentPage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">Deployment</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          How Deployment Works
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          A step-by-step technical breakdown of what happens between clicking Deploy and
          receiving a live URL.
        </p>
      </div>

      <DocCallout type="info" title="Read the source">
        The full implementation is in{' '}
        <code>backend/src/services/deployment/orchestrator.ts</code>. Every step documented
        here has a corresponding code block in that file.
      </DocCallout>

      <h2>The orchestrator pattern</h2>
      <p>
        Deployment is handled by the <code>DeploymentOrchestrator</code> class. When triggered,
        it runs <strong>asynchronously</strong> — the API returns immediately with a
        deploymentId, and the orchestrator runs in the background, emitting real-time events.
      </p>

      <DocCode lang="typescript">{`// This is the pattern in the controller:
res.status(201).json({
  deploymentId: deployment._id,
  status: 'queued',
  // Return immediately ↑

  // DON'T await this:
});
orchestrator.run(); // Runs in background, never awaited`}</DocCode>

      <h2>Step 1 — Clone the repository</h2>
      <p>
        The backend uses <code>simple-git</code> (a Node.js wrapper around the git CLI) to
        clone the repo into a temporary directory.
      </p>
      <DocCode lang="typescript">{`// Shallow clone (--depth 1) = only the latest commit
// Much faster than a full clone for large repos
await git.clone(authenticatedUrl, destination, [
  '--branch', branch,
  '--single-branch',
  '--depth', '1',
]);

// Authenticated URL format:
// https://<github-token>@github.com/owner/repo.git
// This is the standard pattern for CI systems`}</DocCode>

      <h2>Step 2 — Detect or generate a Dockerfile</h2>
      <p>
        If the repo has a Dockerfile, we use it. If not, we inspect the repo structure to
        guess the framework and auto-generate one.
      </p>
      <DocCode lang="typescript">{`// Detection order:
// 1. package.json with "next" dependency → Next.js Dockerfile
// 2. package.json without "next" → Node.js Dockerfile
// 3. requirements.txt or pyproject.toml → Python Dockerfile
// 4. Anything else → nginx static file server

// The generated Dockerfile is written to disk before building
await fs.writeFile(path.join(buildDir, 'Dockerfile'), dockerfileContent);`}</DocCode>

      <h2>Step 3 — Docker build</h2>
      <p>
        We spawn a child process running <code>docker build</code> and stream its output
        line by line as WebSocket events.
      </p>
      <DocCode lang="bash">{`# The command Launchpad runs:
docker build --no-cache --pull -t launchpad/owner-repo:abc123 /tmp/launchpad-builds/abc123

# --no-cache: always build fresh (ensures clean deployment)
# --pull: always pull latest base image
# -t: tag the image for pushing later
# The last arg is the "build context" (your repo directory)`}</DocCode>

      <DocCode lang="typescript">{`// Docker sends build output to stderr (unusual but standard)
proc.stderr.on('data', (chunk) => {
  const lines = chunk.toString().split('\\n').filter(Boolean);
  lines.forEach(line => {
    this.log('info', line.trim()); // Emits via WebSocket + saves to MongoDB
  });
});`}</DocCode>

      <h2>Step 4 — Docker push</h2>
      <p>
        The built image is pushed to Docker Hub so the EC2 instance can pull it later.
        Only layers that changed are uploaded (deduplication happens automatically).
      </p>
      <DocCode lang="bash">{`# Login first (uses DOCKER_USERNAME + DOCKER_PASSWORD from env)
echo "$DOCKER_PASSWORD" | docker login -u $DOCKER_USERNAME --password-stdin

# Push the image
docker push launchpad/owner-repo:abc123

# Output example:
# The push refers to repository [docker.io/launchpad/owner-repo]
# abc123: Pushed
# latest: digest: sha256:... size: 1234`}</DocCode>

      <h2>Step 5 — Launch EC2 instance</h2>
      <p>
        We use the AWS SDK to call <code>RunInstances</code>. The key is the
        <strong>UserData</strong> script — a shell script that runs automatically when the
        instance first boots.
      </p>
      <DocCode lang="bash" filename="EC2 UserData script">{`#!/bin/bash
set -e  # Exit on any error

# Install Docker
yum update -y
yum install -y docker
systemctl start docker
systemctl enable docker

# Login to Docker Hub
echo "$DOCKER_PASSWORD" | docker login -u $DOCKER_USERNAME --password-stdin

# Pull and run the container
docker run -d \
  --name launchpad-app \
  --restart always \        # Auto-restart on crash or reboot
  -p 80:3000 \              # Map container port 3000 to host port 80
  launchpad/owner-repo:abc123`}</DocCode>

      <p>
        Then we wait for the instance to be running using the AWS SDK waiter:
      </p>
      <DocCode lang="typescript">{`// This polls the EC2 API until the instance is in 'running' state
// Max wait: 300 seconds (5 minutes)
await waitUntilInstanceRunning(
  { client: ec2Client, maxWaitTime: 300 },
  { InstanceIds: [instanceId] }
);

// Then fetch the public IP
const response = await ec2Client.send(new DescribeInstancesCommand(...));
const publicIp = response.Reservations[0].Instances[0].PublicIpAddress;`}</DocCode>

      <h2>Step 6 — Configure DNS</h2>
      <p>
        Route 53 creates an A record pointing a subdomain to the EC2 instance's public IP.
        DNS propagation typically takes 60–120 seconds.
      </p>
      <DocCode lang="typescript">{`// Subdomain format: owner-repo-last6chars.launchpad.app
// e.g. myuser-myapp-a4f91c.launchpad.app
const subdomain = \`\${repoFullName.replace('/', '-')}-\${deploymentId.slice(-6)}\`;

// Route 53 UPSERT: create or update the A record
await route53Client.send(new ChangeResourceRecordSetsCommand({
  HostedZoneId: process.env.AWS_ROUTE53_HOSTED_ZONE_ID,
  ChangeBatch: {
    Changes: [{
      Action: 'UPSERT',
      ResourceRecordSet: {
        Name: \`\${subdomain}.launchpad.app\`,
        Type: 'A',
        TTL: 60,          // Cache for 60 seconds
        ResourceRecords: [{ Value: publicIp }],
      },
    }],
  },
}));`}</DocCode>

      <h2>Step 7 — Return the live URL</h2>
      <DocCode lang="typescript">{`const liveUrl = \`https://\${subdomain}.\${process.env.DEPLOYMENT_BASE_DOMAIN}\`;

// Update MongoDB with final status
await DeploymentModel.findByIdAndUpdate(deploymentId, {
  status: 'running',
  liveUrl,
  ec2InstanceId: instanceId,
  ec2PublicIp: publicIp,
  completedAt: new Date(),
  buildDurationMs: Date.now() - startTime,
});

// Emit final WebSocket event — the browser shows the URL
this.emit('success', \`🎉 Live at \${liveUrl}\`);`}</DocCode>

      <h2>Error handling</h2>
      <p>
        If any step throws, the orchestrator catches it, marks the deployment as failed,
        emits an error event, and cleans up the temporary build directory.
      </p>
      <DocCode lang="typescript">{`try {
  await this.cloneRepo();
  await this.buildDockerImage();
  // ...
} catch (err) {
  await DeploymentModel.findByIdAndUpdate(id, { status: 'failed' });
  this.emit('error', \`Deployment failed: \${err.message}\`);
} finally {
  // Always clean up — even on success
  await fs.rm(this.buildDir, { recursive: true, force: true });
}`}</DocCode>

      <DocCallout type="tip" title="Cleanup is critical">
        Build directories can be large (hundreds of MB). The finally block ensures they're
        always deleted, even if an error occurs partway through the pipeline.
      </DocCallout>
    </>
  );
}
