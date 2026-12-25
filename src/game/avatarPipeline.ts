import type { BakedAvatarSprites, PlayerLook } from './types';

export type IsoDir = 0 | 1 | 2 | 3; // 0: Front-Left (SO), 1: Front-Right (SE), 2: Back-Left (NO), 3: Back-Right (NE)

export const DIR_LABELS: Record<IsoDir, string> = {
  0: 'Fronte-Sinistra (SO)',
  1: 'Fronte-Destra (SE)',
  2: 'Spalle-Sinistra (NO)',
  3: 'Spalle-Destra (NE)',
};

// 13 modular sprite sheets (1344x756 JPEG on pure #FF00FF Magenta Chroma Key):
// - Male: isolated independent layers (body skin+sandals+wraps, eyes, eyebrows, pants, tunic, front-masked belt)
// - Shared: 4x Hair + fixed navy-blue headband layers + 9x4 Headband plate grid (ONLY cols 0 & 1 metal plates)
// - Female: pre-dressed Kunoichi base body (existing unified outfit pipeline preserved)
export const SPRITE_SHEET_URLS = {
  headbandGrid9x4: '/assets/aistudio/image_cafcd5d6_5e264a6e.jpg', // Tavola 9 Coprifronte (9x4, col 0 & 1)
  hair1: '/assets/aistudio/image_7db7c9bf_c9a18bb2.jpg',           // #1 Punta / Spettinati
  hair2: '/assets/aistudio/image_f752b8c3_438c5052.jpg',           // #2 Lunghi Sciolti
  hair3: '/assets/aistudio/image_15c5f80d_b1127056.jpg',           // #3 Coda Alta
  hair4: '/assets/aistudio/image_afc454fb_0a8375d8.jpg',           // #4 Caschetto Liscio
  maleBody: '/assets/aistudio/image_765bcb7b_ddad7177.jpg',        // Corpo Base Maschio (solo pelle ricolorata)
  femaleBody: '/assets/aistudio/image_26c56202_48c0cebe.jpg',      // Corpo Base Femmina (Kunoichi)
  legWraps: '/assets/aistudio/image_25a3ae56_4226a5b2.jpg',        // Fasce Gambe (bianche pure, no tinta)
  eyebrows: '/assets/aistudio/image_500ba62d_c34bc0a6.jpg',        // Sopracciglia (viste 0 & 1, tinta capelli)
  eyes: '/assets/aistudio/image_880f1cf9_fe25911b.jpg',            // Occhi (viste 0 & 1, solo iride centrale)
  belt: '/assets/aistudio/image_f8d37455_124b2f56.jpg',            // Cintura + Borsello
  sandals: '/assets/aistudio/image_d48f3e37_00aaca5e.jpg',         // Sandali
  pants: '/assets/aistudio/image_310434a7_bfd73cc2.jpg',           // Pantaloni
  tunic: '/assets/aistudio/image_8807d3e1_38eb26c9.jpg',           // Tunica
  hyugaIdle: '/assets/aistudio/image_9d5323fe_1cfec4a7.jpg',       // Hyuga Idle (SX=SE, DX=NO, riflesse per SO/NE)
  hyugaWalk: '/assets/aistudio/image_3b0a77c7_ae8b98f8.jpg',       // Hyuga Walk (SX=SE, DX=NO, riflesse per SO/NE)
} as const;

export interface ModularStyleOption {
  id: string;
  label: string;
  url: string;
  maleUrl: string;
  femaleUrl: string;
}

export const MODULAR_HAIR_OPTIONS: ModularStyleOption[] = [
  {
    id: 'hair_1',
    label: '#1 · Punta / Spettinati',
    url: SPRITE_SHEET_URLS.hair1,
    maleUrl: SPRITE_SHEET_URLS.hair1,
    femaleUrl: SPRITE_SHEET_URLS.hair1,
  },
  {
    id: 'hair_2',
    label: '#2 · Lunghi Sciolti',
    url: SPRITE_SHEET_URLS.hair2,
    maleUrl: SPRITE_SHEET_URLS.hair2,
    femaleUrl: SPRITE_SHEET_URLS.hair2,
  },
  {
    id: 'hair_3',
    label: '#3 · Coda Alta',
    url: SPRITE_SHEET_URLS.hair3,
    maleUrl: SPRITE_SHEET_URLS.hair3,
    femaleUrl: SPRITE_SHEET_URLS.hair3,
  },
  {
    id: 'hair_4',
    label: '#4 · Caschetto Liscio',
    url: SPRITE_SHEET_URLS.hair4,
    maleUrl: SPRITE_SHEET_URLS.hair4,
    femaleUrl: SPRITE_SHEET_URLS.hair4,
  },
];

export const MODULAR_OUTFIT_OPTIONS = [
  { id: 'outfit_ninja', label: 'Completo Ninja Base', genderHint: 'male' as const },
  { id: 'outfit_kunoichi', label: 'Completo Kunoichi', genderHint: 'female' as const },
];

export const VILLAGE_SYMBOL_ORDER = [
  'Foglia (Konoha)',
  'Sabbia (Suna)',
  'Nebbia (Kiri)',
  'Nuvola (Kumo)',
  'Roccia (Iwa)',
  'Suono (Oto)',
  'Pioggia (Ame)',
  'Cascata (Taki)',
  'Erba (Kusa)',
] as const;

// Measured 9 rows x first 2 columns (ONLY engraved metal plate rects!) on 1344x756 headband grid.
// Columns 3 & 4 are intentionally ignored.
const HEADBAND_PLATE_COLS: Array<[number, number]> = [
  [107, 177], // Col 1: Front-Left (SO)
  [504, 574], // Col 2: Front-Right (SE)
];
const HEADBAND_PLATE_ROWS: Array<[number, number]> = [
  [63, 95],   // 1: Foglia (Konoha)
  [140, 172], // 2: Sabbia (Suna)
  [218, 250], // 3: Nebbia (Kiri)
  [295, 327], // 4: Nuvola (Kumo)
  [373, 405], // 5: Roccia (Iwa)
  [451, 483], // 6: Suono (Oto)
  [528, 560], // 7: Pioggia (Ame)
  [606, 638], // 8: Cascata (Taki)
  [683, 715], // 9: Erba (Kusa)
];

interface EyeAnchor {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

interface PlateRect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}

interface DirSlotGeometry {
  cropX0: number;
  cropX1: number;
  anchorCx: number;
  feetY: number;
  eyes: [EyeAnchor, EyeAnchor] | null;
  plate: PlateRect | null;
  wrapY0: number;
  wrapY1: number;
}

// All 4 hair layers & both bald bodies share exact 1:1 head alignment on 1344x756 sheets.
const FEMALE_GEOMETRY: Record<IsoDir, DirSlotGeometry> = {
  0: {
    cropX0: 48,
    cropX1: 348,
    anchorCx: 184,
    feetY: 718,
    eyes: [
      { cx: 127.7, cy: 182.5, rx: 4.5, ry: 7.4 },
      { cx: 177.6, cy: 190.0, rx: 6.2, ry: 8.2 },
    ],
    plate: { x0: 119, y0: 121, x1: 189, y1: 158 },
    wrapY0: 548,
    wrapY1: 662,
  },
  1: {
    cropX0: 348,
    cropX1: 648,
    anchorCx: 502,
    feetY: 718,
    eyes: [
      { cx: 508.9, cy: 189.6, rx: 6.2, ry: 8.2 },
      { cx: 559.0, cy: 182.1, rx: 4.5, ry: 7.4 },
    ],
    plate: { x0: 499, y0: 121, x1: 569, y1: 158 },
    wrapY0: 548,
    wrapY1: 662,
  },
  2: {
    cropX0: 700,
    cropX1: 1000,
    anchorCx: 842,
    feetY: 708,
    eyes: null,
    plate: null,
    wrapY0: 548,
    wrapY1: 662,
  },
  3: {
    cropX0: 1000,
    cropX1: 1300,
    anchorCx: 1158,
    feetY: 708,
    eyes: null,
    plate: null,
    wrapY0: 548,
    wrapY1: 662,
  },
};

