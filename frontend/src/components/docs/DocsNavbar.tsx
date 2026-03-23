import Link from 'next/link';

export function DocsNavbar() {
  return (
    <header className="fixed top-0 inset-x-0 z-50 h-16 bg-[#09090b]/90 backdrop-blur-xl border-b border-white/5 flex items-center px-6">
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-cyan-400 flex items-center justify-center">
              <span className="text-black font-bold text-xs">L</span>
            </div>
            <span className="font-display font-700 text-white text-sm">Launchpad</span>
          </Link>
          <span className="text-zinc-700">/</span>
          <span className="text-sm text-zinc-400 font-medium">Documentation</span>
        </div>
        <div className="flex items-center gap-4">
          <Link href="/" className="text-sm text-zinc-500 hover:text-zinc-300 transition-colors">
            ← Back to home
          </Link>
          <Link
            href="/dashboard"
            className="text-sm px-4 py-1.5 bg-brand-500/10 text-brand-400 border border-brand-500/20 rounded-lg hover:bg-brand-500/20 transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </div>
    </header>
  );
}
