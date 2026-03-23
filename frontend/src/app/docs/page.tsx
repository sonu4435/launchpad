import { DocPageHeader } from '@/components/docs/DocPageHeader';
import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';
import Link from 'next/link';

export const metadata = { title: 'Getting Started — Launchpad Docs' };

export default function GettingStartedPage() {
  return (
    <>
      <DocPageHeader
        badge="Getting Started"
        title="What is Launchpad?"
        description="An open-source deployment platform that teaches you Docker, AWS, and Supabase by making them do real work."
      />

      <DocCallout type="info" title="Learning first">
        Launchpad is designed so that every feature has a clear reason for existing. The docs
        explain not just <em>how</em> to use each technology, but <em>why</em> it was chosen and
        what problem it solves.
      </DocCallout>

      <h2>What does it do?</h2>
      <p>
        Launchpad is a mini Vercel/Render clone. You connect your GitHub account, select a
        repository, and Launchpad:
      </p>
      <ol>
        <li>Clones the repository using your GitHub access token</li>
        <li>Detects the project type (Node.js, Next.js, Python) or uses your own Dockerfile</li>
        <li>Builds a Docker image with <code>docker build</code></li>
        <li>Pushes the image to a container registry</li>
        <li>Launches an AWS EC2 <code>t2.micro</code> instance (free tier)</li>
        <li>Runs your container on that instance via Docker</li>
        <li>Creates a DNS subdomain via AWS Route 53</li>
        <li>Returns a live URL like <code>https://my-app-a4f91.launchpad.app</code></li>
      </ol>
      <p>
        Every step streams real-time logs to your browser via WebSocket so you can watch exactly
        what is happening — no black boxes.
      </p>

      <h2>Why was it built?</h2>
      <p>
        Most tutorials show you isolated snippets — "here is how to run a Docker container", "here
        is an S3 upload". Launchpad connects everything into a working system. By the time you have
        it running, you will understand:
      </p>
      <ul>
        <li>How Docker images are built and why layer caching matters</li>
        <li>How AWS IAM credentials work and why you should never use root</li>
        <li>How EC2 UserData scripts provision servers automatically</li>
        <li>How Route 53 creates DNS records programmatically</li>
        <li>How Supabase differs from MongoDB and when to use each</li>
        <li>How OAuth flows work under the hood with Passport.js</li>
        <li>How WebSockets stream real-time data from backend to browser</li>
      </ul>

      <h2>Tech stack overview</h2>
      <div className="not-prose grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
        {[
          { layer: 'Frontend', items: 'Next.js 14 · Tailwind CSS · Framer Motion · TypeScript' },
          { layer: 'Backend', items: 'Node.js · Express · Passport.js · Socket.IO · JWT' },
          { layer: 'Databases', items: 'MongoDB (primary) · Supabase (auth + realtime)' },
          { layer: 'DevOps', items: 'Docker · Docker Compose · AWS EC2 · S3 · Route 53' },
        ].map((row) => (
          <div key={row.layer} className="rounded-lg border border-white/8 bg-surface-2 p-4">
            <div className="text-xs font-display font-700 text-zinc-500 uppercase tracking-wider mb-1.5">
              {row.layer}
            </div>
            <div className="text-sm text-zinc-300">{row.items}</div>
          </div>
        ))}
      </div>

      <h2>Project structure</h2>
      <DocCode lang="bash" filename="Project tree">{`launchpad/
├── frontend/          # Next.js 14 app (UI + Documentation)
│   └── src/
│       ├── app/       # Pages (App Router)
│       │   ├── page.tsx         # Landing page
│       │   ├── docs/            # Documentation
│       │   └── dashboard/       # User dashboard
│       ├── components/          # React components
│       ├── lib/                 # API client, helpers
│       └── hooks/               # Auth store, custom hooks
│
├── backend/           # Express.js API
│   └── src/
│       ├── routes/              # API endpoints
│       ├── controllers/         # Request handlers
│       ├── models/              # MongoDB schemas
│       ├── services/
│       │   ├── docker/          # Build & push images
│       │   ├── aws/             # EC2, S3, Route 53
│       │   ├── github/          # Clone repos
│       │   └── deployment/      # Orchestration pipeline
│       └── config/              # DB connections, Passport
│
├── docker-compose.yml # Local dev stack
└── .env.example       # All required env vars`}</DocCode>

      <h2>Next steps</h2>
      <p>Choose where to start based on what you need:</p>
      <div className="not-prose space-y-2 my-4">
        {[
          { href: '/docs/getting-started/prerequisites', label: 'Check prerequisites', desc: 'What you need before starting' },
          { href: '/docs/getting-started/local-setup', label: 'Local setup', desc: 'Get the project running on your machine' },
          { href: '/docs/docker', label: 'Docker guide', desc: 'Understand containers from scratch' },
          { href: '/docs/aws', label: 'AWS setup', desc: 'Create account, configure IAM, EC2, S3' },
        ].map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="flex items-center justify-between p-4 rounded-xl border border-white/8 hover:border-brand-500/30 bg-surface-2 hover:bg-brand-500/5 transition-all group"
          >
            <div>
              <div className="text-sm font-medium text-white group-hover:text-brand-300 transition-colors">
                {link.label}
              </div>
              <div className="text-xs text-zinc-500 mt-0.5">{link.desc}</div>
            </div>
            <span className="text-zinc-600 group-hover:text-brand-400 transition-colors">→</span>
          </Link>
        ))}
      </div>
    </>
  );
}