const MALE_GEOMETRY: Record<IsoDir, DirSlotGeometry> = {
  0: {
    cropX0: 48,
    cropX1: 348,
    anchorCx: 184,
    feetY: 723,
    eyes: [
      { cx: 126.8, cy: 181.5, rx: 4.5, ry: 7.4 },
      { cx: 177.3, cy: 189.2, rx: 6.2, ry: 8.2 },
    ],
    plate: { x0: 119, y0: 121, x1: 189, y1: 158 },
    wrapY0: 566,
    wrapY1: 642,
  },
  1: {
    cropX0: 348,
    cropX1: 648,
    anchorCx: 502,
    feetY: 723,
    eyes: [
      { cx: 509.4, cy: 188.9, rx: 6.2, ry: 8.2 },
      { cx: 559.6, cy: 181.3, rx: 4.5, ry: 7.4 },
    ],
    plate: { x0: 499, y0: 121, x1: 569, y1: 158 },
    wrapY0: 566,
    wrapY1: 642,
  },
  2: {
    cropX0: 700,
    cropX1: 1000,
    anchorCx: 842,
    feetY: 706,
    eyes: null,
    plate: null,
    wrapY0: 568,
    wrapY1: 646,
  },
  3: {
    cropX0: 1000,
    cropX1: 1300,
    anchorCx: 1158,
    feetY: 706,
    eyes: null,
    plate: null,
    wrapY0: 568,
    wrapY1: 646,
  },
};

// --- Color Palette Presets ---
export interface ColorSwatch {
  label: string;
  hex: string;
}

export const SKIN_SWATCHES: ColorSwatch[] = [
  { label: 'Chiara', hex: '#f6d2b1' },
  { label: 'Porcellana', hex: '#fae3cf' },
  { label: 'Olivastra', hex: '#e0a97a' },
  { label: 'Ambrata', hex: '#c88858' },
  { label: 'Scura', hex: '#8e5a38' },
  { label: 'Pallida', hex: '#e9dfd8' },
];

export const EYE_SWATCHES: ColorSwatch[] = [
  { label: 'Nero', hex: '#1e1f26' },
  { label: 'Castano', hex: '#6b3f23' },
  { label: 'Azzurro', hex: '#38bdf8' },
  { label: 'Verde', hex: '#22c55e' },
  { label: 'Ambra', hex: '#f59e0b' },
  { label: 'Rosso Sharingan', hex: '#dc2626' },
  { label: 'Lavanda Byakugan', hex: '#c4b5fd' },
  { label: 'Bianco Byakugan', hex: '#f1effa' },
];

export const HAIR_SWATCHES: ColorSwatch[] = [
  { label: 'Nero', hex: '#1f232c' },
  { label: 'Castano', hex: '#5b3a29' },
  { label: 'Biondo', hex: '#eab308' },
  { label: 'Rosso', hex: '#b91c1c' },
  { label: 'Argento', hex: '#cbd5e1' },
  { label: 'Blu Notte', hex: '#1e3a8a' },
  { label: 'Rosa', hex: '#f472b6' },
  { label: 'Verde', hex: '#15803d' },
];

export const OUTFIT_SWATCHES: ColorSwatch[] = [
  { label: 'Blu Scuro', hex: '#22304a' },
  { label: 'Grigio Ardesia', hex: '#4b5563' },
  { label: 'Nero', hex: '#1f242d' },
  { label: 'Rosso Cremisi', hex: '#991b1b' },
  { label: 'Bianco', hex: '#e5e7eb' },
  { label: 'Arancione', hex: '#ea580c' },
  { label: 'Verde Foglia', hex: '#166534' },
  { label: 'Viola', hex: '#5b21b6' },
  { label: 'Sabbia', hex: '#b48a5a' },
  { label: 'Ciano Nebbia', hex: '#0e7490' },
];

export interface ClanColorPreset {
  skinColor: string;
  eyeColor: string;
  hairColor: string;
  outfitPrimaryColor: string;
  outfitSecondaryColor: string;
  headbandColor: string;
  tunicColor: string;
  pantsColor: string;
  beltColor: string;
  shoesColor: string;
}

export const DEFAULT_LOOK_COLORS: ClanColorPreset = {
  skinColor: '#f6d2b1',
  eyeColor: '#2d2420',
  hairColor: '#222630',
  outfitPrimaryColor: '#25344f',
  outfitSecondaryColor: '#334155',
  headbandColor: '#22304a',
  tunicColor: '#25344f',
  pantsColor: '#334155',
  beltColor: '#1e293b',
  shoesColor: '#272c36',
};

function makeClanPreset(
  skinColor: string,
  eyeColor: string,
  hairColor: string,
  tunicColor: string,
  pantsColor = '#334155',
  beltColor = '#1e293b',
  shoesColor = '#272c36',
  headbandColor = '#22304a'
): ClanColorPreset {
  return {
    skinColor,
    eyeColor,
    hairColor,
    outfitPrimaryColor: tunicColor,
    outfitSecondaryColor: pantsColor,
    headbandColor,
    tunicColor,
    pantsColor,
    beltColor,
    shoesColor,
  };
}

export const CLAN_COLOR_PRESETS: Record<string, ClanColorPreset> = {
  uchiha: makeClanPreset('#f6d2b1', '#dc2626', '#181a22', '#1e2c4f', '#262b38', '#475569', '#1f242d', '#1e2c4f'),
  hyuga: makeClanPreset('#fae3cf', '#f1effa', '#242433', '#e7e5ee', '#3b3f52', '#64748b', '#272c36'),
  uzumaki: makeClanPreset('#f6d2b1', '#38bdf8', '#d97706', '#ea580c', '#1e293b', '#991b1b', '#1f242d'),
  senju: makeClanPreset('#f2c8a2', '#6b3f23', '#4a3122', '#8a2323', '#27303f', '#4b5563', '#1f242d'),
  nara: makeClanPreset('#f2c8a2', '#2a2623', '#1b1d24', '#2e4a35', '#2b303a', '#4b5563', '#1f242d'),
  akimichi: makeClanPreset('#f4cba6', '#422c1d', '#7c321a', '#365314', '#374151', '#78350f', '#272c36'),
  yamanaka: makeClanPreset('#fae3cf', '#38bdf8', '#eab308', '#6d28d9', '#2e294e', '#4b5563', '#1f242d'),
  inuzuka: makeClanPreset('#e8b98e', '#6b3f23', '#4b3123', '#475569', '#262b33', '#7f1d1d', '#1f242d'),
  aburame: makeClanPreset('#e9d3bd', '#1e1f26', '#1f232c', '#3f4f44', '#262e29', '#1f242d', '#1f242d'),
  sabaku: makeClanPreset('#fae3cf', '#16a34a', '#991b1b', '#7c2d12', '#292524', '#b48a5a', '#292524'),
  marionettista: makeClanPreset('#e9d3bd', '#2a2623', '#332b26', '#26232b', '#1f1d24', '#5b21b6', '#18181b'),
  yuki: makeClanPreset('#fae3cf', '#38bdf8', '#cbd5e1', '#0e7490', '#1e293b', '#e2e8f0', '#1f2937'),
  terumi: makeClanPreset('#f6d2b1', '#22c55e', '#9a3412', '#1e3a5f', '#27303f', '#4b5563', '#1f242d'),
  hozuki: makeClanPreset('#e9dfd8', '#a855f7', '#cbd5e1', '#1d4ed8', '#1e293b', '#475569', '#1f242d'),
  kaguya: makeClanPreset('#e9dfd8', '#22c55e', '#e2e8f0', '#4c1d95', '#1f242d', '#991b1b', '#18181b'),
  yotsuki: makeClanPreset('#8e5a38', '#f59e0b', '#eab308', '#1e40af', '#e5e7eb', '#334155', '#1f242d'),
  chinoike: makeClanPreset('#fae3cf', '#dc2626', '#3f3f46', '#7f1d1d', '#27272a', '#4b5563', '#18181b'),
  bakuton: makeClanPreset('#f6d2b1', '#38bdf8', '#eab308', '#991b1b', '#272c36', '#d97706', '#1f242d'),
  kamizuru: makeClanPreset('#e0a97a', '#f59e0b', '#292524', '#a16207', '#292524', '#44403c', '#1c1917'),
  salamandra: makeClanPreset('#e0a97a', '#f59e0b', '#3f3f46', '#1e293b', '#334155', '#5b21b6', '#18181b'),
  jugo: makeClanPreset('#e0a97a', '#f59e0b', '#c2410c', '#4c1d95', '#27272a', '#64748b', '#18181b'),
  fuma_oto: makeClanPreset('#e9d3bd', '#a855f7', '#1e293b', '#312e81', '#1f242d', '#6b21a8', '#18181b'),
  taki_hero: makeClanPreset('#e0a97a', '#22c55e', '#14532d', '#0f766e', '#1e293b', '#14532d', '#1f242d'),
  kusa_heal: makeClanPreset('#f6d2b1', '#22c55e', '#15803d', '#166534', '#29302c', '#854d0e', '#1f242d'),
};

