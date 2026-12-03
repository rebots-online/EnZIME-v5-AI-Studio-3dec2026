import {
  AppPreferences,
  Article,
  CatalogEntry,
  CitationStation,
  DynDonTopic,
  InlineNote,
  LocalAiSynthesis,
  StorageLocation,
  ZimArchive,
} from '../types/enzime';

export const DEFAULT_PREFERENCES: AppPreferences = {
  deviceCapacityGib: 32.0,
  storageBudgetGib: 16.0,
  readerFontStep: 0,
  diagramZoom: 115,
  localAiEnabled: true,
  localAiDomWrite: true,
  mediaDetailPolicy: 'diagrams-compress-photos',
  highContrastReading: false,
};

export const INITIAL_ARCHIVES: ZimArchive[] = [
  {
    id: 'en_med_2026-08.zim',
    title: 'Wikipedia · Medical & First Aid',
    shortTitle: 'Medical',
    sizeGib: 4.2,
    articleCount: 48120,
    status: 'VERIFIED',
    language: 'en',
    description:
      'Complete emergency medicine, triage, pharmacology, and field wound care reference with offline diagrams.',
    lastOpenedLabel: 'Last opened 14m ago',
    lastOpenedRank: 1,
    sha256: '8f3a9c12e4b0...7d21',
    topics: ['Wound Care & Triage', 'Emergency Pharmacology', 'Trauma Airway', 'Hydration & Electrolytes'],
  },
  {
    id: 'faa_flying_excerpt_2026.zim',
    title: 'FAA Aviation & Navigation Handbook',
    shortTitle: 'Aviation',
    sizeGib: 1.8,
    articleCount: 1420,
    status: 'VERIFIED',
    language: 'en',
    description:
      'Principles of flight, instruments, weather theory, and cross-country navigation scoped via Dynamic Archive Download.',
    lastOpenedLabel: 'Last opened yesterday',
    lastOpenedRank: 2,
    sha256: '3c19b820a7d4...19e4',
    topics: ['Principles of Flight', 'Flight Controls & Instruments', 'Weather Theory', 'Cross-Country Navigation'],
  },
  {
    id: 'en_wiki_dyndon_68pct.zim',
    title: 'Wikipedia · Compact Core',
    shortTitle: 'Wiki Core',
    sizeGib: 8.2,
    articleCount: 194000,
    status: '68% SCALED',
    language: 'en',
    description:
      'Balanced-coverage edition across science, engineering, agriculture, and water systems.',
    lastOpenedLabel: 'Last opened 3 days ago',
    lastOpenedRank: 3,
    sha256: 'a91d4f08c221...50b8',
    topics: ['Water Purification', 'Solar Microgrids', 'Soil & Agronomy', 'Structural Mechanics'],
  },
];

export const CATALOG_COLLECTIONS: CatalogEntry[] = [
  {
    id: 'es_med_primer_2026.zim',
    title: 'Wikipedia · Medicina de Campo (ES)',
    shortTitle: 'Medicina ES',
    sizeGib: 2.1,
    articleCount: 19400,
    language: 'es',
    description:
      'Guía práctica de primeros auxilios, rehidratación oral, triage y manejo de heridas sin conexión.',
    topics: ['Primeros Auxilios', 'Rehidratación', 'Control de Infecciones'],
  },
  {
    id: 'ifixit_field_repair_2026.zim',
    title: 'iFixit · Field & Off-Grid Repair',
    shortTitle: 'iFixit Repair',
    sizeGib: 1.4,
    articleCount: 8650,
    language: 'en',
    description:
      'Step-by-step disassembly schematics for radios, inverters, water pumps, and portable medical monitors.',
    topics: ['Power Electronics', 'Pump Seals', 'RF Transceivers'],
  },
  {
    id: 'osm_topo_regional_2026.zim',
    title: 'OpenStreetMap · Backcountry Gazetteer',
    shortTitle: 'Topo Gazetteer',
    sizeGib: 1.1,
    articleCount: 32500,
    language: 'en',
    description:
      'Elevation benchmarks, watershed crossings, airstrip frequencies, and shelter coordinates for offline navigation.',
    topics: ['Watersheds', 'Airstrips', 'Trail Benchmarks'],
  },
];

