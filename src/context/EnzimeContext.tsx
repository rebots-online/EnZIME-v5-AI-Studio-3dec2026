import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  CATALOG_COLLECTIONS,
  DEFAULT_PREFERENCES,
  INITIAL_ARCHIVES,
  INITIAL_ARTICLES,
  INITIAL_DYNDON_TOPICS,
  INITIAL_NOTES,
  STORAGE_LOCATIONS,
} from '../data/enzimeData';
import {
  AppPreferences,
  Article,
  CatalogEntry,
  DynDonTopic,
  InlineNote,
  ModalId,
  NoteKind,
  RouteId,
  StorageLocation,
  ZimArchive,
} from '../types/enzime';

interface EnzimeState {
  route: RouteId;
  activeModal: ModalId;
  archives: ZimArchive[];
  articles: Article[];
  notes: InlineNote[];
  bookmarkedArticleIds: string[];
  activeZimId: string;
  activeArticleId: string;
  stitchSelectedZimIds: string[];
  dyndonSourceZims: string[];
  dyndonScope: 'whole' | 'selected';
  dyndonTopics: DynDonTopic[];
  dyndonPlannedGib: number; // default 12.0 GiB matching Stitch
  dyndonMode: 'resize' | 'stitch';
  storageLocations: StorageLocation[];
  preferences: AppPreferences;
  toastMessage: string | null;
}

const STORAGE_KEY = 'enzime_v5_workspace_state';

function loadInitialState(): EnzimeState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EnzimeState>;
      if (parsed && Array.isArray(parsed.archives) && parsed.archives.length > 0) {
        return {
          route: parsed.route ?? 'X01',
          activeModal: null,
          archives: parsed.archives,
          articles: parsed.articles ?? INITIAL_ARTICLES,
          notes: parsed.notes ?? INITIAL_NOTES,
          bookmarkedArticleIds: parsed.bookmarkedArticleIds ?? ['field-wound-irrigation'],
          activeZimId: parsed.activeZimId ?? parsed.archives[0].id,
          activeArticleId: parsed.activeArticleId ?? 'field-wound-irrigation',
          stitchSelectedZimIds: parsed.stitchSelectedZimIds ?? [],
          dyndonSourceZims: parsed.dyndonSourceZims ?? [
            'en_med_2026-08.zim',
            'faa_flying_excerpt_2026.zim',
          ],
          dyndonScope: parsed.dyndonScope ?? 'selected',
          dyndonTopics: parsed.dyndonTopics ?? INITIAL_DYNDON_TOPICS,
          dyndonPlannedGib: parsed.dyndonPlannedGib ?? 12.0,
          dyndonMode: parsed.dyndonMode ?? 'resize',
          storageLocations: parsed.storageLocations ?? STORAGE_LOCATIONS,
          preferences: { ...DEFAULT_PREFERENCES, ...(parsed.preferences ?? {}) },
          toastMessage: null,
        };
      }
    }
  } catch {
    // ignore corrupted localStorage
  }
  return {
    route: 'X01',
    activeModal: null,
    archives: INITIAL_ARCHIVES,
    articles: INITIAL_ARTICLES,
    notes: INITIAL_NOTES,
    bookmarkedArticleIds: ['field-wound-irrigation'],
    activeZimId: 'en_med_2026-08.zim',
    activeArticleId: 'field-wound-irrigation',
    stitchSelectedZimIds: [],
    dyndonSourceZims: ['en_med_2026-08.zim', 'faa_flying_excerpt_2026.zim'],
    dyndonScope: 'selected',
    dyndonTopics: INITIAL_DYNDON_TOPICS,
    dyndonPlannedGib: 12.0,
    dyndonMode: 'resize',
    storageLocations: STORAGE_LOCATIONS,
    preferences: DEFAULT_PREFERENCES,
    toastMessage: null,
  };
}

