import {useEffect, useMemo, useState} from 'react';
import {ArrowLeftRight, Monitor, Smartphone, Tablet} from 'lucide-react';
import {
  CURATOR_NOTES,
  formatBytes,
  formatDateJstShort,
} from '../data/curatorNotes';
import type {
  ArchiveSnapshot,
  DevicePreset,
  DiffReport,
} from '../types/archive';
import {SnapshotFrame} from './SnapshotFrame';

interface CompareViewProps {
  catalog: ArchiveSnapshot[];
  leftId: string;
  rightId: string;
  onChangeLeft: (id: string) => void;
  onChangeRight: (id: string) => void;
  device: DevicePreset;
  onDeviceChange: (device: DevicePreset) => void;
}

const PRESET_PAIRS: Array<{label: string; left: string; right: string; page: string}> = [
  {label: 'SNSリンク集 ↔ 現在版', left: 'f96301ce', right: '12b6298d', page: 'index.html'},
  {label: '写真館 ↔ 初期BGS', left: 'ddb0a807', right: '160833bd', page: 'index.html'},
  {label: '羊皮紙初期版 ↔ 古新聞転換', left: '99edf07b', right: '752da1cb', page: 'index.html'},
  {label: 'ToT 初版 ↔ 呪いの焦げ紙', left: 'b29d4040', right: '99edf07b', page: 'bgs-tot.html'},
];

