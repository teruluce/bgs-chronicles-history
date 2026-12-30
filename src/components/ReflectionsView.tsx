import {useEffect, useRef, useState} from 'react';
import {Download, Upload} from 'lucide-react';
import {CURATOR_NOTES, formatDateJstShort} from '../data/curatorNotes';
import type {ArchiveSnapshot, ReflectionsStore} from '../types/archive';

interface ReflectionsViewProps {
  catalog: ArchiveSnapshot[];
  reflections: ReflectionsStore;
  onSavePreface: (preface: string) => Promise<void>;
  onSaveEntry: (id: string, note: string, highlights: string) => Promise<void>;
  onImportAll: (store: ReflectionsStore) => Promise<void>;
  onOpenSnapshot: (id: string) => void;
}

export function ReflectionsView({
  catalog,
  reflections,
  onSavePreface,
  onSaveEntry,
  onImportAll,
  onOpenSnapshot,
}: ReflectionsViewProps) {
  const [prefaceDraft, setPrefaceDraft] = useState(reflections.preface);
  const [prefaceStatus, setPrefaceStatus] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [entryHighlights, setEntryHighlights] = useState('');
  const [entryNote, setEntryNote] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setPrefaceDraft(reflections.preface);
  }, [reflections.preface]);

  const handleSavePreface = async () => {
    await onSavePreface(prefaceDraft);
    setPrefaceStatus(
      `保存しました（${new Date().toLocaleTimeString('ja-JP', {hour: '2-digit', minute: '2-digit'})}）`,
    );
  };

  const startEdit = (id: string) => {
    const existing = reflections.entries[id];
    setEditingId(id);
    setEntryHighlights(existing?.highlights ?? '');
    setEntryNote(existing?.note ?? '');
  };

  const handleSaveEntry = async (id: string) => {
    await onSaveEntry(id, entryNote, entryHighlights);
    setEditingId(null);
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(reflections, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `bgs-chronicles-reflections-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File) => {
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as ReflectionsStore;
      if (!parsed || typeof parsed !== 'object' || typeof parsed.entries !== 'object') {
        throw new Error('JSON形式が正しくありません。');
      }
      await onImportAll(parsed);
    } catch (err) {
      setImportError(
        err instanceof Error ? err.message : 'インポートに失敗しました。',
      );
    }
  };

  const writtenCount = catalog.filter(
    (c) => reflections.entries[c.id]?.note?.trim() || reflections.entries[c.id]?.highlights?.trim(),
  ).length;

  return (
    <div className="mx-auto max-w-[920px] px-4 py-8 sm:px-6">
      <div className="flex flex-col justify-between gap-4 border-b border-[var(--border-strong)] pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono-archive text-xs text-[var(--muted)]">
            Curator&apos;s Reflections · 個人記録帳（{writtenCount} / {catalog.length} 版 記入済み）
          </p>
          <h1 className="font-display mt-2 text-3xl font-semibold text-[var(--ink)] sm:text-4xl">
            運営者の回想録
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[var(--ink-soft)]">
            各バージョンを作っていた当時の感覚、デザイン変更の理由、残しておきたい記録を綴る個人専用のノートです。
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-2 text-xs text-[var(--ink)] hover:bg-[var(--paper-2)]"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            JSON保存
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="flex cursor-pointer items-center gap-1.5 whitespace-nowrap border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-2 text-xs text-[var(--ink)] hover:bg-[var(--paper-2)]"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            JSON読込
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) void handleImportFile(f);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {importError && (
        <p className="mt-4 border border-[var(--bordeaux)] bg-[var(--paper-2)] px-4 py-2.5 text-xs text-[var(--bordeaux)]">
          {importError}
        </p>
      )}

      {/* Overall Archive Preface */}
      <section className="border-b border-[var(--border)] py-7">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-xl font-semibold text-[var(--ink)]">
            総括・開発を振り返って
          </h2>
          {prefaceStatus && (
            <span className="text-xs text-[var(--bordeaux)]">{prefaceStatus}</span>
          )}
        </div>
        <textarea
          value={prefaceDraft}
          onChange={(e) => setPrefaceDraft(e.target.value)}
          rows={5}
          placeholder="2026年5月の最初の1ページから現在までを振り返って、BGS Chronicles全体への思いや今後の構想を記録できます。"
          className="mt-3 w-full resize-y border border-[var(--border-strong)] bg-[var(--paper)] p-3.5 text-sm leading-relaxed text-[var(--ink)] placeholder:text-[var(--muted)]/70 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--bordeaux)]"
        />
        <div className="mt-3 flex justify-end">
          <button
            type="button"
            onClick={handleSavePreface}
            className="cursor-pointer border border-[var(--ink)] bg-[var(--ink)] px-5 py-2 text-xs font-medium text-[var(--paper)] hover:bg-[var(--ink-2)]"
          >
            総括を保存
          </button>
        </div>
      </section>

      {/* Per-Version Chronological Journal */}
      <section className="divide-y divide-[var(--border)]">
        {catalog.map((snap) => {
          const note = CURATOR_NOTES[snap.id];
          const entry = reflections.entries[snap.id];
          const isEditing = editingId === snap.id;

          return (
            <article key={snap.id} className="py-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="font-mono-archive text-xs text-[var(--muted)]">
                    {formatDateJstShort(snap.dateJst)}
                  </span>
                  <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                    {note?.label || snap.pageTitle}
                  </h3>
                  <span className="font-mono-archive text-xs text-[var(--bordeaux)]">
                    {snap.id}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => onOpenSnapshot(snap.id)}
                    className="cursor-pointer text-[var(--muted)] underline-offset-4 hover:text-[var(--ink)] hover:underline"
                  >
                    サイトを見る
                  </button>
                  {!isEditing && (
                    <button
                      type="button"
                      onClick={() => startEdit(snap.id)}
                      className="cursor-pointer border border-[var(--border-strong)] px-3 py-1 text-[var(--ink)] hover:bg-[var(--paper-2)]"
                    >
                      {entry?.note || entry?.highlights ? '編集' : '記録する'}
                    </button>
                  )}
                </div>
              </div>

              {isEditing ? (
                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    value={entryHighlights}
                    onChange={(e) => setEntryHighlights(e.target.value)}
                    placeholder="ひとこと見出し"
                    className="w-full border border-[var(--border-strong)] bg-[var(--paper)] px-3 py-2 text-xs text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--bordeaux)]"
                  />
                  <textarea
                    value={entryNote}
                    onChange={(e) => setEntryNote(e.target.value)}
                    rows={4}
                    placeholder="当時の制作エピソード、工夫した演出、残したい気持ちなど"
                    className="w-full resize-y border border-[var(--border-strong)] bg-[var(--paper)] p-3 text-sm leading-relaxed text-[var(--ink)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--bordeaux)]"
                  />
                  <div className="flex items-center justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setEditingId(null)}
                      className="cursor-pointer border border-[var(--border)] px-4 py-1.5 text-xs text-[var(--ink-soft)] hover:bg-[var(--paper-2)]"
                    >
                      キャンセル
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSaveEntry(snap.id)}
                      className="cursor-pointer border border-[var(--bordeaux)] bg-[var(--bordeaux)] px-4 py-1.5 text-xs font-medium text-[var(--paper)] hover:bg-[var(--bordeaux-2)]"
                    >
                      保存
                    </button>
                  </div>
                </div>
              ) : entry?.note || entry?.highlights ? (
                <div className="mt-3 space-y-1.5">
                  {entry.highlights && (
                    <p className="text-sm font-semibold text-[var(--ink)]">
                      {entry.highlights}
                    </p>
                  )}
                  {entry.note && (
                    <p className="whitespace-pre-wrap text-sm leading-relaxed text-[var(--ink-2)]">
                      {entry.note}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-2 text-xs text-[var(--muted)]">
                  まだ回想は記録されていません。
                </p>
              )}
            </article>
          );
        })}
      </section>
    </div>
  );
}
