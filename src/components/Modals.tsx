import React, { useMemo, useState } from 'react';
import { useEnzime } from '../context/EnzimeContext';

export const Modals: React.FC = () => {
  const {
    activeModal,
    closeModal,
    archives,
    articles,
    catalogEntries,
    storageLocations,
    dyndonPlannedGib,
    dyndonSourceZims,
    dyndonTopics,
    preferences,
    navigate,
    importCatalogArchive,
    importLocalFileArchive,
    applyDynDonPlan,
    exportStitchedZim,
    setActiveStorageLocation,
    showToast,
  } = useEnzime();

  const [searchTerm, setSearchTerm] = useState('');
  const [importFilename, setImportFilename] = useState('en_water_sanitation_2026.zim');
  const [importSize, setImportSize] = useState('1.4');
  const [stitchTitle, setStitchTitle] = useState('Field Medical & Aviation Core');
  const [verifiedIds, setVerifiedIds] = useState<string[]>([]);

  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return articles;
    return articles.filter((art) => {
      const hay = `${art.title} ${art.category} ${art.zimId} ${art.blocks.map((b) => b.text).join(' ')}`.toLowerCase();
      return hay.includes(q);
    });
  }, [articles, searchTerm]);

  if (!activeModal) return null;

  // Mobile Navigation Drawer (N00)
  if (activeModal === 'N00') {
    return (
      <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs" onClick={closeModal}>
        <nav
          aria-label="Mobile workspace menu"
          onClick={(e) => e.stopPropagation()}
          className="w-[280px] max-w-[85vw] h-full bg-surface-container-low border-l border-outline-variant p-gutter-lg flex flex-col justify-between"
        >
          <div className="flex flex-col gap-gutter-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-gutter-sm">
                <span className="material-symbols-outlined text-primary text-[20px]">hub</span>
                <span className="font-headline text-title-md text-on-surface">EnZIME v5</span>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close menu"
                className="w-[40px] h-[40px] rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>

            <div className="flex flex-col gap-gutter-xs">
              {(
                [
                  { id: 'X01', label: 'Home', icon: 'home' },
                  { id: 'R01', label: 'Library', icon: 'local_library' },
                  { id: 'R05', label: 'Reader', icon: 'menu_book' },
                  { id: 'R06', label: 'Notes & Bookmarks', icon: 'edit_note' },
                  { id: 'D01', label: 'DynDon Planner', icon: 'tune' },
                  { id: 'O01', label: 'Research', icon: 'travel_explore' },
                  { id: 'S01', label: 'Preferences', icon: 'settings' },
                  { id: 'S03', label: 'Help & About', icon: 'help' },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className="flex items-center gap-gutter-md min-h-[44px] px-gutter-md rounded text-on-surface hover:bg-surface-container text-left"
                >
                  <span className="material-symbols-outlined text-primary text-[18px]">
                    {item.icon}
                  </span>
                  <span className="font-label text-label-lg">{item.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-gutter-md border-t border-outline-variant font-mono text-mono-sm text-outline">
            v5.2.0-offline · Local
          </div>
        </nav>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-gutter-lg bg-black/65 backdrop-blur-xs"
      onClick={closeModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl max-h-[88vh] overflow-y-auto bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl flex flex-col gap-gutter-lg shadow-2xl"
      >
        {/* R04: Search All Archives */}
        {activeModal === 'R04' && (
          <>
            <header className="flex items-center justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-primary uppercase">Full-Text Index</span>
                <h2 className="font-headline text-headline-md text-on-surface">Search all archives</h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close search"
                className="w-[40px] h-[40px] rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </header>

            <div className="relative flex items-center">
              <span className="material-symbols-outlined text-outline text-[18px] absolute left-gutter-md pointer-events-none">
                search
              </span>
              <input
                type="search"
                autoFocus
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search wound irrigation, angle of attack, sand filter..."
                className="w-full min-h-[44px] pl-[40px] pr-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-body-md placeholder:text-outline focus:border-primary focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-gutter-sm">
              {searchResults.map((art) => (
                <button
                  key={art.id}
                  type="button"
                  onClick={() => navigate('R05', { zimId: art.zimId, articleId: art.id })}
                  className="flex items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant hover:border-primary rounded-md px-gutter-lg py-gutter-md text-left transition-colors"
                >
                  <div className="min-w-0">
                    <span className="font-mono text-mono-sm text-primary">{art.zimId}</span>
                    <h3 className="font-label text-label-lg text-on-surface truncate">{art.title}</h3>
                    <p className="text-body-sm text-on-surface-variant truncate">{art.category}</p>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant text-[18px] shrink-0">
                    chevron_right
                  </span>
                </button>
              ))}
              {searchResults.length === 0 && (
                <p className="text-body-sm text-on-surface-variant py-gutter-md text-center">
                  No matching entries across installed ZIMs.
                </p>
              )}
            </div>
          </>
        )}

        {/* R03: Add Local Archive / Check Offline Files */}
        {activeModal === 'R03' && (
          <>
            <header className="flex items-center justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-primary uppercase">Offline Integrity</span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Add or verify local ZIM files
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close modal"
                className="w-[40px] h-[40px] rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              <span className="font-label text-label-md text-on-surface">
                Installed archive checksums
              </span>
              {archives.map((arch) => {
                const checked = verifiedIds.includes(arch.id);
                return (
                  <div
                    key={arch.id}
                    className="flex items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md px-gutter-md py-gutter-sm"
                  >
                    <div className="min-w-0">
                      <div className="font-mono text-mono-sm text-on-surface truncate">{arch.id}</div>
                      <div className="font-mono text-mono-sm text-outline">
                        SHA-256: {arch.sha256}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setVerifiedIds((p) => (p.includes(arch.id) ? p : [...p, arch.id]));
                        showToast(`Verified ${arch.id} integrity`);
                      }}
                      className={`min-h-[36px] px-gutter-md rounded font-mono text-mono-sm shrink-0 ${
                        checked
                          ? 'bg-success-container text-primary'
                          : 'bg-secondary-container text-on-secondary-container border border-outline-variant'
                      }`}
                    >
                      {checked ? 'VERIFIED OK' : 'Verify'}
                    </button>
                  </div>
                );
              })}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                importLocalFileArchive(importFilename, parseFloat(importSize) || 1.2);
              }}
              className="bg-surface-container border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md"
            >
              <span className="font-label text-label-md text-on-surface">
                Import local .zim package
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-sm">
                <input
                  type="text"
                  value={importFilename}
                  onChange={(e) => setImportFilename(e.target.value)}
                  className="sm:col-span-2 min-h-[40px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-sm"
                />
                <input
                  type="number"
                  step="0.1"
                  min="0.2"
                  max="12"
                  value={importSize}
                  onChange={(e) => setImportSize(e.target.value)}
                  className="min-h-[40px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-sm"
                />
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-gutter-lg rounded bg-primary-container text-on-primary-container font-label text-label-lg font-semibold"
              >
                Import &amp; verify ZIM
              </button>
            </form>
          </>
        )}

        {/* R02: Browse Offline Wiki Collections */}
        {activeModal === 'R02' && (
          <>
            <header className="flex items-center justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-secondary uppercase">Offline Catalog</span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Browse ZIM collections
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close catalog"
                className="w-[40px] h-[40px] rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {catalogEntries.map((entry) => {
                const installed = archives.some((a) => a.id === entry.id);
                return (
                  <div
                    key={entry.id}
                    className="bg-surface-container border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
                  >
                    <div className="flex items-start justify-between gap-gutter-sm">
                      <div>
                        <h3 className="font-title text-title-md text-on-surface">{entry.title}</h3>
                        <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                          {entry.id} · {entry.sizeGib.toFixed(1)} GiB · {entry.articleCount.toLocaleString()} articles
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={installed}
                        onClick={() => importCatalogArchive(entry)}
                        className={`min-h-[36px] px-gutter-md rounded font-label text-label-md shrink-0 ${
                          installed
                            ? 'bg-success-container text-primary cursor-default'
                            : 'bg-primary-container text-on-primary-container font-semibold'
                        }`}
                      >
                        {installed ? 'Installed' : 'Install'}
                      </button>
                    </div>
                    <p className="text-body-sm text-on-surface-variant">{entry.description}</p>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* D03: Review & Apply Plan */}
        {activeModal === 'D03' && (
          <>
            <header className="flex items-center justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-primary uppercase">DynDon Review</span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Review &amp; apply storage plan
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close review"
                className="w-[40px] h-[40px] rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </header>

            <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm font-mono text-mono-sm">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Planned total footprint</span>
                <span className="text-primary font-semibold">{dyndonPlannedGib.toFixed(1)} GiB</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Protected Local AI + Notes</span>
                <span className="text-on-surface">6.0 GiB locked</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Media policy</span>
                <span className="text-on-surface">{preferences.mediaDetailPolicy}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Active topic branches</span>
                <span className="text-on-surface">
                  {dyndonTopics.filter((t) => t.checked).length} of {dyndonTopics.length}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-gutter-sm">
              <button
                type="button"
                onClick={closeModal}
                className="min-h-[44px] px-gutter-lg rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-lg"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={applyDynDonPlan}
                className="min-h-[44px] px-gutter-xl rounded bg-primary-container text-on-primary-container font-label text-label-lg font-semibold"
              >
                Apply plan now
              </button>
            </div>
          </>
        )}

        {/* D08: Create Excerpt / Stitch & Export ZIM */}
        {activeModal === 'D08' && (
          <>
            <header className="flex items-center justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-secondary uppercase">DynDon Export</span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Stitch &amp; export custom ZIM
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close export"
                className="w-[40px] h-[40px] rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </header>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                exportStitchedZim(stitchTitle);
              }}
              className="flex flex-col gap-gutter-md"
            >
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Output ZIM title</span>
                <input
                  type="text"
                  value={stitchTitle}
                  onChange={(e) => setStitchTitle(e.target.value)}
                  className="min-h-[44px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-body-md focus:border-primary focus:outline-none"
                />
              </label>

              <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-md text-body-sm text-on-surface-variant">
                Combining {dyndonSourceZims.length} source archives and{' '}
                {dyndonTopics.filter((t) => t.checked).length} topic branches with{' '}
                <span className="font-mono text-primary">{preferences.mediaDetailPolicy}</span>.
              </div>

              <div className="flex items-center justify-end gap-gutter-sm">
                <button
                  type="button"
                  onClick={closeModal}
                  className="min-h-[44px] px-gutter-lg rounded bg-surface-container border border-outline-variant text-on-surface-variant font-label text-label-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="min-h-[44px] px-gutter-xl rounded bg-primary-container text-on-primary-container font-label text-label-lg font-semibold"
                >
                  Export ZIM to Library
                </button>
              </div>
            </form>
          </>
        )}

        {/* D07: Storage Locations */}
        {activeModal === 'D07' && (
          <>
            <header className="flex items-center justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-primary uppercase">Storage Vaults</span>
                <h2 className="font-headline text-headline-md text-on-surface">Storage locations</h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close storage"
                className="w-[40px] h-[40px] rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {storageLocations.map((loc) => (
                <button
                  key={loc.id}
                  type="button"
                  onClick={() => setActiveStorageLocation(loc.id)}
                  className={`flex items-center justify-between gap-gutter-md rounded-md p-gutter-md border text-left transition-colors ${
                    loc.active
                      ? 'bg-surface-container border-primary'
                      : 'bg-surface-container-lowest border-outline-variant hover:bg-surface-container'
                  }`}
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-gutter-sm">
                      <span className="font-label text-label-lg text-on-surface">{loc.name}</span>
                      {loc.active && (
                        <span className="font-mono text-mono-sm text-primary bg-success-container px-gutter-xs py-0.5 rounded-sm">
                          ACTIVE
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-mono-sm text-outline truncate">{loc.mountPath}</p>
                    <p className="text-body-sm text-on-surface-variant">{loc.speedClass}</p>
                  </div>
                  <div className="text-right font-mono text-mono-sm shrink-0 tabular-nums">
                    <div className="text-primary">{loc.availableGib.toFixed(1)} GiB free</div>
                    <div className="text-outline">of {loc.totalGib.toFixed(1)} GiB</div>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        {/* X02: Verify Offline Readiness */}
        {activeModal === 'X02' && (
          <>
            <header className="flex items-center justify-between gap-gutter-md">
              <div>
                <span className="font-label text-label-sm text-primary uppercase">Preflight Check</span>
                <h2 className="font-headline text-headline-md text-on-surface">
                  Offline readiness verified
                </h2>
              </div>
              <button
                type="button"
                onClick={closeModal}
                aria-label="Close verification"
                className="w-[40px] h-[40px] rounded bg-surface-container border border-outline-variant flex items-center justify-center text-on-surface-variant"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </header>

            <div className="flex flex-col gap-gutter-sm">
              {[
                { label: `${archives.length} ZIM archives checksum-verified`, detail: 'SHA-256 pass' },
                { label: 'Full-text Xapian local search index', detail: 'Ready · 0 ms network' },
                { label: 'On-device synthesis weights (4.0 GiB)', detail: 'Protected in budget' },
                { label: 'Meaning-anchored notes vault', detail: 'Reflow-safe local persistence' },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md px-gutter-md py-gutter-sm"
                >
                  <div className="flex items-center gap-gutter-sm">
                    <span className="material-symbols-outlined text-primary text-[18px]">
                      check_circle
                    </span>
                    <span className="text-body-sm text-on-surface">{row.label}</span>
                  </div>
                  <span className="font-mono text-mono-sm text-primary">{row.detail}</span>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={closeModal}
              className="min-h-[44px] px-gutter-xl rounded bg-primary-container text-on-primary-container font-label text-label-lg font-semibold self-end"
            >
              Done
            </button>
          </>
        )}
      </div>
    </div>
  );
};
