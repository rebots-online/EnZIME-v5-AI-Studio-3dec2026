export type RouteId =
  | 'X01' // Home
  | 'R01' // Library
  | 'R05' // Reader
  | 'D01' // DynDon Planner / ZIM Editor
  | 'R06' // Notes & Highlights
  | 'O01' // Research
  | 'S01' // Preferences
  | 'S03'; // Help & About

export type ModalId =
  | null
  | 'R04' // Search all archives
  | 'R03' // Add local archive / Check offline files
  | 'R02' // Browse offline wiki collections
  | 'D03' // Review & apply DynDon plan
  | 'D08' // Create excerpt / Stitch & export ZIM
  | 'D07' // Storage locations
  | 'X02' // Verify offline readiness
  | 'N00'; // Mobile navigation drawer

export type NoteKind = 'type' | 'draw' | 'voice' | 'video' | 'snap' | 'image';

export interface ZimArchive {
  id: string;
  title: string;
  shortTitle: string;
  sizeGib: number;
  articleCount: number;
  status: 'VERIFIED' | '68% SCALED' | 'CUSTOM EXCERPT' | 'STITCHED';
  language: 'en' | 'es';
  description: string;
  lastOpenedLabel: string;
  lastOpenedRank: number; // smaller = more recent
  sha256: string;
  topics: string[];
}

export interface CitationSpanRef {
  citeId: string;
  text: string;
}

export interface ArticleBlock {
  id: string;
  anchor: string;
  semanticLabel: string;
  type: 'paragraph' | 'heading' | 'caution' | 'diagram';
  text: string;
  citations?: CitationSpanRef[];
  diagramTitle?: string;
  diagramCaption?: string;
}

export interface CitationStation {
  stepIndex: number;
  citeId: string;
  title: string;
  lineLabel: string;
  tone: 'primary' | 'secondary' | 'tertiary';
}

export interface LocalAiSynthesis {
  prompt: string;
  responseSegments: Array<{
    text: string;
    citeStep?: number;
    tone?: 'primary' | 'secondary' | 'tertiary';
  }>;
  latencyLabel: string;
  stations: CitationStation[];
  domNoteSummary: string;
}

export interface Article {
  id: string;
  zimId: string;
  category: string;
  title: string;
  readProgress: number;
  lastOpenedLabel: string;
  blocks: ArticleBlock[];
  synthesis: LocalAiSynthesis;
}

export interface InlineNote {
  id: string;
  zimId: string;
  articleId: string;
  anchor: string;
  semanticLabel: string;
  kind: NoteKind;
  badges: string[];
  content: string;
  isAiGenerated?: boolean;
  sketchPaths?: string[];
  audioDuration?: string;
  attachmentLabel?: string;
  updatedAt: string;
}

export interface DynDonTopic {
  id: string;
  label: string;
  gib: number;
  checked: boolean;
  archiveId: string;
}

export interface StorageLocation {
  id: string;
  name: string;
  mountPath: string;
  totalGib: number;
  usedGib: number;
  availableGib: number;
  active: boolean;
  speedClass: string;
}

export interface CatalogEntry {
  id: string;
  title: string;
  shortTitle: string;
  sizeGib: number;
  articleCount: number;
  language: 'en' | 'es';
  description: string;
  topics: string[];
}

export interface AppPreferences {
  deviceCapacityGib: number;
  storageBudgetGib: number;
  readerFontStep: number; // -2 to +4
  diagramZoom: number; // 75 to 200
  localAiEnabled: boolean;
  localAiDomWrite: boolean;
  mediaDetailPolicy: 'diagrams-compress-photos' | 'full' | 'diagrams-only';
  highContrastReading: boolean;
}