interface EnzimeContextValue extends EnzimeState {
  usedStorageGib: number;
  freeStorageGib: number;
  activeArchive: ZimArchive;
  activeArticle: Article;
  catalogEntries: CatalogEntry[];
  navigate: (route: RouteId, opts?: { zimId?: string; articleId?: string; dyndonMode?: 'resize' | 'stitch'; stitchZims?: string[] }) => void;
  openModal: (modal: ModalId) => void;
  closeModal: () => void;
  showToast: (msg: string) => void;
  toggleStitchSelection: (zimId: string) => void;
  deleteArchive: (zimId: string) => void;
  importCatalogArchive: (entry: CatalogEntry) => void;
  importLocalFileArchive: (filename: string, sizeGib: number) => void;
  toggleBookmark: (articleId: string) => void;
  adjustFontStep: (delta: number) => void;
  setDiagramZoom: (zoom: number) => void;
  setLocalAiEnabled: (enabled: boolean) => void;
  upsertInlineNote: (note: Omit<InlineNote, 'id' | 'updatedAt'> & { id?: string }) => InlineNote;
  updateNoteContent: (noteId: string, content: string) => void;
  deleteNote: (noteId: string) => void;
  toggleDynDonSourceZim: (zimId: string) => void;
  setDynDonScope: (scope: 'whole' | 'selected') => void;
  toggleDynDonTopic: (topicId: string) => void;
  setDynDonPlannedGib: (gib: number) => void;
  setMediaDetailPolicy: (policy: AppPreferences['mediaDetailPolicy']) => void;
  applyDynDonPlan: () => void;
  exportStitchedZim: (customName: string) => void;
  setActiveStorageLocation: (locId: string) => void;
  updatePreferences: (patch: Partial<AppPreferences>) => void;
  resetWorkspace: () => void;
}

const EnzimeContext = createContext<EnzimeContextValue | null>(null);

