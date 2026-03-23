import { DocsSidebar } from '@/components/docs/DocsSidebar';
import { DocsNavbar } from '@/components/docs/DocsNavbar';

export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-[#09090b]">
      <DocsNavbar />
      <div className="max-w-7xl mx-auto flex pt-16">
        {/* Sidebar */}
        <aside className="hidden lg:block w-64 xl:w-72 shrink-0 sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto py-8 px-4 border-r border-white/5">
          <DocsSidebar />
        </aside>

        {/* Content */}
        <main className="flex-1 min-w-0 py-12 px-6 lg:px-12 xl:px-16">
          <article className="prose prose-docs max-w-3xl">
            {children}
          </article>
        </main>
      </div>
    </div>
  );
}