export function createDefaultLook(gender: 'male' | 'female' = 'male', clanId = 'none'): PlayerLook {
  const preset = CLAN_COLOR_PRESETS[clanId] || DEFAULT_LOOK_COLORS;
  return {
    gender,
    hairStyle: 'hair_1',
    hairColor: preset.hairColor,
    outfitStyle: gender === 'female' ? 'outfit_kunoichi' : 'outfit_ninja',
    skinColor: preset.skinColor,
    eyeColor: preset.eyeColor,
    outfitPrimaryColor: preset.outfitPrimaryColor,
    outfitSecondaryColor: preset.outfitSecondaryColor,
    headbandColor: preset.headbandColor,
    tunicColor: preset.tunicColor,
    pantsColor: preset.pantsColor,
    beltColor: preset.beltColor,
    shoesColor: preset.shoesColor,
  };
}

export function resolveCharacterSheetUrl(gender: 'male' | 'female' = 'male', _hairStyle?: string): string {
  return gender === 'female' ? SPRITE_SHEET_URLS.femaleBody : SPRITE_SHEET_URLS.maleBody;
}

export function resolveHairUrl(style?: string): string {
  const opt = MODULAR_HAIR_OPTIONS.find((h) => h.id === style) || MODULAR_HAIR_OPTIONS[0];
  return opt.url;
}

export function resolveOutfitUrl(_style?: string, gender: 'male' | 'female' = 'male'): string {
  return gender === 'female' ? SPRITE_SHEET_URLS.femaleBody : SPRITE_SHEET_URLS.maleBody;
}

export function isKunoichiOutfit(_style?: string, gender: 'male' | 'female' = 'male'): boolean {
  return gender === 'female';
}

// --- Image Cache + Soft Chroma Key Removal (#FF00FF) ---
const rawImageCache = new Map<string, Promise<HTMLImageElement>>();
const cleanCanvasCache = new Map<string, Promise<HTMLCanvasElement>>();
const tintedLayerCache = new Map<string, HTMLCanvasElement>();
const symbolUrlCache = new Map<string, string>();

function setCachedLayer(key: string, canvas: HTMLCanvasElement): HTMLCanvasElement {
  if (tintedLayerCache.size > 160) {
    const oldest = tintedLayerCache.keys().next().value;
    if (oldest) tintedLayerCache.delete(oldest);
  }
  tintedLayerCache.set(key, canvas);
  return canvas;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = (hex || '#888888').replace('#', '');
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean.padEnd(6, '8');
  return [
    parseInt(full.slice(0, 2), 16) || 0,
    parseInt(full.slice(2, 4), 16) || 0,
    parseInt(full.slice(4, 6), 16) || 0,
  ];
}

function clampByte(v: number): number {
  return v < 0 ? 0 : v > 255 ? 255 : Math.round(v);
}

function loadImage(url: string): Promise<HTMLImageElement> {
  const existing = rawImageCache.get(url);
  if (existing) return existing;
  const p = new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
  rawImageCache.set(url, p);
  return p;
}

/**
 * Pure Magenta (#FF00FF) chroma-key removal with dark-ink edge despill and optional
 * 1-pass outer-edge bright JPEG halo cleanup (eliminates white/pink fringes around
 * hair, tunic, belt, pants, and sandals while keeping dark ink outlines crisp).
 */
export function removeMagentaChromaKey(
  data: Uint8ClampedArray,
  width?: number,
  height?: number,
  edgeCleanup = true
): void {
  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a === 0) continue;

    const minRB = r < b ? r : b;
    const maxRB = r > b ? r : b;
    const mag = minRB - g;
    const rbBalance = maxRB - minRB;

    const dr = 255 - r;
    const dg = g;
    const db = 255 - b;
    const dist = Math.sqrt(dr * dr + dg * dg + db * db);

    if (dist < 130 || (mag > 65 && rbBalance < 105)) {
      data[i + 3] = 0;
    } else if (mag > 16 && rbBalance < 115) {
      // Clear bright magenta JPEG ringing pixels adjacent to white shapes
      if (g > 135 && minRB > 155) {
        data[i + 3] = 0;
      } else {
        const t = Math.max(0, Math.min(1, (mag - 16) / (65 - 16)));
        const keep = 1 - t;
        // Despill strictly toward dark ink so edges never turn into a pale halo
        const darkTarget = g < 42 ? g : 42;
        data[i] = clampByte(r + (darkTarget - r) * (0.65 + 0.35 * t));
        data[i + 1] = clampByte(g + (darkTarget - g) * (0.45 + 0.35 * t));
        data[i + 2] = clampByte(b + (darkTarget - b) * (0.65 + 0.35 * t));
        data[i + 3] = clampByte(a * keep);
      }
    } else if (mag > 10 && rbBalance < 95) {
      const neutral = Math.max(g, Math.round(g + mag * 0.1));
      const excessR = Math.max(0, r - neutral);
      const excessB = Math.max(0, b - neutral);
      const factor = Math.min(1, (mag - 10) / 14);
      data[i] = clampByte(r - excessR * factor * 0.9);
      data[i + 2] = clampByte(b - excessB * factor * 0.9);
    }
  }

  if (!edgeCleanup || !width || !height) return;

  const pixelCount = width * height;
  const alphaSnap = new Uint8Array(pixelCount);
  for (let k = 0; k < pixelCount; k++) {
    alphaSnap[k] = data[k * 4 + 3];
  }

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const k = y * width + x;
      const a = alphaSnap[k];
      if (a === 0) continue;
      const touchesBg =
        x === 0 ||
        x === width - 1 ||
        y === 0 ||
        y === height - 1 ||
        alphaSnap[k - 1] === 0 ||
        alphaSnap[k + 1] === 0 ||
        alphaSnap[k - width] === 0 ||
        alphaSnap[k + width] === 0;
      if (!touchesBg) continue;

      const i = k * 4;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const lum = 0.299 * r + 0.587 * g + 0.114 * b;
      if (lum > 135) {
        data[i + 3] = 0;
      } else if (a < 245 && lum > 65) {
        const s = 50 / lum;
        data[i] = clampByte(r * s);
        data[i + 1] = clampByte(g * s);
        data[i + 2] = clampByte(b * s);
      }
    }
  }
}

export function loadChromaKeyedCanvas(
  url: string,
  edgeCleanup = true
): Promise<HTMLCanvasElement> {
  const cacheKey = `${url}::${edgeCleanup ? 'ec1' : 'ec0'}`;
  const cached = cleanCanvasCache.get(cacheKey);
  if (cached) return cached;
  const p = loadImage(url).then((img) => {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    const ctx = c.getContext('2d', { willReadFrequently: true })!;
    ctx.drawImage(img, 0, 0);
    const id = ctx.getImageData(0, 0, c.width, c.height);
    removeMagentaChromaKey(id.data, c.width, c.height, edgeCleanup);
    ctx.putImageData(id, 0, 0);
    return c;
  });
  cleanCanvasCache.set(cacheKey, p);
  return p;
}

function getPixelLum(r: number, g: number, b: number): number {
  return 0.299 * r + 0.587 * g + 0.114 * b;
}

function isWarmSkinPixel(r: number, g: number, b: number): boolean {
  const lum = getPixelLum(r, g, b);
  return lum > 76 && r > g + 14 && g > b + 10 && r > b + 28;
}

/**
 * Protects dark ink outlines and semi-transparent outer sprite edge pixels from
 * receiving any recolor tint (eliminates colored halos around all sprite contours).
 */
function isProtectedOutlinePixel(r: number, g: number, b: number, a: number): boolean {
  return a < 245 || (r < 75 && g < 75 && b < 75);
}

function tintChannel(
  lum: number,
  targetRgb: [number, number, number],
  neutralRef: number,
  strength = 1
): [number, number, number] {
  const ratio = lum / neutralRef;
  let tr: number;
  let tg: number;
  let tb: number;
  if (ratio <= 1) {
    tr = targetRgb[0] * ratio;
    tg = targetRgb[1] * ratio;
    tb = targetRgb[2] * ratio;
  } else {
    const hi = Math.min(1, (ratio - 1) * 1.35);
    tr = targetRgb[0] + (255 - targetRgb[0]) * hi;
    tg = targetRgb[1] + (255 - targetRgb[1]) * hi;
    tb = targetRgb[2] + (255 - targetRgb[2]) * hi;
  }
  if (strength >= 0.999) return [clampByte(tr), clampByte(tg), clampByte(tb)];
  return [
    clampByte(lum + (tr - lum) * strength),
    clampByte(lum + (tg - lum) * strength),
    clampByte(lum + (tb - lum) * strength),
  ];
}

function cropCanvas(
  src: HTMLCanvasElement,
  x0: number,
  y0: number,
  x1: number,
  y1: number
): HTMLCanvasElement {
  const w = Math.max(1, Math.round(x1 - x0));
  const h = Math.max(1, Math.round(y1 - y0));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(src, x0, y0, w, h, 0, 0, w, h);
  return c;
}

/**
 * Returns a cached transparent PNG data URL for a village metal plate cropped from
 * the first two columns of the 9x4 headband sheet (ignoring columns 3 & 4).
 */
