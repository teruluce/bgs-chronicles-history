import {useEffect, useMemo, useState} from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Monitor,
  PanelRightClose,
  PanelRightOpen,
  Smartphone,
  Tablet,
} from 'lucide-react';
import {
  CURATOR_NOTES,
  FEATURE_LABELS,
  formatBytes,
  formatDateJstShort,
} from '../data/curatorNotes';
import type {
  ArchiveSnapshot,
  DevicePreset,
  ReflectionEntry,
} from '../types/archive';
import {SnapshotFrame} from './SnapshotFrame';

interface TimelineBrowserProps {
  catalog: ArchiveSnapshot[];
  selectedId: string;
  onSelectId: (id: string) => void;
  pagePath: string;
  onPageChange: (nextPath: string) => void;
  device: DevicePreset;
  onDeviceChange: (device: DevicePreset) => void;
  reflection?: ReflectionEntry;
  onSaveReflection: (id: string, note: string, highlights: string) => Promise<void>;
  onCompareWithLatest: (id: string) => void;
}

type TimelineFilter = 'all' | 'requested' | 'discovered';

export function TimelineBrowser({
  catalog,
  selectedId,
  onSelectId,
  pagePath,
  onPageChange,
  device,
  onDeviceChange,
  reflection,
  onSaveReflection,
  onCompareWithLatest,
}: TimelineBrowserProps) {
  const [filter, setFilter] = useState<TimelineFilter>('all');
  const [viewMode, setViewMode] = useState<'live' | 'source'>('live');
  const [panelOpen, setPanelOpen] = useState(true);
  const [copiedSha, setCopiedSha] = useState(false);
  const [noteDraft, setNoteDraft] = useState(reflection?.note ?? '');
  const [highlightsDraft, setHighlightsDraft] = useState(
    reflection?.highlights ?? '',
  );
  const [saving, setSaving] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);

  const selectedIndex = Math.max(
    0,
    catalog.findIndex((c) => c.id === selectedId),
  );
  const snapshot = catalog[selectedIndex] || catalog[0];
  const note = snapshot ? CURATOR_NOTES[snapshot.id] : undefined;

  useEffect(() => {
    setNoteDraft(reflection?.note ?? '');
    setHighlightsDraft(reflection?.highlights ?? '');
    setSavedAt(null);
  }, [selectedId, reflection?.note, reflection?.highlights]);

  const filteredCatalog = useMemo(() => {
    if (filter === 'all') return catalog;
    return catalog.filter((item) => CURATOR_NOTES[item.id]?.origin === filter);
  }, [catalog, filter]);

  if (!snapshot) return null;

  const handleCopySha = async () => {
    try {
      await navigator.clipboard.writeText(snapshot.sha);
      setCopiedSha(true);
      setTimeout(() => setCopiedSha(false), 1800);
    } catch {
      // Clipboard unavailable in restricted frame; silent fallback
    }
  };

  const handleSaveNote = async () => {
    setSaving(true);
    try {
      await onSaveReflection(snapshot.id, noteDraft, highlightsDraft);
      setSavedAt(new Date().toLocaleTimeString('ja-JP', {hour: '2-digit', minute: '2-digit'}));
    } finally {
      setSaving(false);
    }
  };

  const prevSnap = selectedIndex > 0 ? catalog[selectedIndex - 1] : null;
  const nextSnap =
    selectedIndex < catalog.length - 1 ? catalog[selectedIndex + 1] : null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      {/* Compact Museum Exhibition Heading */}
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-strong)] pb-4 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-archive text-xs text-[var(--muted)]">
            Tokyo, Japan · Git Repository Archive · 2026.05.25 — 2026.12.29
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold tracking-tight text-[var(--ink)] sm:text-3xl">
            {note?.label || snapshot.pageTitle}{' '}
            <span className="font-mono-archive ml-2 text-base font-normal text-[var(--bordeaux)]">
              {snapshot.id}
            </span>
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            {note?.subtitle || snapshot.commitMessage}
          </p>
        </div>

        {/* Interactive timeline filter segmented control */}
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <div className="flex items-center border border-[var(--border)] bg-[var(--paper-2)] p-0.5">
            {(
              [
                ['all', `すべて (${catalog.length})`],
                ['requested', '指定復元 (6)'],
                ['discovered', '発掘版 (7)'],
              ] as Array<[TimelineFilter, string]>
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`shrink-0 cursor-pointer whitespace-nowrap px-3 py-1.5 text-xs transition-colors ${
                  filter === key
                    ? 'bg-[var(--paper)] font-semibold text-[var(--ink)] shadow-xs'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Horizontal Chronological Timeline Rail */}
      <section
        aria-label="年代別タイムライン"
        className="border-b border-[var(--border)] py-3"
      >
        <div className="flex gap-2 overflow-x-auto pb-2">
          {filteredCatalog.map((item) => {
            const meta = CURATOR_NOTES[item.id];
            const active = item.id === snapshot.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectId(item.id);
                  setViewMode('live');
                }}
                className={`group flex w-[176px] shrink-0 cursor-pointer flex-col border px-3 py-2.5 text-left transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--bordeaux)] ${
                  active
                    ? 'border-[var(--bordeaux)] bg-[var(--paper-2)]'
                    : 'border-[var(--border)] bg-[var(--paper)] hover:border-[var(--border-strong)] hover:bg-[var(--paper-2)]/60'
                }`}
              >
                <div className="flex w-full items-center justify-between gap-2 text-[11px] text-[var(--muted)]">
                  <span className="font-mono-archive">
                    {formatDateJstShort(item.dateJst)}
                  </span>
                  <span
                    className="h-2.5 w-2.5 shrink-0 border border-black/20"
                    style={{background: meta?.swatch || item.bgColor || '#f5edd8'}}
                    aria-hidden="true"
                  />
                </div>
                <span
                  className={`mt-1 truncate text-xs font-semibold ${
                    active ? 'text-[var(--bordeaux)]' : 'text-[var(--ink)]'
                  }`}
                >
                  {meta?.label || item.pageTitle}
                </span>
                <span className="font-mono-archive mt-0.5 text-[11px] text-[var(--muted)]">
                  {item.id} · {item.htmlCount}頁
                  {meta?.origin === 'requested' ? ' · 指定' : ''}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Operational Viewer Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center border border-[var(--border)] bg-[var(--paper)]">
            <button
              type="button"
              disabled={!prevSnap}
              onClick={() => prevSnap && onSelectId(prevSnap.id)}
              title="前のバージョンへ"
              className="flex h-8 w-8 cursor-pointer items-center justify-center text-[var(--ink-soft)] hover:bg-[var(--paper-2)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              disabled={!nextSnap}
              onClick={() => nextSnap && onSelectId(nextSnap.id)}
              title="次のバージョンへ"
              className="flex h-8 w-8 cursor-pointer items-center justify-center border-l border-[var(--border)] text-[var(--ink-soft)] hover:bg-[var(--paper-2)] disabled:cursor-not-allowed disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <label className="flex items-center gap-2 text-xs text-[var(--muted)]">
            <span className="sr-only">表示ページ</span>
            <select
              value={pagePath}
              onChange={(e) => onPageChange(e.target.value)}
              className="h-8 max-w-[260px] cursor-pointer border border-[var(--border-strong)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--bordeaux)]"
            >
              {snapshot.pages.map((p) => (
                <option key={p.path} value={p.path}>
                  {p.path} — {p.title.slice(0, 28)}
                </option>
              ))}
            </select>
          </label>

          {/* Featured quick links for historically significant pages (e.g., curse-mode, tea-stain parchment) */}
          {note?.featuredPages && (
            <div className="hidden items-center gap-1 xl:flex">
              {note.featuredPages.slice(0, 4).map((fp) => (
                <button
                  key={fp.path}
                  type="button"
                  onClick={() => onPageChange(fp.path)}
                  className={`shrink-0 cursor-pointer whitespace-nowrap px-2.5 py-1 text-xs underline-offset-4 transition-colors ${
                    pagePath === fp.path
                      ? 'font-semibold text-[var(--bordeaux)] underline'
                      : 'text-[var(--muted)] hover:text-[var(--ink)] hover:underline'
                  }`}
                >
                  {fp.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Device Viewport Switcher */}
          <div
            role="group"
            aria-label="表示サイズ切替"
            className="flex items-center border border-[var(--border)] bg-[var(--paper-2)] p-0.5"
          >
            {(
              [
                ['desktop', 'PC', Monitor],
                ['tablet', 'Tablet', Tablet],
                ['mobile', 'スマホ', Smartphone],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => onDeviceChange(key)}
                className={`flex shrink-0 cursor-pointer items-center gap-1 whitespace-nowrap px-2.5 py-1 text-xs transition-colors ${
                  device === key
                    ? 'bg-[var(--paper)] font-semibold text-[var(--ink)] shadow-xs'
                    : 'text-[var(--muted)] hover:text-[var(--ink)]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => onCompareWithLatest(snapshot.id)}
            className="shrink-0 cursor-pointer whitespace-nowrap border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-1.5 text-xs text-[var(--ink)] transition-colors hover:bg-[var(--paper-2)]"
          >
            現在版と比較
          </button>

          <button
            type="button"
            onClick={() => setPanelOpen((v) => !v)}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-1.5 text-xs text-[var(--ink)] transition-colors hover:bg-[var(--paper-2)]"
          >
            {panelOpen ? (
              <>
                <PanelRightClose className="h-3.5 w-3.5" aria-hidden="true" />
                記録欄を閉じる
              </>
            ) : (
              <>
                <PanelRightOpen className="h-3.5 w-3.5" aria-hidden="true" />
                記録欄を開く
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split: Live Restored Website (Dominant Anchor) + Accession / Reflection Margin Rail */}
      <div
        className={`grid gap-6 ${
          panelOpen ? 'lg:grid-cols-[minmax(0,1fr)_360px]' : 'grid-cols-1'
        }`}
      >
        <div className="min-w-0">
          <SnapshotFrame
            snapshot={snapshot}
            pagePath={pagePath}
            onPageChange={onPageChange}
            device={device}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            heightClass="h-[74vh] min-h-[560px]"
          />
          {note?.featuredPages && (
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--muted)] xl:hidden">
              <span>注目ページ:</span>
              {note.featuredPages.map((fp) => (
                <button
                  key={fp.path}
                  type="button"
                  onClick={() => onPageChange(fp.path)}
                  className={`cursor-pointer underline-offset-4 ${
                    pagePath === fp.path
                      ? 'font-semibold text-[var(--bordeaux)] underline'
                      : 'hover:text-[var(--ink)] hover:underline'
                  }`}
                >
                  {fp.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {panelOpen && (
          <aside className="flex flex-col gap-6 border-t border-[var(--border-strong)] pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            {/* Accession Metadata */}
            <section>
              <h2 className="font-sc text-xs tracking-widest text-[var(--muted)]">
                収蔵記録 · Commit Record
              </h2>
              <dl className="mt-3 divide-y divide-[var(--border)] text-xs">
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[var(--muted)]">SHA</dt>
                  <dd className="flex min-w-0 items-center gap-1.5 text-right">
                    <span className="font-mono-archive truncate text-[var(--ink)]" title={snapshot.sha}>
                      {snapshot.sha.slice(0, 12)}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopySha}
                      title="完全なSHAをコピー"
                      className="cursor-pointer text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                      {copiedSha ? (
                        <Check className="h-3.5 w-3.5 text-[var(--bordeaux)]" aria-hidden="true" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[var(--muted)]">日時 (JST)</dt>
                  <dd className="font-mono-archive text-right text-[var(--ink)]">
                    {snapshot.dateJst}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[var(--muted)]">日時 (UTC)</dt>
                  <dd className="font-mono-archive text-right text-[var(--muted)]">
                    {snapshot.dateUtc}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[var(--muted)]">記録者</dt>
                  <dd className="text-right text-[var(--ink)]">{snapshot.author}</dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[var(--muted)]">コミット</dt>
                  <dd className="text-right leading-snug text-[var(--ink)]">
                    {snapshot.commitMessage}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[var(--muted)]">構成</dt>
                  <dd className="tabular-nums text-right text-[var(--ink)]">
                    HTML {snapshot.htmlCount} / CSS {snapshot.cssCount} / JS{' '}
                    {snapshot.jsCount} / 画像 {snapshot.imgCount}
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[var(--muted)]">保存容量</dt>
                  <dd className="tabular-nums text-right text-[var(--ink)]">
                    {formatBytes(snapshot.totalSizeBytes)}（{snapshot.archivedFiles}件）
                  </dd>
                </div>
                <div className="flex items-start justify-between gap-3 py-2">
                  <dt className="shrink-0 text-[var(--muted)]">原題</dt>
                  <dd className="text-right leading-snug text-[var(--ink)]">
                    {snapshot.pageTitle || '（title未設定）'}
                  </dd>
                </div>
              </dl>
            </section>

            {/* Evolution Notes */}
            {note && (
              <section className="border-t border-[var(--border)] pt-5">
                <h2 className="font-sc text-xs tracking-widest text-[var(--muted)]">
                  変遷メモ · {note.era}
                </h2>
                <div className="mt-3 space-y-3 text-xs leading-relaxed text-[var(--ink-2)]">
                  <div>
                    <p className="font-semibold text-[var(--ink)]">デザイン</p>
                    <p className="mt-0.5">{note.designEvolution}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--ink)]">技術・構造</p>
                    <p className="mt-0.5">{note.techEvolution}</p>
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--ink)]">コンテンツ</p>
                    <p className="mt-0.5">{note.contentEvolution}</p>
                  </div>
                  {snapshot.features.length > 0 && (
                    <div>
                      <p className="font-semibold text-[var(--ink)]">検出された演出・仕様</p>
                      <p className="mt-0.5 text-[var(--ink-soft)]">
                        {snapshot.features
                          .map((f) => FEATURE_LABELS[f] || f)
                          .join(' · ')}
                      </p>
                    </div>
                  )}
                  {note.historicalQuirks.length > 0 && (
                    <div>
                      <p className="font-semibold text-[var(--ink)]">
                        保存した当時の特徴・不具合
                      </p>
                      <ul className="mt-1 list-disc space-y-1 pl-4 text-[var(--ink-soft)]">
                        {note.historicalQuirks.map((q) => (
                          <li key={q}>{q}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* Missing / External Isolation Disclosure */}
            <section className="border-t border-[var(--border)] pt-5 text-xs leading-relaxed">
              <h2 className="font-sc text-xs tracking-widest text-[var(--muted)]">
                欠落・隔離の記録
              </h2>
              {snapshot.missingAssets.length === 0 ? (
                <p className="mt-2 text-[var(--ink-soft)]">
                  ルートHTMLが参照するローカル素材に欠落はありません。
                </p>
              ) : (
                <ul className="mt-2 space-y-1 text-[var(--bordeaux)]">
                  {snapshot.missingAssets.map((m) => (
                    <li key={`${m.page}-${m.ref}`}>
                      <span className="font-mono-archive">{m.page}</span> →{' '}
                      <span className="font-mono-archive">{m.ref}</span>（未収録・復元不可）
                    </li>
                  ))}
                </ul>
              )}
              {note?.restorationCaveat && (
                <p className="mt-2 text-[var(--ink-soft)]">{note.restorationCaveat}</p>
              )}
              <p className="mt-2 text-[var(--muted)]">
                外部通信：遷移・POSTは隔離済み。トラッカー検出{' '}
                <span className="tabular-nums">{snapshot.trackerHits.length}</span>件。
                {snapshot.externalHosts.length > 0 && (
                  <>
                    {' '}参照先ホスト: {snapshot.externalHosts.join(', ')}
                  </>
                )}
              </p>
            </section>

            {/* Inline Operator Reflection Form */}
            <section className="border-t border-[var(--border)] pt-5">
              <div className="flex items-center justify-between">
                <h2 className="font-sc text-xs tracking-widest text-[var(--muted)]">
                  運営者の回想
                </h2>
                {savedAt && (
                  <span className="text-[11px] text-[var(--bordeaux)]">
                    保存済み {savedAt}
                  </span>
                )}
              </div>
              <label className="mt-3 block text-xs text-[var(--ink-soft)]">
                ひとこと見出し
                <input
                  type="text"
                  value={highlightsDraft}
                  onChange={(e) => setHighlightsDraft(e.target.value)}
                  placeholder="例：初めて夜通しでCSSを書き換えた日"
                  className="mt-1 w-full border border-[var(--border-strong)] bg-[var(--paper)] px-2.5 py-2 text-xs text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--bordeaux)]"
                />
              </label>
              <label className="mt-3 block text-xs text-[var(--ink-soft)]">
                当時の記憶・こだわり・反省点
                <textarea
                  value={noteDraft}
                  onChange={(e) => setNoteDraft(e.target.value)}
                  rows={4}
                  placeholder="このバージョンの制作背景や、今見返して気づいたことを記録できます。"
                  className="mt-1 w-full resize-y border border-[var(--border-strong)] bg-[var(--paper)] px-2.5 py-2 text-xs leading-relaxed text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--bordeaux)]"
                />
              </label>
              <button
                type="button"
                disabled={saving}
                onClick={handleSaveNote}
                className="mt-2.5 w-full cursor-pointer border border-[var(--ink)] bg-[var(--ink)] px-3 py-2 text-xs font-medium text-[var(--paper)] transition-colors hover:bg-[var(--ink-2)] disabled:opacity-50"
              >
                {saving ? '保存中...' : 'この版の回想を保存'}
              </button>
            </section>
          </aside>
        )}
      </div>
    </div>
  );
}