export const EnzimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<EnzimeState>(loadInitialState);

  useEffect(() => {
    try {
      const toSave = { ...state, activeModal: null, toastMessage: null };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // ignore storage quota errors
    }
  }, [state]);

  useEffect(() => {
    if (!state.toastMessage) return;
    const t = setTimeout(() => {
      setState((prev) => ({ ...prev, toastMessage: null }));
    }, 3200);
    return () => clearTimeout(t);
  }, [state.toastMessage]);

  const usedStorageGib = useMemo(
    () => Number(state.archives.reduce((sum, a) => sum + a.sizeGib, 0).toFixed(1)),
    [state.archives]
  );

  const freeStorageGib = useMemo(
    () => Number(Math.max(0, state.preferences.deviceCapacityGib - usedStorageGib).toFixed(1)),
    [state.preferences.deviceCapacityGib, usedStorageGib]
  );

  const activeArchive = useMemo(
    () => state.archives.find((a) => a.id === state.activeZimId) ?? state.archives[0],
    [state.archives, state.activeZimId]
  );

  const activeArticle = useMemo(() => {
    const byId = state.articles.find((a) => a.id === state.activeArticleId);
    if (byId && byId.zimId === activeArchive.id) return byId;
    return state.articles.find((a) => a.zimId === activeArchive.id) ?? state.articles[0];
  }, [state.articles, state.activeArticleId, activeArchive.id]);

  const showToast = (msg: string) => {
    setState((prev) => ({ ...prev, toastMessage: msg }));
  };

  const navigate: EnzimeContextValue['navigate'] = (route, opts) => {
    setState((prev) => {
      let nextZimId = opts?.zimId ?? prev.activeZimId;
      let nextArticleId = opts?.articleId ?? prev.activeArticleId;

      if (opts?.zimId && !opts?.articleId) {
        const match = prev.articles.find((a) => a.zimId === opts.zimId);
        if (match) nextArticleId = match.id;
      }
      if (opts?.articleId && !opts?.zimId) {
        const art = prev.articles.find((a) => a.id === opts.articleId);
        if (art) nextZimId = art.zimId;
      }

      const nextArchives =
        route === 'R05'
          ? prev.archives.map((a) =>
              a.id === nextZimId ? { ...a, lastOpenedLabel: 'Opened just now', lastOpenedRank: 0 } : a
            )
          : prev.archives;

      return {
        ...prev,
        route,
        activeModal: null,
        activeZimId: nextZimId,
        activeArticleId: nextArticleId,
        archives: nextArchives,
        dyndonMode: opts?.dyndonMode ?? prev.dyndonMode,
        dyndonSourceZims:
          opts?.stitchZims && opts.stitchZims.length > 0
            ? opts.stitchZims
            : opts?.zimId && route === 'D01'
            ? [opts.zimId]
            : prev.dyndonSourceZims,
      };
    });
  };

  const openModal = (modal: ModalId) => setState((prev) => ({ ...prev, activeModal: modal }));
  const closeModal = () => setState((prev) => ({ ...prev, activeModal: null }));

  const toggleStitchSelection = (zimId: string) => {
    setState((prev) => {
      const exists = prev.stitchSelectedZimIds.includes(zimId);
      const next = exists
        ? prev.stitchSelectedZimIds.filter((id) => id !== zimId)
        : [...prev.stitchSelectedZimIds, zimId];
      return { ...prev, stitchSelectedZimIds: next };
    });
  };

  const deleteArchive = (zimId: string) => {
    setState((prev) => {
      if (prev.archives.length <= 1) {
        return { ...prev, toastMessage: 'Keep at least one archive in your offline library.' };
      }
      const nextArchives = prev.archives.filter((a) => a.id !== zimId);
      const nextActive = prev.activeZimId === zimId ? nextArchives[0].id : prev.activeZimId;
      return {
        ...prev,
        archives: nextArchives,
        activeZimId: nextActive,
        stitchSelectedZimIds: prev.stitchSelectedZimIds.filter((id) => id !== zimId),
        dyndonSourceZims: prev.dyndonSourceZims.filter((id) => id !== zimId),
        toastMessage: `Removed ${zimId} from local storage`,
      };
    });
  };

  const importCatalogArchive = (entry: CatalogEntry) => {
    setState((prev) => {
      if (prev.archives.some((a) => a.id === entry.id)) {
        return { ...prev, activeModal: null, toastMessage: `${entry.shortTitle} is already installed` };
      }
      const newArchive: ZimArchive = {
        id: entry.id,
        title: entry.title,
        shortTitle: entry.shortTitle,
        sizeGib: entry.sizeGib,
        articleCount: entry.articleCount,
        status: 'VERIFIED',
        language: entry.language,
        description: entry.description,
        lastOpenedLabel: 'Added just now',
        lastOpenedRank: 0,
        sha256: '4d20f91a8e11...c402',
        topics: entry.topics,
      };
      const newArticle: Article = {
        id: `intro-${entry.id}`,
        zimId: entry.id,
        category: `${entry.shortTitle} · Overview`,
        title: `${entry.title} — Field Index`,
        readProgress: 12,
        lastOpenedLabel: 'Just now',
        blocks: [
          {
            id: `blk-${entry.id}-1`,
            anchor: `sec-${entry.id}-intro`,
            semanticLabel: `${entry.shortTitle} offline scope`,
            type: 'paragraph',
            text: `{{cite-${entry.id}-1}} Topics indexed for zero-network access: ${entry.topics.join(', ')}.`,
            citations: [{ citeId: `cite-${entry.id}-1`, text: entry.description }],
          },
          {
            id: `blk-${entry.id}-2`,
            anchor: `sec-${entry.id}-caution`,
            semanticLabel: 'Archive verification',
            type: 'caution',
            text: `{{cite-${entry.id}-2}} All ${entry.articleCount.toLocaleString()} entries are locally checksum-verified for offline reference.`,
            citations: [
              { citeId: `cite-${entry.id}-2`, text: `SHA-256 verified (${entry.sizeGib.toFixed(1)} GiB)` },
            ],
          },
        ],
        synthesis: {
          prompt: `Summarize installed coverage for ${entry.shortTitle}`,
          latencyLabel: '0.8s · 16.5 tok/s',
          responseSegments: [
            { text: `${entry.title} provides ${entry.articleCount.toLocaleString()} offline articles ` },
            { text: '[1]', citeStep: 0, tone: 'primary' },
            { text: ' with verified local checksums ' },
            { text: '[2]', citeStep: 1, tone: 'secondary' },
            { text: '.' },
          ],
          stations: [
            {
              stepIndex: 0,
              citeId: `cite-${entry.id}-1`,
              title: `${entry.shortTitle} coverage`,
              lineLabel: `${entry.id} · Index`,
              tone: 'primary',
            },
            {
              stepIndex: 1,
              citeId: `cite-${entry.id}-2`,
              title: 'Checksum verified',
              lineLabel: 'Integrity · SHA-256',
              tone: 'secondary',
            },
          ],
          domNoteSummary: `${entry.title} (${entry.sizeGib.toFixed(1)} GiB) verified for offline access.`,
        },
      };

      return {
        ...prev,
        archives: [newArchive, ...prev.archives],
        articles: [...prev.articles, newArticle],
        activeModal: null,
        toastMessage: `Installed ${entry.id} (${entry.sizeGib.toFixed(1)} GiB)`,
      };
    });
  };

  const importLocalFileArchive = (filename: string, sizeGib: number) => {
    const cleanName = filename.endsWith('.zim') ? filename : `${filename}.zim`;
    importCatalogArchive({
      id: cleanName,
      title: cleanName.replace(/\.zim$/i, '').replace(/[_-]+/g, ' '),
      shortTitle: cleanName.slice(0, 14),
      sizeGib: Number(Math.max(0.2, sizeGib).toFixed(1)),
      articleCount: Math.round(sizeGib * 4200),
      language: 'en',
      description: 'Locally imported ZIM archive verified by EnZIME offline checksum inspection.',
      topics: ['Imported Reference', 'Full-Text Index'],
    });
  };

  const toggleBookmark = (articleId: string) => {
    setState((prev) => {
      const exists = prev.bookmarkedArticleIds.includes(articleId);
      const next = exists
        ? prev.bookmarkedArticleIds.filter((id) => id !== articleId)
        : [...prev.bookmarkedArticleIds, articleId];
      return {
        ...prev,
        bookmarkedArticleIds: next,
        toastMessage: exists ? 'Bookmark removed' : 'Article bookmarked locally',
      };
    });
  };

  const adjustFontStep = (delta: number) => {
    setState((prev) => ({
      ...prev,
      preferences: {
        ...prev.preferences,
        readerFontStep: Math.max(-2, Math.min(4, prev.preferences.readerFontStep + delta)),
      },
    }));
  };

  const setDiagramZoom = (zoom: number) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, diagramZoom: zoom },
    }));
  };

  const setLocalAiEnabled = (enabled: boolean) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, localAiEnabled: enabled },
    }));
  };

  const upsertInlineNote: EnzimeContextValue['upsertInlineNote'] = (noteInput) => {
    const newNote: InlineNote = {
      id: noteInput.id ?? `note-${Date.now()}`,
      zimId: noteInput.zimId,
      articleId: noteInput.articleId,
      anchor: noteInput.anchor,
      semanticLabel: noteInput.semanticLabel,
      kind: noteInput.kind,
      badges: noteInput.badges,
      content: noteInput.content,
      isAiGenerated: noteInput.isAiGenerated,
      sketchPaths: noteInput.sketchPaths,
      audioDuration: noteInput.audioDuration,
      attachmentLabel: noteInput.attachmentLabel,
      updatedAt: 'Just now',
    };
    setState((prev) => {
      const existsIdx = prev.notes.findIndex(
        (n) => n.id === newNote.id || (n.articleId === newNote.articleId && n.anchor === newNote.anchor && !noteInput.isAiGenerated && !n.isAiGenerated)
      );
      const nextNotes =
        existsIdx >= 0
          ? prev.notes.map((n, i) => (i === existsIdx ? { ...n, ...newNote, id: n.id } : n))
          : [...prev.notes, newNote];
      return { ...prev, notes: nextNotes };
    });
    return newNote;
  };

  const updateNoteContent = (noteId: string, content: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.map((n) => (n.id === noteId ? { ...n, content, updatedAt: 'Just now' } : n)),
    }));
  };

  const deleteNote = (noteId: string) => {
    setState((prev) => ({
      ...prev,
      notes: prev.notes.filter((n) => n.id !== noteId),
      toastMessage: 'Anchored note removed',
    }));
  };

  const toggleDynDonSourceZim = (zimId: string) => {
    setState((prev) => {
      const exists = prev.dyndonSourceZims.includes(zimId);
      const next = exists
        ? prev.dyndonSourceZims.filter((id) => id !== zimId)
        : [...prev.dyndonSourceZims, zimId];
      return { ...prev, dyndonSourceZims: next };
    });
  };

  const setDynDonScope = (scope: 'whole' | 'selected') => {
    setState((prev) => ({ ...prev, dyndonScope: scope }));
  };

  const toggleDynDonTopic = (topicId: string) => {
    setState((prev) => {
      const nextTopics = prev.dyndonTopics.map((t) =>
        t.id === topicId ? { ...t, checked: !t.checked } : t
      );
      const zimSum = nextTopics.filter((t) => t.checked).reduce((s, t) => s + t.gib, 0);
      const nextTotal = Math.max(6.0, Math.min(17.6, Number((zimSum + 4.0 + 2.0).toFixed(1))));
      return {
        ...prev,
        dyndonTopics: nextTopics,
        dyndonPlannedGib: nextTotal,
      };
    });
  };

  const setDynDonPlannedGib = (gib: number) => {
    setState((prev) => ({
      ...prev,
      dyndonPlannedGib: Number(Math.max(6.0, Math.min(17.6, gib)).toFixed(1)),
    }));
  };

  const setMediaDetailPolicy = (policy: AppPreferences['mediaDetailPolicy']) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, mediaDetailPolicy: policy },
    }));
  };

  const applyDynDonPlan = () => {
    setState((prev) => {
      const targetZimGib = Math.max(1.2, Number((prev.dyndonPlannedGib - 6.0).toFixed(1)));
      const checkedCount = prev.dyndonTopics.filter((t) => t.checked).length;
      const updatedArchives = prev.archives.map((arch) => {
        if (arch.id === 'faa_flying_excerpt_2026.zim') {
          return {
            ...arch,
            sizeGib: Number(Math.max(0.8, targetZimGib * 0.3).toFixed(1)),
            status: 'CUSTOM EXCERPT' as const,
            lastOpenedLabel: 'Resized just now',
          };
        }
        if (arch.id === 'en_wiki_dyndon_68pct.zim' && prev.dyndonScope === 'whole') {
          const pct = Math.round((prev.dyndonPlannedGib / 17.6) * 100);
          return {
            ...arch,
            sizeGib: Number(Math.max(2.0, targetZimGib * 0.7).toFixed(1)),
            status: '68% SCALED' as const,
            description: `Resized via DynDon (${pct}% retention · ${checkedCount} core topics active).`,
          };
        }
        return arch;
      });
      return {
        ...prev,
        archives: updatedArchives,
        activeModal: null,
        toastMessage: `Applied DynDon storage plan (${prev.dyndonPlannedGib.toFixed(1)} GiB total)`,
      };
    });
  };

  const exportStitchedZim = (customName: string) => {
    setState((prev) => {
      const safeId =
        (customName.trim().toLowerCase().replace(/[^a-z0-9_-]+/g, '_') || 'dyndon_stitched_2026') +
        '.zim';
      const targetZimGib = Math.max(1.0, Number((prev.dyndonPlannedGib - 6.0).toFixed(1)));
      const sourceNames = prev.archives
        .filter((a) => prev.dyndonSourceZims.includes(a.id))
        .map((a) => a.shortTitle);
      const checkedTopics = prev.dyndonTopics.filter((t) => t.checked).map((t) => t.label);
      const newZim: ZimArchive = {
        id: safeId,
        title: customName.trim() || 'DynDon Stitched Field Edition',
        shortTitle: 'Stitched ZIM',
        sizeGib: Number(Math.min(targetZimGib, 4.8).toFixed(1)),
        articleCount: Math.max(850, checkedTopics.length * 1420),
        status: 'STITCHED',
        language: 'en',
        description: `Stitched from ${sourceNames.join(' + ') || 'selected sources'} (${checkedTopics.length} topics, ${prev.preferences.mediaDetailPolicy}).`,
        lastOpenedLabel: 'Exported just now',
        lastOpenedRank: 0,
        sha256: '7e81a4b29c01...f910',
        topics: checkedTopics.length > 0 ? checkedTopics : ['Custom Field Excerpt'],
      };
      const newArticle: Article = {
        id: `stitched-${Date.now()}`,
        zimId: safeId,
        category: 'DynDon Stitched Archive · Custom Build',
        title: `${newZim.title} — Brief`,
        readProgress: 10,
        lastOpenedLabel: 'Just now',
        blocks: [
          {
            id: 'stitch-b1',
            anchor: 'sec-stitch-manifest',
            semanticLabel: 'Stitched topic manifest',
            type: 'paragraph',
            text: `{{cite-stitch-1}} Built offline from ${sourceNames.join(', ') || 'installed ZIMs'} using ${prev.preferences.mediaDetailPolicy} compression.`,
            citations: [
              {
                citeId: 'cite-stitch-1',
                text: `Topics included: ${newZim.topics.join(', ')}`,
              },
            ],
          },
          {
            id: 'stitch-b2',
            anchor: 'sec-stitch-verify',
            semanticLabel: 'Storage budget compliance',
            type: 'caution',
            text: `{{cite-stitch-2}} Local AI weights (4.0 GiB) and user notes (2.0 GiB) remain protected.`,
            citations: [
              {
                citeId: 'cite-stitch-2',
                text: `Final bundle footprint ${newZim.sizeGib.toFixed(1)} GiB fits within ${prev.preferences.storageBudgetGib.toFixed(1)} GiB budget`,
              },
            ],
          },
        ],
        synthesis: {
          prompt: `Verify manifest for ${safeId}`,
          latencyLabel: '0.6s · 18.0 tok/s',
          responseSegments: [
            { text: 'Stitched bundle includes ' },
            { text: '[1]', citeStep: 0, tone: 'primary' },
            { text: ' and fits the protected storage budget ' },
            { text: '[2]', citeStep: 1, tone: 'secondary' },
            { text: '.' },
          ],
          stations: [
            {
              stepIndex: 0,
              citeId: 'cite-stitch-1',
              title: 'Topic manifest',
              lineLabel: `${safeId} · Build`,
              tone: 'primary',
            },
            {
              stepIndex: 1,
              citeId: 'cite-stitch-2',
              title: 'Budget protection',
              lineLabel: 'DynDon · Verified',
              tone: 'secondary',
            },
          ],
          domNoteSummary: `Stitched ${safeId} (${newZim.sizeGib.toFixed(1)} GiB) verified within storage budget.`,
        },
      };
      return {
        ...prev,
        archives: [newZim, ...prev.archives],
        articles: [...prev.articles, newArticle],
        activeModal: null,
        route: 'R01',
        toastMessage: `Exported ${safeId} to Library`,
      };
    });
  };

  const setActiveStorageLocation = (locId: string) => {
    setState((prev) => ({
      ...prev,
      storageLocations: prev.storageLocations.map((l) => ({ ...l, active: l.id === locId })),
      toastMessage: 'Updated active offline storage location',
    }));
  };

  const updatePreferences = (patch: Partial<AppPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  };

  const resetWorkspace = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      route: 'X01',
      activeModal: null,
      archives: INITIAL_ARCHIVES,
      articles: INITIAL_ARTICLES,
      notes: INITIAL_NOTES,
      bookmarkedArticleIds: ['field-wound-irrigation'],
      activeZimId: 'en_med_2026-08.zim',
      activeArticleId: 'field-wound-irrigation',
      stitchSelectedZimIds: [],
      dyndonSourceZims: ['en_med_2026-08.zim', 'faa_flying_excerpt_2026.zim'],
      dyndonScope: 'selected',
      dyndonTopics: INITIAL_DYNDON_TOPICS,
      dyndonPlannedGib: 12.0,
      dyndonMode: 'resize',
      storageLocations: STORAGE_LOCATIONS,
      preferences: DEFAULT_PREFERENCES,
      toastMessage: 'Workspace reset to default offline collections',
    });
  };

  const value: EnzimeContextValue = {
    ...state,
    usedStorageGib,
    freeStorageGib,
    activeArchive,
    activeArticle,
    catalogEntries: CATALOG_COLLECTIONS,
    navigate,
    openModal,
    closeModal,
    showToast,
    toggleStitchSelection,
    deleteArchive,
    importCatalogArchive,
    importLocalFileArchive,
    toggleBookmark,
    adjustFontStep,
    setDiagramZoom,
    setLocalAiEnabled,
    upsertInlineNote,
    updateNoteContent,
    deleteNote,
    toggleDynDonSourceZim,
    setDynDonScope,
    toggleDynDonTopic,
    setDynDonPlannedGib,
    setMediaDetailPolicy,
    applyDynDonPlan,
    exportStitchedZim,
    setActiveStorageLocation,
    updatePreferences,
    resetWorkspace,
  };

  return <EnzimeContext.Provider value={value}>{children}</EnzimeContext.Provider>;
};

export function useEnzime() {
  const ctx = useContext(EnzimeContext);
  if (!ctx) throw new Error('useEnzime must be used within EnzimeProvider');
  return ctx;
}