export async function getVillageSymbolDataUrl(village: string, dir: 0 | 1 = 0): Promise<string> {
  const key = `plate_${village}_${dir}`;
  const hit = symbolUrlCache.get(key);
  if (hit) return hit;

  const rowIdx = Math.max(0, VILLAGE_SYMBOL_ORDER.findIndex((v) => v === village));
  const src = await loadChromaKeyedCanvas(SPRITE_SHEET_URLS.headbandGrid9x4, false);
  const [x0, x1] = HEADBAND_PLATE_COLS[dir];
  const [y0, y1] = HEADBAND_PLATE_ROWS[rowIdx];
  const crop = cropCanvas(src, x0, y0, x1 + 1, y1 + 1);
  const url = crop.toDataURL('image/png');
  symbolUrlCache.set(key, url);
  return url;
}

/**
 * Builds the exact eye-sclera protection & clipping masks on the bald base body:
 * - orbitMask: protects ALL non-skin pixels inside both real eye sockets from body tinting
 * - scleraMask: flood-fills strictly the central white eyeball oval for iris clipping
 */
function buildEyeMasks(
  d: Uint8ClampedArray,
  sw: number,
  sh: number,
  eyes: [EyeAnchor, EyeAnchor],
  cropX0: number,
  isFemale: boolean,
  dir: IsoDir
): { orbitMask: Uint8Array; scleraMask: Uint8Array } {
  const orbitMask = new Uint8Array(sw * sh);
  const scleraMask = new Uint8Array(sw * sh);
  const vis = new Uint8Array(sw * sh);

  const mirrorSum = isFemale ? 687 : 688;
  const sockets = [
    { cx: 126, cy: 182, rx: 13, ry: 13 },
    { cx: 181, cy: 189, rx: 19, ry: 14 },
  ];
  for (const sock of sockets) {
    const scx = (dir === 0 ? sock.cx : mirrorSum - sock.cx) - cropX0;
    const scy = sock.cy;
    for (let y = Math.max(0, Math.floor(scy - sock.ry)); y <= Math.min(sh - 1, Math.ceil(scy + sock.ry)); y++) {
      for (let x = Math.max(0, Math.floor(scx - sock.rx)); x <= Math.min(sw - 1, Math.ceil(scx + sock.rx)); x++) {
        if (((x - scx) / sock.rx) ** 2 + ((y - scy) / sock.ry) ** 2 > 1.0) continue;
        const k = y * sw + x;
        const pi = k * 4;
        if (d[pi + 3] < 18) continue;
        if (!isWarmSkinPixel(d[pi], d[pi + 1], d[pi + 2])) {
          orbitMask[k] = 1;
        }
      }
    }
  }

  for (const eye of eyes) {
    const ecx = Math.round(eye.cx - cropX0);
    const ecy = Math.round(eye.cy);
    const rx = eye.rx + 4;
    const ry = eye.ry + 4;
    const q: number[] = [];
    if (ecx >= 0 && ecx < sw && ecy >= 0 && ecy < sh) {
      vis[ecy * sw + ecx] = 1;
      q.push(ecx, ecy);
    }
    let head = 0;
    while (head < q.length) {
      const cx = q[head++];
      const cy = q[head++];
      scleraMask[cy * sw + cx] = 1;
      orbitMask[cy * sw + cx] = 1;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx < 0 || nx >= sw || ny < 0 || ny >= sh) continue;
        if (((nx - ecx) / rx) ** 2 + ((ny - ecy) / ry) ** 2 > 1.15) continue;
        const nk = ny * sw + nx;
        if (vis[nk]) continue;
        const pi = nk * 4;
        const lum = getPixelLum(d[pi], d[pi + 1], d[pi + 2]);
        const sat = Math.max(d[pi], d[pi + 1], d[pi + 2]) - Math.min(d[pi], d[pi + 1], d[pi + 2]);
        if (d[pi + 3] > 20 && lum > 145 && sat < 36 && !isWarmSkinPixel(d[pi], d[pi + 1], d[pi + 2])) {
          vis[nk] = 1;
          q.push(nx, ny);
        }
      }
    }
  }

  return { orbitMask, scleraMask };
}

/**
 * Draws TWO small vertical iris ellipses centered strictly inside the pure white sclera:
 *   - SOLID flat fill with the exact player-chosen Eye Color (NO black central pupil dot!)
 *   - Thin darker outer border
 *   - Tiny white catchlight dot in the top-left corner
 * Clipped against the real sclera silhouette so color can never leak past eyelids.
 */
function drawFlatSolidIrisEyes(
  ctx: CanvasRenderingContext2D,
  eyes: [EyeAnchor, EyeAnchor],
  eyeHex: string,
  toDstX: (srcX: number) => number,
  toDstY: (srcY: number) => number,
  scale: number,
  scleraMask: Uint8Array,
  sliceW: number,
  sliceH: number,
  cropX0: number
): void {
  const [er, eg, eb] = hexToRgb(eyeHex);
  const rimColor = `rgb(${clampByte(er * 0.45)}, ${clampByte(eg * 0.45)}, ${clampByte(eb * 0.45)})`;

  const outW = ctx.canvas.width;
  const outH = ctx.canvas.height;
  const eyeLayer = document.createElement('canvas');
  eyeLayer.width = outW;
  eyeLayer.height = outH;
  const eCtx = eyeLayer.getContext('2d')!;

  for (const eye of eyes) {
    const cx = toDstX(eye.cx);
    const cy = toDstY(eye.cy);
    const rx = Math.max(1.2, eye.rx * scale * 0.88);
    const ry = Math.max(1.8, eye.ry * scale * 0.88);

    // Solid flat iris color fill (NO central black pupil!)
    eCtx.save();
    eCtx.fillStyle = eyeHex;
    eCtx.beginPath();
    eCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    eCtx.fill();

    // Thin darker outer border
    eCtx.strokeStyle = rimColor;
    eCtx.lineWidth = Math.max(0.75, scale * 1.1);
    eCtx.beginPath();
    eCtx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    eCtx.stroke();

    // Tiny white catchlight dot in top-left corner
    eCtx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    eCtx.beginPath();
    eCtx.arc(cx - rx * 0.34, cy - ry * 0.34, Math.max(0.85, rx * 0.30), 0, Math.PI * 2);
    eCtx.fill();
    eCtx.restore();
  }

  // Strictly clip offscreen iris layer to the pure white eyeball sclera mask
  const eImg = eCtx.getImageData(0, 0, outW, outH);
  const ed = eImg.data;
  const invScale = 1 / scale;
  const baseSrcX = toDstX(cropX0);
  const baseSrcY = toDstY(0);

  for (const eye of eyes) {
    const cx = toDstX(eye.cx);
    const cy = toDstY(eye.cy);
    const padX = Math.ceil(eye.rx * scale * 1.4) + 3;
    const padY = Math.ceil(eye.ry * scale * 1.4) + 3;
    const yMin = Math.max(0, Math.floor(cy - padY));
    const yMax = Math.min(outH - 1, Math.ceil(cy + padY));
    const xMin = Math.max(0, Math.floor(cx - padX));
    const xMax = Math.min(outW - 1, Math.ceil(cx + padX));

    for (let py = yMin; py <= yMax; py++) {
      const sy = Math.round((py - baseSrcY) * invScale);
      for (let px = xMin; px <= xMax; px++) {
        const sx = Math.round((px - baseSrcX) * invScale);
        if (sx < 0 || sx >= sliceW || sy < 0 || sy >= sliceH || scleraMask[sy * sliceW + sx] === 0) {
          ed[(py * outW + px) * 4 + 3] = 0;
        }
      }
    }
  }
  eCtx.putImageData(eImg, 0, 0);
  ctx.drawImage(eyeLayer, 0, 0);
}

/**
 * Overlays the cropped village metal plate from Column 0 (SO) or Column 1 (SE)
 * of the 9x4 headband sheet exactly over the Hair layer's forehead metal plate.
 */
function drawVillagePlateOverride(
  ctx: CanvasRenderingContext2D,
  hbSheet: HTMLCanvasElement,
  village: string,
  dir: 0 | 1,
  targetPlate: PlateRect,
  toDstX: (srcX: number) => number,
  toDstY: (srcY: number) => number,
  scale: number
): void {
  if (village === 'Foglia (Konoha)') return;
  const rowIdx = VILLAGE_SYMBOL_ORDER.findIndex((v) => v === village);
  if (rowIdx < 0) return;

  const [px0, px1] = HEADBAND_PLATE_COLS[dir];
  const [py0, py1] = HEADBAND_PLATE_ROWS[rowIdx];
  const plateCrop = cropCanvas(hbSheet, px0, py0, px1 + 1, py1 + 1);

  const dstX = toDstX(targetPlate.x0);
  const dstY = toDstY(targetPlate.y0);
  const dstW = (targetPlate.x1 - targetPlate.x0) * scale;
  const dstH = (targetPlate.y1 - targetPlate.y0) * scale;

  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(plateCrop, dstX, dstY, dstW, dstH);
  ctx.restore();
}

