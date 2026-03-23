'use client';

interface DocCalloutProps {
  type: 'info' | 'warning' | 'danger' | 'success' | 'tip';
  title?: string;
  children: React.ReactNode;
}

const STYLES = {
  info:    { border: 'border-blue-500/30',    bg: 'bg-blue-500/5',    icon: 'ℹ️',  text: 'text-blue-300' },
  warning: { border: 'border-yellow-500/30',  bg: 'bg-yellow-500/5',  icon: '⚠️',  text: 'text-yellow-300' },
  danger:  { border: 'border-red-500/30',     bg: 'bg-red-500/5',     icon: '🚫',  text: 'text-red-300' },
  success: { border: 'border-green-500/30',   bg: 'bg-green-500/5',   icon: '✅',  text: 'text-green-300' },
  tip:     { border: 'border-brand-500/30',   bg: 'bg-brand-500/5',   icon: '💡',  text: 'text-brand-300' },
};

export function DocCallout({ type, title, children }: DocCalloutProps) {
  const s = STYLES[type];
  return (
    <div className={`not-prose my-6 rounded-xl border p-5 ${s.border} ${s.bg}`}>
      <div className={`flex items-center gap-2 font-display text-sm font-700 mb-2 ${s.text}`}>
        <span>{s.icon}</span>
        <span>{title || type.charAt(0).toUpperCase() + type.slice(1)}</span>
      </div>
      <div className="text-sm text-zinc-400 leading-relaxed">{children}</div>
    </div>
  );
}
