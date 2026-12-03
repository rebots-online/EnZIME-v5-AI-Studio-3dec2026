import React, { useEffect, useMemo, useState } from 'react';
import { useEnzime } from '../context/EnzimeContext';

export const LibraryScreen: React.FC = () => {
  const {
    archives,
    stitchSelectedZimIds,
    toggleStitchSelection,
    deleteArchive,
    navigate,
    openModal,
    usedStorageGib,
    preferences,
  } = useEnzime();

  const [query, setQuery] = useState('');
  const [language, setLanguage] = useState<'all' | 'en' | 'es'>('all');
  const [sortBy, setSortBy] = useState<'recent' | 'size' | 'alpha'>('recent');
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  useEffect(() => {
    const close = () => setOpenMenuId(null);
    document.addEventListener('click', close);
    return () => document.removeEventListener('click', close);
  }, []);

  const filteredArchives = useMemo(() => {
    const q = query.trim().toLowerCase();
    return archives
      .filter((a) => {
        if (language !== 'all' && a.language !== language) return false;
        if (!q) return true;
        return (
          a.title.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q) ||
          a.description.toLowerCase().includes(q) ||
          a.topics.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => {
        if (sortBy === 'size') return b.sizeGib - a.sizeGib;
        if (sortBy === 'alpha') return a.title.localeCompare(b.title);
        return a.lastOpenedRank - b.lastOpenedRank;
      });
  }, [archives, query, language, sortBy]);

  const stitchTotalGib = useMemo(
    () =>
      archives
        .filter((a) => stitchSelectedZimIds.includes(a.id))
        .reduce((sum, a) => sum + a.sizeGib, 0),
    [archives, stitchSelectedZimIds]
  );

  const stitchSummaryText =
    stitchSelectedZimIds.length === 0
      ? 'Select 2+ ZIMs to stitch into one archive'
      : stitchSelectedZimIds.length === 1
      ? `1 ZIM selected (${stitchTotalGib.toFixed(1)} GiB) · select 1+ more to stitch`
      : `${stitchSelectedZimIds.length} ZIMs selected (${stitchTotalGib.toFixed(1)} GiB) · ready to stitch`;

  const budgetFillPct = Math.min(100, (usedStorageGib / preferences.storageBudgetGib) * 100);

  return (
    <main className="flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-xl lg:py-section max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-xl lg:gap-section">
      {/* Screen Heading */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-label text-label-sm text-primary uppercase">Workspace</span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            Library
          </h1>
          <p className="text-body-md text-on-surface-variant max-w-prose text-pretty">
            Open an offline collection, resume reading, or add new knowledge to this device.
          </p>
        </div>

        <div className="hidden sm:flex flex-wrap items-center gap-gutter-sm shrink-0">
          <button
            type="button"
            onClick={() => openModal('R03')}
            className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg rounded bg-secondary-container text-on-secondary-container border border-outline-variant hover:bg-surface-container-high transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg whitespace-nowrap">Add local archive</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('D01')}
            className="inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-xl rounded bg-primary-container text-on-primary-container hover:bg-primary transition-colors duration-state-change shrink-0"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              tune
            </span>
            <span className="font-label text-label-lg font-semibold whitespace-nowrap">Get ZIMs</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Primary Column: Installed Collection (8 cols) */}
        <div className="lg:col-span-8 flex flex-col gap-gutter-lg">
          {/* Filter Bar */}
          <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-md lg:p-gutter-lg grid grid-cols-1 sm:grid-cols-12 gap-gutter-md items-end">
            <label className="sm:col-span-6 flex flex-col gap-gutter-xs">
              <span className="hidden sm:block font-label text-label-md text-on-surface">Filter library</span>
              <div className="relative flex items-center">
                <span
                  className="material-symbols-outlined text-outline text-[18px] absolute left-gutter-md pointer-events-none"
                  aria-hidden="true"
                >
                  search
                </span>
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Filter ${archives.length} saved collections...`}
                  className="w-full min-h-[44px] pl-[40px] pr-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-body-md placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </div>
            </label>

            <label className="hidden sm:flex sm:col-span-3 flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as 'all' | 'en' | 'es')}
                className="w-full min-h-[44px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="all">All ({archives.length})</option>
                <option value="en">English</option>
                <option value="es">Spanish</option>
              </select>
            </label>

            <label className="hidden sm:flex sm:col-span-3 flex-col gap-gutter-xs">
              <span className="font-label text-label-md text-on-surface">Sort by</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'recent' | 'size' | 'alpha')}
                className="w-full min-h-[44px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
              >
                <option value="recent">Recently opened</option>
                <option value="size">Size (largest)</option>
                <option value="alpha">Alphabetical</option>
              </select>
            </label>
          </div>

          {/* Multi-ZIM Stitch Bar */}
          <div className="bg-surface-container-low border border-outline-variant rounded-md px-gutter-lg py-gutter-sm flex flex-wrap items-center justify-between gap-gutter-md">
            <div className="flex items-center gap-gutter-sm">
              <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
                merge
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                {stitchSummaryText}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                navigate('D01', {
                  dyndonMode: 'stitch',
                  stitchZims:
                    stitchSelectedZimIds.length > 0
                      ? stitchSelectedZimIds
                      : ['en_med_2026-08.zim', 'faa_flying_excerpt_2026.zim'],
                })
              }
              className={`inline-flex items-center justify-center gap-gutter-xs min-h-[36px] px-gutter-md rounded transition-colors duration-state-change ${
                stitchSelectedZimIds.length >= 2
                  ? 'bg-primary-container text-on-primary-container hover:bg-primary font-semibold'
                  : 'bg-secondary-container text-on-secondary-container border border-outline-variant hover:bg-surface-container-high'
              }`}
            >
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                merge_type
              </span>
              <span className="font-label text-label-md whitespace-nowrap">Stitch selected ZIMs</span>
            </button>
          </div>

          {/* Installed Archives List */}
          {filteredArchives.length === 0 ? (
            <div className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl flex flex-col items-center justify-center text-center gap-gutter-md">
              <span className="material-symbols-outlined text-outline text-[32px]" aria-hidden="true">
                folder_off
              </span>
              <div className="flex flex-col gap-gutter-xs">
                <h2 className="font-title text-title-md text-on-surface">No matching ZIM archives</h2>
                <p className="text-body-sm text-on-surface-variant">
                  Adjust your filter query or browse additional offline collections.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setLanguage('all');
                }}
                className="min-h-[40px] px-gutter-lg rounded bg-secondary-container text-on-secondary-container border border-outline-variant font-label text-label-md"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {filteredArchives.map((archive, idx) => {
                const isSelected = stitchSelectedZimIds.includes(archive.id);
                const isMenuOpen = openMenuId === archive.id;
                const isVerified = archive.status === 'VERIFIED';

                return (
                  <article
                    key={archive.id}
                    className={`bg-surface-container-low border rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md transition-colors duration-state-change ${
                      isSelected ? 'border-primary' : 'border-outline-variant'
                    }`}
                  >
                    <header className="flex items-start gap-gutter-md">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleStitchSelection(archive.id)}
                        aria-label={`Select ${archive.title} to stitch`}
                        className="rounded border-outline text-primary-container bg-surface-container focus:ring-primary mt-1 shrink-0 cursor-pointer w-4 h-4"
                      />
                      <div className="flex flex-col gap-gutter-xs min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between sm:justify-start gap-gutter-sm">
                          <h2 className="font-title text-title-md text-on-surface">{archive.title}</h2>
                          <span
                            className={`font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-sm ${
                              isVerified
                                ? 'text-primary bg-success-container'
                                : 'text-tertiary bg-tertiary-container'
                            }`}
                          >
                            {archive.status}
                          </span>
                        </div>
                        <p className="font-mono text-body-sm text-on-surface-variant tabular-nums break-all">
                          {archive.id} · {archive.sizeGib.toFixed(1)} GiB · {archive.articleCount.toLocaleString()} articles
                        </p>
                      </div>
                    </header>

                    <p className="text-body-md text-on-surface-variant text-pretty">
                      {archive.description}
                    </p>

                    <footer className="flex flex-wrap items-center justify-between gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
                      <span className="text-body-sm text-outline">{archive.lastOpenedLabel}</span>
                      <div className="flex items-center gap-gutter-sm w-full sm:w-auto justify-end">
                        <div className="relative flex-1 sm:flex-initial">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              setOpenMenuId(isMenuOpen ? null : archive.id);
                            }}
                            aria-expanded={isMenuOpen}
                            aria-haspopup="menu"
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-gutter-xs min-h-[40px] px-gutter-md rounded bg-surface-container text-on-surface-variant hover:text-on-surface border border-outline-variant transition-colors duration-state-change"
                          >
                            <span className="font-label text-label-lg whitespace-nowrap">Manage ZIM</span>
                            <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                              expand_more
                            </span>
                          </button>
                          {isMenuOpen && (
                            <div
                              role="menu"
                              onClick={(e) => e.stopPropagation()}
                              className="absolute right-0 bottom-full mb-gutter-xs w-52 bg-surface-container-high border border-outline-variant rounded-md py-gutter-xs z-20 shadow-xl"
                            >
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  navigate('D01', { zimId: archive.id, dyndonMode: 'resize' });
                                }}
                                className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-on-surface hover:bg-surface-container transition-colors duration-state-change text-left"
                              >
                                <span className="material-symbols-outlined text-[16px] text-primary" aria-hidden="true">
                                  tune
                                </span>
                                <span>Prune / edit topics</span>
                              </button>
                              <button
                                type="button"
                                role="menuitem"
                                onClick={() => {
                                  setOpenMenuId(null);
                                  deleteArchive(archive.id);
                                }}
                                className="w-full flex items-center gap-gutter-sm px-gutter-md py-gutter-sm text-body-sm text-tertiary hover:bg-surface-container transition-colors duration-state-change text-left"
                              >
                                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                                  delete
                                </span>
                                <span>Delete ZIM</span>
                              </button>
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() => navigate('R05', { zimId: archive.id })}
                          className={`flex-1 sm:flex-initial inline-flex items-center justify-center min-h-[40px] px-gutter-lg rounded transition-colors duration-state-change whitespace-nowrap ${
                            idx === 0
                              ? 'bg-primary-container text-on-primary-container hover:bg-primary font-semibold'
                              : 'bg-secondary-container text-on-secondary-container border border-outline-variant hover:bg-surface-container-high'
                          }`}
                        >
                          <span className="font-label text-label-lg">Open in Reader</span>
                        </button>
                      </div>
                    </footer>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* Secondary Column: Dynamic Download Spotlight & Add/Manage (4 cols) */}
        <div className="lg:col-span-4 flex flex-col gap-gutter-xl">
          <section className="bg-surface-container-low border border-primary rounded-lg p-gutter-xl flex flex-col gap-gutter-md">
            <div className="flex items-center justify-between gap-gutter-sm">
              <div className="inline-flex items-center gap-gutter-xs px-gutter-sm py-0.5 rounded-sm bg-secondary-container border border-outline-variant">
                <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" aria-hidden="true" />
                <span className="font-brand text-[13px] font-bold tracking-tight text-on-surface leading-tight">
                  Get <span className="text-primary">ZIMs</span>
                </span>
              </div>
              <span className="font-mono text-mono-sm text-primary tabular-nums">
                {usedStorageGib.toFixed(1)} / {preferences.storageBudgetGib.toFixed(1)} GiB
              </span>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              <h2 className="font-title text-title-md text-on-surface">Scale or download ZIMs</h2>
              <p className="text-body-sm text-on-surface-variant text-pretty">
                Download custom ZIM excerpts by topic or compress saved collections to fit your storage.
              </p>
            </div>

            <div className="w-full h-2 rounded-full bg-surface-container-lowest border border-outline-variant overflow-hidden">
              <div
                className="h-full rounded-full bg-primary-container transition-all duration-state-change"
                style={{ width: `${budgetFillPct.toFixed(1)}%` }}
              />
            </div>

            <button
              type="button"
              onClick={() => navigate('D01')}
              className="w-full inline-flex items-center justify-center gap-gutter-sm min-h-[44px] px-gutter-lg rounded bg-primary-container text-on-primary-container hover:bg-primary transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                tune
              </span>
              <span className="font-label text-label-lg font-semibold">Get ZIMs</span>
            </button>
          </section>

          <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
            <h2 className="font-title text-title-md text-on-surface">Add &amp; manage</h2>
            <div className="flex flex-col gap-gutter-sm">
              <button
                type="button"
                onClick={() => openModal('R03')}
                className="group flex items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md px-gutter-md lg:px-gutter-lg py-gutter-md hover:bg-surface-container-high transition-colors duration-state-change text-left"
              >
                <div className="min-w-0">
                  <h3 className="font-label text-label-lg text-on-surface">Check offline files</h3>
                  <p className="text-body-sm text-on-surface-variant">
                    Confirm saved collections are complete
                  </p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant group-hover:text-on-surface text-[18px] shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </button>

              <button
                type="button"
                onClick={() => openModal('R02')}
                className="group flex items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md px-gutter-md lg:px-gutter-lg py-gutter-md hover:bg-surface-container-high transition-colors duration-state-change text-left"
              >
                <div className="min-w-0">
                  <h3 className="font-label text-label-lg text-on-surface">Browse offline wiki collections</h3>
                  <p className="text-body-sm text-on-surface-variant">
                    Medical, iFixit repair &amp; regional topo packs
                  </p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant group-hover:text-on-surface text-[18px] shrink-0" aria-hidden="true">
                  chevron_right
                </span>
              </button>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
};
