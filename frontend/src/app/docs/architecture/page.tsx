import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'System Architecture — Launchpad Docs' };

export default function ArchitecturePage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">Architecture</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          System Architecture
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          A detailed look at how every piece of Launchpad fits together — from the browser
          request to the live EC2 container.
        </p>
      </div>

      <h2>High-level overview</h2>
      <DocCode lang="bash">{`┌─────────────────────────────────────────────────────────────┐
│                        Browser                               │
│  Next.js 14 (App Router) · Framer Motion · Zustand          │
└──────────────────────┬──────────────────────────────────────┘
                       │ HTTPS / WebSocket
┌──────────────────────▼──────────────────────────────────────┐
│                    Express.js API                             │
│  JWT Auth · Passport OAuth · Socket.IO · Rate limiting       │
└────┬──────────────┬──────────────────┬───────────────────────┘
     │              │                  │
     ▼              ▼                  ▼
  MongoDB       Supabase           Docker CLI
  (primary)     (sessions,         (build images)
  users,        real-time,
  deployments   logs)
     │
     ▼
  Deployment Orchestrator
  1. GitHub clone   (simple-git)
  2. Docker build   (docker CLI)
  3. Docker push    (docker CLI)
  4. EC2 launch     (AWS SDK)
  5. DNS configure  (Route 53)
     │
     ▼
┌─────────────────────────────┐
│   AWS Infrastructure         │
│  EC2 t2.micro                │
│  ├── Docker container         │
│  │   └── Your app             │
│  S3 (build artifacts)        │
│  Route 53 (DNS records)      │
└─────────────────────────────┘`}</DocCode>

      <h2>Request flow — user deploys a project</h2>
      <p>Here's exactly what happens from click to live URL:</p>

      <div className="not-prose space-y-3 my-6">
        {[
          { phase: 'Browser', action: 'User selects repo and clicks Deploy', detail: 'POST /api/deployments with repo info' },
          { phase: 'Express', action: 'Creates Deployment record in MongoDB (status: queued)', detail: 'Returns deploymentId immediately — does NOT wait for build' },
          { phase: 'Browser', action: 'Connects to WebSocket channel for live logs', detail: 'socket.on("log"), socket.on("status")' },
          { phase: 'Orchestrator', action: 'Runs asynchronously in background', detail: '7-step async pipeline, each step emits logs via Socket.IO' },
          { phase: 'GitHub', action: 'Repo cloned to /tmp/launchpad-builds/<id>', detail: 'Authenticated clone URL, shallow depth 1' },
          { phase: 'Docker', action: 'docker build -t <tag> <path>', detail: 'BuildKit, layer caching, streams output line by line' },
          { phase: 'Docker Hub', action: 'docker push <tag>', detail: 'Only new layers uploaded. EC2 will pull this.' },
          { phase: 'AWS EC2', action: 'RunInstances API call', detail: 't2.micro, UserData script installs Docker + runs container' },
          { phase: 'Route 53', action: 'ChangeResourceRecordSets', detail: 'A record: subdomain.launchpad.app → EC2 IP' },
          { phase: 'MongoDB', action: 'Deployment updated: status=running, liveUrl=...', detail: 'Browser receives final Socket.IO event with the URL' },
        ].map((step, i) => (
          <div key={i} className="flex gap-4 p-4 rounded-lg border border-white/6 bg-surface-2">
            <div className="text-xs font-mono text-zinc-600 w-24 shrink-0 pt-0.5">{step.phase}</div>
            <div className="flex-1">
              <div className="text-sm text-white">{step.action}</div>
              <div className="text-xs text-zinc-600 mt-1 font-mono">{step.detail}</div>
            </div>
          </div>
        ))}
      </div>

      <h2>API design</h2>
      <p>The backend follows RESTful conventions with these endpoints:</p>
      <DocCode lang="bash">{`# Authentication
GET  /auth/github              → Redirect to GitHub OAuth
GET  /auth/github/callback     → Handle OAuth callback, issue JWT
GET  /auth/google              → Redirect to Google OAuth
GET  /auth/google/callback     → Handle OAuth callback, issue JWT
GET  /auth/me                  → Get current user (requires JWT)
POST /auth/logout              → Signal logout (JWT deleted client-side)

# Users
GET    /api/users/me           → Full user profile
PATCH  /api/users/me           → Update name
POST   /api/users/me/aws-credentials → Save encrypted AWS credentials

# Repositories
GET  /api/repos                → List all GitHub repos for user
GET  /api/repos/:owner/:repo/branches → List branches

# Deployments
GET    /api/deployments        → List user's deployments (no logs)
GET    /api/deployments/:id    → Single deployment with full details
GET    /api/deployments/:id/logs → Just the logs array
POST   /api/deployments        → TRIGGER a deployment (main action)
POST   /api/deployments/:id/stop → Stop a running deployment
DELETE /api/deployments/:id    → Delete deployment record

# AWS
POST /api/aws/validate         → Validate AWS credentials via STS

# Health
GET  /health                   → Service health check`}</DocCode>

      <h2>Authentication flow</h2>
      <DocCode lang="typescript">{`// 1. Every request attaches the JWT from localStorage
headers: { Authorization: 'Bearer <jwt>' }

// 2. requireAuth middleware verifies it
const decoded = jwt.verify(token, process.env.JWT_SECRET);
// decoded = { userId: 'mongo-object-id', iat: ..., exp: ... }

// 3. Fetches user from MongoDB
const user = await UserModel.findById(decoded.userId);

// 4. Attaches to request
req.user = { id, email, githubConnected }

// 5. Controller runs with confidence req.user is valid`}</DocCode>

      <h2>WebSocket events</h2>
      <DocCode lang="typescript">{`// Client subscribes to a deployment's channel
socket.emit('subscribe:deployment', deploymentId);

// Server emits these events during the pipeline:
socket.to(\`deployment:\${id}\`).emit('status', 'cloning')
socket.to(\`deployment:\${id}\`).emit('log', {
  level: 'info',
  message: 'Cloning repository...',
  phase: 'cloning',
  timestamp: new Date()
})
socket.to(\`deployment:\${id}\`).emit('status', 'building')
// ... more logs ...
socket.to(\`deployment:\${id}\`).emit('success', 'https://app.launchpad.app')`}</DocCode>

      <h2>Data models</h2>
      <h3>User</h3>
      <DocCode lang="typescript">{`{
  _id: ObjectId,
  email: string,           // Unique identifier across providers
  name: string,
  avatarUrl?: string,

  // OAuth — one or both can be connected
  githubId?: string,
  githubUsername?: string,
  githubAccessToken?: string,  // ENCRYPTED in production
  googleId?: string,

  // Optional: user's own AWS credentials
  awsCredentials?: {
    accessKeyId: string,     // ENCRYPTED in production
    secretAccessKey: string, // ENCRYPTED in production
    region: string,
  },

  plan: 'free' | 'pro',     // Future SaaS tiers
  createdAt: Date,
  updatedAt: Date,
}`}</DocCode>

      <h3>Deployment</h3>
      <DocCode lang="typescript">{`{
  _id: ObjectId,
  userId: ObjectId,          // Reference to User

  // Source
  repoFullName: string,      // "owner/repo"
  repoBranch: string,
  repoUrl: string,
  commitSha?: string,

  // Docker
  dockerImageTag: string,    // "launchpad/owner-repo:abc123"
  dockerfileDetected: boolean,
  autoDockerfile: boolean,

  // AWS
  useOwnAws: boolean,
  ec2InstanceId?: string,
  ec2PublicIp?: string,

  // Result
  status: 'queued' | 'cloning' | 'building' | 'pushing' | 'deploying' | 'running' | 'failed' | 'stopped',
  liveUrl?: string,
  subdomain?: string,
  port: number,

  // Logs (each pipeline step appends here)
  logs: Array<{
    timestamp: Date,
    level: 'info' | 'warn' | 'error' | 'success',
    message: string,
    phase: string,
  }>,

  buildDurationMs?: number,
  createdAt: Date,
}`}</DocCode>

      <DocCallout type="tip" title="Extending the platform">
        The modular service architecture makes it straightforward to add new cloud providers
        (GCP, DigitalOcean), new build strategies (Nixpacks, Buildpacks), or new deployment
        targets (Kubernetes, ECS). Each service is a standalone class.
      </DocCallout>
    </>
  );
}
