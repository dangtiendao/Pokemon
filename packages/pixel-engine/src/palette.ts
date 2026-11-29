import type { PokemonType, PrimaryStatus } from './types';

/** Native HD-Pixel virtual canvas width (16:9). */
export const VIRTUAL_WIDTH = 480;
/** Native HD-Pixel virtual canvas height (16:9). */
export const VIRTUAL_HEIGHT = 270;
/** World grid tile size in virtual pixels. */
export const TILE_SIZE = 16;

export interface TypeColorSpec {
  main: string;
  dark: string;
  light: string;
}

/**
 * Canonical 18-Type UI & VFX color palette synchronized with
 * `docs/plan/03_types_and_elemental_gear.md` Table 1.1.
 */
export const TYPE_PALETTE: Record<PokemonType, TypeColorSpec> = {
  normal: { main: '#A8A77A', dark: '#6D6D4E', light: '#D5D4B3' },
  fire: { main: '#EE8130', dark: '#9C531F', light: '#FFBE76' },
  water: { main: '#6390F0', dark: '#445E9C', light: '#A8C8FF' },
  grass: { main: '#7AC74C', dark: '#4E8234', light: '#B4EC8A' },
  electric: { main: '#F7D02C', dark: '#A1871F', light: '#FFF08A' },
  ice: { main: '#96D9D6', dark: '#638D8D', light: '#D4FAF8' },
  fighting: { main: '#C22E28', dark: '#7D1F1A', light: '#F27D78' },
  poison: { main: '#A33EA1', dark: '#682A68', light: '#DE8CDC' },
  ground: { main: '#E2BF65', dark: '#927D44', light: '#F7E1A6' },
  flying: { main: '#A98FF3', dark: '#6D5E9C', light: '#D6C8FF' },
  psychic: { main: '#F95587', dark: '#A13959', light: '#FFA3C0' },
  bug: { main: '#A6B91A', dark: '#6D7815', light: '#D7E864' },
  rock: { main: '#B6A136', dark: '#786824', light: '#E3D37E' },
  ghost: { main: '#735797', dark: '#493963', light: '#B59AD6' },
  dragon: { main: '#6F35FC', dark: '#4924A1', light: '#B594FF' },
  dark: { main: '#705746', dark: '#49392F', light: '#A89080' },
  steel: { main: '#B7B7CE', dark: '#787887', light: '#E5E5F5' },
  fairy: { main: '#D685AD', dark: '#9B6470', light: '#F9C4DE' },
};

export const TYPE_CODE_TO_TYPE: Record<string, PokemonType> = {
  NOR: 'normal',
  FIR: 'fire',
  WAT: 'water',
  GRA: 'grass',
  ELE: 'electric',
  ICE: 'ice',
  FIG: 'fighting',
  POI: 'poison',
  GRO: 'ground',
  FLY: 'flying',
  PSY: 'psychic',
  BUG: 'bug',
  ROC: 'rock',
  GHO: 'ghost',
  DRA: 'dragon',
  DAR: 'dark',
  STE: 'steel',
  FAI: 'fairy',
};

export interface CosmeticVisualSpec {
  id: string;
  type: PokemonType;
  anchor: 'head' | 'neck' | 'aura';
  primary: string;
  accent: string;
  outline: string;
  shape:
    | 'bowtie'
    | 'scarf'
    | 'crown'
    | 'wreath'
    | 'visor'
    | 'halo'
    | 'headband'
    | 'collar'
    | 'bandana'
    | 'wings'
    | 'orbit'
    | 'capelet'
    | 'crest'
    | 'wisps'
    | 'cape'
    | 'monocle'
    | 'pauldrons'
    | 'fairy_wings';
}

