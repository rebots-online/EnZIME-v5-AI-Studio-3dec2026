import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useEnzime } from '../context/EnzimeContext';
import { runLocalSynthesisQuery } from '../data/enzimeData';
import { ArticleBlock, InlineNote, LocalAiSynthesis, NoteKind } from '../types/enzime';

export const ReaderScreen: React.FC = () => {
  const {
    archives,
    articles,
    activeArchive,
    activeArticle,
    notes,
    bookmarkedArticleIds,
    preferences,
    navigate,
    toggleBookmark,
    adjustFontStep,
    setDiagramZoom,
    setLocalAiEnabled,
    upsertInlineNote,
    updateNoteContent,
    deleteNote,
    showToast,
  } = useEnzime();

  const [activeTool, setActiveTool] = useState<NoteKind>('type');
  const [currentStep, setCurrentStep] = useState(0);
  const [isWalking, setIsWalking] = useState(false);
  const [queryInput, setQueryInput] = useState('');
  const [customSynthesis, setCustomSynthesis] = useState<LocalAiSynthesis | null>(null);
  const [tetherCoords, setTetherCoords] = useState<{
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    visible: boolean;
  }>({ x1: 520, y1: 430, x2: 725, y2: 385, visible: false });

  // Sketch pad & voice memo state
  const [drawingNoteId, setDrawingNoteId] = useState<string | null>(null);
  const [recordingNoteId, setRecordingNoteId] = useState<string | null>(null);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const isDrawingRef = useRef(false);

  const mainRef = useRef<HTMLElement | null>(null);
  const citeRefs = useRef<Record<string, HTMLElement | null>>({});
  const stationRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  const activeSynthesis = customSynthesis ?? activeArticle.synthesis;
  const isBookmarked = bookmarkedArticleIds.includes(activeArticle.id);
  const articleNotes = useMemo(
    () => notes.filter((n) => n.articleId === activeArticle.id),
    [notes, activeArticle.id]
  );

  // Reset custom synthesis & step when article changes
  useEffect(() => {
    setCustomSynthesis(null);
    setCurrentStep(0);
    setIsWalking(false);
  }, [activeArticle.id]);

  // Compute SVG tether path
  const recomputeTether = useCallback(() => {
    const mainEl = mainRef.current;
    if (!mainEl || !preferences.localAiEnabled) {
      setTetherCoords((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const station = activeSynthesis.stations[currentStep];
    if (!station) {
      setTetherCoords((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const citeEl = citeRefs.current[station.citeId];
    const stationEl = stationRefs.current[currentStep];
    if (!citeEl || !stationEl) {
      setTetherCoords((prev) => (prev.visible ? { ...prev, visible: false } : prev));
      return;
    }
    const mRect = mainEl.getBoundingClientRect();
    const cRect = citeEl.getBoundingClientRect();
    const sRect = stationEl.getBoundingClientRect();
    const x1 = Math.round(cRect.right - mRect.left + 6);
    const y1 = Math.round(cRect.top + cRect.height / 2 - mRect.top);
    const x2 = Math.round(sRect.left - mRect.left - 8);
    const y2 = Math.round(sRect.top + sRect.height / 2 - mRect.top);
    setTetherCoords({ x1, y1, x2, y2, visible: true });
  }, [activeSynthesis.stations, currentStep, preferences.localAiEnabled]);

  useEffect(() => {
    const raf = requestAnimationFrame(recomputeTether);
    window.addEventListener('resize', recomputeTether);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', recomputeTether);
    };
  }, [recomputeTether, articleNotes.length, preferences.readerFontStep, preferences.diagramZoom]);

  // Auto-walk timer
  useEffect(() => {
    if (!isWalking || activeSynthesis.stations.length === 0) return;
    const timer = setInterval(() => {
      setCurrentStep((prev) => (prev + 1) % activeSynthesis.stations.length);
    }, 2200);
    return () => clearInterval(timer);
  }, [isWalking, activeSynthesis.stations.length]);

  // Voice memo timer
  useEffect(() => {
    if (!recordingNoteId) return;
    const t = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [recordingNoteId]);

  const activeCiteId = preferences.localAiEnabled
    ? activeSynthesis.stations[currentStep]?.citeId
    : undefined;

  const activateStep = (stepIdx: number) => {
    const len = activeSynthesis.stations.length;
    if (len === 0) return;
    const nextIdx = ((stepIdx % len) + len) % len;
    setCurrentStep(nextIdx);
    const targetId = activeSynthesis.stations[nextIdx]?.citeId;
    const targetEl = targetId ? citeRefs.current[targetId] : null;
    if (targetEl) {
      targetEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  const handlePassageClick = (block: ArticleBlock) => {
    if (block.type === 'heading') return;
    const badgeLabel =
      activeTool === 'type'
        ? 'Text'
        : activeTool === 'draw'
        ? 'Sketch'
        : activeTool === 'voice'
        ? 'Voice 0:00'
        : activeTool === 'video'
        ? 'Video clip'
        : activeTool === 'snap'
        ? 'Photo snap'
        : 'Image';

    const created = upsertInlineNote({
      zimId: activeArticle.zimId,
      articleId: activeArticle.id,
      anchor: block.anchor,
      semanticLabel: block.semanticLabel,
      kind: activeTool,
      badges: [badgeLabel],
      content:
        activeTool === 'type'
          ? 'New field note anchored to this passage...'
          : `${badgeLabel} attached to "${block.semanticLabel}". Tap to add context.`,
      sketchPaths: activeTool === 'draw' ? ['M 12 42 Q 48 14 92 38 T 168 30'] : undefined,
      audioDuration: activeTool === 'voice' ? '0:00' : undefined,
      attachmentLabel:
        activeTool === 'snap' || activeTool === 'image' || activeTool === 'video'
          ? `${block.semanticLabel} capture`
          : undefined,
    });
    if (activeTool === 'draw') setDrawingNoteId(created.id);
    if (activeTool === 'voice') {
      setRecordingNoteId(created.id);
      setRecordSeconds(0);
    }
    showToast(`Anchored ${badgeLabel.toLowerCase()} note to "${block.semanticLabel}"`);
  };

  const handleDomWriteNote = () => {
    const citedBlock =
      activeArticle.blocks.find((b) =>
        b.citations?.some((c) => c.citeId === activeCiteId)
      ) ?? activeArticle.blocks[0];

    upsertInlineNote({
      id: `ai-note-${activeArticle.id}-${Date.now()}`,
      zimId: activeArticle.zimId,
      articleId: activeArticle.id,
      anchor: citedBlock.anchor,
      semanticLabel: citedBlock.semanticLabel,
      kind: 'type',
      badges: ['Cited'],
      content: activeSynthesis.domNoteSummary,
      isAiGenerated: true,
    });
    showToast(`AI DOM note written to "${citedBlock.semanticLabel}"`);
  };

  const handleQuerySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim()) return;
    const res = runLocalSynthesisQuery(queryInput, articles, activeArticle);
    setCustomSynthesis(res);
    setCurrentStep(0);
    setIsWalking(false);
    setQueryInput('');
  };

  const handleExecCmd = (e: React.MouseEvent, cmd: string) => {
    e.preventDefault();
    try {
      document.execCommand(cmd, false, cmd === 'hiliteColor' ? '#1E2438' : undefined);
    } catch {
      // ignore unsupported execCommand
    }
  };

  const currentIdx = articles.findIndex((a) => a.id === activeArticle.id);
  const prevArticle = articles[(currentIdx - 1 + articles.length) % articles.length];
  const nextArticle = articles[(currentIdx + 1) % articles.length];

  const prosePx = 17 + preferences.readerFontStep * 1.5;
  const linePx = Math.round(prosePx * 1.62);

  const renderBlockText = (block: ArticleBlock) => {
    if (!block.citations || block.citations.length === 0) {
      return block.text;
    }
    const parts = block.text.split(/(\{\{cite-[a-z0-9-]+\}\})/g);
    return parts.map((part, idx) => {
      if (part.startsWith('{{') && part.endsWith('}}')) {
        const cid = part.slice(2, -2);
        const citation = block.citations?.find((c) => c.citeId === cid);
        if (!citation) return null;
        const isActive = activeCiteId === cid;
        return (
          <mark
            key={`${cid}-${idx}`}
            ref={(el) => {
              citeRefs.current[cid] = el;
            }}
            data-cite-id={cid}
            className={`cite-span ${isActive ? 'cite-active' : ''}`}
          >
            {citation.text}
          </mark>
        );
      }
      return <React.Fragment key={idx}>{part}</React.Fragment>;
    });
  };

  const renderInlineNoteCard = (note: InlineNote) => (
    <aside
      key={note.id}
      data-note-anchor={note.anchor}
      className={`bg-surface-container border ${
        note.isAiGenerated ? 'border-primary' : 'border-outline-variant'
      } border-l-2 border-l-primary rounded-r-md p-gutter-md flex flex-col gap-gutter-xs`}
    >
      <div className="flex flex-wrap items-center justify-between gap-gutter-xs">
        <span className="font-mono text-mono-sm text-primary flex items-center gap-1">
          <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
            {note.isAiGenerated ? 'smart_toy' : 'link'}
          </span>
          <span>
            {note.isAiGenerated ? 'AI DOM note' : 'Meaning anchor'}: {note.semanticLabel}
          </span>
        </span>
        <div className="flex items-center gap-1 font-mono text-mono-sm text-secondary">
          {note.badges.map((b) => (
            <span
              key={b}
              className={`px-gutter-xs py-0.5 rounded-sm ${
                note.isAiGenerated ? 'text-primary bg-success-container' : 'bg-secondary-container'
              }`}
            >
              {b}
            </span>
          ))}
          <button
            type="button"
            onClick={() => deleteNote(note.id)}
            aria-label="Remove anchored note"
            className="ml-1 text-outline hover:text-error transition-colors"
          >
            <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
              close
            </span>
          </button>
        </div>
      </div>

      {/* Sketch Canvas Preview / Interactive Pad */}
      {note.kind === 'draw' && (
        <div className="my-1 bg-surface-container-lowest border border-outline-variant rounded p-2 flex flex-col gap-1">
          <div className="flex items-center justify-between text-mono-sm font-mono text-outline">
            <span>Freehand sketch layer</span>
            <button
              type="button"
              onClick={() => setDrawingNoteId(drawingNoteId === note.id ? null : note.id)}
              className="text-primary hover:underline"
            >
              {drawingNoteId === note.id ? 'Done sketching' : 'Edit sketch'}
            </button>
          </div>
          <svg
            viewBox="0 0 280 72"
            className={`w-full h-[72px] rounded bg-surface-dim ${
              drawingNoteId === note.id ? 'cursor-crosshair ring-1 ring-primary/50' : ''
            }`}
            onPointerDown={(e) => {
              if (drawingNoteId !== note.id) return;
              isDrawingRef.current = true;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = Math.round(((e.clientX - rect.left) / rect.width) * 280);
              const y = Math.round(((e.clientY - rect.top) / rect.height) * 72);
              const current = note.sketchPaths ?? [];
              upsertInlineNote({
                ...note,
                sketchPaths: [...current, `M ${x} ${y}`],
              });
            }}
            onPointerMove={(e) => {
              if (!isDrawingRef.current || drawingNoteId !== note.id) return;
              const rect = e.currentTarget.getBoundingClientRect();
              const x = Math.round(((e.clientX - rect.left) / rect.width) * 280);
              const y = Math.round(((e.clientY - rect.top) / rect.height) * 72);
              const paths = [...(note.sketchPaths ?? [])];
              if (paths.length > 0) {
                paths[paths.length - 1] += ` L ${x} ${y}`;
                upsertInlineNote({ ...note, sketchPaths: paths });
              }
            }}
            onPointerUp={() => {
              isDrawingRef.current = false;
            }}
            onPointerLeave={() => {
              isDrawingRef.current = false;
            }}
          >
            {(note.sketchPaths ?? ['M 18 46 Q 74 14 140 40 T 256 26']).map((d, i) => (
              <path
                key={i}
                d={d}
                fill="none"
                stroke="#5EFDF0"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ))}
          </svg>
        </div>
      )}

      {/* Voice Memo Controls */}
      {note.kind === 'voice' && (
        <div className="my-1 bg-surface-container-lowest border border-outline-variant rounded px-gutter-md py-gutter-sm flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm">
            <span className="material-symbols-outlined text-primary text-[18px]" aria-hidden="true">
              graphic_eq
            </span>
            <span className="font-mono text-mono-sm text-on-surface tabular-nums">
              {recordingNoteId === note.id
                ? `Recording 0:${String(recordSeconds).padStart(2, '0')}`
                : `Voice memo · ${note.audioDuration ?? '0:18'}`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              if (recordingNoteId === note.id) {
                const dur = `0:${String(Math.max(3, recordSeconds)).padStart(2, '0')}`;
                upsertInlineNote({
                  ...note,
                  audioDuration: dur,
                  badges: [`Voice ${dur}`],
                });
                setRecordingNoteId(null);
              } else {
                setRecordingNoteId(note.id);
                setRecordSeconds(0);
              }
            }}
            className="px-gutter-sm py-1 rounded bg-secondary-container text-on-surface font-mono text-mono-sm hover:bg-surface-container-high"
          >
            {recordingNoteId === note.id ? 'Stop' : 'Re-record'}
          </button>
        </div>
      )}

      <div
        contentEditable
        suppressContentEditableWarning
        role="textbox"
        aria-label={`Inline note anchored to ${note.semanticLabel}`}
        onBlur={(e) => updateNoteContent(note.id, e.currentTarget.textContent ?? note.content)}
        className="text-body-sm text-on-surface focus:outline-none focus:ring-1 focus:ring-primary/40 rounded px-1 -mx-1"
      >
        {note.content}
      </div>
    </aside>
  );

  const cx = Math.round((tetherCoords.x1 + tetherCoords.x2) / 2);
  const tetherPath = `M ${tetherCoords.x1} ${tetherCoords.y1} C ${cx} ${tetherCoords.y1}, ${cx} ${tetherCoords.y2}, ${tetherCoords.x2} ${tetherCoords.y2}`;

  return (
    <main
      ref={mainRef}
      id="reader-main"
      className="relative flex-1 px-gutter-lg lg:px-gutter-xl py-gutter-xl lg:py-section max-w-[1200px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-gutter-xl items-start"
    >
      {/* Animated SVG Tether Connecting Cited Passage to Sidebar Subway Step */}
      {tetherCoords.visible && (
        <svg
          id="citation-tether-svg"
          className="hidden lg:block pointer-events-none absolute inset-0 w-full h-full z-10 overflow-visible"
          aria-hidden="true"
        >
          <defs>
            <filter id="tether-glow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          <path
            d={tetherPath}
            fill="none"
            stroke="rgba(86, 240, 228, 0.22)"
            strokeWidth="2"
          />
          <path
            d={tetherPath}
            fill="none"
            stroke="#56F0E4"
            strokeWidth="2"
            className="tether-beam"
            filter="url(#tether-glow)"
          />
          <circle
            cx={tetherCoords.x1}
            cy={tetherCoords.y1}
            r="4"
            fill="#56F0E4"
            filter="url(#tether-glow)"
          />
          <circle
            cx={tetherCoords.x2}
            cy={tetherCoords.y2}
            r="4"
            fill="#56F0E4"
            filter="url(#tether-glow)"
          />
        </svg>
      )}

      {/* Article Reading Surface (7 cols) */}
      <article className="lg:col-span-7 bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg lg:gap-gutter-xl">
        {/* Article Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-gutter-md pb-gutter-md border-b border-outline-variant">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <select
              aria-label="Select installed ZIM archive"
              value={activeArchive.id}
              onChange={(e) => navigate('R05', { zimId: e.target.value })}
              className="font-mono text-mono-sm text-primary bg-success-container border border-outline-variant rounded-sm px-gutter-sm py-gutter-xs focus:outline-none focus:border-primary max-w-[210px] truncate cursor-pointer"
            >
              {archives.map((a) => (
                <option key={a.id} value={a.id} className="bg-surface-container text-on-surface">
                  {a.id}
                </option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-gutter-xs">
            <button
              type="button"
              onClick={() => adjustFontStep(-1)}
              aria-label="Decrease text size"
              className="inline-flex items-center justify-center min-w-[36px] h-[36px] px-gutter-sm rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface font-mono text-mono-sm"
            >
              A-
            </button>
            <button
              type="button"
              onClick={() => adjustFontStep(1)}
              aria-label="Increase text size"
              className="inline-flex items-center justify-center min-w-[36px] h-[36px] px-gutter-sm rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface font-mono text-mono-sm"
            >
              A+
            </button>
            <button
              type="button"
              onClick={() => toggleBookmark(activeArticle.id)}
              aria-label="Bookmark article"
              aria-pressed={isBookmarked}
              className={`hidden sm:inline-flex items-center justify-center w-[36px] h-[36px] rounded border border-outline-variant transition-colors ${
                isBookmarked
                  ? 'bg-secondary-container text-primary'
                  : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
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
          </div>
        </div>

        {/* Notes Formatting Toolbar (CKEditor-style + Multimodal Capture) */}
        <section
          aria-label="Notes Formatting"
          className="bg-surface-container border border-outline-variant rounded-md px-gutter-md py-gutter-sm flex flex-col gap-gutter-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-gutter-sm">
            <div className="flex items-center gap-gutter-sm">
              <span className="font-label text-label-sm text-on-surface uppercase">
                Notes Formatting
              </span>
              <span className="font-mono text-mono-sm text-primary bg-success-container px-gutter-sm py-0.5 rounded-sm">
                Click canvas to add · reflow-safe
              </span>
            </div>
            <span className="hidden sm:inline font-mono text-mono-sm text-outline">
              Anchored to meaning
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-gutter-xs">
            {/* CKEditor-style Text Formatting */}
            <div
              className="hidden sm:flex items-center gap-1 pr-gutter-sm border-r border-outline-variant"
              role="group"
              aria-label="Text formatting"
            >
              {[
                { cmd: 'bold', icon: 'format_bold', label: 'Bold' },
                { cmd: 'italic', icon: 'format_italic', label: 'Italic' },
                { cmd: 'underline', icon: 'format_underlined', label: 'Underline' },
                { cmd: 'insertUnorderedList', icon: 'format_list_bulleted', label: 'Bulleted list' },
                { cmd: 'insertOrderedList', icon: 'format_list_numbered', label: 'Numbered list' },
                { cmd: 'hiliteColor', icon: 'ink_highlighter', label: 'Highlight text' },
              ].map((item) => (
                <button
                  key={item.cmd}
                  type="button"
                  onMouseDown={(e) => handleExecCmd(e, item.cmd)}
                  title={item.label}
                  aria-label={item.label}
                  className="inline-flex items-center justify-center w-[32px] h-[32px] rounded bg-surface-container-low text-on-surface-variant border border-outline-variant hover:bg-surface-container-high hover:text-on-surface"
                >
                  <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                    {item.icon}
                  </span>
                </button>
              ))}
            </div>

            {/* Multimodal Capture & Insert Controls */}
            <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Insert note media">
              {(
                [
                  { kind: 'type', icon: 'edit', label: 'Type' },
                  { kind: 'draw', icon: 'draw', label: 'Draw' },
                  { kind: 'voice', icon: 'mic', label: 'Voice' },
                  { kind: 'video', icon: 'videocam', label: 'Video' },
                  { kind: 'snap', icon: 'photo_camera', label: 'Snap' },
                  { kind: 'image', icon: 'image', label: 'Insert pic' },
                ] as const
              ).map((tool) => {
                const isActive = activeTool === tool.kind;
                return (
                  <button
                    key={tool.kind}
                    type="button"
                    onClick={() => setActiveTool(tool.kind)}
                    aria-pressed={isActive}
                    className={`inline-flex items-center gap-1 h-[32px] px-gutter-sm rounded border border-outline-variant text-label-sm transition-colors duration-state-change ${
                      isActive
                        ? 'bg-secondary-container text-on-surface'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    <span
                      className={`material-symbols-outlined text-[15px] ${
                        isActive ? 'text-primary' : ''
                      }`}
                      aria-hidden="true"
                    >
                      {tool.icon}
                    </span>
                    <span className="whitespace-nowrap">{tool.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Long-Form Editorial Content */}
        <div
          id="reading-canvas"
          className={`${
            preferences.localAiEnabled ? 'citation-focus-active' : ''
          } flex flex-col gap-gutter-lg max-w-prose`}
        >
          <div className="flex flex-col gap-gutter-sm">
            <span className="font-label text-label-sm text-outline uppercase">
              {activeArticle.category}
            </span>
            <h1 className="font-editorial text-headline-lg-mobile lg:text-editorial-lg text-on-surface text-balance">
              {activeArticle.title}
            </h1>
          </div>

          {activeArticle.blocks.map((block) => {
            const isCitedBlock =
              preferences.localAiEnabled &&
              !!activeCiteId &&
              block.citations?.some((c) => c.citeId === activeCiteId);
            const anchoredNotes = articleNotes.filter((n) => n.anchor === block.anchor);

            if (block.type === 'heading') {
              return (
                <h2
                  key={block.id}
                  className="font-headline text-headline-sm text-on-surface pt-gutter-sm"
                >
                  {block.text}
                </h2>
              );
            }

            if (block.type === 'caution') {
              return (
                <React.Fragment key={block.id}>
                  <div
                    onClick={() => handlePassageClick(block)}
                    className={`canvas-block ${
                      isCitedBlock ? 'is-cited-block' : ''
                    } bg-surface-container border border-outline-variant rounded-md p-gutter-lg flex flex-col gap-gutter-xs cursor-text hover:border-primary transition-colors duration-state-change`}
                  >
                    <span className="font-label text-label-sm text-tertiary uppercase">
                      {block.semanticLabel}
                    </span>
                    <p
                      className="text-body-sm text-on-surface text-pretty"
                      style={{ fontSize: `${Math.max(13, prosePx - 3)}px` }}
                    >
                      {renderBlockText(block)}
                    </p>
                  </div>
                  {anchoredNotes.map(renderInlineNoteCard)}
                </React.Fragment>
              );
            }

            if (block.type === 'diagram') {
              const zoomFactor = preferences.diagramZoom / 100;
              return (
                <React.Fragment key={block.id}>
                  <figure
                    onClick={() => handlePassageClick(block)}
                    className={`canvas-block ${
                      isCitedBlock ? 'is-cited-block' : ''
                    } bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm cursor-pointer hover:border-primary/60 transition-colors`}
                  >
                    <div className="flex items-center justify-between gap-gutter-sm">
                      <span className="font-mono text-mono-sm text-primary">
                        {block.diagramTitle}
                      </span>
                      <span className="font-mono text-mono-sm text-outline tabular-nums">
                        {preferences.diagramZoom}% zoom
                      </span>
                    </div>
                    <div className="overflow-x-auto py-gutter-xs flex justify-center">
                      <svg
                        viewBox="0 0 360 120"
                        style={{ width: `${Math.round(320 * zoomFactor)}px` }}
                        className="max-w-full h-auto transition-all duration-state-change"
                        role="img"
                        aria-label={block.diagramTitle}
                      >
                        <rect x="4" y="4" width="352" height="112" rx="8" fill="#171C2C" stroke="#28304D" />
                        {/* Syringe barrel */}
                        <rect x="28" y="34" width="96" height="24" rx="3" fill="#252B42" stroke="#BCC3FF" strokeWidth="1.5" />
                        <rect x="12" y="42" width="16" height="8" fill="#858CA8" />
                        {/* 18G Catheter Tip */}
                        <path d="M 124 44 L 166 56 L 166 58 L 124 48 Z" fill="#5EFDF0" />
                        {/* 2 cm standoff dashed guide */}
                        <line x1="166" y1="58" x2="218" y2="80" stroke="#FFC47C" strokeDasharray="4 3" strokeWidth="1.5" />
                        <text x="174" y="54" fill="#FFC47C" fontSize="10" fontFamily="JetBrains Mono">2 cm · 45°</text>
                        {/* Fluid stream lines */}
                        <path d="M 168 59 Q 200 72 238 82" fill="none" stroke="#34E0D4" strokeWidth="2" />
                        <path d="M 168 62 Q 198 78 232 88" fill="none" stroke="#5EFDF0" strokeWidth="1.2" strokeDasharray="3 3" />
                        {/* Tissue bed */}
                        <path d="M 190 92 Q 250 76 324 94" fill="none" stroke="#B7BDD4" strokeWidth="2.5" />
                        <text x="228" y="106" fill="#B7BDD4" fontSize="9.5" fontFamily="JetBrains Mono">5–8 PSI Wound Bed</text>
                      </svg>
                    </div>
                    <figcaption className="font-mono text-mono-sm text-outline">
                      {block.diagramCaption}
                    </figcaption>
                  </figure>
                  {anchoredNotes.map(renderInlineNoteCard)}
                </React.Fragment>
              );
            }

            return (
              <React.Fragment key={block.id}>
                <p
                  onClick={() => handlePassageClick(block)}
                  style={{ fontSize: `${prosePx}px`, lineHeight: `${linePx}px` }}
                  className={`canvas-block ${
                    isCitedBlock ? 'is-cited-block' : ''
                  } font-editorial text-on-surface-variant text-pretty cursor-text rounded py-gutter-xs px-gutter-xs -mx-gutter-xs hover:bg-surface-container transition-colors duration-state-change`}
                >
                  {renderBlockText(block)}
                </p>
                {anchoredNotes.map(renderInlineNoteCard)}
              </React.Fragment>
            );
          })}
        </div>

        {/* Article Footer Controls */}
        <footer className="flex flex-wrap items-center justify-between gap-gutter-md pt-gutter-lg border-t border-outline-variant">
          <div className="flex items-center gap-gutter-sm">
            <button
              type="button"
              onClick={() => navigate('R05', { articleId: prevArticle.id, zimId: prevArticle.zimId })}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[40px] px-gutter-md rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_back
              </span>
              <span className="font-label text-label-lg">Previous</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('R05', { articleId: nextArticle.id, zimId: nextArticle.zimId })}
              className="inline-flex items-center justify-center gap-gutter-xs min-h-[40px] px-gutter-md rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface"
            >
              <span className="font-label text-label-lg">Next</span>
              <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>
          <span className="font-mono text-mono-sm text-outline tabular-nums">
            Article {currentIdx + 1} of {articles.length}
          </span>
        </footer>
      </article>

      {/* Secondary Column: Local AI & Article Tools (5 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-gutter-xl">
        {/* Local Practical Assistant */}
        <section
          id="local-ai"
          className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-lg"
        >
          <header className="flex items-start justify-between gap-gutter-md">
            <div className="flex flex-col gap-gutter-xs">
              <div className="flex items-center gap-gutter-sm">
                <span className="font-label text-label-sm text-primary uppercase">
                  Local AI · On-Device
                </span>
                <span className="font-mono text-mono-sm text-primary bg-success-container px-gutter-xs py-0.5 rounded-sm">
                  DOM R/W
                </span>
              </div>
              <h2 className="font-title text-title-md text-on-surface">
                Synthesize with your library
              </h2>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={preferences.localAiEnabled}
              aria-label="Local AI active"
              onClick={() => setLocalAiEnabled(!preferences.localAiEnabled)}
              className={`relative inline-flex items-center w-[44px] h-[24px] rounded-full shrink-0 transition-colors duration-state-change ${
                preferences.localAiEnabled ? 'bg-primary-container' : 'bg-surface-container-highest'
              }`}
            >
              <span
                className={`inline-block w-4 h-4 rounded-full transition-transform duration-state-change ${
                  preferences.localAiEnabled
                    ? 'bg-on-primary-container translate-x-[22px]'
                    : 'bg-outline translate-x-[4px]'
                }`}
              />
            </button>
          </header>

          {preferences.localAiEnabled ? (
            <>
              <div className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm">
                <span className="font-label text-label-sm text-outline uppercase">Prompt</span>
                <p className="text-body-md text-on-surface">{activeSynthesis.prompt}</p>
              </div>

              <div className="bg-surface-container border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-md">
                <div className="flex items-center justify-between">
                  <span className="font-label text-label-sm text-primary uppercase">
                    Cited local synthesis
                  </span>
                  <span className="font-mono text-mono-sm text-outline tabular-nums">
                    {activeSynthesis.latencyLabel}
                  </span>
                </div>
                <p className="text-body-sm text-on-surface-variant text-pretty">
                  {activeSynthesis.responseSegments.map((seg, i) =>
                    seg.citeStep !== undefined ? (
                      <button
                        key={i}
                        type="button"
                        onClick={() => activateStep(seg.citeStep!)}
                        className={`font-mono text-mono-sm underline mx-0.5 ${
                          seg.tone === 'primary'
                            ? 'text-primary'
                            : seg.tone === 'secondary'
                            ? 'text-secondary'
                            : 'text-tertiary'
                        }`}
                      >
                        {seg.text}
                      </button>
                    ) : (
                      <React.Fragment key={i}>{seg.text}</React.Fragment>
                    )
                  )}
                </p>

                {/* Mini Schematic Subway Map for Citation Reasoning */}
                <div
                  className="bg-surface-container-lowest border border-outline-variant rounded-md p-gutter-md flex flex-col gap-gutter-sm"
                  aria-label="Citation reasoning subway map"
                >
                  <div className="flex items-center justify-between gap-gutter-sm">
                    <span className="font-mono text-mono-sm text-primary tabular-nums">
                      Route · Step {currentStep + 1}/{activeSynthesis.stations.length}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => activateStep(currentStep - 1)}
                        aria-label="Previous citation step"
                        className="inline-flex items-center justify-center w-[28px] h-[28px] rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          chevron_left
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => activateStep(currentStep + 1)}
                        aria-label="Next citation step"
                        className="inline-flex items-center justify-center w-[28px] h-[28px] rounded bg-surface-container text-on-surface-variant border border-outline-variant hover:text-on-surface"
                      >
                        <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                          chevron_right
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsWalking((w) => !w)}
                        className="inline-flex items-center gap-1 h-[28px] px-gutter-sm rounded bg-secondary-container text-on-surface border border-outline-variant hover:bg-surface-container-high font-label text-label-sm"
                      >
                        <span className="material-symbols-outlined text-[14px] text-primary" aria-hidden="true">
                          {isWalking ? 'pause' : 'play_arrow'}
                        </span>
                        <span>{isWalking ? 'Pause' : 'Walk'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Subway Track & Stations */}
                  <div className="relative pl-6 flex flex-col gap-gutter-sm">
                    <div
                      className="absolute left-3 top-3 bottom-3 border-l-2 border-outline-variant"
                      aria-hidden="true"
                    />
                    {activeSynthesis.stations.map((st, idx) => {
                      const isCurrent = idx === currentStep;
                      const badgeColor =
                        st.tone === 'primary'
                          ? 'bg-primary-container text-on-primary-container'
                          : st.tone === 'secondary'
                          ? 'bg-secondary text-surface-container-lowest'
                          : 'bg-tertiary text-surface-container-lowest';
                      const subColor =
                        st.tone === 'primary'
                          ? 'text-primary'
                          : st.tone === 'secondary'
                          ? 'text-secondary'
                          : 'text-tertiary';

                      return (
                        <button
                          key={`${st.citeId}-${idx}`}
                          ref={(el) => {
                            stationRefs.current[idx] = el;
                          }}
                          type="button"
                          onClick={() => activateStep(idx)}
                          aria-current={isCurrent ? 'step' : undefined}
                          className={`relative flex items-start justify-between gap-gutter-sm text-left rounded px-gutter-sm py-1.5 transition-colors duration-state-change ${
                            isCurrent
                              ? 'bg-surface-container border border-primary'
                              : 'hover:bg-surface-container border border-outline-variant'
                          }`}
                        >
                          <span
                            className={`absolute -left-[22px] top-2.5 w-4 h-4 rounded-full font-mono text-[10px] font-bold flex items-center justify-center ring-2 ring-surface-container-lowest ${badgeColor}`}
                          >
                            {idx + 1}
                          </span>
                          <div className="min-w-0">
                            <span className="block font-label text-label-sm text-on-surface">
                              {st.title}
                            </span>
                            <span className={`block font-mono text-mono-sm ${subColor}`}>
                              {st.lineLabel}
                            </span>
                          </div>
                          <span
                            className={`material-symbols-outlined text-[16px] shrink-0 mt-0.5 ${
                              isCurrent ? 'text-primary' : 'text-outline'
                            }`}
                            aria-hidden="true"
                          >
                            {isCurrent ? 'my_location' : 'arrow_forward'}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between pt-gutter-xs border-t border-outline-variant">
                    <span className="font-mono text-mono-sm text-outline">DOM write ready</span>
                    <button
                      type="button"
                      onClick={handleDomWriteNote}
                      className="inline-flex items-center gap-1 h-[28px] px-gutter-sm rounded bg-surface-container text-primary border border-outline-variant hover:bg-surface-container-high font-label text-label-sm"
                    >
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        edit_note
                      </span>
                      <span>Write note to passage</span>
                    </button>
                  </div>
                </div>
              </div>

              <form onSubmit={handleQuerySubmit} className="flex items-center gap-gutter-sm">
                <input
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Ask across installed ZIMs..."
                  className="flex-1 min-h-[44px] px-gutter-md rounded bg-surface-container-lowest border border-outline-variant text-on-surface text-body-md placeholder:text-outline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Send local query"
                  className="inline-flex items-center justify-center w-[44px] h-[44px] rounded bg-primary-container text-on-primary-container hover:bg-primary"
                >
                  <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                    arrow_upward
                  </span>
                </button>
              </form>
            </>
          ) : (
            <p className="text-body-sm text-on-surface-variant">
              On-device citation synthesis is paused. Toggle the switch above to resume cited passage reasoning.
            </p>
          )}
        </section>

        {/* Media & Reading Controls */}
        <section className="bg-surface-container-low border border-outline-variant rounded-lg p-gutter-lg lg:p-gutter-xl flex flex-col gap-gutter-md">
          <h2 className="font-title text-title-md text-on-surface">Work with this article</h2>
          <label className="flex flex-col gap-gutter-xs">
            <div className="flex items-center justify-between">
              <span className="font-label text-label-md text-on-surface">Diagram zoom</span>
              <span className="font-mono text-mono-md text-primary tabular-nums">
                {preferences.diagramZoom}%
              </span>
            </div>
            <input
              type="range"
              min={75}
              max={200}
              value={preferences.diagramZoom}
              onChange={(e) => setDiagramZoom(Number(e.target.value))}
              className="w-full h-2 bg-surface-container-lowest rounded-full appearance-none cursor-pointer accent-primary-container"
            />
          </label>
          <button
            type="button"
            onClick={() => navigate('D01', { zimId: activeArchive.id, dyndonMode: 'resize' })}
            className="flex items-center justify-between gap-gutter-md bg-surface-container border border-outline-variant rounded-md px-gutter-md py-gutter-sm hover:bg-surface-container-high text-left transition-colors"
          >
            <span className="font-label text-label-lg text-on-surface">
              Open in DynDon to adjust depth
            </span>
            <span className="material-symbols-outlined text-on-surface-variant text-[18px]" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </section>
      </div>
    </main>
  );
};