export const INITIAL_ARTICLES: Article[] = [
  {
    id: 'field-wound-irrigation',
    zimId: 'en_med_2026-08.zim',
    category: 'Emergency Medicine · Field Reference',
    title: 'Field wound irrigation & dressing',
    readProgress: 64,
    lastOpenedLabel: '14m ago',
    blocks: [
      {
        id: 'blk-1',
        anchor: 'sec-1-intro',
        semanticLabel: 'High-volume, low-pressure irrigation',
        type: 'paragraph',
        text: 'High-volume, low-pressure irrigation is the single most effective step in reducing bacterial load and preventing infection in acute soft-tissue wounds when sterile clinical facilities are unavailable.',
      },
      {
        id: 'blk-2',
        anchor: 'sec-1-heading',
        semanticLabel: 'Solution selection & volume',
        type: 'heading',
        text: '1. Solution selection & volume',
      },
      {
        id: 'blk-3',
        anchor: 'sec-1-solution',
        semanticLabel: '18- or 19-gauge catheter tip (5–8 psi)',
        type: 'paragraph',
        text: '{{cite-1}} for initial irrigation of uncomplicated lacerations. Use at least 150–500 mL per centimeter of wound length, {{cite-2}} without driving debris deeper into tissue planes.',
        citations: [
          {
            citeId: 'cite-1',
            text: 'Potable drinking water is clinically equivalent to sterile normal saline',
          },
          {
            citeId: 'cite-2',
            text: 'delivered via an 18- or 19-gauge catheter tip to achieve 5–8 psi',
          },
        ],
      },
      {
        id: 'blk-4',
        anchor: 'sec-1-caution',
        semanticLabel: 'Clinical caution',
        type: 'caution',
        text: '{{cite-3}}; both damage fibroblasts and delay epithelialization.',
        citations: [
          {
            citeId: 'cite-3',
            text: 'Avoid concentrated hydrogen peroxide or full-strength povidone-iodine inside open tissue beds',
          },
        ],
      },
      {
        id: 'blk-5',
        anchor: 'sec-1-diagram',
        semanticLabel: 'Syringe & catheter pressure geometry',
        type: 'diagram',
        text: 'Keep the catheter tip 2 cm above the wound bed at a 45° angle to sweep particulate matter outward rather than perpendicular to fascia.',
        diagramTitle: 'Fig 1.2 · Low-Pressure Field Irrigation Geometry (5–8 PSI)',
        diagramCaption: '60 mL syringe + 18G IV catheter · 2 cm standoff · 150–500 mL/cm volume',
      },
    ],
    synthesis: {
      prompt: 'What can I substitute if I only have boiled stream water and a 60 mL syringe?',
      latencyLabel: '1.8s · 14.2 tok/s',
      responseSegments: [
        { text: 'Cooled boiled water meets potable irrigation standards ' },
        { text: '[1]', citeStep: 0, tone: 'primary' },
        { text: '. Pair your 60 mL syringe with an 18-gauge tip to maintain 5–8 psi ' },
        { text: '[2]', citeStep: 1, tone: 'secondary' },
        { text: ', and avoid peroxide or iodine inside the wound bed ' },
        { text: '[3]', citeStep: 2, tone: 'tertiary' },
        { text: '.' },
      ],
      stations: [
        {
          stepIndex: 0,
          citeId: 'cite-1',
          title: 'Potable water equivalence',
          lineLabel: 'en_med §1.1 · Primary line',
          tone: 'primary',
        },
        {
          stepIndex: 1,
          citeId: 'cite-2',
          title: '18G catheter tip & 5–8 psi',
          lineLabel: 'en_med §1.2 · Flow calc',
          tone: 'secondary',
        },
        {
          stepIndex: 2,
          citeId: 'cite-3',
          title: 'Avoid peroxide / iodine',
          lineLabel: 'Clinical caution · Safety',
          tone: 'tertiary',
        },
      ],
      domNoteSummary:
        'Cooled boiled water + 60 mL syringe (18G tip) achieves 5–8 psi without peroxide/iodine.',
    },
  },
  {
    id: 'oral-rehydration-triage',
    zimId: 'en_med_2026-08.zim',
    category: 'Emergency Medicine · Hydration',
    title: 'Oral rehydration & shock triage',
    readProgress: 42,
    lastOpenedLabel: '2h ago',
    blocks: [
      {
        id: 'med2-1',
        anchor: 'sec-ors-intro',
        semanticLabel: 'Reduced-osmolarity ORS preparation',
        type: 'paragraph',
        text: 'Early enteral fluid replacement prevents hypovolemic decompensation in field gastroenteritis and heat casualties when intravenous access is delayed.',
      },
      {
        id: 'med2-2',
        anchor: 'sec-ors-ratio',
        semanticLabel: 'Glucose-sodium cotransport ratio',
        type: 'paragraph',
        text: '{{cite-med2-1}} dissolved in 1 liter of clean water restores sodium-glucose cotransport across the intestinal mucosa. {{cite-med2-2}} in small 15 mL sips every 5 minutes.',
        citations: [
          {
            citeId: 'cite-med2-1',
            text: 'Six level teaspoons of sugar and half a level teaspoon of salt',
          },
          {
            citeId: 'cite-med2-2',
            text: 'Administer continuously even during mild emesis',
          },
        ],
      },
      {
        id: 'med2-3',
        anchor: 'sec-ors-caution',
        semanticLabel: 'Hypernatremia warning',
        type: 'caution',
        text: '{{cite-med2-3}}; overly saline solutions worsen intracellular dehydration.',
        citations: [
          {
            citeId: 'cite-med2-3',
            text: 'Never exceed half a teaspoon of salt per full liter of water',
          },
        ],
      },
    ],
    synthesis: {
      prompt: 'How do I mix emergency ORS without commercial packets?',
      latencyLabel: '1.4s · 16.0 tok/s',
      responseSegments: [
        { text: 'Mix 6 level tsp sugar with 1/2 tsp salt per liter of clean water ' },
        { text: '[1]', citeStep: 0, tone: 'primary' },
        { text: '. Give 15 mL sips every 5 minutes even with mild nausea ' },
        { text: '[2]', citeStep: 1, tone: 'secondary' },
        { text: ', and never exceed 1/2 tsp salt per liter ' },
        { text: '[3]', citeStep: 2, tone: 'tertiary' },
        { text: '.' },
      ],
      stations: [
        {
          stepIndex: 0,
          citeId: 'cite-med2-1',
          title: '6:0.5 sugar-to-salt ratio',
          lineLabel: 'en_med §4.2 · Formula',
          tone: 'primary',
        },
        {
          stepIndex: 1,
          citeId: 'cite-med2-2',
          title: 'Small-sip pacing protocol',
          lineLabel: 'en_med §4.3 · Dosing',
          tone: 'secondary',
        },
        {
          stepIndex: 2,
          citeId: 'cite-med2-3',
          title: 'Hypernatremia threshold',
          lineLabel: 'Clinical caution · Safety',
          tone: 'tertiary',
        },
      ],
      domNoteSummary:
        'Field ORS: 1 L potable water + 6 level tsp sugar + 1/2 level tsp salt; sip 15 mL q5m.',
    },
  },
  {
    id: 'aerodynamic-forces-aoa',
    zimId: 'faa_flying_excerpt_2026.zim',
    category: 'FAA Handbook · Chapter 5',
    title: 'Aerodynamic forces & angle of attack',
    readProgress: 78,
    lastOpenedLabel: 'Yesterday',
    blocks: [
      {
        id: 'faa1-1',
        anchor: 'sec-faa-intro',
        semanticLabel: 'Four forces in steady flight',
        type: 'paragraph',
        text: 'In unaccelerated straight-and-level flight, opposing force pairs remain balanced: lift equals weight, and thrust equals total aerodynamic drag.',
      },
      {
        id: 'faa1-2',
        anchor: 'sec-faa-aoa',
        semanticLabel: 'Critical angle of attack',
        type: 'paragraph',
        text: '{{cite-faa-1}} regardless of airspeed, weight, or aircraft pitch attitude. {{cite-faa-2}} as bank angle increases in a level turn.',
        citations: [
          {
            citeId: 'cite-faa-1',
            text: 'A wing always stalls when it exceeds its critical angle of attack',
          },
          {
            citeId: 'cite-faa-2',
            text: 'Stall speed increases proportionally to the square root of load factor',
          },
        ],
      },
      {
        id: 'faa1-3',
        anchor: 'sec-faa-caution',
        semanticLabel: 'Steep turn stall margin',
        type: 'caution',
        text: '{{cite-faa-3}}—a 60° level bank doubles load factor to 2.0 G and raises stall speed by 41%.',
        citations: [
          {
            citeId: 'cite-faa-3',
            text: 'Reduce back-elevator pressure immediately if buffet occurs in a steep bank',
          },
        ],
      },
      {
        id: 'faa1-4',
        anchor: 'sec-faa-diagram',
        semanticLabel: 'Lift curve & critical AoA',
        type: 'diagram',
        text: 'Airflow remains attached across the upper camber until separation begins near the trailing edge above 15–18° AoA.',
        diagramTitle: 'Fig 5.4 · Coefficient of Lift vs. Angle of Attack',
        diagramCaption: 'Critical AoA (~16°–18°) remains fixed across density altitude & gross weight',
      },
    ],
    synthesis: {
      prompt: 'Why does stall speed rise during a steep level turn?',
      latencyLabel: '1.5s · 15.1 tok/s',
      responseSegments: [
        { text: 'The wing still stalls at the same critical angle of attack ' },
        { text: '[1]', citeStep: 0, tone: 'primary' },
        { text: ', but higher load factor increases required lift and raises stall speed by √n ' },
        { text: '[2]', citeStep: 1, tone: 'secondary' },
        { text: '. Unload the wing immediately on buffet ' },
        { text: '[3]', citeStep: 2, tone: 'tertiary' },
        { text: '.' },
      ],
      stations: [
        {
          stepIndex: 0,
          citeId: 'cite-faa-1',
          title: 'Fixed critical AoA',
          lineLabel: 'FAA Ch.5 §2 · Aerodynamics',
          tone: 'primary',
        },
        {
          stepIndex: 1,
          citeId: 'cite-faa-2',
          title: 'Load factor √n scaling',
          lineLabel: 'FAA Ch.5 §4 · Turning flight',
          tone: 'secondary',
        },
        {
          stepIndex: 2,
          citeId: 'cite-faa-3',
          title: 'Unload elevator on buffet',
          lineLabel: 'Flight safety · Recovery',
          tone: 'tertiary',
        },
      ],
      domNoteSummary:
        '60° bank = 2.0G load factor → +41% stall speed; recover by reducing AoA immediately.',
    },
  },
  {
    id: 'slow-sand-water-filtration',
    zimId: 'en_wiki_dyndon_68pct.zim',
    category: 'Civil & Water Systems · Compact Core',
    title: 'Slow sand water filtration',
    readProgress: 35,
    lastOpenedLabel: '3 days ago',
    blocks: [
      {
        id: 'wiki1-1',
        anchor: 'sec-wiki-intro',
        semanticLabel: 'Schmutzdecke biological layer',
        type: 'paragraph',
        text: 'Slow sand filters purify surface water through a combination of mechanical straining and a biologically active top biofilm known as the schmutzdecke.',
      },
      {
        id: 'wiki1-2',
        anchor: 'sec-wiki-flow',
        semanticLabel: 'Hydraulic loading rate',
        type: 'paragraph',
        text: '{{cite-wiki-1}} across a 0.6–1.2 m bed of fine silica sand (effective size 0.15–0.30 mm). {{cite-wiki-2}} when turbidity exceeds 10 NTU before entering the filter.',
        citations: [
          {
            citeId: 'cite-wiki-1',
            text: 'Maintain a steady downward flow rate of 0.1 to 0.3 meters per hour',
          },
          {
            citeId: 'cite-wiki-2',
            text: 'Use a gravel roughing pre-filter to prevent rapid surface clogging',
          },
        ],
      },
      {
        id: 'wiki1-3',
        anchor: 'sec-wiki-caution',
        semanticLabel: 'Continuous water head requirement',
        type: 'caution',
        text: '{{cite-wiki-3}}; draining the supernatant layer kills aerobic microbes and drops pathogen removal efficiency.',
        citations: [
          {
            citeId: 'cite-wiki-3',
            text: 'Never allow the sand bed surface to dry out between cycles',
          },
        ],
      },
    ],
    synthesis: {
      prompt: 'How fast should water flow through a slow sand filter without killing the biofilm?',
      latencyLabel: '1.6s · 14.8 tok/s',
      responseSegments: [
        { text: 'Keep hydraulic loading between 0.1 and 0.3 m/h ' },
        { text: '[1]', citeStep: 0, tone: 'primary' },
        { text: ', pre-treat turbid water above 10 NTU with gravel roughing ' },
        { text: '[2]', citeStep: 1, tone: 'secondary' },
        { text: ', and maintain constant water head over the sand bed ' },
        { text: '[3]', citeStep: 2, tone: 'tertiary' },
        { text: '.' },
      ],
      stations: [
        {
          stepIndex: 0,
          citeId: 'cite-wiki-1',
          title: '0.1–0.3 m/h flow rate',
          lineLabel: 'Wiki Core · Hydraulics',
          tone: 'primary',
        },
        {
          stepIndex: 1,
          citeId: 'cite-wiki-2',
          title: 'Gravel pre-filter >10 NTU',
          lineLabel: 'Wiki Core · Pre-treatment',
          tone: 'secondary',
        },
        {
          stepIndex: 2,
          citeId: 'cite-wiki-3',
          title: 'Keep biofilm submerged',
          lineLabel: 'Operations caution',
          tone: 'tertiary',
        },
      ],
      domNoteSummary:
        'Slow sand filter: 0.1–0.3 m/h, gravel roughing if >10 NTU, keep supernatant flooded.',
    },
  },
];

