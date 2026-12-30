import {
  CURATOR_NOTES,
  FEATURE_LABELS,
  formatBytes,
  formatDateJstShort,
} from '../data/curatorNotes';
import type {ArchiveSnapshot, GitStats} from '../types/archive';

interface EvolutionViewProps {
  catalog: ArchiveSnapshot[];
  gitStats: GitStats;
  onOpenSnapshot: (id: string) => void;
}

export function EvolutionView({
  catalog,
  gitStats,
  onOpenSnapshot,
}: EvolutionViewProps) {
  const maxMonthCount = Math.max(
    1,
    ...(gitStats.monthlyCommits?.map((m) => m.count) || [1]),
  );

  const first = catalog[0];
  const latest = catalog[catalog.length - 1];
  const totalMissing = catalog.reduce((sum, c) => sum + c.missingAssets.length, 0);
  const totalTrackers = catalog.reduce((sum, c) => sum + c.trackerHits.length, 0);

  return (
    <div className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6">
      <div className="border-b border-[var(--border-strong)] pb-6">
        <p className="font-mono-archive text-xs text-[var(--muted)]">
          Design, Technology &amp; Content Evolution · 2026.05 — 2026.12
        </p>
        <h1 className="font-display mt-2 text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
          BGS Chronicles 変遷の記録
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--ink-soft)]">
          2026年5月25日の単一HTMLファイルから、1,087コミットを経て資料館型の現在版（12b6298d）に至るまでの実測記録です。
        </p>
      </div>

      {/* Real Quantitative Summary Strip */}
      <div className="grid grid-cols-2 gap-6 border-b border-[var(--border)] py-6 md:grid-cols-4">
        <div>
          <p className="text-xs text-[var(--muted)]">リポジトリ総コミット数</p>
          <p className="tabular-nums font-display mt-1 text-3xl font-semibold text-[var(--ink)]">
            {gitStats.totalCommits.toLocaleString()}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--muted)]">収蔵スナップショット</p>
          <p className="tabular-nums font-display mt-1 text-3xl font-semibold text-[var(--ink)]">
            {catalog.length} 版
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--muted)]">HTMLページ数の変化</p>
          <p className="tabular-nums font-display mt-1 text-3xl font-semibold text-[var(--ink)]">
            {first?.htmlCount ?? 0} → {latest?.htmlCount ?? 0}
          </p>
        </div>
        <div>
          <p className="text-xs text-[var(--muted)]">画像アセット数の変化</p>
          <p className="tabular-nums font-display mt-1 text-3xl font-semibold text-[var(--ink)]">
            {first?.imgCount ?? 0} → {latest?.imgCount ?? 0}
          </p>
        </div>
      </div>

      {/* Monthly Commit Activity Chart (real git log data) */}
      <section className="border-b border-[var(--border)] py-8">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
              月別コミット推移
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              参照リポジトリ（teruluce/disney-bgs）の全ブランチ履歴より集計
            </p>
          </div>
          <p className="font-mono-archive text-xs text-[var(--muted)]">
            期間: {gitStats.firstCommitDate.slice(0, 10)} — {gitStats.lastCommitDate.slice(0, 10)}
          </p>
        </div>

        <div className="mt-6 grid grid-cols-4 items-end gap-3 sm:grid-cols-8">
          {gitStats.monthlyCommits.map((m) => {
            const pct = Math.max(4, Math.round((m.count / maxMonthCount) * 100));
            return (
              <div key={m.month} className="flex flex-col items-center gap-2">
                <span className="tabular-nums font-mono-archive text-xs text-[var(--ink)]">
                  {m.count}
                </span>
                <div className="flex h-36 w-full items-end bg-[var(--paper-2)] px-1.5">
                  <div
                    className="w-full bg-[var(--bordeaux)] transition-opacity hover:opacity-85"
                    style={{height: `${pct}%`}}
                    title={`${m.month}: ${m.count} コミット`}
                  />
                </div>
                <span className="font-mono-archive text-[11px] text-[var(--muted)]">
                  {m.month.slice(2).replace('-', '.')}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Visual Palette Evolution */}
      <section className="border-b border-[var(--border)] py-8">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
          紙面・背景色の変遷
        </h2>
        <p className="mt-1 text-xs text-[var(--muted)]">
          各バージョンの実CSSから抽出した主要背景色。クリックで該当バージョンを閲覧できます。
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {catalog.map((snap) => {
            const note = CURATOR_NOTES[snap.id];
            return (
              <button
                key={snap.id}
                type="button"
                onClick={() => onOpenSnapshot(snap.id)}
                className="group cursor-pointer text-left focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--bordeaux)]"
              >
                <div
                  className="h-14 w-full border border-[var(--border-strong)] transition-transform group-hover:-translate-y-0.5"
                  style={{background: note?.swatch || snap.bgColor || '#F5EDD8'}}
                />
                <p className="font-mono-archive mt-1.5 text-[11px] text-[var(--muted)]">
                  {formatDateJstShort(snap.dateJst)}
                </p>
                <p className="truncate text-xs font-semibold text-[var(--ink)] group-hover:text-[var(--bordeaux)]">
                  {note?.label || snap.id}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Detailed Evolution Ledger Table */}
      <section className="border-b border-[var(--border)] py-8">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
          デザイン・技術・コンテンツ進化一覧
        </h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-strong)] text-[var(--muted)]">
                <th className="py-3 pr-4 font-medium">時点 / SHA</th>
                <th className="py-3 pr-4 font-medium">版名・時代</th>
                <th className="py-3 pr-4 font-medium">構成規模</th>
                <th className="py-3 pr-4 font-medium">デザイン・演出</th>
                <th className="py-3 pr-4 font-medium">技術・コンテンツの転換点</th>
                <th className="py-3 font-medium">操作</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)] align-top">
              {catalog.map((snap) => {
                const note = CURATOR_NOTES[snap.id];
                return (
                  <tr key={snap.id} className="hover:bg-[var(--paper-2)]/50">
                    <td className="py-3.5 pr-4 whitespace-nowrap">
                      <div className="font-mono-archive text-[var(--ink)]">
                        {formatDateJstShort(snap.dateJst)}
                      </div>
                      <div className="font-mono-archive mt-0.5 text-[11px] text-[var(--muted)]">
                        {snap.id}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 min-w-[160px]">
                      <div className="font-semibold text-[var(--ink)]">
                        {note?.label || snap.pageTitle}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                        {note?.era} · {note?.origin === 'requested' ? '指定復元' : '発掘版'}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 whitespace-nowrap tabular-nums text-[var(--ink-soft)]">
                      <div>
                        HTML {snap.htmlCount} · CSS {snap.cssCount} · JS {snap.jsCount}
                      </div>
                      <div className="mt-0.5 text-[11px] text-[var(--muted)]">
                        画像 {snap.imgCount} · {formatBytes(snap.totalSizeBytes)}
                      </div>
                    </td>
                    <td className="py-3.5 pr-4 min-w-[220px] leading-relaxed text-[var(--ink-2)]">
                      <p>{note?.designEvolution}</p>
                      {snap.features.length > 0 && (
                        <p className="mt-1 text-[11px] text-[var(--muted)]">
                          {snap.features
                            .map((f) => FEATURE_LABELS[f] || f)
                            .join(' · ')}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 pr-4 min-w-[220px] leading-relaxed text-[var(--ink-2)]">
                      <p>{note?.contentEvolution}</p>
                      {snap.missingAssets.length > 0 && (
                        <p className="mt-1 text-[11px] text-[var(--bordeaux)]">
                          欠落: {snap.missingAssets.map((m) => m.ref).join(', ')}
                        </p>
                      )}
                    </td>
                    <td className="py-3.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onOpenSnapshot(snap.id)}
                        className="cursor-pointer border border-[var(--border-strong)] px-2.5 py-1 text-xs text-[var(--ink)] hover:bg-[var(--ink)] hover:text-[var(--paper)]"
                      >
                        開く
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Integrity, Isolation & Preservation Policy */}
      <section className="py-8">
        <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
          復元原則・安全性と隔離の記録
        </h2>
        <div className="mt-4 grid gap-6 text-xs leading-relaxed text-[var(--ink-2)] md:grid-cols-3">
          <div>
            <h3 className="font-semibold text-[var(--ink)]">原本保存と非改変</h3>
            <p className="mt-1.5">
              収蔵された全13バージョンのHTML・CSS・JS・画像はGitリポジトリから抽出した原本をそのまま内容アドレス形式（SHA-1）で保存しています。表記ゆれ、不自然な日本語、旧変数名の残存、h1欠落なども修正せず歴史的記録として維持しています。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[var(--ink)]">欠落素材の明示</h3>
            <p className="mt-1.5">
              全13版のルートHTML検査で検出された欠落ローカル参照は{' '}
              <span className="tabular-nums font-semibold text-[var(--bordeaux)]">
                {totalMissing}件
              </span>
              （f96301ce の icon.jpg、99edf07b の tdl-entrance-sunset.jpg）。AI生成画像や他バージョンの素材による補完は一切行っていません。
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[var(--ink)]">隔離と独立運用</h3>
            <p className="mt-1.5">
              既存公開サイトおよびGitHubリポジトリには変更を加えていません。HTML配信時に外部遷移・POST送信・ポップアップを隔離するCSPを付与し、トラッカー・解析スクリプトの検出数は全収蔵版で{' '}
              <span className="tabular-nums font-semibold">{totalTrackers}件</span> です。
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
