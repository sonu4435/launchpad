import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'Local Setup — Launchpad Docs' };

export default function LocalSetupPage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">Getting Started</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          Local Setup
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          Get Launchpad running on your machine in under 10 minutes. This guide assumes
          you've completed the WSL, Docker, AWS, and OAuth setup steps.
        </p>
      </div>

      <h2>Prerequisites checklist</h2>
      <div className="not-prose space-y-2 my-6">
        {[
          { item: 'Node.js 18+ installed', href: '/docs/getting-started/prerequisites' },
          { item: 'Docker Desktop running', href: '/docs/docker/install' },
          { item: 'AWS credentials configured', href: '/docs/aws/account' },
          { item: 'GitHub OAuth App created', href: '/docs/oauth/github' },
          { item: 'Google OAuth credentials (optional)', href: '/docs/oauth/google' },
          { item: 'Supabase project created', href: '/docs/supabase' },
          { item: 'MongoDB Atlas cluster (or local MongoDB)', href: '#mongodb' },
        ].map((p) => (
          <div key={p.item} className="flex items-center gap-3 p-3 rounded-lg border border-white/6 bg-surface-2">
            <div className="w-4 h-4 rounded border border-brand-500/40 bg-brand-500/10 flex items-center justify-center">
              <div className="w-2 h-2 rounded-sm bg-brand-500" />
            </div>
            <a href={p.href} className="text-sm text-zinc-300 hover:text-brand-400 transition-colors">
              {p.item}
            </a>
          </div>
        ))}
      </div>

      <h2>Step 1 — Clone the repository</h2>
      <DocCode lang="bash">{`git clone https://github.com/yourusername/launchpad.git
cd launchpad`}</DocCode>

      <h2>Step 2 — Configure environment variables</h2>
      <DocCode lang="bash">{`# Copy the example env file
cp .env.example .env

# Open it in your editor
code .env  # VS Code
# or
nano .env  # Terminal`}</DocCode>

      <p>Fill in all values. Here's what each section needs:</p>

      <DocCode lang="bash" filename=".env">{`# ── App ──────────────────────────────────────────────────────
NODE_ENV=development
PORT=4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_API_URL=http://localhost:4000

# ── JWT ──────────────────────────────────────────────────────
# Generate a random secret:
# node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
JWT_SECRET=your_random_64_char_hex_string_here
JWT_EXPIRES_IN=7d

# ── GitHub OAuth ─────────────────────────────────────────────
# From: github.com/settings/applications
GITHUB_CLIENT_ID=Iv1.xxxxxxxxxxxxxxxx
GITHUB_CLIENT_SECRET=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
GITHUB_CALLBACK_URL=http://localhost:4000/auth/github/callback

# ── Google OAuth ─────────────────────────────────────────────
# From: console.cloud.google.com
GOOGLE_CLIENT_ID=xxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxx
GOOGLE_CALLBACK_URL=http://localhost:4000/auth/google/callback

# ── MongoDB ──────────────────────────────────────────────────
# Local (if running via docker-compose): automatically set
# Atlas: mongodb+srv://user:pass@cluster.mongodb.net/launchpad
MONGODB_URI=mongodb://admin:password@localhost:27017/launchpad?authSource=admin

# ── Supabase ─────────────────────────────────────────────────
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=eyJhbGci...
SUPABASE_SERVICE_KEY=eyJhbGci...
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGci...

# ── AWS ──────────────────────────────────────────────────────
AWS_ACCESS_KEY_ID=AKIAIOSFODNN7EXAMPLE
AWS_SECRET_ACCESS_KEY=wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY
AWS_REGION=us-east-1
AWS_S3_BUCKET=launchpad-deployments
AWS_EC2_KEY_PAIR_NAME=launchpad-keypair
AWS_EC2_SECURITY_GROUP_ID=sg-xxxxxxxxxxxxxxxxx
AWS_ROUTE53_HOSTED_ZONE_ID=XXXXXXXXXXXXXX
DEPLOYMENT_BASE_DOMAIN=yourdomain.com

# ── Docker ───────────────────────────────────────────────────
DOCKER_USERNAME=your_dockerhub_username
DOCKER_PASSWORD=your_dockerhub_password_or_token
DOCKER_IMAGE_PREFIX=launchpad`}</DocCode>

      <h2>Option A — Run with Docker Compose (recommended)</h2>
      <p>
        This is the simplest approach. One command starts everything: frontend, backend,
        and MongoDB.
      </p>
      <DocCode lang="bash">{`# From the project root
docker-compose up --build

# On subsequent runs (no changes to Dockerfile)
docker-compose up

# Run in background
docker-compose up -d

# View logs
docker-compose logs -f backend
docker-compose logs -f frontend

# Stop everything
docker-compose down

# Stop and remove volumes (clears MongoDB data)
docker-compose down -v`}</DocCode>

      <DocCallout type="info" title="Docker socket mounting">
        The backend container mounts <code>/var/run/docker.sock</code> from the host. This
        lets the backend run Docker commands (build, push) on the host's Docker daemon.
        This is called "Docker-in-Docker via socket mounting" — a standard pattern for CI systems.
      </DocCallout>

      <h2>Option B — Run without Docker (pure development)</h2>
      <DocCode lang="bash">{`# Terminal 1: Start MongoDB
# Option 1: Use Docker just for MongoDB
docker run -d --name launchpad-mongo \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=password \
  mongo:7.0

# Option 2: Use MongoDB Atlas (cloud) — update MONGODB_URI in .env

# Terminal 2: Start the backend
cd backend
npm install
npm run dev
# → Backend running on http://localhost:4000

# Terminal 3: Start the frontend
cd frontend
npm install
npm run dev
# → Frontend running on http://localhost:3000`}</DocCode>

      <h2>Verify everything is working</h2>
      <DocCode lang="bash">{`# Backend health check
curl http://localhost:4000/health
# → {"status":"ok","service":"launchpad-backend"}

# Test GitHub OAuth
open http://localhost:4000/auth/github
# → Should redirect you to GitHub

# Frontend
open http://localhost:3000
# → Should show the landing page`}</DocCode>

      <h2>Common issues</h2>

      <h3>Port already in use</h3>
      <DocCode lang="bash">{`# Find what's using port 4000
lsof -i :4000  # macOS/Linux
netstat -ano | findstr :4000  # Windows

# Kill it
kill -9 <PID>`}</DocCode>

      <h3>MongoDB connection failed</h3>
      <DocCode lang="bash">{`# Check if MongoDB is running
docker ps | grep mongo

# Check the connection string in .env
# Format: mongodb://user:password@host:port/database?authSource=admin`}</DocCode>

      <h3>Docker build fails on Windows/WSL</h3>
      <DocCode lang="bash">{`# Make sure Docker Desktop is running
# Check WSL integration in Docker Desktop settings:
# Settings → Resources → WSL Integration → Enable for your distro`}</DocCode>
    </>
  );
}