export const INITIAL_NOTES: InlineNote[] = [
  {
    id: 'note-1',
    zimId: 'en_med_2026-08.zim',
    articleId: 'field-wound-irrigation',
    anchor: 'sec-1-solution',
    semanticLabel: '18- or 19-gauge catheter tip',
    kind: 'draw',
    badges: ['Sketch', 'Voice 0:18'],
    content: 'Field kit note: 60 mL syringe + 18G IV catheter = ~6 psi; keep tip 2 cm from wound bed.',
    audioDuration: '0:18',
    updatedAt: '14m ago',
  },
  {
    id: 'note-2',
    zimId: 'faa_flying_excerpt_2026.zim',
    articleId: 'aerodynamic-forces-aoa',
    anchor: 'sec-faa-caution',
    semanticLabel: 'Steep turn stall margin',
    kind: 'type',
    badges: ['Text'],
    content: 'Check airspeed bug at +41% Va before entering 60° steep turns in canyon pattern.',
    updatedAt: 'Yesterday',
  },
  {
    id: 'note-3',
    zimId: 'en_wiki_dyndon_68pct.zim',
    articleId: 'slow-sand-water-filtration',
    anchor: 'sec-wiki-flow',
    semanticLabel: 'Hydraulic loading rate',
    kind: 'snap',
    badges: ['Photo', 'Text'],
    content: 'Outflow weir calibrated to 0.2 m/h on 1.2 m drum filter; turbidity settled below 4 NTU.',
    attachmentLabel: 'Weir calibration photo',
    updatedAt: '3 days ago',
  },
];

