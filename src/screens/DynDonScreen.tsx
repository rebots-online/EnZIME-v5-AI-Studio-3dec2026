import React, { useEffect, useState } from 'react';
import { useEnzime } from '../context/EnzimeContext';
import { AppPreferences } from '../types/enzime';

export const DynDonScreen: React.FC = () => {
  const {
    archives,
    dyndonSourceZims,
    dyndonScope,
    dyndonTopics,
    dyndonPlannedGib,
    preferences,
    toggleDynDonSourceZim,
    setDynDonScope,
    toggleDynDonTopic,
    setDynDonPlannedGib,
    setMediaDetailPolicy,
    openModal,
  } = useEnzime();

  const [exactInput, setExactInput] = useState(dyndonPlannedGib.toFixed(1));

  useEffect(() => {
    setExactInput(dyndonPlannedGib.toFixed(1));
  }, [dyndonPlannedGib]);

  const budget = preferences.storageBudgetGib; // 16.0 default
  const originalCollectionGib = 17.6;
  const aiGib = 4.0;
  const notesGib = 2.0;
  const scratchGib = 1.0;
  const circ = 301.59;

  const clamped = Math.max(6.0, Math.min(originalCollectionGib, dyndonPlannedGib));
  const zimGib = Math.max(0, clamped - aiGib - notesGib);
  const pct = Math.round((clamped / originalCollectionGib) * 100);
  const peak = clamped + scratchGib;
  const headroom = Math.max(0, budget - clamped - scratchGib);
  const headerHeadroom = Math.max(0, budget - clamped);
  const savedGib = Math.max(0, originalCollectionGib - clamped);
  const fitsBudget = clamped <= budget;

  const zimPct = (zimGib / budget) * 100;
  const aiPct = (aiGib / budget) * 100;
  const notesPct = (notesGib / budget) * 100;
  const scratchPct = (scratchGib / budget) * 100;
  const freePct = (headroom / budget) * 100;

  const zimArc = Math.min(circ, (zimGib / budget) * circ);
  const aiArc = Math.min(circ - zimArc, (aiGib / budget) * circ);
  const notesArc = Math.min(Math.max(0, circ - zimArc - aiArc), (notesGib / budget) * circ);

  const checkedTopicCount = dyndonTopics.filter((t) => t.checked).length;

  return (
    <main className="flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-xl lg:py-section max-w-[1200px] w-full mx-auto flex flex-col gap-gutter-xl">
      {/* Screen Heading & Savings Summary */}
      <section className="flex flex-col md:flex-row md:items-end justify-between gap-gutter-lg">
        <div className="flex flex-col gap-gutter-xs">
          <span className="lg:hidden font-label text-label-sm text-secondary uppercase">
            DynDon Planner
          </span>
          <h1 className="font-headline text-headline-lg-mobile lg:text-headline-lg text-on-surface">
            ZIM Editor
          </h1>
          <p className="text-body-md text-on-surface-variant max-w-prose text-pretty">
            Add, prune, resize, or stitch ZIMs.
          </p>
        </div>

        <div className="flex items-center justify-between md:justify-start gap-gutter-md bg-surface-container-low border border-outline-variant rounded-md px-gutter-lg py-gutter-md shrink-0">
          <div className="flex flex-col">
            <span className="font-label text-label-sm text-on-surface-variant uppercase">
              Collection footprint
            </span>
            <span className="font-mono text-mono-md text-on-surface tabular-nums">
              <span className="text-outline line-through">{originalCollectionGib.toFixed(1)} GiB</span>
              <span className="mx-gutter-xs text-outline" aria-hidden="true">
                →
              </span>
              <span className="text-primary font-semibold">{clamped.toFixed(1)} GiB</span>
            </span>
          </div>
          <span className="font-mono text-mono-sm text-primary bg-success-container px-gutter-sm py-gutter-xs rounded-sm tabular-nums">
            -{savedGib.toFixed(1)} GiB saved
          </span>
        </div>
      </section>

      {/* Visual Storage Allocation Map */}
      <section
        aria-label="Device storage allocation map"
        className="hidden sm:flex bg-surface-container-low border border-outline-variant rounded-lg p-gutter-xl flex-col gap-gutter-lg"
      >
        <div className="flex flex-wrap items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-primary text-[20px]" aria-hidden="true">
              pie_chart
            </span>
            <h2 className="font-title text-title-md text-on-surface">Storage budget map</h2>
            <span className="font-mono text-mono-sm text-secondary bg-secondary-container px-gutter-sm py-gutter-xs rounded-sm tabular-nums">
              {budget.toFixed(1)} GiB budget
            </span>
          </div>
          <div className="flex items-center gap-gutter-md font-mono text-mono-sm tabular-nums">
            <span className="text-on-surface-variant">
              Allocated: <strong className="text-on-surface">{clamped.toFixed(1)} GiB</strong>
            </span>
            <span className="text-outline" aria-hidden="true">
              ·
            </span>
            <span className="text-primary">
              Headroom: <strong>{headerHeadroom.toFixed(1)} GiB</strong>
            </span>
          </div>
        </div>

        {/* Multi-Segment Proportional Bar */}
        <div className="flex flex-col gap-gutter-sm">
          <div
            className="relative w-full h-7 rounded-md bg-surface-container-lowest border border-outline-variant overflow-hidden flex p-0.5 gap-0.5"
            role="img"
            aria-label={`Proportional storage allocation: ${zimGib.toFixed(1)} GiB offline editions, ${aiGib.toFixed(1)} GiB local AI, ${notesGib.toFixed(1)} GiB user notes`}
          >
            <div
              className="h-full rounded-l-sm bg-primary-container transition-all duration-state-change"
              style={{ width: `${Math.min(100, zimPct).toFixed(1)}%` }}
              title={`Offline editions: ${zimGib.toFixed(1)} GiB`}
            />
            <div
              className="h-full bg-secondary transition-all duration-state-change"
              style={{ width: `${Math.min(100, aiPct).toFixed(1)}%` }}
              title={`Local AI runtime & weights: ${aiGib.toFixed(1)} GiB`}
            />
            <div
              className="h-full bg-tertiary transition-all duration-state-change"
              style={{ width: `${Math.min(100, notesPct).toFixed(1)}%` }}
              title={`User notes & works: ${notesGib.toFixed(1)} GiB`}
            />
            <div
              className="h-full bg-surface-container-highest border border-dashed border-outline transition-all duration-state-change"
              style={{ width: `${Math.min(100, scratchPct).toFixed(1)}%` }}
              title={`Peak scratch buffer: ${scratchGib.toFixed(1)} GiB`}
            />
            <div className="h-full flex-1 rounded-r-sm bg-surface-container-lowest" />
          </div>

          {/* Legend */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-gutter-md pt-gutter-xs">
            <div className="flex items-center gap-gutter-sm">
              <span className="w-3 h-3 rounded-sm bg-primary-container shrink-0" />
              <div className="min-w-0">
                <span className="block font-label text-label-md text-on-surface">Offline editions</span>
                <span className="block font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {zimGib.toFixed(1)} GiB ({zimPct.toFixed(1)}%)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="w-3 h-3 rounded-sm bg-secondary shrink-0" />
              <div className="min-w-0">
                <span className="block font-label text-label-md text-on-surface">Local AI weights</span>
                <span className="block font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {aiGib.toFixed(1)} GiB ({aiPct.toFixed(1)}%)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="w-3 h-3 rounded-sm bg-tertiary shrink-0" />
              <div className="min-w-0">
                <span className="block font-label text-label-md text-on-surface">User notes</span>
                <span className="block font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {notesGib.toFixed(1)} GiB ({notesPct.toFixed(1)}%)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="w-3 h-3 rounded-sm bg-surface-container-highest border border-dashed border-outline shrink-0" />
              <div className="min-w-0">
                <span className="block font-label text-label-md text-on-surface">Scratch buffer</span>
                <span className="block font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  {scratchGib.toFixed(1)} GiB (peak)
                </span>
              </div>
            </div>
            <div className="flex items-center gap-gutter-sm">
              <span className="w-3 h-3 rounded-sm bg-surface-container-lowest border border-outline-variant shrink-0" />
              <div className="min-w-0">
                <span className="block font-label text-label-md text-on-surface">Free headroom</span>
                <span className="block font-mono text-mono-sm text-primary tabular-nums">
                  {headroom.toFixed(1)} GiB ({freePct.toFixed(1)}%)
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Primary 12-Col Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start">
        {/* Primary Column: Scope & Topic Recipe (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-gutter-xl order-2 lg:order-1">
          <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
            <h2 className="font-title text-title-md text-on-surface">Scope &amp; storage budget</h2>

            {/* Source ZIMs to Stitch */}
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-label text-label-md text-on-surface">
                  Source ZIMs to stitch
                </span>
                <span className="font-mono text-mono-sm text-primary tabular-nums">
                  {dyndonSourceZims.length} of {archives.length} selected
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-gutter-xs">
                {archives.map((arch) => {
                  const checked = dyndonSourceZims.includes(arch.id);
                  return (
                    <label
                      key={arch.id}
                      className={`flex items-center justify-between gap-gutter-sm px-gutter-md min-h-[40px] rounded bg-surface-container-lowest border cursor-pointer hover:bg-surface-container transition-colors duration-state-change ${
                        checked ? 'border-primary/50' : 'border-outline-variant'
                      }`}
                    >
                      <span className="flex items-center gap-gutter-sm min-w-0">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleDynDonSourceZim(arch.id)}
                          className="rounded border-outline text-primary-container bg-surface-container focus:ring-primary shrink-0"
                        />
                        <span
                          className={`text-body-sm truncate ${
                            checked ? 'text-on-surface' : 'text-on-surface-variant'
                          }`}
                        >
                          {arch.shortTitle}
                        </span>
                      </span>
                      <span
                        className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                          checked ? 'text-on-surface-variant' : 'text-outline'
                        }`}
                      >
                        {arch.sizeGib.toFixed(1)}G
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Scope Switch */}
            <div
              className="grid grid-cols-2 gap-gutter-xs bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-xs"
              role="tablist"
              aria-label="Resize scope"
            >
              <button
                type="button"
                role="tab"
                aria-selected={dyndonScope === 'whole'}
                onClick={() => setDynDonScope('whole')}
                className={`min-h-[40px] px-gutter-md rounded font-label text-label-md transition-colors duration-state-change ${
                  dyndonScope === 'whole'
                    ? 'bg-secondary-container text-on-surface border border-outline-variant font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Whole collection
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={dyndonScope === 'selected'}
                onClick={() => setDynDonScope('selected')}
                className={`min-h-[40px] px-gutter-md rounded font-label text-label-md transition-colors duration-state-change ${
                  dyndonScope === 'selected'
                    ? 'bg-secondary-container text-on-surface border border-outline-variant font-semibold'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                Selected domains &amp; topics
              </button>
            </div>

            {/* Retention Slider */}
            <label className="flex flex-col gap-gutter-sm bg-surface-container border border-outline-variant rounded-md p-gutter-lg">
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-label text-label-md text-on-surface">Target retention</span>
                <span className="font-mono text-mono-md text-primary tabular-nums">
                  {pct}% · {clamped.toFixed(1)} GiB
                </span>
              </div>
              <div className="flex items-center gap-gutter-md min-h-[44px]">
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  10%
                </span>
                <input
                  type="range"
                  min={10}
                  max={100}
                  step={1}
                  value={pct}
                  onChange={(e) => {
                    const nextPct = Number(e.target.value);
                    setDynDonPlannedGib((nextPct / 100) * originalCollectionGib);
                  }}
                  className="w-full h-2 bg-surface-container-lowest rounded-full appearance-none cursor-pointer accent-primary-container"
                />
                <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                  100%
                </span>
              </div>
              <div className="flex justify-between font-mono text-mono-sm text-outline tabular-nums px-gutter-xs">
                <button
                  type="button"
                  onClick={() => setDynDonPlannedGib(6.5)}
                  className="hover:text-on-surface"
                >
                  Minimal
                </button>
                <button
                  type="button"
                  onClick={() => setDynDonPlannedGib(8.8)}
                  className="hover:text-on-surface"
                >
                  Compact (50%)
                </button>
                <button
                  type="button"
                  onClick={() => setDynDonPlannedGib(12.0)}
                  className="text-primary hover:underline"
                >
                  Balanced (68%)
                </button>
                <button
                  type="button"
                  onClick={() => setDynDonPlannedGib(17.6)}
                  className="hover:text-on-surface"
                >
                  Full
                </button>
              </div>
            </label>

            {/* Topic Recipe Checklist */}
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-center justify-between gap-gutter-md">
                <span className="font-label text-label-md text-on-surface">
                  Topic recipe · Aviation &amp; Navigation
                </span>
                <span className="font-mono text-mono-sm text-primary tabular-nums">
                  {checkedTopicCount} of {dyndonTopics.length} selected = {zimGib.toFixed(1)} GiB
                </span>
              </div>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md divide-y divide-outline-variant">
                {dyndonTopics.map((topic) => {
                  const share =
                    topic.checked && zimGib > 0 ? Math.round((topic.gib / zimGib) * 100) : 0;
                  return (
                    <label
                      key={topic.id}
                      className="flex items-center justify-between gap-gutter-md min-h-[44px] px-gutter-md cursor-pointer hover:bg-surface-container transition-colors duration-state-change"
                    >
                      <div className="flex items-center gap-gutter-md min-w-0">
                        <input
                          type="checkbox"
                          checked={topic.checked}
                          onChange={() => toggleDynDonTopic(topic.id)}
                          className="rounded border-outline text-primary-container bg-surface-container focus:ring-primary shrink-0"
                        />
                        <span
                          className={`text-body-md truncate ${
                            topic.checked ? 'text-on-surface' : 'text-on-surface-variant'
                          }`}
                        >
                          {topic.label}
                        </span>
                      </div>
                      <span
                        className={`font-mono text-mono-sm tabular-nums shrink-0 ${
                          topic.checked ? 'text-on-surface-variant' : 'text-tertiary'
                        }`}
                      >
                        {topic.checked
                          ? `${topic.gib.toFixed(1)} GiB · ${share}%`
                          : `${topic.gib.toFixed(1)} GiB omitted`}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Exact GiB Override & Media Detail Policy */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-gutter-md">
              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Exact target (GiB)</span>
                <input
                  type="text"
                  value={exactInput}
                  onChange={(e) => setExactInput(e.target.value)}
                  onBlur={() => {
                    const parsed = parseFloat(exactInput);
                    if (!Number.isNaN(parsed)) {
                      setDynDonPlannedGib(parsed);
                    } else {
                      setExactInput(clamped.toFixed(1));
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      const parsed = parseFloat(exactInput);
                      if (!Number.isNaN(parsed)) setDynDonPlannedGib(parsed);
                    }
                  }}
                  className="w-full min-h-[44px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface font-mono text-mono-md tabular-nums focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
              </label>

              <label className="flex flex-col gap-gutter-xs">
                <span className="font-label text-label-md text-on-surface">Media detail policy</span>
                <select
                  value={preferences.mediaDetailPolicy}
                  onChange={(e) =>
                    setMediaDetailPolicy(e.target.value as AppPreferences['mediaDetailPolicy'])
                  }
                  className="w-full min-h-[44px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-body-md focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                >
                  <option value="diagrams-compress-photos">Keep diagrams, compress photos</option>
                  <option value="full">Full media resolution</option>
                  <option value="diagrams-only">Text &amp; diagrams only</option>
                </select>
              </label>
            </div>
          </section>
        </div>

        {/* Secondary Column: Visual Storage Donut & Review (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-gutter-xl order-1 lg:order-2">
          <article className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg">
            <header className="flex items-start justify-between gap-gutter-md">
              <div>
                <h2 className="font-title text-title-md text-on-surface">Shared storage plan</h2>
                <p className="text-body-sm text-on-surface-variant">
                  Protects local AI weights &amp; user notes
                </p>
              </div>
              <span
                className={`font-mono text-mono-sm px-gutter-sm py-gutter-xs rounded-sm shrink-0 ${
                  fitsBudget
                    ? 'text-primary bg-success-container'
                    : 'text-tertiary bg-tertiary-container'
                }`}
              >
                {fitsBudget ? 'FITS BUDGET' : 'OVER BUDGET'}
              </span>
            </header>

            {/* SVG Donut Chart + Key Metrics */}
            <div className="flex flex-col sm:flex-row items-center gap-gutter-lg bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-lg">
              <div className="relative w-[132px] h-[132px] shrink-0 flex items-center justify-center">
                <svg
                  viewBox="0 0 120 120"
                  className="w-full h-full -rotate-90"
                  role="img"
                  aria-label={`Storage ring: ${clamped.toFixed(1)} GiB planned of ${budget.toFixed(1)} GiB budget`}
                >
                  <circle cx="60" cy="60" r="48" fill="none" stroke="#1E2438" strokeWidth="14" />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#34E0D4"
                    strokeWidth="14"
                    strokeDasharray={`${zimArc.toFixed(1)} ${circ}`}
                    strokeDashoffset="0"
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#BCC3FF"
                    strokeWidth="14"
                    strokeDasharray={`${aiArc.toFixed(1)} ${circ}`}
                    strokeDashoffset={(-zimArc).toFixed(1)}
                  />
                  <circle
                    cx="60"
                    cy="60"
                    r="48"
                    fill="none"
                    stroke="#FFC47C"
                    strokeWidth="14"
                    strokeDasharray={`${notesArc.toFixed(1)} ${circ}`}
                    strokeDashoffset={(-(zimArc + aiArc)).toFixed(1)}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="font-mono text-headline-sm text-on-surface tabular-nums">
                    {clamped.toFixed(1)}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant tabular-nums">
                    GiB / {budget.toFixed(1)}
                  </span>
                </div>
              </div>

              <div className="flex-1 w-full grid grid-cols-1 gap-gutter-sm">
                <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
                  <span className="text-label-sm text-on-surface-variant uppercase">Budget</span>
                  <span className="font-mono text-title-md text-on-surface tabular-nums">
                    {budget.toFixed(1)} GiB
                  </span>
                </div>
                <div className="flex items-center justify-between border-b border-outline-variant pb-gutter-xs">
                  <span className="text-label-sm text-on-surface-variant uppercase">Final</span>
                  <span className="font-mono text-title-md text-primary tabular-nums">
                    {clamped.toFixed(1)} GiB
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-label-sm text-on-surface-variant uppercase">Peak</span>
                  <span className="font-mono text-title-md text-on-surface tabular-nums">
                    {peak.toFixed(1)} GiB
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-gutter-xs text-body-sm text-on-surface-variant">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-gutter-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-primary-container inline-block" />
                  <span>Offline editions ({checkedTopicCount} topics)</span>
                </span>
                <span className="font-mono text-on-surface tabular-nums">{zimGib.toFixed(1)} GiB</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-gutter-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-secondary inline-block" />
                  Local AI runtime &amp; weights
                </span>
                <span className="font-mono text-on-surface tabular-nums">{aiGib.toFixed(1)} GiB</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-gutter-sm">
                  <span className="w-2.5 h-2.5 rounded-full bg-tertiary inline-block" />
                  User notes &amp; works
                </span>
                <span className="font-mono text-on-surface tabular-nums">{notesGib.toFixed(1)} GiB</span>
              </div>
              <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant text-on-surface-variant">
                <span>Reserved scratch buffer (peak)</span>
                <span className="font-mono tabular-nums">{scratchGib.toFixed(1)} GiB</span>
              </div>
            </div>

            <footer className="flex flex-col gap-gutter-sm pt-gutter-sm border-t border-outline-variant">
              <button
                type="button"
                onClick={() => openModal('D03')}
                className="w-full inline-flex items-center justify-center min-h-[44px] px-gutter-xl rounded bg-primary-container text-on-primary-container hover:bg-primary transition-colors duration-state-change"
              >
                <span className="font-label text-label-lg font-semibold">Review &amp; apply plan</span>
              </button>
              <button
                type="button"
                onClick={() => openModal('D08')}
                className="w-full inline-flex items-center justify-center min-h-[44px] px-gutter-xl rounded bg-secondary-container text-on-secondary-container border border-outline-variant hover:bg-surface-container-high transition-colors duration-state-change"
              >
                <span className="font-label text-label-lg">Stitch &amp; export ZIM</span>
              </button>
            </footer>
          </article>
        </div>
      </div>
    </main>
  );
};
