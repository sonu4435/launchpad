import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'GitHub OAuth Setup — Launchpad Docs' };

export default function GitHubOAuthPage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">OAuth Setup</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          GitHub OAuth App
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          GitHub OAuth lets users log in with their GitHub account and grants Launchpad
          permission to clone their repositories. Here's how to set it up from scratch.
        </p>
      </div>

      <h2>How OAuth works</h2>
      <p>
        OAuth 2.0 is an authorization framework that lets users grant third-party apps access
        to their account without sharing their password. Here's the flow:
      </p>

      <div className="not-prose my-6 space-y-2">
        {[
          { n: 1, text: 'User clicks "Login with GitHub" on Launchpad' },
          { n: 2, text: 'Launchpad redirects to GitHub with our Client ID and requested scopes' },
          { n: 3, text: 'GitHub shows an authorization page: "Launchpad wants to access your repos"' },
          { n: 4, text: 'User clicks Authorize' },
          { n: 5, text: 'GitHub redirects back to our callback URL with a temporary code' },
          { n: 6, text: 'Our server exchanges that code + Client Secret for an access token (server-to-server)' },
          { n: 7, text: 'We store the token and use it to call the GitHub API on the user\'s behalf' },
        ].map((s) => (
          <div key={s.n} className="flex gap-3 p-3 rounded-lg border border-white/6 bg-surface-2">
            <div className="w-6 h-6 rounded-full bg-brand-500/10 border border-brand-500/20 text-brand-400 text-xs font-700 flex items-center justify-center shrink-0 font-display">
              {s.n}
            </div>
            <span className="text-sm text-zinc-400">{s.text}</span>
          </div>
        ))}
      </div>

      <DocCallout type="info" title="Why we need the access token">
        The GitHub access token is stored (encrypted in production) and used to call
        the GitHub API — specifically to clone private repositories and list repos.
        Without it, we can only access public repos.
      </DocCallout>

      <h2>Step 1 — Create a GitHub OAuth App</h2>
      <ol>
        <li>Log in to GitHub and go to <strong>Settings → Developer settings → OAuth Apps</strong></li>
        <li>Click <strong>New OAuth App</strong></li>
        <li>Fill in the form:
          <ul>
            <li><strong>Application name:</strong> Launchpad (local)</li>
            <li><strong>Homepage URL:</strong> <code>http://localhost:3000</code></li>
            <li><strong>Authorization callback URL:</strong> <code>http://localhost:4000/auth/github/callback</code></li>
          </ul>
        </li>
        <li>Click <strong>Register application</strong></li>
      </ol>

      <h2>Step 2 — Copy your credentials</h2>
      <p>
        After creating the app, you'll see the <strong>Client ID</strong> immediately.
        Click <strong>Generate a new client secret</strong> to get the client secret.
      </p>

      <DocCallout type="danger" title="Save your secret immediately">
        GitHub only shows the client secret once. Copy it and store it in your .env file
        right away. If you lose it, you'll need to generate a new one.
      </DocCallout>

      <DocCode lang="bash" filename=".env">{`GITHUB_CLIENT_ID=Iv1.abc123def456
GITHUB_CLIENT_SECRET=1234567890abcdef1234567890abcdef12345678
GITHUB_CALLBACK_URL=http://localhost:4000/auth/github/callback`}</DocCode>

      <h2>Step 3 — How scopes work</h2>
      <p>
        When we redirect users to GitHub, we request specific <strong>scopes</strong> —
        permissions. Launchpad requests:
      </p>

      <div className="not-prose my-4 space-y-2">
        {[
          { scope: 'user:email', why: 'Read the user\'s email address (used as their account identifier)' },
          { scope: 'repo', why: 'Full access to public and private repositories (needed to clone private repos)' },
          { scope: 'read:org', why: 'List organizations the user belongs to (optional, for org repos)' },
        ].map((s) => (
          <div key={s.scope} className="flex gap-3 p-3 rounded-lg border border-white/6 bg-surface-2">
            <code className="text-brand-400 text-xs font-mono w-24 shrink-0">{s.scope}</code>
            <span className="text-sm text-zinc-400">{s.why}</span>
          </div>
        ))}
      </div>

      <DocCode lang="typescript" filename="backend/src/config/passport.ts">{`// This is how we configure the GitHub strategy:
passport.use(
  new GitHubStrategy(
    {
      clientID: process.env.GITHUB_CLIENT_ID!,
      clientSecret: process.env.GITHUB_CLIENT_SECRET!,
      callbackURL: process.env.GITHUB_CALLBACK_URL!,
      scope: ['user:email', 'repo'],  // <-- The scopes we request
    },
    async (accessToken, _refreshToken, profile, done) => {
      // accessToken is what we store to call GitHub API later
      // profile contains the user's GitHub info (id, username, email, avatar)
    }
  )
);`}</DocCode>

      <h2>Step 4 — Production setup</h2>
      <p>
        When you deploy Launchpad itself (not just use it locally), you'll need a separate
        OAuth App with production URLs:
      </p>
      <DocCode lang="bash">{`# Production callback URL (replace with your actual domain)
GITHUB_CALLBACK_URL=https://api.yourdomain.com/auth/github/callback`}</DocCode>

      <h2>Testing</h2>
      <p>
        Start the backend (<code>npm run dev</code> in the backend folder), then visit:
      </p>
      <DocCode lang="bash">{`http://localhost:4000/auth/github`}</DocCode>
      <p>
        You should be redirected to GitHub. After authorizing, you'll be sent back to the
        frontend dashboard with a JWT token in the URL.
      </p>
    </>
  );
}
