import Link from 'next/link';

export function Footer() {
  return (
    <footer className="border-t border-white/5 py-16 px-6">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-brand-500 to-cyan-400 flex items-center justify-center">
                <span className="text-black font-bold text-xs">L</span>
              </div>
              <span className="font-display font-700 text-white">Launchpad</span>
            </div>
            <p className="text-sm text-zinc-600 leading-relaxed max-w-xs">
              Open-source deployment platform. Learn Docker, AWS and Supabase by building
              something real.
            </p>
          </div>

          {/* Product */}
          <div>
            <h4 className="font-display text-xs font-700 text-zinc-400 uppercase tracking-wider mb-4">
              Product
            </h4>
            <div className="space-y-2.5">
              {[
                { label: 'How it works', href: '/#how-it-works' },
                { label: 'Features', href: '/#features' },
                { label: 'Tech stack', href: '/#tech' },
                { label: 'Dashboard', href: '/dashboard' },
              ].map((l) => (
                <Link key={l.label} href={l.href} className="block text-sm text-zinc-600 hover:text-zinc-300 transition-colors">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Docs */}
          <div>
            <h4 className="font-display text-xs font-700 text-zinc-400 uppercase tracking-wider mb-4">
              Documentation
            </h4>
            <div className="space-y-2.5">
              {[
                { label: 'Getting started', href: '/docs/getting-started' },
                { label: 'Docker guide', href: '/docs/docker' },
                { label: 'AWS setup', href: '/docs/aws' },
                { label: 'Supabase', href: '/docs/supabase' },
                { label: 'Architecture', href: '/docs/architecture' },
              ].map((l) => (
                <Link key={l.label} href={l.href} className="block text-sm text-zinc-600 hover:text-zinc-300 transition-colors">
                  {l.label}
                </Link>
              ))}
            </div>
          </div>

          {/* Open source */}
          <div>
            <h4 className="font-display text-xs font-700 text-zinc-400 uppercase tracking-wider mb-4">
              Open Source
            </h4>
            <div className="space-y-2.5">
              {[
                { label: 'GitHub', href: 'https://github.com/yourusername/launchpad' },
                { label: 'MIT License', href: '/license' },
                { label: 'Contributing', href: '/contributing' },
              ].map((l) => (
                <a key={l.label} href={l.href} className="block text-sm text-zinc-600 hover:text-zinc-300 transition-colors">
                  {l.label}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-zinc-700">
            © {new Date().getFullYear()} Launchpad. MIT License.
          </p>
          <p className="text-xs text-zinc-700">
            Built to learn Docker · AWS · Supabase
          </p>
        </div>
      </div>
    </footer>
  );
}
