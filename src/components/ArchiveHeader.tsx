import type {ArchiveView} from '../types/archive';

interface ArchiveHeaderProps {
  activeView: ArchiveView;
  onSelectView: (view: ArchiveView) => void;
  onQuickCompare: () => void;
}

const NAV_ITEMS: Array<{id: ArchiveView; label: string}> = [
  {id: 'timeline', label: '年表・閲覧'},
  {id: 'compare', label: '左右比較'},
  {id: 'evolution', label: '変遷の記録'},
  {id: 'reflections', label: '運営者回想'},
];

export function ArchiveHeader({
  activeView,
  onSelectView,
  onQuickCompare,
}: ArchiveHeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-strong)] bg-[var(--paper)]/95 backdrop-blur-sm">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:gap-8 sm:px-6">
        <button
          type="button"
          onClick={() => onSelectView('timeline')}
          className="font-display shrink-0 cursor-pointer whitespace-nowrap text-lg font-semibold tracking-tight text-[var(--ink)] transition-opacity hover:opacity-75 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--bordeaux)] sm:text-xl"
        >
          BGS Chronicles <span className="italic font-normal">Archive</span>
        </button>

        <nav
          aria-label="アーカイブ表示切替"
          className="hidden items-center gap-6 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectView(item.id)}
                className={`relative shrink-0 cursor-pointer whitespace-nowrap py-1 text-sm transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--bordeaux)] ${
                  active
                    ? 'font-semibold text-[var(--bordeaux)]'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-0.5 h-[1.5px] bg-[var(--bordeaux)]"
                  />
                )}
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-3">
          <button
            type="button"
            onClick={onQuickCompare}
            className="shrink-0 cursor-pointer whitespace-nowrap border border-[var(--bordeaux)] bg-[var(--bordeaux)] px-3.5 py-2 text-xs font-medium text-[var(--paper)] transition-colors hover:bg-[var(--bordeaux-2)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--bordeaux)] sm:px-4"
          >
            最初と最新を比較
          </button>
        </div>
      </div>

      {/* Mobile navigation row inside header only on small screens */}
      <nav
        aria-label="アーカイブ表示切替（モバイル）"
        className="flex items-center gap-1 overflow-x-auto border-t border-[var(--border)] px-3 py-1.5 md:hidden"
      >
        {NAV_ITEMS.map((item) => {
          const active = activeView === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectView(item.id)}
              className={`shrink-0 cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs transition-colors ${
                active
                  ? 'bg-[var(--paper-3)] font-semibold text-[var(--bordeaux)]'
                  : 'text-[var(--ink-soft)]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
}