export const AVATAR_CANVAS_W = 560;
export const AVATAR_CANVAS_H = 735;

// Tight search boxes & iris center seeds measured on Male Base Body (dirs 0 & 1)
const MALE_IRIS_REGIONS: Record<
  0 | 1,
  Array<{ cx: number; cy: number; x0: number; x1: number; y0: number; y1: number }>
> = {
  0: [
    { cx: 126, cy: 181, x0: 114, x1: 135, y0: 162, y1: 193 },
    { cx: 178, cy: 186, x0: 164, x1: 203, y0: 170, y1: 203 },
  ],
  1: [
    { cx: 509, cy: 186, x0: 484, x1: 522, y0: 170, y1: 203 },
    { cx: 560, cy: 181, x0: 552, x1: 573, y0: 162, y1: 193 },
  ],
};

// Horizontal cutline separating front overhanging strands from rear long hair (#2)
// so nothing crosses over the chin/neck on front views (0 & 1).
const LONG_HAIR_SPLIT_Y = 232;

/**
 * Checks if a pixel lies inside the tilted central forehead metal plate on front views (0 & 1)
 * so overhanging hair bangs around the plate corners still receive hair color.
 */
function isInsideForeheadPlate(dir: IsoDir, srcX: number, y: number): boolean {
  if (dir !== 0 && dir !== 1) return false;
  const localX = dir === 0 ? srcX : 688 - srcX;
  if (localX < 119 || localX > 186) return false;
  const t = (localX - 119) / (186 - 119);
  const topY = 120 + t * 7;
  const botY = 148 + t * 8;
  return y >= topY && y <= botY;
}

/**
 * Recolors ONLY the isolated `eyebrows` sprite sheet (dirs 0 & 1) to match `hairColor`.
 */
function getTintedEyebrowsLayer(
  sheet: HTMLCanvasElement,
  dir: 0 | 1,
  cropX0: number,
  cropX1: number,
  hairHex: string
): HTMLCanvasElement {
  const fullKey = `eyebrows_v3:${dir}:${hairHex.toLowerCase()}`;
  const hit = tintedLayerCache.get(fullKey);
  if (hit) return hit;

  const slice = cropCanvas(sheet, cropX0, 0, cropX1, sheet.height);
  const ctx = slice.getContext('2d', { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, slice.width, slice.height);
  const d = img.data;
  const hairRgb = hexToRgb(hairHex);

  for (let i = 0; i < d.length; i += 4) {
    const r = d[i];
    const g = d[i + 1];
    const b = d[i + 2];
    const a = d[i + 3];
    if (isProtectedOutlinePixel(r, g, b, a)) continue;
    const lum = getPixelLum(r, g, b);
    const ratio = Math.min(1.12, lum / 212);
    d[i] = clampByte(hairRgb[0] * ratio);
    d[i + 1] = clampByte(hairRgb[1] * ratio);
    d[i + 2] = clampByte(hairRgb[2] * ratio);
  }
  ctx.putImageData(img, 0, 0);
  return setCachedLayer(fullKey, slice);
}

/**
 * Recolors ALL opaque hair pixels (including bright near-white highlights and cool shadows)
 * uniformly with `hairColor`, excluding ONLY dark ink outlines, semi-transparent outer edges,
 * the saturated dark navy headband strap, and the central forehead metal plate.
 */
function getTintedHairLayer(
  hairStyle: string,
  sheet: HTMLCanvasElement,
  dir: IsoDir,
  cropX0: number,
  cropX1: number,
  _plate: PlateRect | null,
  hairHex: string
): HTMLCanvasElement {
  const fullKey = `hair_v3:${hairStyle}:${dir}:${hairHex.toLowerCase()}`;
  const hit = tintedLayerCache.get(fullKey);
  if (hit) return hit;

  const isFront = dir === 0 || dir === 1;
  const hairSlice = cropCanvas(sheet, cropX0, 0, cropX1, sheet.height);
  const hCtx = hairSlice.getContext('2d', { willReadFrequently: true })!;
  const hw = hairSlice.width;
  const hh = hairSlice.height;
  const hairImg = hCtx.getImageData(0, 0, hw, hh);
  const hd = hairImg.data;
  const hairRgb = hexToRgb(hairHex);

  for (let y = 0; y < hh; y++) {
    for (let x = 0; x < hw; x++) {
      const i = (y * hw + x) * 4;
      const r = hd[i];
      const g = hd[i + 1];
      const b = hd[i + 2];
      const a = hd[i + 3];

      // Keep crisp dark ink outlines & semi-transparent outer edges untouched (zero halos)
      if (isProtectedOutlinePixel(r, g, b, a)) continue;

      // Keep forehead silver metal plate untouched (dirs 0 & 1) using tight tilted bounds
      if (isFront && isInsideForeheadPlate(dir, x + cropX0, y)) {
        continue;
      }

      const lum = getPixelLum(r, g, b);

      // Keep saturated dark navy blue headband strap/knot untouched (allows all cool hair shadows!)
      const isNavyHeadband = lum < 125 && b - r > 22 && b - g > 14;
      if (isNavyHeadband) continue;

      // Multiply/colorize across ALL hair luminance levels (including near-white cel highlights)
      // with zero white dot/streak blowout.
      const ratio = Math.min(1.16, lum / 212);
      hd[i] = clampByte(hairRgb[0] * ratio);
      hd[i + 1] = clampByte(hairRgb[1] * ratio);
      hd[i + 2] = clampByte(hairRgb[2] * ratio);
    }
  }
  hCtx.putImageData(hairImg, 0, 0);
  return setCachedLayer(fullKey, hairSlice);
}

// Cached garment-panel segmentation masks for each Male direction (0..3)
const malePanelMaskCache = new Map<IsoDir, Uint8Array>();

function getMalePanelLabels(
  dir: IsoDir,
  data: Uint8ClampedArray,
  w: number,
  h: number
): Uint8Array {
  const hit = malePanelMaskCache.get(dir);
  if (hit) return hit;

  // Labels: 0=none, 1=tunic, 2=belt+pouch+knot, 3=pants, 4=white leg wraps (untouched), 5=sandals
  const labels = new Uint8Array(w * h);
  const vis = new Uint8Array(w * h);
  const startY = 215;

  const isWall = (k: number): boolean => {
    const i = k * 4;
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];
    if (a < 200) return true;
    if (isWarmSkinPixel(r, g, b)) return true;
    if (getPixelLum(r, g, b) < 92) return true;
    if (r - g > 28 && r - b > 18) return true; // shadowed skin seam
    return false;
  };

  for (let y = startY; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const k = y * w + x;
      if (vis[k] || isWall(k)) continue;

      const q: number[] = [x, y];
      vis[k] = 1;
      const pts: number[] = [];
      let minY = y;
      let maxY = y;
      let sumLum = 0;
      let head = 0;

      while (head < q.length) {
        const cx = q[head++];
        const cy = q[head++];
        const ck = cy * w + cx;
        pts.push(ck);
        const ci = ck * 4;
        sumLum += getPixelLum(data[ci], data[ci + 1], data[ci + 2]);
        if (cy < minY) minY = cy;
        if (cy > maxY) maxY = cy;

        if (cx > 0 && !vis[ck - 1] && !isWall(ck - 1)) {
          vis[ck - 1] = 1;
          q.push(cx - 1, cy);
        }
        if (cx + 1 < w && !vis[ck + 1] && !isWall(ck + 1)) {
          vis[ck + 1] = 1;
          q.push(cx + 1, cy);
        }
        if (cy > startY && !vis[ck - w] && !isWall(ck - w)) {
          vis[ck - w] = 1;
          q.push(cx, cy - 1);
        }
        if (cy + 1 < h && !vis[ck + w] && !isWall(ck + w)) {
          vis[ck + w] = 1;
          q.push(cx, cy + 1);
        }
      }

      const avgLum = sumLum / pts.length;
      let lbl = 0;
      if (minY >= 545 && maxY <= 650 && avgLum >= 155) {
        lbl = 4; // white leg wraps
      } else if (minY >= 585) {
        lbl = 5; // sandals (including full U-shaped ankle collar)
      } else if (maxY <= 475 && (avgLum >= 165 || maxY <= 360)) {
        lbl = 1; // tunic (upper torso, sleeves, collar shadow, lower skirt)
      } else if (minY >= 370 && maxY <= 460 && avgLum < 165) {
        lbl = 2; // belt sash, pouch, knot
      } else if (minY >= 420 && maxY <= 600) {
        lbl = 3; // pants
      }

      if (lbl > 0) {
        for (let p = 0; p < pts.length; p++) {
          labels[pts[p]] = lbl;
        }
      }
    }
  }

  // Dilate panel labels up to 3px into adjacent opaque non-outline anti-aliased inner pixels
  // so zero uncolored grey slivers remain inside the dark ink outlines.
  const counts = new Uint8Array(6);
  for (let pass = 0; pass < 3; pass++) {
    const updates: number[] = [];
    for (let y = startY; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const k = y * w + x;
        if (labels[k] !== 0) continue;
        const i = k * 4;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const a = data[i + 3];
        if (isProtectedOutlinePixel(r, g, b, a) || isWarmSkinPixel(r, g, b)) continue;
        if (r - g > 28 && r - b > 18) continue;

        counts[1] = 0;
        counts[2] = 0;
        counts[3] = 0;
        counts[4] = 0;
        counts[5] = 0;
        if (x > 0) counts[labels[k - 1]]++;
        if (x + 1 < w) counts[labels[k + 1]]++;
        if (y > startY) counts[labels[k - w]]++;
        if (y + 1 < h) counts[labels[k + w]]++;

        let best = 0;
        let bestCount = 0;
        for (let l = 1; l <= 5; l++) {
          if (counts[l] > bestCount) {
            bestCount = counts[l];
            best = l;
          }
        }
        if (best > 0) {
          updates.push(k, best);
        }
      }
    }
    if (updates.length === 0) break;
    for (let u = 0; u < updates.length; u += 2) {
      labels[updates[u]] = updates[u + 1];
    }
  }

  malePanelMaskCache.set(dir, labels);
  return labels;
}

