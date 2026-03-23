import Link from 'next/link';
import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'Getting Started — Launchpad Docs' };

export default function GettingStartedPage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">Getting Started</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          What is Launchpad?
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          Launchpad is an open-source mini deployment platform — built primarily as a learning
          project so you can understand how Docker, AWS, and Supabase work together in a real
          production pipeline.
        </p>
      </div>

      <DocCallout type="info" title="Learning-first philosophy">
        Every piece of this project is documented so a complete beginner can follow along.
        You don't need prior DevOps knowledge — just curiosity and willingness to read.
      </DocCallout>

      <h2>What does it do?</h2>
      <p>
        Launchpad gives you a Vercel or Render-like experience that you built yourself and
        fully understand. Here's what happens when you deploy a project:
      </p>
      <ol>
        <li>You log in with GitHub or Google OAuth</li>
        <li>You connect your GitHub account and select a repository</li>
        <li>Launchpad clones the repo and builds a Docker image from it</li>
        <li>The image is pushed to a Docker registry</li>
        <li>An AWS EC2 instance is launched and the container starts running</li>
        <li>A Route 53 DNS record is created giving you a live subdomain</li>
        <li>You receive a URL like <code>https://my-app-a4f9.launchpad.app</code></li>
      </ol>

      <h2>Why was this built?</h2>
      <p>
        Most tutorials teach you how to use individual tools in isolation. This project puts
        Docker, AWS, Supabase, GitHub OAuth and more together into a system that actually does
        something useful — so you learn how they fit together, not just how each one works alone.
      </p>

      <h2>Technology overview</h2>
      <p>Here's every technology used and why it was chosen:</p>

      <div className="not-prose grid grid-cols-1 sm:grid-cols-2 gap-3 my-6">
        {[
          { tech: 'Next.js 14', why: 'App Router, React Server Components, TypeScript — the modern React stack.' },
          { tech: 'Framer Motion', why: 'Production-grade animation library for React. Used throughout the UI.' },
          { tech: 'Express.js', why: 'Simple, widely-used Node.js web framework. Easy to understand and extend.' },
          { tech: 'MongoDB', why: 'Flexible schema for deployment records that change shape during development.' },
          { tech: 'Supabase', why: 'Provides auth session state, real-time subscriptions, and file storage on top of PostgreSQL.' },
          { tech: 'Docker', why: 'Packages the app and all dependencies into a portable container. Runs the same everywhere.' },
          { tech: 'AWS EC2', why: 'Virtual machines that run our Docker containers. Free tier: 750 hours/month.' },
          { tech: 'AWS S3', why: 'Object storage for build artifacts. Free tier: 5 GB standard storage.' },
          { tech: 'AWS Route 53', why: 'DNS service that creates subdomains pointing to our EC2 instances.' },
          { tech: 'GitHub OAuth', why: 'Lets users log in and grants access to clone their repositories.' },
          { tech: 'Google OAuth', why: 'Alternative login — users can connect GitHub separately after.' },
          { tech: 'Socket.IO', why: 'Real-time WebSocket connection so build logs stream live to the browser.' },
        ].map((item) => (
          <div key={item.tech} className="rounded-lg border border-white/8 bg-surface-2 p-4">
            <div className="font-mono text-sm text-brand-400 mb-1">{item.tech}</div>
            <div className="text-sm text-zinc-400">{item.why}</div>
          </div>
        ))}
      </div>

      <h2>Project structure</h2>
      <DocCode lang="bash" filename="Project layout">{`launchpad/
├── frontend/          # Next.js 14 app (UI + docs)
│   └── src/
│       ├── app/       # Pages (App Router)
│       ├── components/
│       ├── lib/       # API client, utilities
│       ├── hooks/     # Zustand stores, custom hooks
│       └── types/     # TypeScript interfaces
│
├── backend/           # Express.js API server
│   └── src/
│       ├── routes/    # URL definitions
│       ├── controllers/ # Request handlers
│       ├── models/    # MongoDB schemas
│       ├── services/
│       │   ├── docker/     # Build & push images
│       │   ├── aws/        # EC2, S3, Route 53
│       │   ├── github/     # Clone repos
│       │   └── deployment/ # Orchestration pipeline
│       ├── middleware/
│       └── config/
│
├── docker-compose.yml
├── .env.example
└── README.md`}</DocCode>

      <h2>Next steps</h2>
      <p>Follow these guides in order to get everything running:</p>

      <div className="not-prose space-y-2 my-4">
        {[
          { href: '/docs/getting-started/prerequisites', label: '1. Check prerequisites', desc: 'What you need before starting' },
          { href: '/docs/getting-started/wsl', label: '2. Install WSL (Windows only)', desc: 'Run Linux tools on Windows' },
          { href: '/docs/docker/install', label: '3. Install Docker', desc: 'The containerization engine' },
          { href: '/docs/aws/account', label: '4. Create an AWS account', desc: 'Free tier — no credit card charges if done right' },
          { href: '/docs/oauth/github', label: '5. Set up GitHub OAuth', desc: 'Create a GitHub OAuth App' },
          { href: '/docs/oauth/google', label: '6. Set up Google OAuth', desc: 'Create Google Cloud credentials' },
          { href: '/docs/getting-started/local-setup', label: '7. Run it locally', desc: 'Clone, configure, and launch' },
        ].map((step) => (
          <Link
            key={step.href}
            href={step.href}
            className="flex items-center justify-between p-4 rounded-lg border border-white/8 bg-surface-2 hover:border-brand-500/30 hover:bg-brand-500/5 transition-all group"
          >
            <div>
              <div className="text-sm font-medium text-white">{step.label}</div>
              <div className="text-xs text-zinc-500 mt-0.5">{step.desc}</div>
            </div>
            <span className="text-zinc-600 group-hover:text-brand-400 transition-colors">→</span>
          </Link>
        ))}
      </div>
    </>
  );
}
