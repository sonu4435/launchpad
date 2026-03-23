import { DocCallout } from '@/components/docs/DocCallout';
import { DocCode } from '@/components/docs/DocCode';

export const metadata = { title: 'Supabase Setup — Launchpad Docs' };

export default function SupabasePage() {
  return (
    <>
      <div className="not-prose mb-10">
        <div className="badge badge-brand mb-4">Supabase</div>
        <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
          What is Supabase?
        </h1>
        <p className="text-zinc-400 text-lg leading-relaxed">
          Supabase is an open-source Firebase alternative built on PostgreSQL. It provides
          a database, auth, real-time subscriptions, file storage and auto-generated APIs —
          all from one platform.
        </p>
      </div>

      <h2>Why Supabase alongside MongoDB?</h2>
      <p>
        The project uses <strong>both</strong> MongoDB and Supabase deliberately, so you
        understand when to use each:
      </p>

      <div className="not-prose grid grid-cols-1 sm:grid-cols-2 gap-4 my-6">
        <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/5 p-5">
          <div className="font-display font-700 text-emerald-300 text-sm mb-3">🍃 MongoDB (primary)</div>
          <ul className="space-y-1.5 text-sm text-zinc-400">
            <li>→ User profiles</li>
            <li>→ Deployment records</li>
            <li>→ Build logs</li>
            <li>→ Repository metadata</li>
          </ul>
          <div className="text-xs text-zinc-600 mt-3">Flexible schema, fast iteration, document-oriented</div>
        </div>
        <div className="rounded-xl border border-brand-500/20 bg-brand-500/5 p-5">
          <div className="font-display font-700 text-brand-300 text-sm mb-3">⚡ Supabase (secondary)</div>
          <ul className="space-y-1.5 text-sm text-zinc-400">
            <li>→ Auth session management</li>
            <li>→ Real-time status updates</li>
            <li>→ File storage (build artifacts)</li>
            <li>→ Structured logs with RLS</li>
          </ul>
          <div className="text-xs text-zinc-600 mt-3">Relational, real-time, built-in auth, RLS policies</div>
        </div>
      </div>

      <DocCallout type="tip" title="The real learning goal">
        Using both databases teaches you when a flexible NoSQL store is better (MongoDB for
        evolving schemas) vs. when a relational database with security policies is better
        (Supabase for data that users shouldn't be able to cross-access).
      </DocCallout>

      <h2>Step 1 — Create a Supabase project</h2>
      <ol>
        <li>Go to <a href="https://supabase.com" target="_blank" rel="noopener noreferrer" className="text-brand-400">supabase.com</a> and sign up (free)</li>
        <li>Click <strong>New project</strong></li>
        <li>Choose your organization (or create one)</li>
        <li>Set:
          <ul>
            <li><strong>Name:</strong> launchpad</li>
            <li><strong>Database Password:</strong> Choose a strong password and save it</li>
            <li><strong>Region:</strong> Closest to you</li>
          </ul>
        </li>
        <li>Click <strong>Create new project</strong> — takes about 2 minutes</li>
      </ol>

      <h2>Step 2 — Get your API keys</h2>
      <ol>
        <li>In your project dashboard, go to <strong>Settings → API</strong></li>
        <li>You'll see three keys:</li>
      </ol>

      <div className="not-prose my-4 space-y-3">
        {[
          {
            name: 'Project URL',
            example: 'https://abcdefgh.supabase.co',
            use: 'The base URL for all API calls. Use in both frontend and backend.',
            var: 'SUPABASE_URL',
          },
          {
            name: 'anon (public) key',
            example: 'eyJhbGciOiJIUzI1NiIs...',
            use: 'Safe to use in frontend. RLS policies apply — users only see their own data.',
            var: 'SUPABASE_ANON_KEY',
          },
          {
            name: 'service_role (secret) key',
            example: 'eyJhbGciOiJIUzI1NiIs...',
            use: 'Backend only. Bypasses RLS. Never expose to the browser.',
            var: 'SUPABASE_SERVICE_KEY',
          },
        ].map((k) => (
          <div key={k.name} className="p-4 rounded-lg border border-white/8 bg-surface-2">
            <div className="flex items-center justify-between mb-1">
              <span className="font-mono text-xs text-brand-400">{k.var}</span>
              <span className="text-xs text-zinc-600">{k.name}</span>
            </div>
            <div className="text-xs text-zinc-500 mt-1">{k.use}</div>
          </div>
        ))}
      </div>

      <DocCode lang="bash" filename=".env">{`SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
SUPABASE_SERVICE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Also needed in the frontend (NEXT_PUBLIC_ prefix exposes to browser)
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...`}</DocCode>

      <h2>Step 3 — Create the database tables</h2>
      <p>
        Go to <strong>SQL Editor</strong> in your Supabase dashboard and run this SQL:
      </p>
      <DocCode lang="sql" filename="supabase-schema.sql">{`-- Deployment logs table
-- Stores structured logs for each deployment phase
CREATE TABLE deployment_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deployment_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  level TEXT NOT NULL CHECK (level IN ('info', 'warn', 'error', 'success')),
  message TEXT NOT NULL,
  phase TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast lookup by deployment
CREATE INDEX idx_logs_deployment_id ON deployment_logs(deployment_id);

-- Row Level Security: users can only see their own logs
ALTER TABLE deployment_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own logs" ON deployment_logs
  FOR SELECT USING (user_id = auth.uid()::text);

-- Active sessions table
CREATE TABLE active_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id TEXT NOT NULL UNIQUE,
  email TEXT,
  last_seen TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE active_sessions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users see own session" ON active_sessions
  FOR ALL USING (user_id = auth.uid()::text);`}</DocCode>

      <h2>Step 4 — Enable real-time</h2>
      <p>
        Supabase real-time lets the frontend subscribe to database changes. Enable it for the
        deployment_logs table:
      </p>
      <ol>
        <li>Go to <strong>Database → Replication</strong></li>
        <li>Find the <code>deployment_logs</code> table</li>
        <li>Toggle on <strong>Insert</strong> events</li>
      </ol>

      <h2>How we use Supabase in code</h2>
      <DocCode lang="typescript" filename="backend/src/config/supabase.ts">{`import { createClient } from '@supabase/supabase-js';

// Public client — RLS applies (safe for user-scoped operations)
const supabasePublic = createClient(url, anonKey);

// Admin client — bypasses RLS (backend-only)
const supabaseAdmin = createClient(url, serviceKey);

// Example: write a log entry (backend uses admin to write on behalf of user)
await supabaseAdmin.from('deployment_logs').insert({
  deployment_id: 'abc123',
  user_id: userId,
  level: 'info',
  message: 'Docker build started...',
  phase: 'building',
});

// Example: subscribe to new logs (frontend uses public key)
const channel = supabasePublic
  .channel('deployment-logs')
  .on('postgres_changes', {
    event: 'INSERT',
    schema: 'public',
    table: 'deployment_logs',
    filter: \`deployment_id=eq.\${deploymentId}\`,
  }, (payload) => {
    console.log('New log:', payload.new);
  })
  .subscribe();`}</DocCode>

      <h2>Free tier limits</h2>
      <div className="not-prose my-4 grid grid-cols-2 gap-3">
        {[
          { label: 'Database', value: '500 MB' },
          { label: 'Storage', value: '1 GB' },
          { label: 'Auth users', value: '50,000/month' },
          { label: 'Edge Functions', value: '500,000 invocations/month' },
          { label: 'Realtime connections', value: '500 concurrent' },
          { label: 'Bandwidth', value: '5 GB/month' },
        ].map((l) => (
          <div key={l.label} className="p-3 rounded-lg border border-white/6 bg-surface-2">
            <div className="text-xs text-zinc-600">{l.label}</div>
            <div className="text-sm font-medium text-white mt-0.5">{l.value}</div>
          </div>
        ))}
      </div>
    </>
  );
}