/**
 * Recolors skin, tunic, belt+pouch, pants, sandals (including full U-shaped collars),
 * and original iris ovals directly on Male Base Body's closed ink-outlined panels.
 * Leaves white leg wraps, dark ink outlines (R<75 && G<75 && B<75), and semi-transparent
 * outer edges completely untouched for razor-sharp, halo-free rendering.
 */
function getMaleBodyCompositeLayer(
  sheet: HTMLCanvasElement,
  dir: IsoDir,
  cropX0: number,
  cropX1: number,
  skinHex: string,
  eyeHex: string,
  tunicHex: string,
  pantsHex: string,
  beltHex: string,
  shoesHex: string
): HTMLCanvasElement {
  const fullKey = [
    'mbody_direct_v3',
    dir,
    skinHex,
    eyeHex,
    tunicHex,
    pantsHex,
    beltHex,
    shoesHex,
  ]
    .join(':')
    .toLowerCase();
  const hit = tintedLayerCache.get(fullKey);
  if (hit) return hit;

  const body = cropCanvas(sheet, cropX0, 0, cropX1, sheet.height);
  const bw = body.width;
  const bh = body.height;
  const ctx = body.getContext('2d', { willReadFrequently: true })!;
  const img = ctx.getImageData(0, 0, bw, bh);
  const d = img.data;

  const labels = getMalePanelLabels(dir, d, bw, bh);

  const skinRgb = hexToRgb(skinHex);
  const [er, eg, eb] = hexToRgb(eyeHex);
  const tunicRgb = hexToRgb(tunicHex);
  const pantsRgb = hexToRgb(pantsHex);
  const beltRgb = hexToRgb(beltHex);
  const shoesRgb = hexToRgb(shoesHex);

  // Recolor ONLY the interior oval of each original iris on front views (0 & 1)
  // via simple multiply/colorize preserving original shading (no dot, pupil, or border).
  if (dir === 0 || dir === 1) {
    const regions = MALE_IRIS_REGIONS[dir];
    for (const reg of regions) {
      const sx = Math.round(reg.cx - cropX0);
      const sy = Math.round(reg.cy);
      const minX = Math.max(0, Math.floor(reg.x0 - cropX0));
      const maxX = Math.min(bw - 1, Math.ceil(reg.x1 - cropX0));
      const minY = Math.max(0, Math.floor(reg.y0));
      const maxY = Math.min(bh - 1, Math.ceil(reg.y1));
      if (sx < minX || sx > maxX || sy < minY || sy > maxY) continue;

      const vis = new Uint8Array(bw * bh);
      const q: number[] = [sx, sy];
      vis[sy * bw + sx] = 1;
      let head = 0;

      while (head < q.length) {
        const cx = q[head++];
        const cy = q[head++];
        const k = cy * bw + cx;
        const pi = k * 4;
        const r = d[pi];
        const g = d[pi + 1];
        const b = d[pi + 2];
        const a = d[pi + 3];

        if (!isProtectedOutlinePixel(r, g, b, a)) {
          d[pi] = clampByte((r / 255) * er);
          d[pi + 1] = clampByte((g / 255) * eg);
          d[pi + 2] = clampByte((b / 255) * eb);
        }

        for (const [dx, dy] of [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1],
        ]) {
          const nx = cx + dx;
          const ny = cy + dy;
          if (nx < minX || nx > maxX || ny < minY || ny > maxY) continue;
          const nk = ny * bw + nx;
          if (vis[nk]) continue;
          const npi = nk * 4;
          if (
            d[npi + 3] >= 245 &&
            getPixelLum(d[npi], d[npi + 1], d[npi + 2]) >= 160
          ) {
            vis[nk] = 1;
            q.push(nx, ny);
          }
        }
      }
    }
  }

  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const k = y * bw + x;
      const i = k * 4;
      const r = d[i];
      const g = d[i + 1];
      const b = d[i + 2];
      const a = d[i + 3];
      if (isProtectedOutlinePixel(r, g, b, a)) continue;

      const lum = getPixelLum(r, g, b);
      if (isWarmSkinPixel(r, g, b)) {
        const [nr, ng, nb] = tintChannel(lum, skinRgb, 212, 0.98);
        d[i] = nr;
        d[i + 1] = ng;
        d[i + 2] = nb;
        continue;
      }

      const lbl = labels[k];
      if (lbl === 1) {
        const [tr, tg, tb] = tintChannel(lum, tunicRgb, 200, 0.99);
        d[i] = tr;
        d[i + 1] = tg;
        d[i + 2] = tb;
      } else if (lbl === 2) {
        const [br, bg, bb] = tintChannel(lum, beltRgb, 124, 0.99);
        d[i] = br;
        d[i + 1] = bg;
        d[i + 2] = bb;
      } else if (lbl === 3) {
        const [pr, pg, pb] = tintChannel(lum, pantsRgb, 124, 0.99);
        d[i] = pr;
        d[i + 1] = pg;
        d[i + 2] = pb;
      } else if (lbl === 5) {
        const [sr, sg, sb] = tintChannel(lum, shoesRgb, 124, 0.99);
        d[i] = sr;
        d[i + 1] = sg;
        d[i + 2] = sb;
      } else if (lbl === 0 && y >= 220 && lum < 155 && !(r - g > 28 && r - b > 18)) {
        // Fallback for tiny isolated grey crease/strap pixels enclosed by ink lines
        if (y >= 590) {
          const [sr, sg, sb] = tintChannel(lum, shoesRgb, 124, 0.99);
          d[i] = sr;
          d[i + 1] = sg;
          d[i + 2] = sb;
        } else if (y > 450) {
          const [pr, pg, pb] = tintChannel(lum, pantsRgb, 124, 0.99);
          d[i] = pr;
          d[i + 1] = pg;
          d[i + 2] = pb;
        }
      }
    }
  }

  ctx.putImageData(img, 0, 0);
  return setCachedLayer(fullKey, body);
}

/**
 * Direct-panel Paper Doll compositor for the Male model.
 * Recolors tunic, snug belt+pouch, pants, sandals, skin, and original irises directly
 * on Male Base Body (zero misaligned overlays, zero white under-slivers, unbroken
 * dark ink outlines), keeping white leg wraps pure white and overlaying only hair,
 * hair-matched eyebrows, and the village headband metal plate.
 */
