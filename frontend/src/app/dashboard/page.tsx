'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuthStore } from '@/hooks/useAuthStore';
import { deploymentsApi } from '@/lib/api';
import type { Deployment } from '@/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function DashboardPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const [deployments, setDeployments] = useState<Deployment[]>([]);
  const [loadingDeps, setLoadingDeps] = useState(true);
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace('/');
    }
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated) {
      deploymentsApi.list()
        .then((d) => setDeployments(d.deployments))
        .catch(console.error)
        .finally(() => setLoadingDeps(false));
    }
  }, [isAuthenticated]);

  if (isLoading) return <DashboardSkeleton />;
  if (!isAuthenticated) return null;

  const STATUS_COLORS: Record<string, string> = {
    running: 'status-running',
    failed: 'status-failed',
    building: 'status-building',
    queued: 'status-queued',
    stopped: 'status-queued',
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      {/* Navbar */}
      <header className="border-b border-white/5 px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-md bg-gradient-to-br from-brand-500 to-cyan-400 flex items-center justify-center">
            <span className="text-black font-bold text-xs">L</span>
          </div>
          <span className="font-display font-700 text-sm">Launchpad</span>
        </Link>
        <div className="flex items-center gap-4">
          {!user?.githubConnected && (
            <a
              href={`${process.env.NEXT_PUBLIC_API_URL}/auth/github/connect`}
              className="text-xs px-3 py-1.5 bg-brand-500/10 border border-brand-500/20 text-brand-400 rounded-lg hover:bg-brand-500/20 transition-colors"
            >
              Connect GitHub →
            </a>
          )}
          <div className="flex items-center gap-2">
            {user?.avatarUrl && (
              <img src={user.avatarUrl} alt="" className="w-7 h-7 rounded-full" />
            )}
            <span className="text-sm text-zinc-400">{user?.name}</span>
          </div>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Welcome */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10"
        >
          <h1 className="font-display text-3xl font-800 text-white mb-1">
            Welcome back{user?.name ? `, ${user.name.split(' ')[0]}` : ''}
          </h1>
          <p className="text-zinc-500 text-sm">
            {deployments.length === 0
              ? 'No deployments yet. Deploy your first project.'
              : `${deployments.length} deployment${deployments.length === 1 ? '' : 's'}`}
          </p>
        </motion.div>

        {/* Quick action */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Link
            href="/deploy"
            className="inline-flex items-center gap-2 px-6 py-3 bg-brand-500 hover:bg-brand-400 text-black font-display font-700 text-sm rounded-xl transition-all duration-200 shadow-lg shadow-brand-500/20"
          >
            <span>⚡</span>
            New deployment
          </Link>
        </motion.div>

        {/* GitHub not connected warning */}
        {!user?.githubConnected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.15 }}
            className="mb-6 p-4 rounded-xl border border-yellow-500/20 bg-yellow-500/5"
          >
            <div className="text-sm text-yellow-300 font-medium mb-1">⚠️ GitHub not connected</div>
            <p className="text-xs text-zinc-500">
              Connect your GitHub account to access repositories and deploy projects.{' '}
              <a href={`${process.env.NEXT_PUBLIC_API_URL}/auth/github/connect`} className="text-brand-400 hover:underline">
                Connect now →
              </a>
            </p>
          </motion.div>
        )}

        {/* Deployments list */}
        <div>
          <h2 className="font-display text-sm font-700 text-zinc-400 uppercase tracking-wider mb-4">
            Recent deployments
          </h2>

          {loadingDeps ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 rounded-xl shimmer" />
              ))}
            </div>
          ) : deployments.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="py-16 text-center rounded-2xl border border-dashed border-white/8"
            >
              <div className="text-4xl mb-4">🚀</div>
              <p className="text-zinc-500 text-sm mb-4">No deployments yet</p>
              <Link href="/deploy" className="text-brand-400 text-sm hover:underline">
                Deploy your first project →
              </Link>
            </motion.div>
          ) : (
            <div className="space-y-3">
              {deployments.map((dep, i) => (
                <motion.div
                  key={dep._id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card-glow p-4 flex items-center justify-between"
                >
                  <div className="flex items-center gap-4">
                    <span className={`status-dot ${STATUS_COLORS[dep.status] || 'status-queued'}`} />
                    <div>
                      <div className="text-sm font-medium text-white">{dep.repoFullName}</div>
                      <div className="text-xs text-zinc-600 mt-0.5">
                        {dep.repoBranch} · {new Date(dep.createdAt).toLocaleDateString()}
                        {dep.buildDurationMs && ` · ${Math.round(dep.buildDurationMs / 1000)}s`}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs text-zinc-500 capitalize">{dep.status}</span>
                    {dep.liveUrl && (
                      <a
                        href={dep.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs text-brand-400 hover:text-brand-300 transition-colors"
                      >
                        Visit →
                      </a>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="min-h-screen bg-[#09090b] p-12 max-w-5xl mx-auto">
      <div className="h-8 w-48 shimmer rounded-lg mb-4" />
      <div className="h-4 w-32 shimmer rounded mb-10" />
      <div className="space-y-3">
        {[1, 2, 3].map((i) => <div key={i} className="h-16 shimmer rounded-xl" />)}
      </div>
    </div>
  );
}
