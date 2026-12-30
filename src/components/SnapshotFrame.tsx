import {useEffect, useState} from 'react';
import {AlertTriangle, Code2, Eye, RotateCw} from 'lucide-react';
import type {ArchiveSnapshot, DevicePreset} from '../types/archive';

interface SnapshotFrameProps {
  snapshot: ArchiveSnapshot;
  pagePath: string;
  onPageChange: (nextPath: string) => void;
  device: DevicePreset;
  heightClass?: string;
  viewMode?: 'live' | 'source';
  onViewModeChange?: (mode: 'live' | 'source') => void;
  compact?: boolean;
}

interface SourceResponse {
  path: string;
  size: number;
  content: string;
}

export function SnapshotFrame({
  snapshot,
  pagePath,
  onPageChange,
  device,
  heightClass = 'h-[72vh] min-h-[540px]',
  viewMode = 'live',
  onViewModeChange,
  compact = false,
}: SnapshotFrameProps) {
  const [reloadNonce, setReloadNonce] = useState(0);
  const [activeTitle, setActiveTitle] = useState(snapshot.pageTitle);
  const [sourceState, setSourceState] = useState<{
    loading: boolean;
    error: string | null;
    data: SourceResponse | null;
  }>({loading: false, error: null, data: null});

  useEffect(() => {
    setActiveTitle(snapshot.pageTitle);
  }, [snapshot.id, snapshot.pageTitle]);

  // Listen for internal link navigation inside the isolated snapshot iframe
  useEffect(() => {
    const onMessage = (ev: MessageEvent) => {
      if (ev.origin !== window.location.origin) return;
      const msg = ev.data as {
        type?: string;
        snapshotId?: string;
        pagePath?: string;
        title?: string;
      };
      if (
        msg &&
        msg.type === 'bgs-archive-page' &&
        msg.snapshotId === snapshot.id &&
        typeof msg.pagePath === 'string'
      ) {
        if (msg.title) setActiveTitle(msg.title);
        if (msg.pagePath !== pagePath) {
          onPageChange(msg.pagePath);
        }
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [snapshot.id, pagePath, onPageChange]);

  // Load unmodified raw HTML when user switches to source mode
  useEffect(() => {
    if (viewMode !== 'source') return;
    let cancelled = false;
    setSourceState({loading: true, error: null, data: null});
    const encodedPath = pagePath.split('/').map(encodeURIComponent).join('/');
    const sourceUrl = import.meta.env.MODE === 'pages'
      ? `${import.meta.env.BASE_URL}api/archive/source/${snapshot.id}/${encodedPath}.json`
      : `/api/archive/source/${encodeURIComponent(snapshot.id)}?path=${encodeURIComponent(pagePath)}`;
    fetch(sourceUrl)
      .then(async (res) => {
        if (!res.ok) {
          const payload = (await res.json().catch(() => ({}))) as {error?: string};
          throw new Error(payload.error || '原本の読み込みに失敗しました');
        }
        return (await res.json()) as SourceResponse;
      })
      .then((data) => {
        if (!cancelled) setSourceState({loading: false, error: null, data});
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setSourceState({loading: false, error: err.message, data: null});
        }
      });
    return () => {
      cancelled = true;
    };
  }, [snapshot.id, pagePath, viewMode]);

  const encodedPath = pagePath
    .split('/')
    .map((seg) => encodeURIComponent(seg))
    .join('/');
  const iframeSrc = `${import.meta.env.BASE_URL}archive-site/${snapshot.id}/${encodedPath}?r=${reloadNonce}`;

  const missingOnCurrentPage = snapshot.missingAssets.filter(
    (m) => m.page === pagePath,
  );

  const frameWidthClass =
    device === 'mobile'
      ? 'w-[390px] max-w-full rounded-[28px] border-[10px] border-[#2b2118] shadow-xl'
      : device === 'tablet'
        ? 'w-[768px] max-w-full rounded-[14px] border-[6px] border-[#382b1e] shadow-lg'
        : 'w-full border border-[var(--border-strong)]';

  return (
    <div className="flex flex-col">
      {/* Subtle archival browser bar belonging to the outer frame, NOT inside the restored site */}
      <div className="flex flex-wrap items-center justify-between gap-2 border border-b-0 border-[var(--border-strong)] bg-[var(--paper-2)] px-3 py-2 text-xs text-[var(--ink-soft)]">
        <div className="flex min-w-0 items-center gap-2">
          <span className="font-mono-archive shrink-0 text-[var(--bordeaux)]">
            {snapshot.id}
          </span>
          <span aria-hidden="true" className="text-[var(--muted)]">
            /
          </span>
          <span className="truncate font-mono-archive text-[var(--ink)]" title={activeTitle}>
            {pagePath}
          </span>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {onViewModeChange && !compact && (
            <div className="flex items-center border border-[var(--border)] bg-[var(--paper)]">
              <button
                type="button"
                onClick={() => onViewModeChange('live')}
                className={`flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap px-2.5 py-1 text-xs transition-colors ${
                  viewMode === 'live'
                    ? 'bg-[var(--ink)] text-[var(--paper)]'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                閲覧
              </button>
              <button
                type="button"
                onClick={() => onViewModeChange('source')}
                className={`flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap px-2.5 py-1 text-xs transition-colors ${
                  viewMode === 'source'
                    ? 'bg-[var(--ink)] text-[var(--paper)]'
                    : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
                }`}
              >
                <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
                原本HTML
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setReloadNonce((n) => n + 1)}
            title="ページを再読込してアニメーションやローディング画面を再生"
            className="flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap border border-[var(--border)] bg-[var(--paper)] px-2.5 py-1 text-xs text-[var(--ink-soft)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--ink)]"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            {compact ? '' : '再読込'}
          </button>
        </div>
      </div>

      {missingOnCurrentPage.length > 0 && (
        <div className="flex items-start gap-2 border-x border-[var(--border-strong)] bg-[#3a2417] px-3 py-2 text-xs text-[#f5edd8]">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#d8b464]" aria-hidden="true" />
          <p className="leading-relaxed">
            歴史的欠落記録：このページが参照する{' '}
            <span className="font-mono-archive underline">
              {missingOnCurrentPage.map((m) => m.ref).join(', ')}
            </span>{' '}
            はコミット内に存在しません。AIや他版の素材で補完せず、欠落状態のまま保存しています。
          </p>
        </div>
      )}

      {/* Stage area: restored site inside iframe receives ZERO outer CSS */}
      <div
        className={`flex w-full justify-center overflow-x-auto border border-[var(--border-strong)] bg-[#2b231b] ${
          device === 'desktop' ? 'p-0' : 'p-4 sm:p-6'
        }`}
      >
        {viewMode === 'source' ? (
          <div className={`w-full overflow-auto bg-[#16110c] text-[#ece2cf] ${heightClass}`}>
            {sourceState.loading && (
              <div className="p-6 text-sm text-[#c7b28a]">原本ソースを読み込み中...</div>
            )}
            {sourceState.error && (
              <div className="p-6 text-sm text-[#e8a598]">{sourceState.error}</div>
            )}
            {sourceState.data && (
              <pre className="whitespace-pre-wrap break-all p-5 font-mono text-xs leading-relaxed">
                {sourceState.data.content}
              </pre>
            )}
          </div>
        ) : (
          <div className={`overflow-hidden bg-white transition-transform duration-200 ${frameWidthClass}`}>
            {device === 'mobile' && (
              <div className="flex h-5 items-center justify-center bg-[#2b2118]">
                <span className="h-1.5 w-14 rounded-full bg-[#4a3b2c]" />
              </div>
            )}
            <iframe
              key={`${snapshot.id}-${pagePath}-${reloadNonce}`}
              src={iframeSrc}
              title={`${snapshot.id} ${pagePath}`}
              sandbox="allow-scripts allow-same-origin allow-forms"
              className={`block w-full bg-white ${heightClass}`}
            />
          </div>
        )}
      </div>
    </div>
  );
}
