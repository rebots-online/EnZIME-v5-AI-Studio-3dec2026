import React, { useMemo, useState } from 'react';
import { useEnzime } from '../context/EnzimeContext';
import { runLocalSynthesisQuery } from '../data/enzimeData';
import { AppPreferences } from '../types/enzime';

export const NotesScreen: React.FC = () => {
  const {
    notes,
    articles,
    archives,
    bookmarkedArticleIds,
    navigate,
    updateNoteContent,
    deleteNote,
    toggleBookmark,
  } = useEnzime();
  const [tab, setTab] = useState<'notes' | 'bookmarks'>('notes');
  const [filter, setFilter] = useState('');

  const filteredNotes = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return notes;
    return notes.filter(
      (n) =>
        n.semanticLabel.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.zimId.toLowerCase().includes(q)
    );
  }, [notes, filter]);

  const bookmarkedArticles = useMemo(
    () => articles.filter((a) => bookmarkedArticleIds.includes(a.id)),
    [articles, bookmarkedArticleIds]
  );

  return (
    <main className="flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-xl lg:py-section max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-xl">
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-primary uppercase">Workspace</span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Notes &amp; Bookmarks
          </h1>
          <p className="text-body-md text-on-surface-variant max-w-prose">
            Meaning-anchored annotations and saved reading positions stored offline with your ZIM archives.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-gutter-xs bg-surface-container-low border border-outline-variant rounded-md p-gutter-xs shrink-0">
          <button
            type="button"
            onClick={() => setTab('notes')}
            className={`min-h-[40px] px-gutter-md rounded font-label text-label-md transition-colors ${
              tab === 'notes'
                ? 'bg-secondary-container text-on-surface border border-outline-variant font-semibold'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Notes ({notes.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('bookmarks')}
            className={`min-h-[40px] px-gutter-md rounded font-label text-label-md transition-colors ${
              tab === 'bookmarks'
                ? 'bg-secondary-container text-on-surface border border-outline-variant font-semibold'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Bookmarks ({bookmarkedArticles.length})
          </button>
        </div>
      </section>

      {tab === 'notes' ? (
        <section className="flex flex-col gap-gutter-lg">
          <div className="relative flex items-center max-w-md">
            <span className="material-symbols-outlined text-outline text-[18px] absolute left-gutter-md pointer-events-none">
              search
            </span>
            <input
              type="search"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              placeholder="Search anchored notes..."
              className="w-full min-h-[44px] pl-[40px] pr-gutter-md rounded bg-surface-container-low border border-outline-variant text-on-surface text-body-md placeholder:text-outline focus:border-primary focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
            {filteredNotes.map((note) => {
              const article = articles.find((a) => a.id === note.articleId);
              return (
                <article
                  key={note.id}
                  className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <header className="flex items-start justify-between gap-gutter-sm">
                    <div className="flex flex-col gap-gutter-xs min-w-0">
                      <span className="font-mono text-mono-sm text-primary">
                        {note.zimId} · {note.semanticLabel}
                      </span>
                      <h2 className="font-title text-title-md text-on-surface truncate">
                        {article?.title ?? note.articleId}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {note.badges.map((b) => (
                        <span
                          key={b}
                          className="font-mono text-mono-sm text-secondary bg-secondary-container px-gutter-xs py-0.5 rounded-sm"
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  </header>

                  <textarea
                    value={note.content}
                    onChange={(e) => updateNoteContent(note.id, e.target.value)}
                    rows={3}
                    className="w-full rounded bg-surface-container-lowest border border-outline-variant p-gutter-sm text-body-sm text-on-surface focus:border-primary focus:outline-none resize-none"
                  />

                  <footer className="flex items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                    <span className="font-mono text-mono-sm text-outline">{note.updatedAt}</span>
                    <div className="flex items-center gap-gutter-sm">
                      <button
                        type="button"
                        onClick={() => deleteNote(note.id)}
                        className="min-h-[36px] px-gutter-sm rounded text-body-sm text-tertiary hover:bg-surface-container"
                      >
                        Delete
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          navigate('R05', { zimId: note.zimId, articleId: note.articleId })
                        }
                        className="min-h-[36px] px-gutter-md rounded bg-secondary-container text-on-secondary-container border border-outline-variant hover:bg-surface-container-high font-label text-label-md"
                      >
                        Jump to passage
                      </button>
                    </div>
                  </footer>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
          {bookmarkedArticles.length === 0 ? (
            <div className="md:col-span-2 bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl text-center flex flex-col items-center gap-gutter-md">
              <p className="text-body-md text-on-surface-variant">
                No bookmarked articles yet. Tap the bookmark icon in the Reader to save passages for fast field recall.
              </p>
              <button
                type="button"
                onClick={() => navigate('R05')}
                className="min-h-[44px] px-gutter-lg rounded bg-primary-container text-on-primary-container font-label text-label-lg font-semibold"
              >
                Open Reader
              </button>
            </div>
          ) : (
            bookmarkedArticles.map((art) => {
              const arch = archives.find((a) => a.id === art.zimId);
              return (
                <article
                  key={art.id}
                  className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col gap-gutter-md"
                >
                  <div className="flex items-start justify-between gap-gutter-sm">
                    <div>
                      <span className="font-mono text-mono-sm text-primary">{art.zimId}</span>
                      <h2 className="font-title text-title-md text-on-surface mt-1">{art.title}</h2>
                      <p className="text-body-sm text-on-surface-variant">{arch?.title}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleBookmark(art.id)}
                      aria-label="Remove bookmark"
                      className="w-[36px] h-[36px] rounded bg-secondary-container text-primary border border-outline-variant flex items-center justify-center"
                    >
                      <span
                        className="material-symbols-outlined text-[18px]"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        bookmark
                      </span>
                    </button>
                  </div>
                  <div className="flex items-center justify-between pt-gutter-sm border-t border-outline-variant">
                    <span className="font-mono text-mono-sm text-outline tabular-nums">
                      {art.readProgress}% read · {art.lastOpenedLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => navigate('R05', { zimId: art.zimId, articleId: art.id })}
                      className="min-h-[36px] px-gutter-md rounded bg-primary-container text-on-primary-container font-label text-label-md font-semibold"
                    >
                      Open in Reader
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}
    </main>
  );
};

export const ResearchScreen: React.FC = () => {
  const { articles, activeArticle, archives, navigate } = useEnzime();
  const [query, setQuery] = useState(
    'What potable water flow rate and pressure prevent infection or clogging?'
  );
  const [synthesis, setSynthesis] = useState(() =>
    runLocalSynthesisQuery(
      'What potable water flow rate and pressure prevent infection or clogging?',
      articles,
      activeArticle
    )
  );

  const handleRun = (e: React.FormEvent) => {
    e.preventDefault();
    setSynthesis(runLocalSynthesisQuery(query, articles, activeArticle));
  };

  return (
    <main className="flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-xl lg:py-section max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-xl">
      <section className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-primary uppercase">Local AI · Cross-ZIM</span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
          Research
        </h1>
        <p className="text-body-md text-on-surface-variant max-w-prose">
          Synthesize answers grounded across all {archives.length} installed ZIM archives with traceable citation stations.
        </p>
      </section>

      <form
        onSubmit={handleRun}
        className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg flex flex-col sm:flex-row gap-gutter-sm"
      >
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Ask across Medical, Aviation, and Wiki Core..."
          className="flex-1 min-h-[44px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-body-md placeholder:text-outline focus:border-primary focus:outline-none"
        />
        <button
          type="submit"
          className="min-h-[44px] px-gutter-xl rounded bg-primary-container text-on-primary-container hover:bg-primary font-label text-label-lg font-semibold shrink-0"
        >
          Synthesize offline
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        <section className="lg:col-span-7 bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-md">
          <div className="flex items-center justify-between">
            <span className="font-label text-label-sm text-primary uppercase">
              Grounded offline response
            </span>
            <span className="font-mono text-mono-sm text-outline tabular-nums">
              {synthesis.latencyLabel}
            </span>
          </div>
          <p className="text-body-md text-on-surface leading-relaxed">
            {synthesis.responseSegments.map((seg, idx) => (
              <span
                key={idx}
                className={
                  seg.citeStep !== undefined ? 'font-mono text-primary font-semibold mx-0.5' : ''
                }
              >
                {seg.text}
              </span>
            ))}
          </p>
          <div className="pt-gutter-sm border-t border-outline-variant flex flex-wrap gap-gutter-sm">
            {articles.slice(0, 3).map((art) => (
              <button
                key={art.id}
                type="button"
                onClick={() => navigate('R05', { zimId: art.zimId, articleId: art.id })}
                className="min-h-[36px] px-gutter-md rounded bg-surface-container border border-outline-variant hover:border-primary text-body-sm text-on-surface-variant hover:text-on-surface"
              >
                Open: {art.title}
              </button>
            ))}
          </div>
        </section>

        <section className="lg:col-span-5 bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-on-surface">Citation stations</h2>
          <div className="flex flex-col gap-gutter-sm">
            {synthesis.stations.map((st, idx) => (
              <div
                key={idx}
                className="bg-surface-container border border-outline-variant rounded-md p-gutter-md flex items-center justify-between gap-gutter-sm"
              >
                <div>
                  <span className="font-mono text-mono-sm text-primary">Station {idx + 1}</span>
                  <h3 className="font-label text-label-lg text-on-surface">{st.title}</h3>
                  <p className="font-mono text-mono-sm text-on-surface-variant">{st.lineLabel}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('R05')}
                  className="min-h-[36px] px-gutter-md rounded bg-secondary-container text-on-secondary-container border border-outline-variant text-label-md"
                >
                  Inspect
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
};

export const PreferencesScreen: React.FC = () => {
  const { preferences, updatePreferences, resetWorkspace, showToast } = useEnzime();

  return (
    <main className="flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-xl lg:py-section max-w-[900px] w-full mx-auto flex flex-col gap-gutter-xl">
      <section className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-primary uppercase">Settings</span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
          Preferences
        </h1>
        <p className="text-body-md text-on-surface-variant">
          Configure offline storage ceilings, typography defaults, and on-device synthesis behavior.
        </p>
      </section>

      <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-lg">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-lg">
          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">
              DynDon storage budget (GiB)
            </span>
            <select
              value={preferences.storageBudgetGib}
              onChange={(e) => {
                updatePreferences({ storageBudgetGib: Number(e.target.value) });
                showToast('Storage budget updated');
              }}
              className="min-h-[44px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-md"
            >
              <option value={12}>12.0 GiB (Compact)</option>
              <option value={16}>16.0 GiB (Standard)</option>
              <option value={24}>24.0 GiB (Extended)</option>
              <option value={32}>32.0 GiB (Full Device)</option>
            </select>
          </label>

          <label className="flex flex-col gap-gutter-xs">
            <span className="font-label text-label-md text-on-surface">Media detail default</span>
            <select
              value={preferences.mediaDetailPolicy}
              onChange={(e) =>
                updatePreferences({
                  mediaDetailPolicy: e.target.value as AppPreferences['mediaDetailPolicy'],
                })
              }
              className="min-h-[44px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-body-md"
            >
              <option value="diagrams-compress-photos">Keep diagrams, compress photos</option>
              <option value="full">Full media resolution</option>
              <option value="diagrams-only">Text &amp; diagrams only</option>
            </select>
          </label>
        </div>

        <div className="flex items-center justify-between gap-gutter-md pt-gutter-md border-t border-outline-variant">
          <div>
            <h2 className="font-label text-label-lg text-on-surface">
              Allow Local AI DOM note insertion
            </h2>
            <p className="text-body-sm text-on-surface-variant">
              Enables direct passage annotation from the Citation Subway Map.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={preferences.localAiDomWrite}
            onClick={() => updatePreferences({ localAiDomWrite: !preferences.localAiDomWrite })}
            className={`relative inline-flex items-center w-[44px] h-[24px] rounded-full shrink-0 transition-colors ${
              preferences.localAiDomWrite ? 'bg-primary-container' : 'bg-surface-container-highest'
            }`}
          >
            <span
              className={`inline-block w-4 h-4 rounded-full transition-transform ${
                preferences.localAiDomWrite
                  ? 'bg-on-primary-container translate-x-[22px]'
                  : 'bg-outline translate-x-[4px]'
              }`}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-gutter-md pt-gutter-md border-t border-outline-variant">
          <div>
            <h2 className="font-label text-label-lg text-on-surface">Reset local workspace</h2>
            <p className="text-body-sm text-on-surface-variant">
              Restore default ZIM archives, anchored notes, and DynDon targets.
            </p>
          </div>
          <button
            type="button"
            onClick={resetWorkspace}
            className="min-h-[40px] px-gutter-lg rounded bg-secondary-container text-tertiary border border-outline-variant hover:bg-surface-container-high font-label text-label-md"
          >
            Reset defaults
          </button>
        </div>
      </section>
    </main>
  );
};

export const HelpScreen: React.FC = () => {
  const { openModal, navigate } = useEnzime();

  return (
    <main className="flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-xl lg:py-section max-w-[900px] w-full mx-auto flex flex-col gap-gutter-xl">
      <section className="flex flex-col gap-gutter-xs">
        <span className="font-label text-label-sm text-primary uppercase">Offline Field Guide</span>
        <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
          Help &amp; About EnZIME
        </h1>
        <p className="text-body-md text-on-surface-variant">
          EnZIME v5 combines an offline ZIM knowledge reader, meaning-anchored multimodal notes, on-device cited synthesis, and DynDon collection resizing.
        </p>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter-md">
        <article className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-on-surface">Meaning-Anchored Notes</h2>
          <p className="text-body-sm text-on-surface-variant">
            Click any paragraph, caution box, or diagram in the Reader to attach typed notes, freehand sketches, or voice memos directly to that passage so annotations reflow cleanly across font sizes and screen widths.
          </p>
          <button
            type="button"
            onClick={() => navigate('R05')}
            className="mt-auto self-start font-label text-label-md text-primary hover:underline"
          >
            Try in Reader →
          </button>
        </article>

        <article className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-sm">
          <h2 className="font-title text-title-md text-on-surface">DynDon Collection Resizer</h2>
          <p className="text-body-sm text-on-surface-variant">
            Scale whole ZIM archives or prune specific topic branches while reserving fixed headroom for local AI weights (4.0 GiB), user notes (2.0 GiB), and scratch compaction buffers.
          </p>
          <button
            type="button"
            onClick={() => navigate('D01')}
            className="mt-auto self-start font-label text-label-md text-primary hover:underline"
          >
            Open ZIM Editor →
          </button>
        </article>
      </div>

      <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl flex flex-wrap items-center justify-between gap-gutter-md">
        <div>
          <h2 className="font-title text-title-md text-on-surface">Run offline readiness check</h2>
          <p className="text-body-sm text-on-surface-variant">
            Verify ZIM SHA-256 checksums, local index integrity, and protected storage headroom.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openModal('X02')}
          className="min-h-[44px] px-gutter-lg rounded bg-primary-container text-on-primary-container font-label text-label-lg font-semibold"
        >
          Verify now
        </button>
      </section>
    </main>
  );
};
