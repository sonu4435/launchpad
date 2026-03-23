'use client';

import { useState } from 'react';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';

interface DocCodeProps {
  children: string;
  lang?: string;
  filename?: string;
  showLineNumbers?: boolean;
}

export function DocCode({ children, lang = 'bash', filename, showLineNumbers = false }: DocCodeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(children.trim());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="not-prose my-5 rounded-xl border border-white/8 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 bg-surface-2 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="flex gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full bg-red-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-yellow-500/60" />
            <div className="w-2.5 h-2.5 rounded-full bg-green-500/60" />
          </div>
          {filename && (
            <span className="text-xs text-zinc-500 font-mono">{filename}</span>
          )}
          {!filename && (
            <span className="text-xs text-zinc-600 font-mono uppercase">{lang}</span>
          )}
        </div>
        <button
          onClick={handleCopy}
          className="text-xs text-zinc-600 hover:text-zinc-300 transition-colors px-2 py-1 rounded"
        >
          {copied ? '✓ Copied' : 'Copy'}
        </button>
      </div>

      {/* Code */}
      <SyntaxHighlighter
        language={lang}
        style={vscDarkPlus}
        showLineNumbers={showLineNumbers}
        customStyle={{
          margin: 0,
          padding: '1.25rem 1.5rem',
          background: '#0f0f12',
          fontSize: '0.83rem',
          lineHeight: '1.7',
        }}
        codeTagProps={{
          style: { fontFamily: 'var(--font-jetbrains-mono), monospace' },
        }}
      >
        {children.trim()}
      </SyntaxHighlighter>
    </div>
  );
}