async function renderMaleMultiLayerAvatar(
  canvas: HTMLCanvasElement,
  look: PlayerLook,
  village: string,
  dir: IsoDir
): Promise<void> {
  const hairStyle = look.hairStyle || 'hair_1';
  const isLongHair = hairStyle === 'hair_2';
  const isFront = dir === 0 || dir === 1;

  const skinColor = look.skinColor || DEFAULT_LOOK_COLORS.skinColor;
  const eyeColor = look.eyeColor || DEFAULT_LOOK_COLORS.eyeColor;
  const hairColor =
    look.hairColor && look.hairColor !== 'original'
      ? look.hairColor
      : DEFAULT_LOOK_COLORS.hairColor;
  const tunicColor =
    look.tunicColor || look.outfitPrimaryColor || DEFAULT_LOOK_COLORS.tunicColor;
  const pantsColor =
    look.pantsColor || look.outfitSecondaryColor || DEFAULT_LOOK_COLORS.pantsColor;
  const beltColor = look.beltColor || DEFAULT_LOOK_COLORS.beltColor;
  const shoesColor = look.shoesColor || DEFAULT_LOOK_COLORS.shoesColor;

  const [bodySheet, hairSheet, hbGridSheet, eyebrowsSheet] = await Promise.all([
    loadChromaKeyedCanvas(SPRITE_SHEET_URLS.maleBody, true),
    loadChromaKeyedCanvas(resolveHairUrl(hairStyle), true),
    loadChromaKeyedCanvas(SPRITE_SHEET_URLS.headbandGrid9x4, false),
    isFront ? loadChromaKeyedCanvas(SPRITE_SHEET_URLS.eyebrows, false) : Promise.resolve(null),
  ]);

  const geo = MALE_GEOMETRY[dir];
  const plate = geo.plate;

  const bodySlice = getMaleBodyCompositeLayer(
    bodySheet,
    dir,
    geo.cropX0,
    geo.cropX1,
    skinColor,
    eyeColor,
    tunicColor,
    pantsColor,
    beltColor,
    shoesColor
  );
  const hairSlice = getTintedHairLayer(
    hairStyle,
    hairSheet,
    dir,
    geo.cropX0,
    geo.cropX1,
    plate,
    hairColor
  );
  const eyebrowsSlice =
    isFront && eyebrowsSheet
      ? getTintedEyebrowsLayer(eyebrowsSheet, dir as 0 | 1, geo.cropX0, geo.cropX1, hairColor)
      : null;

  const outW = canvas.width;
  const outH = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, outW, outH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const scale = (outH * 0.94) / 722;
  const anchorX = outW * 0.5;
  const anchorBottomY = outH * 0.96;
  const toDstX = (srcX: number) => anchorX + (srcX - geo.anchorCx) * scale;
  const toDstY = (srcY: number) => anchorBottomY - (geo.feetY - srcY) * scale;

  const drawX = toDstX(geo.cropX0);
  const drawY = toDstY(0);
  const drawW = bodySlice.width * scale;
  const drawH = bodySlice.height * scale;

  // 1. Back hair (Long Hair #2 front views 0 & 1 only: y >= 232 behind jaw/neck/shoulders)
  if (isLongHair && isFront) {
    ctx.drawImage(
      hairSlice,
      0,
      LONG_HAIR_SPLIT_Y,
      hairSlice.width,
      hairSlice.height - LONG_HAIR_SPLIT_Y,
      drawX,
      toDstY(LONG_HAIR_SPLIT_Y),
      drawW,
      (hairSlice.height - LONG_HAIR_SPLIT_Y) * scale
    );
  }

  // 2. Direct-recolored Male Base Body (skin, tunic, belt+pouch, pants, wraps, sandals, irises)
  ctx.drawImage(bodySlice, drawX, drawY, drawW, drawH);

  // 3. Sopracciglia (tinted to match hair color — views 0 & 1 only)
  if (eyebrowsSlice) {
    ctx.drawImage(eyebrowsSlice, drawX, drawY, drawW, drawH);
  }

  // 4. Front hair (uniformly tinted, navy blue headband untouched) + Village metal plate override
  if (isLongHair && isFront) {
    ctx.drawImage(
      hairSlice,
      0,
      0,
      hairSlice.width,
      LONG_HAIR_SPLIT_Y,
      drawX,
      drawY,
      drawW,
      LONG_HAIR_SPLIT_Y * scale
    );
  } else {
    ctx.drawImage(hairSlice, drawX, drawY, drawW, drawH);
  }

  if (isFront && plate) {
    drawVillagePlateOverride(ctx, hbGridSheet, village, dir as 0 | 1, plate, toDstX, toDstY, scale);
  }
}

/**
 * Female Kunoichi 7-sheet modular paper-doll compositor (preserved intact).
 */
async function renderFemaleAvatar(
  canvas: HTMLCanvasElement,
  look: PlayerLook,
  village: string,
  dir: IsoDir
): Promise<void> {
  const hairStyle = look.hairStyle || 'hair_1';
  const isLongHair = hairStyle === 'hair_2';

  const skinRgb = hexToRgb(look.skinColor || DEFAULT_LOOK_COLORS.skinColor);
  const eyeColor = look.eyeColor || DEFAULT_LOOK_COLORS.eyeColor;
  const hairHex =
    look.hairColor && look.hairColor !== 'original'
      ? look.hairColor
      : DEFAULT_LOOK_COLORS.hairColor;
  const outfitRgb = hexToRgb(look.outfitPrimaryColor || DEFAULT_LOOK_COLORS.outfitPrimaryColor);

  const [bodySheet, hairSheet, hbGridSheet] = await Promise.all([
    loadChromaKeyedCanvas(SPRITE_SHEET_URLS.femaleBody, true),
    loadChromaKeyedCanvas(resolveHairUrl(hairStyle), true),
    loadChromaKeyedCanvas(SPRITE_SHEET_URLS.headbandGrid9x4, false),
  ]);

  const geo = FEMALE_GEOMETRY[dir];
  const isFront = dir === 0 || dir === 1;
  const plate = geo.plate;

  const bodySlice = cropCanvas(bodySheet, geo.cropX0, 0, geo.cropX1, bodySheet.height);
  const bCtx = bodySlice.getContext('2d', { willReadFrequently: true })!;
  const bw = bodySlice.width;
  const bh = bodySlice.height;
  const bodyImg = bCtx.getImageData(0, 0, bw, bh);
  const bd = bodyImg.data;

  const eyeMasks =
    isFront && geo.eyes
      ? buildEyeMasks(bd, bw, bh, geo.eyes, geo.cropX0, true, dir)
      : { orbitMask: new Uint8Array(bw * bh), scleraMask: new Uint8Array(bw * bh) };

  for (let y = 0; y < bh; y++) {
    for (let x = 0; x < bw; x++) {
      const k = y * bw + x;
      const i = k * 4;
      if (bd[i + 3] < 18) continue;
      if (eyeMasks.orbitMask[k]) continue;

      const r = bd[i];
      const g = bd[i + 1];
      const b = bd[i + 2];
      const lum = getPixelLum(r, g, b);
      const sat = Math.max(r, g, b) - Math.min(r, g, b);

      if (lum < 56) continue;

      if (isWarmSkinPixel(r, g, b)) {
        const [nr, ng, nb] = tintChannel(lum, skinRgb, 212, 0.98);
        bd[i] = nr;
        bd[i + 1] = ng;
        bd[i + 2] = nb;
        continue;
      }

      if (sat > 42) continue;

      if (y >= geo.wrapY0 && y <= geo.wrapY1 && lum > 152) {
        continue;
      }

      const [tr, tg, tb] = tintChannel(lum, outfitRgb, 186, 0.98);
      bd[i] = tr;
      bd[i + 1] = tg;
      bd[i + 2] = tb;
    }
  }
  bCtx.putImageData(bodyImg, 0, 0);

  const hairSlice = getTintedHairLayer(hairStyle, hairSheet, dir, geo.cropX0, geo.cropX1, plate, hairHex);

  const outW = canvas.width;
  const outH = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, outW, outH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const scale = (outH * 0.94) / 722;
  const anchorX = outW * 0.5;
  const anchorBottomY = outH * 0.96;
  const toDstX = (srcX: number) => anchorX + (srcX - geo.anchorCx) * scale;
  const toDstY = (srcY: number) => anchorBottomY - (geo.feetY - srcY) * scale;

  const drawX = toDstX(geo.cropX0);
  const drawY = toDstY(0);

  if (isLongHair && isFront) {
    const splitY = 244;
    ctx.drawImage(
      hairSlice,
      0,
      splitY,
      hairSlice.width,
      hairSlice.height - splitY,
      drawX,
      toDstY(splitY),
      hairSlice.width * scale,
      (hairSlice.height - splitY) * scale
    );
  }

  ctx.drawImage(bodySlice, drawX, drawY, bw * scale, bh * scale);

  if (isFront && geo.eyes) {
    drawFlatSolidIrisEyes(ctx, geo.eyes, eyeColor, toDstX, toDstY, scale, eyeMasks.scleraMask, bw, bh, geo.cropX0);
  }

  if (isLongHair && isFront) {
    const splitY = 244;
    ctx.drawImage(hairSlice, 0, 0, hairSlice.width, splitY, drawX, drawY, hairSlice.width * scale, splitY * scale);
  } else {
    ctx.drawImage(hairSlice, drawX, drawY, hairSlice.width * scale, hairSlice.height * scale);
  }

  if (isFront && plate) {
    drawVillagePlateOverride(ctx, hbGridSheet, village, dir as 0 | 1, plate, toDstX, toDstY, scale);
  }
}

