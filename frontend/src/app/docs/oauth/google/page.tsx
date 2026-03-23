import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'Google OAuth Setup — Launchpad Docs' };

export default function GoogleOAuthPage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">OAuth Setup</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          Google OAuth Setup
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          Google OAuth lets users sign in with their Google account. Users who sign up with
          Google can still connect their GitHub account later to access repositories.
        </p>
      </div>

      <DocCallout type="tip" title="Google users and GitHub">
        If a user signs in with Google and then wants to deploy from GitHub, they connect
        their GitHub account from the dashboard. The system links both providers to a single
        user profile in MongoDB.
      </DocCallout>

      <h2>Step 1 — Create a Google Cloud project</h2>
      <ol>
        <li>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="text-brand-400">console.cloud.google.com</a></li>
        <li>Click the project selector (top left) → <strong>New Project</strong></li>
        <li>Name: <code>launchpad-local</code></li>
        <li>Click <strong>Create</strong></li>
        <li>Make sure the new project is selected in the top dropdown</li>
      </ol>

      <h2>Step 2 — Enable the Google+ API</h2>
      <ol>
        <li>In the left sidebar: <strong>APIs & Services → Library</strong></li>
        <li>Search for "Google+ API"</li>
        <li>Click it and press <strong>Enable</strong></li>
      </ol>

      <DocCallout type="info" title="Why Google+ API?">
        Despite the name, this API is what provides user profile data (name, email, avatar)
        via OAuth. It's not the deprecated social network — just the profile data endpoint.
      </DocCallout>

      <h2>Step 3 — Configure the OAuth consent screen</h2>
      <ol>
        <li>Go to <strong>APIs & Services → OAuth consent screen</strong></li>
        <li>Choose <strong>External</strong> (for testing, your Google account can log in)</li>
        <li>Fill in required fields:
          <ul>
            <li><strong>App name:</strong> Launchpad</li>
            <li><strong>User support email:</strong> your email</li>
            <li><strong>Developer contact email:</strong> your email</li>
          </ul>
        </li>
        <li>Click <strong>Save and Continue</strong> through the remaining steps</li>
        <li>On the <strong>Test users</strong> step, add your own Google email as a test user</li>
        <li>Click <strong>Save and Continue</strong></li>
      </ol>

      <DocCallout type="warning" title="Publishing the app">
        While in "Testing" mode, only added test users can log in. For production, you'd
        publish the app (requires Google verification for sensitive scopes).
      </DocCallout>

      <h2>Step 4 — Create OAuth credentials</h2>
      <ol>
        <li>Go to <strong>APIs & Services → Credentials</strong></li>
        <li>Click <strong>Create Credentials → OAuth client ID</strong></li>
        <li>Application type: <strong>Web application</strong></li>
        <li>Name: <code>Launchpad Local</code></li>
        <li>Under <strong>Authorized redirect URIs</strong>, click <strong>Add URI</strong> and enter:
          <code>http://localhost:4000/auth/google/callback</code>
        </li>
        <li>Click <strong>Create</strong></li>
        <li>Copy the <strong>Client ID</strong> and <strong>Client secret</strong></li>
      </ol>

      <h2>Step 5 — Add to .env</h2>
      <DocCode lang="bash" filename=".env">{`GOOGLE_CLIENT_ID=123456789-abcdefg.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx
GOOGLE_CALLBACK_URL=http://localhost:4000/auth/google/callback`}</DocCode>

      <h2>How account linking works</h2>
      <p>
        When a Google user connects their GitHub account later, this is the flow:
      </p>
      <DocCode lang="typescript" filename="backend/src/controllers/authController.ts">{`// User clicks "Connect GitHub" in dashboard
// We redirect them to GitHub with their userId in the state param
export function connectGitHub(req: Request, res: Response): void {
  const state = Buffer.from(
    JSON.stringify({ userId: req.user!.id })
  ).toString('base64');

  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: \`\${process.env.NEXT_PUBLIC_API_URL}/auth/github/connect/callback\`,
    scope: 'user:email repo',
    state,  // <-- We pass the userId here
  });

  res.redirect(\`https://github.com/login/oauth/authorize?\${params}\`);
}

// When GitHub redirects back, we link the GitHub account to the existing user
// The passport strategy checks for existing users by email and links them`}</DocCode>

      <h2>Testing</h2>
      <p>Start the backend and visit:</p>
      <DocCode lang="bash">{`http://localhost:4000/auth/google`}</DocCode>
      <p>
        You should be redirected to Google's consent page. After signing in, you'll be
        sent to the frontend dashboard.
      </p>
    </>
  );
}