export function CompareView({
  catalog,
  leftId,
  rightId,
  onChangeLeft,
  onChangeRight,
  device,
  onDeviceChange,
}: CompareViewProps) {
  const [leftPage, setLeftPage] = useState('index.html');
  const [rightPage, setRightPage] = useState('index.html');
  const [diff, setDiff] = useState<DiffReport | null>(null);
  const [diffLoading, setDiffLoading] = useState(false);

  const leftSnap = catalog.find((c) => c.id === leftId) || catalog[0];
  const rightSnap =
    catalog.find((c) => c.id === rightId) || catalog[catalog.length - 1];

  useEffect(() => {
    if (!leftSnap?.pages.some((p) => p.path === leftPage)) {
      setLeftPage('index.html');
    }
  }, [leftSnap, leftPage]);

  useEffect(() => {
    if (!rightSnap?.pages.some((p) => p.path === rightPage)) {
      setRightPage('index.html');
    }
  }, [rightSnap, rightPage]);

  useEffect(() => {
    if (!leftSnap || !rightSnap) return;
    let cancelled = false;
    setDiffLoading(true);
    const diffUrl = import.meta.env.MODE === 'pages'
      ? `${import.meta.env.BASE_URL}api/archive/diff/${leftSnap.id}/${rightSnap.id}.json`
      : `/api/archive/diff?from=${encodeURIComponent(leftSnap.id)}&to=${encodeURIComponent(rightSnap.id)}`;
    fetch(diffUrl)
      .then((r) => (r.ok ? r.json() : null))
      .then((data: DiffReport | null) => {
        if (!cancelled) setDiff(data);
      })
      .catch(() => {
        if (!cancelled) setDiff(null);
      })
      .finally(() => {
        if (!cancelled) setDiffLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [leftSnap, rightSnap]);

  const sharedPages = useMemo(() => {
    if (!leftSnap || !rightSnap) return [];
    const rSet = new Set(rightSnap.pages.map((p) => p.path));
    return leftSnap.pages.filter((p) => rSet.has(p.path));
  }, [leftSnap, rightSnap]);

  if (!leftSnap || !rightSnap) return null;

  const sizeDelta = rightSnap.totalSizeBytes - leftSnap.totalSizeBytes;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-strong)] pb-4 lg:flex-row lg:items-end">
        <div>
          <p className="font-mono-archive text-xs text-[var(--muted)]">
            Side-by-Side Comparison · 実サイト左右比較
          </p>
          <h1 className="font-display mt-1 text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
            新旧バージョンの左右比較
          </h1>
          <p className="mt-1 text-sm text-[var(--ink-soft)]">
            2つの時点を並べて実際に操作し、書体・紙面・構成・ファイル差分の変化を確認できます。
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="比較表示サイズ"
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
            onClick={() => {
              const prevL = leftSnap.id;
              onChangeLeft(rightSnap.id);
              onChangeRight(prevL);
            }}
            className="flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-1.5 text-xs text-[var(--ink)] hover:bg-[var(--paper-2)]"
          >
            <ArrowLeftRight className="h-3.5 w-3.5" aria-hidden="true" />
            左右を入れ替え
          </button>
        </div>
      </div>

      {/* Quick presets */}
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-b border-[var(--border)] py-3 text-xs">
        <span className="text-[var(--muted)]">代表的な比較:</span>
        {PRESET_PAIRS.map((p) => {
          const active = leftSnap.id === p.left && rightSnap.id === p.right;
          return (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                onChangeLeft(p.left);
                onChangeRight(p.right);
                setLeftPage(p.page);
                setRightPage(p.page);
              }}
              className={`cursor-pointer whitespace-nowrap underline-offset-4 transition-colors ${
                active
                  ? 'font-semibold text-[var(--bordeaux)] underline'
                  : 'text-[var(--ink-soft)] hover:text-[var(--ink)] hover:underline'
              }`}
            >
              {p.label}
            </button>
          );
        })}
        {sharedPages.length > 1 && (
          <label className="ml-auto flex items-center gap-2 text-[var(--muted)]">
            共通ページで揃える
            <select
              value={leftPage === rightPage ? leftPage : ''}
              onChange={(e) => {
                if (!e.target.value) return;
                setLeftPage(e.target.value);
                setRightPage(e.target.value);
              }}
              className="h-7 cursor-pointer border border-[var(--border)] bg-[var(--paper)] px-2 text-xs text-[var(--ink)]"
            >
              <option value="">個別選択</option>
              {sharedPages.map((p) => (
                <option key={p.path} value={p.path}>
                  {p.path}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {/* Dual Viewports */}
      <div className="mt-4 grid gap-4 xl:grid-cols-2">
        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <select
              aria-label="左側のバージョン"
              value={leftSnap.id}
              onChange={(e) => onChangeLeft(e.target.value)}
              className="h-9 min-w-0 flex-1 cursor-pointer border border-[var(--border-strong)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)]"
            >
              {catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  {formatDateJstShort(c.dateJst)} · {CURATOR_NOTES[c.id]?.label || c.pageTitle} ({c.id})
                </option>
              ))}
            </select>
            <select
              aria-label="左側のページ"
              value={leftPage}
              onChange={(e) => setLeftPage(e.target.value)}
              className="h-9 max-w-[180px] cursor-pointer border border-[var(--border)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)]"
            >
              {leftSnap.pages.map((p) => (
                <option key={p.path} value={p.path}>
                  {p.path}
                </option>
              ))}
            </select>
          </div>
          <SnapshotFrame
            snapshot={leftSnap}
            pagePath={leftPage}
            onPageChange={setLeftPage}
            device={device}
            compact
            heightClass="h-[62vh] min-h-[460px]"
          />
        </div>

        <div className="min-w-0">
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <select
              aria-label="右側のバージョン"
              value={rightSnap.id}
              onChange={(e) => onChangeRight(e.target.value)}
              className="h-9 min-w-0 flex-1 cursor-pointer border border-[var(--border-strong)] bg-[var(--paper)] px-3 text-xs text-[var(--ink)]"
            >
              {catalog.map((c) => (
                <option key={c.id} value={c.id}>
                  {formatDateJstShort(c.dateJst)} · {CURATOR_NOTES[c.id]?.label || c.pageTitle} ({c.id})
                </option>
              ))}
            </select>
            <select
              aria-label="右側のページ"
              value={rightPage}
              onChange={(e) => setRightPage(e.target.value)}
              className="h-9 max-w-[180px] cursor-pointer border border-[var(--border)] bg-[var(--paper)] px-2.5 text-xs text-[var(--ink)]"
            >
              {rightSnap.pages.map((p) => (
                <option key={p.path} value={p.path}>
                  {p.path}
                </option>
              ))}
            </select>
          </div>
          <SnapshotFrame
            snapshot={rightSnap}
            pagePath={rightPage}
            onPageChange={setRightPage}
            device={device}
            compact
            heightClass="h-[62vh] min-h-[460px]"
          />
        </div>
      </div>

      {/* Real Diff Ledger */}
      <section className="mt-8 border-t border-[var(--border-strong)] pt-6">
        <h2 className="font-sc text-xs tracking-widest text-[var(--muted)]">
          構造差分 · Archive Diff Summary
        </h2>
        {diffLoading && (
          <p className="mt-3 text-sm text-[var(--muted)]">差分を集計しています...</p>
        )}
        {diff && !diffLoading && (
          <>
            <div className="mt-4 grid grid-cols-2 gap-6 border-b border-[var(--border)] pb-5 sm:grid-cols-4">
              <div>
                <p className="text-xs text-[var(--muted)]">追加ファイル</p>
                <p className="tabular-nums mt-1 font-display text-2xl font-semibold text-[var(--ink)]">
                  +{diff.addedCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">変更ファイル</p>
                <p className="tabular-nums mt-1 font-display text-2xl font-semibold text-[var(--ink)]">
                  {diff.modifiedCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">削除ファイル</p>
                <p className="tabular-nums mt-1 font-display text-2xl font-semibold text-[var(--bordeaux)]">
                  -{diff.removedCount}
                </p>
              </div>
              <div>
                <p className="text-xs text-[var(--muted)]">総容量の変化</p>
                <p className="tabular-nums mt-1 font-display text-2xl font-semibold text-[var(--ink)]">
                  {sizeDelta >= 0 ? '+' : '−'}
                  {formatBytes(Math.abs(sizeDelta))}
                </p>
              </div>
            </div>

            <div className="mt-5 grid gap-6 md:grid-cols-3 text-xs">
              <div>
                <p className="font-semibold text-[var(--ink)]">
                  追加されたHTML/CSS/JS（{diff.addedCodeFiles.length}）
                </p>
                <ul className="mt-2 max-h-48 space-y-1 overflow-auto font-mono-archive text-[var(--ink-soft)]">
                  {diff.addedCodeFiles.length === 0 ? (
                    <li className="text-[var(--muted)]">なし</li>
                  ) : (
                    diff.addedCodeFiles.map((f) => <li key={f}>+ {f}</li>)
                  )}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-[var(--ink)]">
                  変更されたHTML/CSS/JS（{diff.modifiedCodeFiles.length}）
                </p>
                <ul className="mt-2 max-h-48 space-y-1 overflow-auto font-mono-archive text-[var(--ink-soft)]">
                  {diff.modifiedCodeFiles.length === 0 ? (
                    <li className="text-[var(--muted)]">なし</li>
                  ) : (
                    diff.modifiedCodeFiles.map((f) => <li key={f}>~ {f}</li>)
                  )}
                </ul>
              </div>
              <div>
                <p className="font-semibold text-[var(--ink)]">
                  削除されたHTML/CSS/JS（{diff.removedCodeFiles.length}）
                </p>
                <ul className="mt-2 max-h-48 space-y-1 overflow-auto font-mono-archive text-[var(--bordeaux)]">
                  {diff.removedCodeFiles.length === 0 ? (
                    <li className="text-[var(--muted)]">なし</li>
                  ) : (
                    diff.removedCodeFiles.map((f) => <li key={f}>− {f}</li>)
                  )}
                </ul>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
