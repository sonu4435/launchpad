import { DocCallout } from '@/components/docs/DocCallout';

export const metadata = { title: 'Prerequisites — Launchpad Docs' };

export default function PrerequisitesPage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">Getting Started</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          Prerequisites
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          Everything you need before starting. Don't worry if you don't have all of these
          set up yet — each one has a dedicated guide.
        </p>
      </div>

      <DocCallout type="tip" title="Complete beginner?">
        Follow the guides in the sidebar from top to bottom. Each one builds on the previous.
        You don't need prior DevOps experience.
      </DocCallout>

      <h2>Required software</h2>

      <div className="not-prose space-y-3 my-6">
        {[
          {
            name: 'Node.js 18 or higher',
            check: 'node --version',
            install: 'https://nodejs.org',
            note: 'Use nvm to manage multiple versions. On Windows, install inside WSL.',
          },
          {
            name: 'Git',
            check: 'git --version',
            install: 'https://git-scm.com',
            note: 'Usually pre-installed on macOS and Linux. On Windows, install inside WSL.',
          },
          {
            name: 'Docker Desktop',
            check: 'docker --version',
            install: 'https://docker.com/products/docker-desktop',
            note: 'Requires WSL2 on Windows. Must be running (visible in system tray) when using Launchpad.',
          },
          {
            name: 'WSL2 (Windows only)',
            check: 'wsl --list --verbose',
            install: '/docs/getting-started/wsl',
            note: 'Required on Windows for Docker and Linux tooling. See the WSL setup guide.',
          },
        ].map((req) => (
          <div key={req.name} className="rounded-xl border border-white/8 bg-surface-2 p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="font-display font-700 text-white text-sm">{req.name}</div>
            </div>
            <div className="font-mono text-xs text-brand-400 bg-surface-3 px-3 py-1.5 rounded mb-2 inline-block">
              {req.check}
            </div>
            <p className="text-sm text-zinc-500">{req.note}</p>
          </div>
        ))}
      </div>

      <h2>Required accounts</h2>

      <div className="not-prose space-y-3 my-6">
        {[
          { name: 'GitHub account', why: 'Log in and access your repositories. Also needed to create a GitHub OAuth App.', free: true },
          { name: 'Google account', why: 'For Google OAuth login. Optional — GitHub OAuth alone is sufficient.', free: true },
          { name: 'AWS account', why: 'Hosts your deployed apps on EC2. Route 53 for DNS.', free: true, note: '12 months free tier' },
          { name: 'Supabase account', why: 'Session management, real-time logs, and file storage.', free: true, note: '500 MB DB free forever' },
          { name: 'MongoDB Atlas account', why: 'Primary database (or run MongoDB locally via Docker)', free: true, note: 'M0 cluster free forever' },
          { name: 'Docker Hub account', why: 'Registry for pushing and pulling Docker images during deployments.', free: true },
        ].map((acc) => (
          <div key={acc.name} className="flex items-center gap-4 p-4 rounded-lg border border-white/6 bg-surface-2">
            <div className="flex-1">
              <div className="text-sm font-medium text-white mb-0.5">{acc.name}</div>
              <div className="text-xs text-zinc-500">{acc.why}</div>
            </div>
            <div className="shrink-0 text-right">
              {acc.free && <div className="text-xs text-brand-400">Free</div>}
              {acc.note && <div className="text-xs text-zinc-600 mt-0.5">{acc.note}</div>}
            </div>
          </div>
        ))}
      </div>

      <h2>Knowledge prerequisites</h2>
      <p>
        You don't need to know Docker, AWS, or Supabase — this project teaches them. But it
        helps to be comfortable with:
      </p>
      <ul>
        <li>Basic command line / terminal usage</li>
        <li>JavaScript / TypeScript basics</li>
        <li>What a REST API is (HTTP requests, responses, JSON)</li>
        <li>Git basics (clone, push, pull)</li>
      </ul>

      <h2>Next step</h2>
      <p>
        On Windows? Start with the WSL guide. On macOS or Linux? Go straight to Docker setup.
      </p>
    </>
  );
}
