'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { DOC_NAV } from '@/lib/docsNav';

export function DocsSidebar() {
  const pathname = usePathname();

  return (
    <nav>
      <div className="space-y-6">
        {DOC_NAV.map((category, catIndex) => (
          <motion.div
            key={category.title}
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: catIndex * 0.05 }}
          >
            {/* Category header */}
            <div className="flex items-center gap-2 px-3 mb-1.5">
              <span className="text-sm">{category.icon}</span>
              <span className="text-xs font-display font-700 text-zinc-500 uppercase tracking-wider">
                {category.title}
              </span>
            </div>

            {/* Section links */}
            <div className="space-y-0.5">
              {category.sections.map((section) => {
                const isActive = pathname === section.href;
                return (
                  <Link
                    key={section.id}
                    href={section.href}
                    className={`docs-link ${isActive ? 'active' : ''}`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="active-docs-indicator"
                        className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-brand-500 rounded-full"
                      />
                    )}
                    {section.title}
                  </Link>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>

      {/* Footer links */}
      <div className="mt-8 pt-6 border-t border-white/5 px-3 space-y-2">
        <a
          href="https://github.com/yourusername/launchpad"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
        >
          <span>⭐</span> Star on GitHub
        </a>
        <a
          href="https://github.com/yourusername/launchpad/issues"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-2 text-xs text-zinc-600 hover:text-zinc-400 transition-colors"
        >
          <span>🐛</span> Report an issue
        </a>
      </div>
    </nav>
  );
}
