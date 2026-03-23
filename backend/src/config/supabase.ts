import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { logger } from '../utils/logger';

/**
 * Supabase client instances.
 *
 * WHY TWO CLIENTS?
 * - `supabasePublic`  — uses the anon key. Safe to use server-side for
 *   operations where RLS (Row Level Security) should apply. Also the
 *   key you'd use on the frontend.
 *
 * - `supabaseAdmin`   — uses the service_role key. BYPASSES RLS.
 *   Use only in trusted backend code (never expose to the browser).
 *   Needed for admin tasks like creating users programmatically.
 *
 * HOW WE USE SUPABASE IN LAUNCHPAD:
 * 1. Auth session management — track active user sessions
 * 2. Real-time subscriptions — listen for deployment status changes
 * 3. Deployment logs table — structured log storage with RLS
 * 4. File storage — store build artifacts (alternative to S3 for small files)
 */

let supabasePublic: SupabaseClient | null = null;
let supabaseAdmin: SupabaseClient | null = null;

export async function connectSupabase(): Promise<void> {
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_KEY;

  if (!url || !anonKey || !serviceKey) {
    throw new Error(
      'Missing Supabase environment variables: SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_KEY'
    );
  }

  supabasePublic = createClient(url, anonKey, {
    auth: {
      autoRefreshToken: true,
      persistSession: false, // Server-side: don't persist sessions locally
    },
  });

  supabaseAdmin = createClient(url, serviceKey, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  // Test connection by fetching server time
  const { error } = await supabaseAdmin
    .from('_supabase_migrations')
    .select('*')
    .limit(1);

  // This query will fail if no tables exist yet — that's fine
  // We just need to confirm the credentials work
  if (error && error.code !== '42P01') {
    logger.warn('Supabase connection test warning (may be ok if DB is fresh):', error.message);
  }
}

/** Use this for regular user-scoped operations (RLS applies) */
export function getSupabasePublic(): SupabaseClient {
  if (!supabasePublic) throw new Error('Supabase not initialized. Call connectSupabase() first.');
  return supabasePublic;
}

/** Use this for admin operations only (RLS bypassed) */
export function getSupabaseAdmin(): SupabaseClient {
  if (!supabaseAdmin) throw new Error('Supabase admin not initialized. Call connectSupabase() first.');
  return supabaseAdmin;
}