/** Canonical visual definitions for all 18 COS-* Pokemon accessories. */
export const COSMETIC_SPECS: Record<string, CosmeticVisualSpec> = {
  'COS-NOR-01': { id: 'COS-NOR-01', type: 'normal', anchor: 'neck', primary: '#FFF4D6', accent: '#EAB308', outline: '#6D6D4E', shape: 'bowtie' },
  'COS-FIR-01': { id: 'COS-FIR-01', type: 'fire', anchor: 'neck', primary: '#EE4B2B', accent: '#FDBA31', outline: '#7C2D12', shape: 'scarf' },
  'COS-WAT-01': { id: 'COS-WAT-01', type: 'water', anchor: 'head', primary: '#63B3ED', accent: '#E0F7FF', outline: '#2B4C7E', shape: 'crown' },
  'COS-GRA-01': { id: 'COS-GRA-01', type: 'grass', anchor: 'head', primary: '#7AC74C', accent: '#F9A8D4', outline: '#365314', shape: 'wreath' },
  'COS-ELE-01': { id: 'COS-ELE-01', type: 'electric', anchor: 'head', primary: '#F7D02C', accent: '#38BDF8', outline: '#713F12', shape: 'visor' },
  'COS-ICE-01': { id: 'COS-ICE-01', type: 'ice', anchor: 'aura', primary: '#96D9D6', accent: '#ECFEFF', outline: '#3B6E75', shape: 'halo' },
  'COS-FIG-01': { id: 'COS-FIG-01', type: 'fighting', anchor: 'head', primary: '#DC2626', accent: '#FEF08A', outline: '#7F1D1D', shape: 'headband' },
  'COS-POI-01': { id: 'COS-POI-01', type: 'poison', anchor: 'neck', primary: '#9333EA', accent: '#A3E635', outline: '#4C1D95', shape: 'collar' },
  'COS-GRO-01': { id: 'COS-GRO-01', type: 'ground', anchor: 'neck', primary: '#E2BF65', accent: '#D97706', outline: '#78350F', shape: 'bandana' },
  'COS-FLY-01': { id: 'COS-FLY-01', type: 'flying', anchor: 'aura', primary: '#BAE6FD', accent: '#FFFFFF', outline: '#475569', shape: 'wings' },
  'COS-PSY-01': { id: 'COS-PSY-01', type: 'psychic', anchor: 'head', primary: '#F95587', accent: '#DDD6FE', outline: '#831843', shape: 'orbit' },
  'COS-BUG-01': { id: 'COS-BUG-01', type: 'bug', anchor: 'aura', primary: '#10B981', accent: '#BEF264', outline: '#065F46', shape: 'capelet' },
  'COS-ROC-01': { id: 'COS-ROC-01', type: 'rock', anchor: 'head', primary: '#44403C', accent: '#F59E0B', outline: '#1C1917', shape: 'crest' },
  'COS-GHO-01': { id: 'COS-GHO-01', type: 'ghost', anchor: 'aura', primary: '#7C3AED', accent: '#67E8F9', outline: '#312E81', shape: 'wisps' },
  'COS-DRA-01': { id: 'COS-DRA-01', type: 'dragon', anchor: 'aura', primary: '#991B1B', accent: '#FACC15', outline: '#450A0A', shape: 'cape' },
  'COS-DAR-01': { id: 'COS-DAR-01', type: 'dark', anchor: 'neck', primary: '#334155', accent: '#E2E8F0', outline: '#0F172A', shape: 'monocle' },
  'COS-STE-01': { id: 'COS-STE-01', type: 'steel', anchor: 'aura', primary: '#CBD5E1', accent: '#38BDF8', outline: '#475569', shape: 'pauldrons' },
  'COS-FAI-01': { id: 'COS-FAI-01', type: 'fairy', anchor: 'aura', primary: '#F472B6', accent: '#FEF08A', outline: '#9D174D', shape: 'fairy_wings' },
};

export interface PokeBallColors {
  top: string;
  bottom: string;
  band: string;
  accent: string;
}

