'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '@/hooks/useAuthStore';
import { reposApi, deploymentsApi } from '@/lib/api';
import type { Repository } from '@/types';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { io } from 'socket.io-client';

type Step = 'select-repo' | 'configure' | 'deploying' | 'done';

export default function DeployPage() {
  const { user, isAuthenticated, isLoading } = useAuthStore();
  const router = useRouter();

  const [step, setStep] = useState<Step>('select-repo');
  const [repos, setRepos] = useState<Repository[]>([]);
  const [loadingRepos, setLoadingRepos] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedRepo, setSelectedRepo] = useState<Repository | null>(null);
  const [branch, setBranch] = useState('main');
  const [port, setPort] = useState(3000);
  const [useOwnAws, setUseOwnAws] = useState(false);
  const [deploymentId, setDeploymentId] = useState<string | null>(null);
  const [logs, setLogs] = useState<Array<{ level: string; message: string }>>([]);
  const [status, setStatus] = useState('queued');
  const [liveUrl, setLiveUrl] = useState<string | null>(null);
  const [deploying, setDeploying] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) router.replace('/');
  }, [isLoading, isAuthenticated, router]);

  useEffect(() => {
    if (isAuthenticated && user?.githubConnected) {
      reposApi.listRepos()
        .then((d) => setRepos(d.repos))
        .catch(console.error)
        .finally(() => setLoadingRepos(false));
    } else {
      setLoadingRepos(false);
    }
  }, [isAuthenticated, user]);

  // Connect to WebSocket when deployment starts
  useEffect(() => {
    if (!deploymentId) return;

    const socket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000');
    socket.emit('subscribe:deployment', deploymentId);

    socket.on('log', (log: any) => {
      setLogs((prev) => [...prev, log]);
    });
    socket.on('status', (s: string) => setStatus(s));
    socket.on('success', (url: string) => {
      setLiveUrl(url);
      setStatus('running');
      setStep('done');
    });
    socket.on('error', (msg: string) => {
      setLogs((prev) => [...prev, { level: 'error', message: msg }]);
      setStatus('failed');
    });

    return () => { socket.disconnect(); };
  }, [deploymentId]);

  const handleDeploy = async () => {
    if (!selectedRepo) return;
    setDeploying(true);
    try {
      const result = await deploymentsApi.trigger({
        repoFullName: selectedRepo.fullName,
        repoBranch: branch,
        repoUrl: selectedRepo.cloneUrl,
        useOwnAws,
        port,
      });
      setDeploymentId(result.deploymentId);
      setStep('deploying');
    } catch (err: any) {
      alert(err.response?.data?.error || 'Deployment failed to start');
    } finally {
      setDeploying(false);
    }
  };

  const filteredRepos = repos.filter((r) =>
    r.fullName.toLowerCase().includes(search.toLowerCase())
  );

  const LOG_COLORS: Record<string, string> = {
    info: 'text-zinc-400',
    success: 'text-brand-400',
    error: 'text-red-400',
    warn: 'text-yellow-400',
  };

  return (
    <div className="min-h-screen bg-[#09090b] text-white">
      <header className="border-b border-white/5 px-6 h-14 flex items-center gap-4">
        <Link href="/dashboard" className="text-zinc-500 hover:text-white transition-colors text-sm">
          ← Dashboard
        </Link>
        <span className="text-zinc-700">/</span>
        <span className="text-sm font-medium">New deployment</span>
      </header>

      <div className="max-w-2xl mx-auto px-6 py-12">
        <AnimatePresence mode="wait">

          {/* Step 1: Select repo */}
          {step === 'select-repo' && (
            <motion.div key="select" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
              <h1 className="font-display text-2xl font-800 mb-2">Select a repository</h1>
              <p className="text-zinc-500 text-sm mb-6">Choose the GitHub repo you want to deploy.</p>

              {!user?.githubConnected ? (
                <div className="p-6 rounded-xl border border-yellow-500/20 bg-yellow-500/5 text-center">
                  <p className="text-sm text-zinc-400 mb-4">Connect GitHub to access your repositories.</p>
                  <a href={`${process.env.NEXT_PUBLIC_API_URL}/auth/github/connect`}
                    className="px-4 py-2 bg-brand-500 text-black font-display font-700 text-sm rounded-lg">
                    Connect GitHub
                  </a>
                </div>
              ) : (
                <>
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search repositories..."
                    className="w-full bg-surface-2 border border-white/10 rounded-xl px-4 py-3 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-brand-500/50 mb-4"
                  />
                  {loadingRepos ? (
                    <div className="space-y-2">{[1,2,3,4].map(i => <div key={i} className="h-14 shimmer rounded-xl" />)}</div>
                  ) : (
                    <div className="space-y-2 max-h-96 overflow-y-auto">
                      {filteredRepos.map((repo) => (
                        <button
                          key={repo.id}
                          onClick={() => { setSelectedRepo(repo); setBranch(repo.defaultBranch); setStep('configure'); }}
                          className="w-full text-left p-4 rounded-xl border border-white/8 bg-surface-2 hover:border-brand-500/30 hover:bg-brand-500/5 transition-all"
                        >
                          <div className="flex items-center justify-between">
                            <div>
                              <div className="text-sm font-medium text-white">{repo.name}</div>
                              <div className="text-xs text-zinc-600 mt-0.5">{repo.description || repo.language || 'No description'}</div>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-zinc-600">
                              {repo.isPrivate && <span className="px-1.5 py-0.5 rounded border border-white/10">Private</span>}
                              <span>{repo.language}</span>
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </motion.div>
          )}

          {/* Step 2: Configure */}
          {step === 'configure' && selectedRepo && (
            <motion.div key="configure" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -16 }}>
              <button onClick={() => setStep('select-repo')} className="text-zinc-500 hover:text-white text-sm mb-6 flex items-center gap-1">← Back</button>
              <h1 className="font-display text-2xl font-800 mb-1">Configure deployment</h1>
              <p className="text-zinc-500 text-sm mb-8">{selectedRepo.fullName}</p>

              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-2">Branch</label>
                  <input value={branch} onChange={(e) => setBranch(e.target.value)}
                    className="w-full bg-surface-2 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-500/50" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-400 mb-2">Port your app listens on</label>
                  <input type="number" value={port} onChange={(e) => setPort(Number(e.target.value))}
                    className="w-full bg-surface-2 border border-white/10 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-brand-500/50" />
                </div>
                <div className="flex items-center justify-between p-4 rounded-xl border border-white/8 bg-surface-2">
                  <div>
                    <div className="text-sm font-medium text-white">Use my own AWS account</div>
                    <div className="text-xs text-zinc-600 mt-0.5">Requires AWS credentials in your profile settings</div>
                  </div>
                  <button onClick={() => setUseOwnAws(!useOwnAws)}
                    className={`w-10 h-6 rounded-full transition-colors ${useOwnAws ? 'bg-brand-500' : 'bg-surface-4'}`}>
                    <div className={`w-4 h-4 rounded-full bg-white transition-transform mx-1 ${useOwnAws ? 'translate-x-4' : 'translate-x-0'}`} />
                  </button>
                </div>
              </div>

              <button
                onClick={handleDeploy}
                disabled={deploying}
                className="w-full mt-8 py-4 bg-brand-500 hover:bg-brand-400 disabled:opacity-50 text-black font-display font-700 rounded-xl transition-all"
              >
                {deploying ? 'Starting...' : '⚡ Deploy now'}
              </button>
            </motion.div>
          )}

          {/* Step 3: Deploying */}
          {(step === 'deploying' || step === 'done') && (
            <motion.div key="deploying" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-center gap-3 mb-6">
                <div className={`w-3 h-3 rounded-full ${status === 'running' ? 'bg-green-400' : status === 'failed' ? 'bg-red-400' : 'bg-yellow-400 animate-pulse'}`} />
                <h1 className="font-display text-2xl font-800 capitalize">{status === 'running' ? 'Deployed!' : status}</h1>
              </div>

              {liveUrl && (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                  className="p-5 rounded-xl border border-brand-500/30 bg-brand-500/5 mb-6">
                  <div className="text-xs text-zinc-500 mb-1">Your app is live at</div>
                  <a href={liveUrl} target="_blank" rel="noopener noreferrer"
                    className="text-brand-400 font-mono text-sm hover:underline break-all">{liveUrl}</a>
                </motion.div>
              )}

              <div className="terminal">
                <div className="terminal-header">
                  <div className="terminal-dot bg-[#ff5f57]" />
                  <div className="terminal-dot bg-[#febc2e]" />
                  <div className="terminal-dot bg-[#28c840]" />
                  <span className="ml-3 text-zinc-500 text-xs">deployment logs</span>
                </div>
                <div className="p-4 space-y-1 max-h-80 overflow-y-auto font-mono text-xs">
                  {logs.map((log, i) => (
                    <div key={i} className={LOG_COLORS[log.level] || 'text-zinc-400'}>
                      {log.message}
                    </div>
                  ))}
                  {status !== 'running' && status !== 'failed' && (
                    <motion.div animate={{ opacity: [1, 0] }} transition={{ duration: 0.8, repeat: Infinity }}
                      className="inline-block w-2 h-3 bg-brand-400 mt-1" />
                  )}
                </div>
              </div>

              {step === 'done' && (
                <Link href="/dashboard" className="block mt-6 text-center text-sm text-zinc-500 hover:text-white transition-colors">
                  ← Back to dashboard
                </Link>
              )}
            </motion.div>
          )}

        </AnimatePresence>
      </div>
    </div>
  );
}
