import {useCallback, useEffect, useState} from 'react';
import {ArchiveHeader} from './components/ArchiveHeader';
import {CompareView} from './components/CompareView';
import {EvolutionView} from './components/EvolutionView';
import {ReflectionsView} from './components/ReflectionsView';
import {TimelineBrowser} from './components/TimelineBrowser';
import type {
  ArchiveSnapshot,
  ArchiveView,
  DevicePreset,
  GitStats,
  ReflectionsStore,
} from './types/archive';

const pages = import.meta.env.MODE === 'pages';
const reflectionsKey = 'bgs-chronicles-history:reflections';

const EMPTY_REFLECTIONS: ReflectionsStore = {
  preface: '',
  updatedAt: '',
  entries: {},
};

export default function App() {
  const [catalog, setCatalog] = useState<ArchiveSnapshot[]>([]);
  const [gitStats, setGitStats] = useState<GitStats | null>(null);
  const [reflections, setReflections] = useState<ReflectionsStore>(EMPTY_REFLECTIONS);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeView, setActiveView] = useState<ArchiveView>('timeline');
  const [selectedId, setSelectedId] = useState('99edf07b');
  const [pagePath, setPagePath] = useState('index.html');
  const [device, setDevice] = useState<DevicePreset>('desktop');
  const [compareLeft, setCompareLeft] = useState('f96301ce');
  const [compareRight, setCompareRight] = useState('12b6298d');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch(pages ? `${import.meta.env.BASE_URL}api/archive/catalog.json` : '/api/archive/catalog').then((r) => {
        if (!r.ok) throw new Error('アーカイブ目録の取得に失敗しました。');
        return r.json() as Promise<{catalog: ArchiveSnapshot[]; gitStats: GitStats}>;
      }),
      pages ? Promise.resolve().then(() => {
        const saved = localStorage.getItem(reflectionsKey);
        return saved ? JSON.parse(saved) as ReflectionsStore : EMPTY_REFLECTIONS;
      }).catch(() => EMPTY_REFLECTIONS) : fetch('/api/reflections')
        .then((r) => (r.ok ? (r.json() as Promise<ReflectionsStore>) : EMPTY_REFLECTIONS))
        .catch(() => EMPTY_REFLECTIONS),
    ])
      .then(([catRes, reflRes]) => {
        if (cancelled) return;
        setCatalog(catRes.catalog);
        setGitStats(catRes.gitStats);
        setReflections(reflRes);
        if (catRes.catalog.length > 0) {
          const hasInitial = catRes.catalog.some((c) => c.id === '99edf07b');
          setSelectedId(hasInitial ? '99edf07b' : catRes.catalog[0].id);
          setCompareLeft(catRes.catalog[0].id);
          setCompareRight(catRes.catalog[catRes.catalog.length - 1].id);
        }
      })
      .catch((err: Error) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const persistReflections = useCallback(async (next: ReflectionsStore) => {
    setReflections(next);
    if (pages) {
      localStorage.setItem(reflectionsKey, JSON.stringify(next));
      return;
    }
    const res = await fetch('/api/reflections', {
      method: 'PUT',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify(next),
    });
    if (res.ok) {
      const saved = (await res.json()) as ReflectionsStore;
      setReflections(saved);
    }
  }, []);

  const handleSaveEntry = useCallback(
    async (id: string, note: string, highlights: string) => {
      const next: ReflectionsStore = {
        ...reflections,
        updatedAt: new Date().toISOString(),
        entries: {
          ...reflections.entries,
          [id]: {note, highlights, updatedAt: new Date().toISOString()},
        },
      };
      await persistReflections(next);
    },
    [reflections, persistReflections],
  );

  const handleSavePreface = useCallback(
    async (preface: string) => {
      const next: ReflectionsStore = {
        ...reflections,
        preface,
        updatedAt: new Date().toISOString(),
      };
      await persistReflections(next);
    },
    [reflections, persistReflections],
  );

  const handleSelectSnapshot = useCallback(
    (id: string) => {
      setSelectedId(id);
      const target = catalog.find((c) => c.id === id);
      if (target && !target.pages.some((p) => p.path === pagePath)) {
        setPagePath('index.html');
      }
      setActiveView('timeline');
    },
    [catalog, pagePath],
  );

  const handleQuickCompare = useCallback(() => {
    if (catalog.length >= 2) {
      setCompareLeft(catalog[0].id);
      setCompareRight(catalog[catalog.length - 1].id);
    }
    setActiveView('compare');
  }, [catalog]);

  const handleCompareWithLatest = useCallback(
    (id: string) => {
      const latest = catalog[catalog.length - 1]?.id || id;
      setCompareLeft(id);
      setCompareRight(latest);
      setActiveView('compare');
    },
    [catalog],
  );

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--paper)] px-6 text-center">
        <p className="font-display text-2xl text-[var(--ink)]">
          BGS Chronicles Archive
        </p>
        <p className="mt-2 text-xs text-[var(--muted)]">
          収蔵目録を読み込んでいます...
        </p>
      </div>
    );
  }

  if (error || catalog.length === 0) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[var(--paper)] px-6 text-center">
        <h1 className="font-display text-2xl text-[var(--ink)]">
          アーカイブを読み込めませんでした
        </h1>
        <p className="mt-2 text-sm text-[var(--bordeaux)]">
          {error || '収蔵データが見つかりません。'}
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[var(--paper)] text-[var(--ink)]">
      <ArchiveHeader
        activeView={activeView}
        onSelectView={setActiveView}
        onQuickCompare={handleQuickCompare}
      />

      <main className="flex-1">
        {activeView === 'timeline' && (
          <TimelineBrowser
            catalog={catalog}
            selectedId={selectedId}
            onSelectId={handleSelectSnapshot}
            pagePath={pagePath}
            onPageChange={setPagePath}
            device={device}
            onDeviceChange={setDevice}
            reflection={reflections.entries[selectedId]}
            onSaveReflection={handleSaveEntry}
            onCompareWithLatest={handleCompareWithLatest}
          />
        )}

        {activeView === 'compare' && (
          <CompareView
            catalog={catalog}
            leftId={compareLeft}
            rightId={compareRight}
            onChangeLeft={setCompareLeft}
            onChangeRight={setCompareRight}
            device={device}
            onDeviceChange={setDevice}
          />
        )}

        {activeView === 'evolution' && gitStats && (
          <EvolutionView
            catalog={catalog}
            gitStats={gitStats}
            onOpenSnapshot={handleSelectSnapshot}
          />
        )}

        {activeView === 'reflections' && (
          <ReflectionsView
            catalog={catalog}
            reflections={reflections}
            onSavePreface={handleSavePreface}
            onSaveEntry={handleSaveEntry}
            onImportAll={persistReflections}
            onOpenSnapshot={handleSelectSnapshot}
          />
        )}
      </main>

      <footer className="mt-10 border-t border-[var(--border)] px-4 py-6 text-xs text-[var(--muted)] sm:px-6">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3">
          <span>
            BGS Chronicles Development Archive · 個人閲覧用・独立保存プロジェクト
          </span>
          <span className="font-mono-archive">
            Source: github.com/teruluce/disney-bgs（読み取り専用アーカイブ）
          </span>
        </div>
      </footer>
    </div>
  );
}