export const INITIAL_DYNDON_TOPICS: DynDonTopic[] = [
  {
    id: 'principles-of-flight',
    label: 'Principles of Flight',
    gib: 1.2,
    checked: true,
    archiveId: 'faa_flying_excerpt_2026.zim',
  },
  {
    id: 'flight-controls',
    label: 'Flight Controls & Instruments',
    gib: 1.6,
    checked: true,
    archiveId: 'faa_flying_excerpt_2026.zim',
  },
  {
    id: 'weather-theory',
    label: 'Weather Theory',
    gib: 1.9,
    checked: true,
    archiveId: 'faa_flying_excerpt_2026.zim',
  },
  {
    id: 'cross-country-nav',
    label: 'Cross-Country Navigation',
    gib: 1.3,
    checked: true,
    archiveId: 'faa_flying_excerpt_2026.zim',
  },
  {
    id: 'historical-airframes',
    label: 'Historical Airframes Archive',
    gib: 5.6,
    checked: false,
    archiveId: 'faa_flying_excerpt_2026.zim',
  },
];

export const STORAGE_LOCATIONS: StorageLocation[] = [
  {
    id: 'internal-ssd',
    name: 'Internal SSD · Primary Vault',
    mountPath: '/storage/emulated/0/EnZIME/zims',
    totalGib: 32.0,
    usedGib: 14.2,
    availableGib: 17.8,
    active: true,
    speedClass: 'NVMe / UFS 3.1 · 1,420 MB/s read',
  },
  {
    id: 'microsd-field',
    name: 'microSDXC · Field Archive Card',
    mountPath: '/mnt/media_rw/ENZIME_CARD/zims',
    totalGib: 128.0,
    usedGib: 46.4,
    availableGib: 81.6,
    active: false,
    speedClass: 'UHS-I A2 · 130 MB/s read',
  },
  {
    id: 'usb-otg',
    name: 'USB-C OTG · Cold Backup Drive',
    mountPath: '/mnt/usb_otg/enzime-backup',
    totalGib: 64.0,
    usedGib: 17.6,
    availableGib: 46.4,
    active: false,
    speedClass: 'USB 3.2 Gen 1 · 380 MB/s read',
  },
];

