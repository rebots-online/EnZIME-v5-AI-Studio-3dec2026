import React from 'react';
import { useEnzime } from '../context/EnzimeContext';
import { RouteId } from '../types/enzime';

interface AppShellProps {
  children: React.ReactNode;
}

const BREADCRUMBS: Record<RouteId, string[]> = {
  X01: ['EnZIME', 'Start'],
  R01: ['EnZIME', 'Workspace'],
  R05: ['EnZIME', 'Workspace', 'Reader'],
  D01: ['EnZIME', 'ZIM Editor'],
  R06: ['EnZIME', 'Workspace', 'Notes'],
  O01: ['EnZIME', 'Research'],
  S01: ['EnZIME', 'Preferences'],
  S03: ['EnZIME', 'Help & About'],
};

export const AppShell: React.FC<AppShellProps> = ({ children }) => {
  const {
    route,
    navigate,
    openModal,
    activeArticle,
    bookmarkedArticleIds,
    toggleBookmark,
    toastMessage,
  } = useEnzime();

  const isBookmarked = bookmarkedArticleIds.includes(activeArticle.id);
  const crumbs = BREADCRUMBS[route];

  const navButtonClass = (target: RouteId) =>
    route === target
      ? 'flex items-center gap-gutter-md min-h-[40px] px-gutter-md rounded bg-secondary-container text-on-surface border border-outline-variant text-left transition-colors duration-state-change'
      : 'flex items-center gap-gutter-md min-h-[40px] px-gutter-md rounded text-on-surface-variant hover:bg-surface-container hover:text-on-surface text-left transition-colors duration-state-change';

  const navIconClass = (target: RouteId) =>
    route === target
      ? 'material-symbols-outlined text-primary text-[18px]'
      : 'material-symbols-outlined text-[18px]';

  const mobileTabClass = (target: RouteId) =>
    route === target
      ? 'flex flex-col items-center justify-center gap-gutter-xs text-primary min-h-[44px]'
      : 'flex flex-col items-center justify-center gap-gutter-xs text-on-surface-variant hover:text-on-surface min-h-[44px]';

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface text-on-surface">
      {/* Persistent Desktop App Navigation */}
      <aside className="hidden lg:flex w-[220px] shrink-0 min-h-screen sticky top-0 h-screen bg-surface-container-low border-r border-outline-variant flex-col justify-between p-gutter-lg">
        <div className="flex flex-col gap-gutter-xl">
          <div className="flex items-center justify-between px-gutter-sm pt-gutter-xs">
            <button
              type="button"
              onClick={() => navigate('X01')}
              className="flex items-center gap-gutter-sm text-left focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-primary rounded"
            >
              <span className="material-symbols-outlined text-primary text-[22px]" aria-hidden="true">
                hub
              </span>
              <span className="font-headline text-headline-sm text-on-surface tracking-tight whitespace-nowrap">
                EnZIME
              </span>
            </button>
            <span className="font-mono text-mono-sm text-secondary bg-secondary-container px-gutter-sm py-gutter-xs rounded-sm">
              Full
            </span>
          </div>

          <nav aria-label="Primary navigation" className="flex flex-col gap-gutter-xs">
            <button
              type="button"
              onClick={() => navigate('X01')}
              aria-current={route === 'X01' ? 'page' : undefined}
              className={navButtonClass('X01')}
            >
              <span
                className={navIconClass('X01')}
                style={route === 'X01' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                home
              </span>
              <span className={`font-label text-label-lg whitespace-nowrap ${route === 'X01' ? 'font-semibold' : ''}`}>
                Home
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('R01')}
              aria-current={route === 'R01' ? 'page' : undefined}
              className={navButtonClass('R01')}
            >
              <span
                className={navIconClass('R01')}
                style={route === 'R01' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                local_library
              </span>
              <span className={`font-label text-label-lg whitespace-nowrap ${route === 'R01' ? 'font-semibold' : ''}`}>
                Library
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('R05')}
              aria-current={route === 'R05' ? 'page' : undefined}
              className={navButtonClass('R05')}
            >
              <span
                className={navIconClass('R05')}
                style={route === 'R05' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                menu_book
              </span>
              <span className={`font-label text-label-lg whitespace-nowrap ${route === 'R05' ? 'font-semibold' : ''}`}>
                Reader
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('R06')}
              aria-current={route === 'R06' ? 'page' : undefined}
              className={navButtonClass('R06')}
            >
              <span
                className={navIconClass('R06')}
                style={route === 'R06' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                edit_note
              </span>
              <span className={`font-label text-label-lg whitespace-nowrap ${route === 'R06' ? 'font-semibold' : ''}`}>
                Notes
              </span>
            </button>

            <div className="my-gutter-sm border-t border-outline-variant" />

            <button
              type="button"
              onClick={() => navigate('D01')}
              aria-current={route === 'D01' ? 'page' : undefined}
              className={navButtonClass('D01')}
            >
              <span
                className={navIconClass('D01')}
                style={route === 'D01' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                tune
              </span>
              <span className={`font-label text-label-lg whitespace-nowrap ${route === 'D01' ? 'font-semibold' : ''}`}>
                {route === 'R01' || route === 'D01' ? 'Get ZIMs' : 'DynDon Planner'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('O01')}
              aria-current={route === 'O01' ? 'page' : undefined}
              className={navButtonClass('O01')}
            >
              <span
                className={navIconClass('O01')}
                style={route === 'O01' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                travel_explore
              </span>
              <span className={`font-label text-label-lg whitespace-nowrap ${route === 'O01' ? 'font-semibold' : ''}`}>
                Research
              </span>
            </button>

            <div className="my-gutter-sm border-t border-outline-variant" />

            <button
              type="button"
              onClick={() => navigate('S01')}
              aria-current={route === 'S01' ? 'page' : undefined}
              className={navButtonClass('S01')}
            >
              <span
                className={navIconClass('S01')}
                style={route === 'S01' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                settings
              </span>
              <span className={`font-label text-label-lg whitespace-nowrap ${route === 'S01' ? 'font-semibold' : ''}`}>
                Preferences
              </span>
            </button>

            <button
              type="button"
              onClick={() => navigate('S03')}
              aria-current={route === 'S03' ? 'page' : undefined}
              className={navButtonClass('S03')}
            >
              <span
                className={navIconClass('S03')}
                style={route === 'S03' ? { fontVariationSettings: "'FILL' 1" } : undefined}
                aria-hidden="true"
              >
                help
              </span>
              <span className={`font-label text-label-lg whitespace-nowrap ${route === 'S03' ? 'font-semibold' : ''}`}>
                Help &amp; About
              </span>
            </button>
          </nav>
        </div>

        <div className="flex flex-col gap-gutter-xs px-gutter-sm pt-gutter-lg border-t border-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
            <span className="font-label text-label-md text-on-surface">Offline Ready</span>
          </div>
          <span className="font-mono text-mono-sm text-outline tabular-nums">
            v5.2.0-offline · Local
          </span>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col min-h-screen">
        {/* Desktop Top Context Bar */}
        <header className="hidden lg:flex h-[56px] shrink-0 bg-surface-container-low border-b border-outline-variant px-gutter-xl items-center justify-between gap-gutter-lg">
          <div className="flex items-center gap-gutter-sm text-body-sm">
            {crumbs.map((c, idx) => (
              <React.Fragment key={c}>
                {idx > 0 && (
                  <span className="text-outline" aria-hidden="true">
                    /
                  </span>
                )}
                <span
                  className={`font-label text-label-md ${
                    idx === crumbs.length - 1 ? 'text-on-surface' : 'text-outline'
                  }`}
                >
                  {c}
                </span>
              </React.Fragment>
            ))}
          </div>
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => openModal('R04')}
              aria-label="Search offline archives"
              className="inline-flex items-center justify-center w-[40px] h-[40px] rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:bg-surface-container-high hover:text-on-surface transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                search
              </span>
            </button>
            <button
              type="button"
              onClick={() => navigate('S03')}
              aria-label="Open Help and About"
              className="inline-flex items-center justify-center w-[40px] h-[40px] rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:bg-surface-container-high hover:text-on-surface transition-colors duration-state-change"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                help_outline
              </span>
            </button>
          </div>
        </header>

        {/* Mobile Top App Bar */}
        <header className="lg:hidden sticky top-0 z-20 h-[56px] bg-surface-container-low border-b border-outline-variant px-gutter-lg flex items-center justify-between gap-gutter-md">
          <button
            type="button"
            onClick={() => navigate('X01')}
            className="flex items-center gap-gutter-sm"
          >
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
              hub
            </span>
            <span className="font-headline text-title-md text-on-surface">EnZIME</span>
            <span className="font-mono text-mono-sm text-secondary bg-secondary-container px-gutter-sm py-gutter-xs rounded-sm">
              Full
            </span>
          </button>
          <div className="flex items-center gap-gutter-xs">
            {route === 'R05' ? (
              <button
                type="button"
                onClick={() => toggleBookmark(activeArticle.id)}
                aria-label="Bookmark article"
                aria-pressed={isBookmarked}
                className={`inline-flex items-center justify-center w-[40px] h-[40px] rounded border border-outline-variant transition-colors ${
                  isBookmarked
                    ? 'bg-secondary-container text-primary'
                    : 'bg-surface-container text-on-surface-variant'
                }`}
              >
                <span
                  className="material-symbols-outlined text-[18px]"
                  style={isBookmarked ? { fontVariationSettings: "'FILL' 1" } : undefined}
                  aria-hidden="true"
                >
                  bookmark
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => openModal('R04')}
                aria-label="Search archives"
                className="inline-flex items-center justify-center w-[40px] h-[40px] rounded bg-surface-container text-on-surface-variant border border-outline-variant"
              >
                <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                  search
                </span>
              </button>
            )}
            <button
              type="button"
              onClick={() => openModal('N00')}
              aria-label="Open navigation menu"
              className="inline-flex items-center justify-center w-[40px] h-[40px] rounded bg-surface-container text-on-surface-variant border border-outline-variant"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                menu
              </span>
            </button>
          </div>
        </header>

        {/* Main Scrollable Content */}
        <div className="flex-1 flex flex-col pb-[88px] lg:pb-0">{children}</div>

        {/* Mobile Bottom App Tabs */}
        <nav
          aria-label="Mobile tabs"
          className="lg:hidden fixed bottom-0 inset-x-0 z-20 h-[64px] bg-surface-container-low border-t border-outline-variant grid grid-cols-4"
        >
          <button
            type="button"
            onClick={() => navigate('X01')}
            aria-current={route === 'X01' ? 'page' : undefined}
            className={mobileTabClass('X01')}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              style={route === 'X01' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              home
            </span>
            <span className="font-label text-label-sm">Home</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('R01')}
            aria-current={route === 'R01' ? 'page' : undefined}
            className={mobileTabClass('R01')}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              style={route === 'R01' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              local_library
            </span>
            <span className="font-label text-label-sm">Library</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('R05')}
            aria-current={route === 'R05' ? 'page' : undefined}
            className={mobileTabClass('R05')}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              style={route === 'R05' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              menu_book
            </span>
            <span className="font-label text-label-sm">Reader</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('D01')}
            aria-current={route === 'D01' ? 'page' : undefined}
            className={mobileTabClass('D01')}
          >
            <span
              className="material-symbols-outlined text-[20px]"
              style={route === 'D01' ? { fontVariationSettings: "'FILL' 1" } : undefined}
              aria-hidden="true"
            >
              tune
            </span>
            <span className="font-label text-label-sm">DynDon</span>
          </button>
        </nav>
      </div>

      {/* Transient Toast Banner */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-[76px] lg:bottom-gutter-xl right-gutter-lg left-gutter-lg sm:left-auto z-50 bg-surface-container-highest border border-primary/60 text-on-surface px-gutter-lg py-gutter-md rounded-md shadow-lg flex items-center gap-gutter-sm max-w-md"
        >
          <span className="material-symbols-outlined text-primary text-[18px] shrink-0" aria-hidden="true">
            check_circle
          </span>
          <span className="text-body-sm text-on-surface">{toastMessage}</span>
        </div>
      )}
    </div>
  );
};
