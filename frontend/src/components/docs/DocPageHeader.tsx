interface DocPageHeaderProps {
  badge?: string;
  title: string;
  description?: string;
}

/**
 * DocPageHeader — reusable header for documentation pages.
 * Usage:
 *   <DocPageHeader badge="Getting Started" title="What is Launchpad?" description="..." />
 */
export function DocPageHeader({ badge, title, description }: DocPageHeaderProps) {
  return (
    <div className="not-prose mb-10">
      {badge && (
        <div className="badge badge-brand mb-4">{badge}</div>
      )}
      <h1 className="font-display text-4xl font-800 text-white tracking-tight mb-4">
        {title}
      </h1>
      {description && (
        <p className="text-zinc-400 text-lg leading-relaxed">{description}</p>
      )}
    </div>
  );
}