export const POKEBALL_COLORS: Record<string, PokeBallColors> = {
  'poke-ball': { top: '#E53E3E', bottom: '#F7FAFC', band: '#2D3748', accent: '#FFFFFF' },
  pokeball: { top: '#E53E3E', bottom: '#F7FAFC', band: '#2D3748', accent: '#FFFFFF' },
  'great-ball': { top: '#3182CE', bottom: '#F7FAFC', band: '#2D3748', accent: '#E53E3E' },
  'ultra-ball': { top: '#2D3748', bottom: '#F7FAFC', band: '#1A202C', accent: '#F6E05E' },
  'master-ball': { top: '#805AD5', bottom: '#F7FAFC', band: '#2D3748', accent: '#F687B3' },
  'net-ball': { top: '#38B2AC', bottom: '#F7FAFC', band: '#1A202C', accent: '#1A202C' },
  'dive-ball': { top: '#63B3ED', bottom: '#EBF8FF', band: '#2B6CB0', accent: '#90CDF4' },
  'nest-ball': { top: '#68D391', bottom: '#FEFCBF', band: '#2F855A', accent: '#ECC94B' },
  'repeat-ball': { top: '#DD6B20', bottom: '#F7FAFC', band: '#2D3748', accent: '#F6E05E' },
  'timer-ball': { top: '#EDF2F7', bottom: '#F7FAFC', band: '#2D3748', accent: '#E53E3E' },
  'luxury-ball': { top: '#1A202C', bottom: '#2D3748', band: '#D69E2E', accent: '#E53E3E' },
  'premier-ball': { top: '#FFFFFF', bottom: '#F7FAFC', band: '#E53E3E', accent: '#E53E3E' },
  'dusk-ball': { top: '#2F855A', bottom: '#1A202C', band: '#E53E3E', accent: '#48BB78' },
  'heal-ball': { top: '#F687B3', bottom: '#FFF5F7', band: '#63B3ED', accent: '#F6E05E' },
  'quick-ball': { top: '#4299E1', bottom: '#4299E1', band: '#ECC94B', accent: '#F6E05E' },
  'fast-ball': { top: '#ED8936', bottom: '#F7FAFC', band: '#2D3748', accent: '#F6E05E' },
  'heavy-ball': { top: '#718096', bottom: '#E2E8F0', band: '#2D3748', accent: '#4299E1' },
};

export const STATUS_COLORS: Record<PrimaryStatus, { label: string; bg: string; text: string }> = {
  none: { label: '', bg: 'transparent', text: '#FFFFFF' },
  burn: { label: 'BRN', bg: '#DC2626', text: '#FFF7ED' },
  paralysis: { label: 'PAR', bg: '#EAB308', text: '#1C1917' },
  poison: { label: 'PSN', bg: '#9333EA', text: '#FAF5FF' },
  bad_poison: { label: 'TOX', bg: '#6B21A8', text: '#F3E8FF' },
  sleep: { label: 'SLP', bg: '#64748B', text: '#F8FAFC' },
  freeze: { label: 'FRZ', bg: '#38BDF8', text: '#082F49' },
};

/** Extract elemental `PokemonType` from any `OUTFIT-*` piece ID (e.g. `OUTFIT-FIR-BODY` -> `'fire'`), or `null`. */
export function resolveOutfitPieceType(pieceId: string | null | undefined): PokemonType | null {
  if (!pieceId) return null;
  const upper = pieceId.toUpperCase();
  for (const [code, type] of Object.entries(TYPE_CODE_TO_TYPE)) {
    if (upper.includes(`-${code}`) || upper.includes(`_${code}`) || upper.startsWith(code)) {
      return type;
    }
  }
  const lower = pieceId.toLowerCase();
  for (const type of Object.keys(TYPE_PALETTE) as PokemonType[]) {
    if (lower.includes(type)) {
      return type;
    }
  }
  return null;
}

/** Resolve any outfit piece ID (e.g. `OUTFIT-FIR-HEAD`, `outfit_fire_body`, `special-champion-cloak`) to colors. */
export function resolveOutfitPieceColors(
  pieceId: string | null | undefined,
  fallbackType?: PokemonType
): TypeColorSpec {
  if (pieceId) {
    const upper = pieceId.toUpperCase();
    // Special outfits (6 transmog sets)
    if (upper.includes('RED-LEAF') || upper.includes('RED_LEAF')) {
      return { main: '#DC2626', dark: '#7F1D1D', light: '#FEF2F2' };
    }
    if (upper.includes('PRISMATIC')) {
      return { main: '#4F46E5', dark: '#1E1B4B', light: '#FDE047' };
    }
    if (upper.includes('KANTO-PROFESSOR') || upper.includes('KANTO_PROFESSOR')) {
      return { main: '#F8FAFC', dark: '#64748B', light: '#FFFFFF' };
    }
    if (upper.includes('MYTHIC-PROFESSOR') || upper.includes('MYTHIC_PROFESSOR')) {
      return { main: '#EDE9FE', dark: '#4C1D95', light: '#FACC15' };
    }
    if (upper.includes('GENESIS') || upper.includes('MEW')) {
      return { main: '#F472B6', dark: '#9D174D', light: '#BAE6FD' };
    }
    if (upper.includes('TOWER') || upper.includes('SOVEREIGN')) {
      return { main: '#312E81', dark: '#0F172A', light: '#EAB308' };
    }
    if (upper.includes('CHAMPION') || upper.includes('INDIGO')) {
      return { main: '#DC2626', dark: '#7F1D1D', light: '#FACC15' };
    }
    if (upper.includes('ROCKET') || upper.includes('SHADOW')) {
      return { main: '#27272A', dark: '#09090B', light: '#EF4444' };
    }
    if (upper.includes('PROFESSOR') || upper.includes('RESEARCH') || upper.includes('OAK')) {
      return { main: '#F1F5F9', dark: '#64748B', light: '#FFFFFF' };
    }
    if (upper.includes('RANGER') || upper.includes('SEVII')) {
      return { main: '#0D9488', dark: '#115E59', light: '#99F6E4' };
    }
    if (upper.includes('MYTHIC') || upper.includes('CELESTIAL') || upper.includes('GALACTIC')) {
      return { main: '#6366F1', dark: '#312E81', light: '#E0E7FF' };
    }
    if (upper.includes('GOLD') || upper.includes('MASTER')) {
      return { main: '#EAB308', dark: '#854D0E', light: '#FEF08A' };
    }

    const pieceType = resolveOutfitPieceType(pieceId);
    if (pieceType) {
      return TYPE_PALETTE[pieceType];
    }
  }
  if (fallbackType && TYPE_PALETTE[fallbackType]) {
    return TYPE_PALETTE[fallbackType];
  }
  return { main: '#D9463E', dark: '#8C2722', light: '#FDE68A' };
}