// Measured character anchors on the 1344x756 Hyuga magenta-keyed sheets:
// Left figure faces Front-Right (dir 1 SE), flipped horizontally for Front-Left (dir 0 SO).
// Right figure faces Back-Left (dir 2 NO), flipped horizontally for Back-Right (dir 3 NE).
const HYUGA_HALF_GEOMETRY = {
  idle: {
    left: { x0: 375, x1: 612, cx: 493.5, feetY: 723 },
    right: { x0: 731, x1: 964, cx: 847.5, feetY: 706 },
  },
  walk: {
    left: { x0: 334, x1: 647, cx: 490.5, feetY: 711 },
    right: { x0: 693, x1: 1001, cx: 847.0, feetY: 712 },
  },
} as const;

let hyugaRuntimeSpritesPromise: Promise<BakedAvatarSprites> | null = null;

function drawHyugaSpriteToCanvas(
  canvas: HTMLCanvasElement,
  sheet: HTMLCanvasElement,
  variant: 'idle' | 'walk',
  dir: IsoDir
): void {
  const isFront = dir === 0 || dir === 1;
  const flipH = dir === 0 || dir === 3;
  const side = isFront ? HYUGA_HALF_GEOMETRY[variant].left : HYUGA_HALF_GEOMETRY[variant].right;
  const pad = 12;
  const sx0 = Math.max(0, side.x0 - pad);
  const sx1 = Math.min(sheet.width, side.x1 + pad);
  const sw = sx1 - sx0;
  const sh = sheet.height;

  const outW = canvas.width;
  const outH = canvas.height;
  const ctx = canvas.getContext('2d')!;
  ctx.clearRect(0, 0, outW, outH);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const scale = (outH * 0.92) / 665;
  const anchorX = outW * 0.5;
  const anchorBottomY = outH * 0.96;

  // Offset relative to sprite center & bottom feet so reflected views stay aligned
  const dxFromCenter = (sx0 - side.cx) * scale;
  const drawW = sw * scale;
  const drawH = sh * scale;
  const drawY = anchorBottomY - side.feetY * scale;

  ctx.save();
  if (flipH) {
    ctx.translate(anchorX, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(sheet, sx0, 0, sw, sh, dxFromCenter, drawY, drawW, drawH);
  } else {
    ctx.drawImage(sheet, sx0, 0, sw, sh, anchorX + dxFromCenter, drawY, drawW, drawH);
  }
  ctx.restore();
}

export async function renderHyugaFixedAvatar(
  canvas: HTMLCanvasElement,
  dir: IsoDir,
  variant: 'idle' | 'walk' = 'idle'
): Promise<void> {
  const url = variant === 'walk' ? SPRITE_SHEET_URLS.hyugaWalk : SPRITE_SHEET_URLS.hyugaIdle;
  const sheet = await loadChromaKeyedCanvas(url, true);
  drawHyugaSpriteToCanvas(canvas, sheet, variant, dir);
}

/**
 * Generates the fixed Hyuga 4-direction idle sprites (from the first image, mirrored)
 * and combined idle+walk battle frames (combining both images, mirrored across all 4 dirs).
 */
export async function bakeHyugaBattleSprites(
  width = 240,
  height = 315
): Promise<BakedAvatarSprites> {
  const [idleSheet, walkSheet] = await Promise.all([
    loadChromaKeyedCanvas(SPRITE_SHEET_URLS.hyugaIdle, true),
    loadChromaKeyedCanvas(SPRITE_SHEET_URLS.hyugaWalk, true),
  ]);

  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;

  const idle: string[] = [];
  const run: Array<[string, string]> = [];

  for (const dir of [0, 1, 2, 3] as IsoDir[]) {
    drawHyugaSpriteToCanvas(c, idleSheet, 'idle', dir);
    const idleUrl = c.toDataURL('image/png');
    drawHyugaSpriteToCanvas(c, walkSheet, 'walk', dir);
    const walkUrl = c.toDataURL('image/png');
    idle.push(idleUrl);
    run.push([walkUrl, idleUrl]);
  }

  return {
    idle: idle as [string, string, string, string],
    run: run as [[string, string], [string, string], [string, string], [string, string]],
  };
}

/** Returns cached in-memory Hyuga 4-dir idle + combined walk sprites for battle/portraits. */
export function getHyugaRuntimeSprites(): Promise<BakedAvatarSprites> {
  if (!hyugaRuntimeSpritesPromise) {
    hyugaRuntimeSpritesPromise = bakeHyugaBattleSprites(240, 315).catch((err) => {
      hyugaRuntimeSpritesPromise = null;
      throw err;
    });
  }
  return hyugaRuntimeSpritesPromise;
}

/**
 * Main avatar entry point: routes Hyuga to its locked fixed sprite sheet,
 * Male to the direct-panel compositor, and Female to the preserved Kunoichi pipeline.
 */
export async function renderModularAvatarToCanvas(
  canvas: HTMLCanvasElement,
  look: PlayerLook,
  village: string,
  dir: IsoDir
): Promise<void> {
  if (look.fixedAvatar === 'hyuga') {
    await renderHyugaFixedAvatar(canvas, dir, 'idle');
    return;
  }
  if ((look.gender || 'male') === 'female') {
    await renderFemaleAvatar(canvas, look, village, dir);
    return;
  }
  await renderMaleMultiLayerAvatar(canvas, look, village, dir);
}

/** Bakes all 4 idle directions into compact transparent PNG data URLs. */
export async function bakeIdleDirections(
  look: PlayerLook,
  village: string,
  width = 240,
  height = 315
): Promise<[string, string, string, string]> {
  if (look.fixedAvatar === 'hyuga') {
    const baked = await bakeHyugaBattleSprites(width, height);
    return baked.idle;
  }
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const results: string[] = [];
  for (const dir of [0, 1, 2, 3] as IsoDir[]) {
    await renderModularAvatarToCanvas(c, look, village, dir);
    results.push(c.toDataURL('image/png'));
  }
  return results as [string, string, string, string];
}

/** Captures the high-resolution Front-Left (dir 0) view as a PNG data URL for Gemini Image generation. */
export async function captureFrontLeftPng(look: PlayerLook, village: string): Promise<string> {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 672;
  await renderModularAvatarToCanvas(c, look, village, 0);
  return c.toDataURL('image/png');
}

/**
 * Slices a generated 2-row x 4-column running sprite sheet (magenta chroma key)
 * into 8 clean transparent PNG frames grouped by isometric direction:
 *   run[dir] = [strideLeftFrame, strideRightFrame]
 */
export async function sliceRunSpriteSheet(
  spriteSheetDataUrl: string,
  outW = 140,
  outH = 180
): Promise<BakedAvatarSprites['run']> {
  const cleanSheet = await loadChromaKeyedCanvas(spriteSheetDataUrl);
  const sw = cleanSheet.width;
  const sh = cleanSheet.height;
  const cellW = sw / 4;
  const cellH = sh / 2;

  const out: [[string, string], [string, string], [string, string], [string, string]] = [
    ['', ''],
    ['', ''],
    ['', ''],
    ['', ''],
  ];

  const dst = document.createElement('canvas');
  dst.width = outW;
  dst.height = outH;
  const dCtx = dst.getContext('2d')!;

  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 2; row++) {
      const cx0 = Math.round(col * cellW);
      const cy0 = Math.round(row * cellH);
      const cx1 = Math.round((col + 1) * cellW);
      const cy1 = Math.round((row + 1) * cellH);
      const rawCell = cropCanvas(cleanSheet, cx0, cy0, cx1, cy1);

      const rCtx = rawCell.getContext('2d', { willReadFrequently: true })!;
      const imgData = rCtx.getImageData(0, 0, rawCell.width, rawCell.height).data;
      let minX = rawCell.width;
      let maxX = -1;
      let minY = rawCell.height;
      let maxY = -1;
      for (let y = 0; y < rawCell.height; y++) {
        for (let x = 0; x < rawCell.width; x++) {
          if (imgData[(y * rawCell.width + x) * 4 + 3] > 28) {
            if (x < minX) minX = x;
            if (x > maxX) maxX = x;
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }

      dCtx.clearRect(0, 0, outW, outH);
      if (maxX >= minX && maxY >= minY) {
        const bw = maxX - minX + 1;
        const bh = maxY - minY + 1;
        const s = Math.min((outW * 0.9) / bw, (outH * 0.92) / bh);
        const dw = bw * s;
        const dh = bh * s;
        dCtx.imageSmoothingEnabled = true;
        dCtx.imageSmoothingQuality = 'high';
        dCtx.drawImage(rawCell, minX, minY, bw, bh, (outW - dw) * 0.5, outH * 0.96 - dh, dw, dh);
      }
      out[col][row] = dst.toDataURL('image/png');
    }
  }
  return out;
}