/**
 * Grounded local search & synthesis engine across all installed ZIM articles.
 * Produces deterministic, passage-cited synthesis with interactive subway stations.
 */
export function runLocalSynthesisQuery(
  query: string,
  articles: Article[],
  activeArticle: Article
): LocalAiSynthesis {
  const clean = query.trim();
  if (!clean) return activeArticle.synthesis;

  const terms = clean
    .toLowerCase()
    .split(/\s+/)
    .filter((t) => t.length > 2);

  // Rank blocks across active article first, then all articles
  const candidates: Array<{
    article: Article;
    blockText: string;
    semanticLabel: string;
    citeId: string;
    score: number;
  }> = [];

  for (const art of articles) {
    for (const blk of art.blocks) {
      if (blk.type === 'heading') continue;
      const plain = blk.text.replace(/\{\{cite-[a-z0-9-]+\}\}/g, (m) => {
        const cid = m.slice(2, -2);
        const found = blk.citations?.find((c) => c.citeId === cid);
        return found ? found.text : '';
      });
      const haystack = `${art.title} ${blk.semanticLabel} ${plain}`.toLowerCase();
      let score = art.id === activeArticle.id ? 2 : 0;
      for (const term of terms) {
        if (haystack.includes(term)) score += 3;
      }
      if (blk.citations && blk.citations.length > 0) score += 1;
      candidates.push({
        article: art,
        blockText: plain,
        semanticLabel: blk.semanticLabel,
        citeId: blk.citations?.[0]?.citeId ?? blk.anchor,
        score,
      });
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  const top = candidates.slice(0, 3);

  if (top.length === 0 || top[0].score <= 2) {
    return {
      ...activeArticle.synthesis,
      prompt: clean,
      latencyLabel: '0.9s · 16.4 tok/s',
    };
  }

  const tones: Array<'primary' | 'secondary' | 'tertiary'> = ['primary', 'secondary', 'tertiary'];
  const stations: CitationStation[] = top.map((item, idx) => ({
    stepIndex: idx,
    citeId: item.citeId,
    title: item.semanticLabel,
    lineLabel: `${item.article.zimId.split('_')[0]} · ${item.article.title.slice(0, 22)}`,
    tone: tones[idx],
  }));

  const segments: LocalAiSynthesis['responseSegments'] = [];
  top.forEach((item, idx) => {
    const snippet =
      item.blockText.length > 108 ? item.blockText.slice(0, 105).trimEnd() + '…' : item.blockText;
    segments.push({ text: (idx > 0 ? ' ' : '') + snippet + ' ' });
    segments.push({ text: `[${idx + 1}]`, citeStep: idx, tone: tones[idx] });
    if (idx === top.length - 1) segments.push({ text: '.' });
  });

  return {
    prompt: clean,
    latencyLabel: '1.1s · 15.8 tok/s',
    responseSegments: segments,
    stations,
    domNoteSummary: `Synthesized "${clean}": ${top[0].semanticLabel} — ${top[0].blockText.slice(0, 96)}`,
  };
}