/** Resolve COS-* ID to a CosmeticVisualSpec (with fallback for custom IDs). */
export function resolveCosmeticSpec(cosmeticId: string | null | undefined): CosmeticVisualSpec | null {
  if (!cosmeticId) return null;
  if (COSMETIC_SPECS[cosmeticId]) return COSMETIC_SPECS[cosmeticId];
  const upper = cosmeticId.toUpperCase();
  for (const [code, type] of Object.entries(TYPE_CODE_TO_TYPE)) {
    if (upper.includes(code)) {
      const match = Object.values(COSMETIC_SPECS).find((s) => s.type === type);
      if (match) return match;
    }
  }
  return COSMETIC_SPECS['COS-NOR-01'];
}

export function resolvePokeBallColors(ballId: string | null | undefined): PokeBallColors {
  if (!ballId) return POKEBALL_COLORS['poke-ball'];
  const key = ballId.toLowerCase().replace(/_/g, '-');
  return POKEBALL_COLORS[key] ?? POKEBALL_COLORS['poke-ball'];
}

/** Deterministic Mulberry32 PRNG returning floats in [0, 1). */
export function createSeededRng(seed: number): () => number {
  let state = (seed >>> 0) || 0x9e3779b9;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Deterministic integer hash for tile coordinates. */
export function hashCoords(seed: number, x: number, y: number): number {
  let h = (seed ^ Math.imul(x, 374761393) ^ Math.imul(y, 668265263)) >>> 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
  return (h ^ (h >>> 16)) >>> 0;
}

/** Enforce Nearest-Neighbor crisp pixel rendering on a 2D canvas context. */
export function setPixelCrisp(ctx: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D): void {
  ctx.imageSmoothingEnabled = false;
}

export function parseHexRgb(hex: string): [number, number, number] | null {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : [r, g, b];
  }
  if (clean.length === 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? null : [r, g, b];
  }
  return null;
}

export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  return (
    '#' +
    clamp(r).toString(16).padStart(2, '0') +
    clamp(g).toString(16).padStart(2, '0') +
    clamp(b).toString(16).padStart(2, '0')
  ).toUpperCase();
}

export function shiftHueRgb(r: number, g: number, b: number, hueDeg: number): [number, number, number] {
  const rad = (hueDeg * Math.PI) / 180;
  const cosA = Math.cos(rad);
  const sinA = Math.sin(rad);
  const k = 1 / 3;
  const sq = Math.sqrt(k);
  const m00 = cosA + (1 - cosA) * k;
  const m01 = k * (1 - cosA) - sq * sinA;
  const m02 = k * (1 - cosA) + sq * sinA;
  const m10 = k * (1 - cosA) + sq * sinA;
  const m11 = cosA + k * (1 - cosA);
  const m12 = k * (1 - cosA) - sq * sinA;
  const m20 = k * (1 - cosA) - sq * sinA;
  const m21 = k * (1 - cosA) + sq * sinA;
  const m22 = cosA + k * (1 - cosA);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return [
    clamp(r * m00 + g * m01 + b * m02),
    clamp(r * m10 + g * m11 + b * m12),
    clamp(r * m20 + g * m21 + b * m22),
  ];
}
