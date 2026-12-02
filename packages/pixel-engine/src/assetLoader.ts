import {
  TILE_SIZE,
  TYPE_PALETTE,
  hashCoords,
  parseHexRgb,
  rgbToHex,
  setPixelCrisp,
  shiftHueRgb,
} from './palette';
import type { Direction, OutfitSlot, PokemonAnchorPoints, PokemonType, SpriteRect } from './types';

export interface PokemonSheetManifestEntry {
  file: string;
  startId?: number;
  endId?: number;
  cols?: number;
  rows?: number;
  cellWidth?: number;
  cellHeight?: number;
  /** Optional explicit mapping of speciesId -> { x, y, w, h } */
  frames?: Record<string, { x: number; y: number; w: number; h: number }>;
}

export interface AssetPackManifest {
  pack?: string;
  version?: string;
  /** When true, enforces Nearest-Neighbor pixelated rendering across canvases. */
  pixelCrisp?: boolean;
  /** When true, uses 5-layer trainer_paperdoll.png spritesheet instead of vector chibi renderer. */
  paperdollFiveLayer?: boolean;
  tileSize?: number;
  tileset?: string;
  tilesetCols?: number;
  tileMap?: Record<string, number | { col: number; row: number }>;
  trainerPaperdoll?: string;
  trainerCellWidth?: number;
  trainerCellHeight?: number;
  uiIcons?: string;
  uiIconMap?: Record<string, { x: number; y: number; w: number; h: number }>;
  palettesShiny?: string;
  pokemonAnchors?: string;
  pokemonSheets?: Array<string | PokemonSheetManifestEntry>;
  pokemon_sheets?: Array<string | PokemonSheetManifestEntry>;
  pokemonCellSize?: number;
  pokemonPerSheet?: number;
  pokemonCols?: number;
  /** Custom 960x540 battle biome background PNGs keyed by biome id. */
  battleBackgrounds?: Record<string, string>;
  /** Custom transparent overworld landmark building PNGs keyed by kind (`pokecenter`, `pokemart`, `gym`, `house`, `oak_lab`, `tower`). */
  landmarks?: Record<string, string>;
  /** Custom 256x256 seamless painted terrain textures keyed by surface (`grass`, `tall_grass`, `dirt_path`, `stone_plaza`, `sand`, `snow`, `water`, `wood_bridge`). */
  terrains?: Record<string, string>;
  /** Custom transparent HD-2D nature & map prop PNGs keyed by kind (`tree`, `pine_tree`, `palm_tree`, `bush`, `fence`, `sign`, `rock`, `statue`, `flowers`, `tall_grass`, `bfs_*`, etc.). */
  props?: Record<string, string>;
  /** Custom transparent HD-2D battle field overlays & hazards (`terrain_*`, `hazard_*`). */
  battleFx?: Record<string, string>;
  /** Custom transparent directional HD-2D character sprites keyed by `<role>_<down|left|up>`. */
  characters?: Record<string, string>;
  /** Unified 4x3 or 3x3 HD-2D character sheets (`characters/<role>.png`, single file per character/outfit). */
  characterSheets?: Record<string, string>;
  /** Optional NPC Hologram Portrait PNGs keyed by npc_id or role (`portraits/<npc_id>.png`). */
  portraits?: Record<string, string>;
  /** Optional Hybrid BGM (.ogg/.mp3) & Pokémon Cry audio asset paths. */
  audio?: {
    bgm?: Record<string, string>;
    criesDir?: string;
  };
}

export type ShinyPaletteEntry =
  | Record<string, string>
  | Array<[string, string]>
  | { normal: string[]; shiny: string[] }
  | { hueShift?: number; swaps?: Record<string, string> | Array<[string, string]> };

export type ShinyPaletteTable = Record<string, ShinyPaletteEntry>;

export interface AnimatedSpriteManifestEntry {
  file: string;
  frameCount: number;
  frameW: number;
  frameH: number;
  fps?: number;
}

export interface AnimatedFramesManifest {
  version?: number;
  fps?: number;
  entries?: Record<string, AnimatedSpriteManifestEntry>;
}

type RawAnchorEntry = {
  head?: { x: number; y: number } | [number, number];
  neck?: { x: number; y: number } | [number, number];
  aura?: { x: number; y: number } | [number, number];
  battle_size?: 64 | 96 | 128;
  battleSize?: 64 | 96 | 128;
  overworld_size?: 32 | 48;
  overworldSize?: 32 | 48;
};

const DEFAULT_ANCHORS: PokemonAnchorPoints = {
  head: { x: 32, y: 12 },
  neck: { x: 32, y: 28 },
  aura: { x: 32, y: 34 },
  battleSize: 64,
  overworldSize: 32,
};

const ALL_TYPES: readonly PokemonType[] = [
  'normal', 'fire', 'water', 'grass', 'electric', 'ice',
  'fighting', 'poison', 'ground', 'flying', 'psychic', 'bug',
  'rock', 'ghost', 'dragon', 'dark', 'steel', 'fairy',
];

/**
 * Pure helper to apply a shiny palette LUT to RGBA pixel data in-place.
 * Works identically in browsers (OffscreenCanvas / Canvas 2D) and Node/Vitest tests.
 */
export function applyShinyPaletteToImageData(
  pixels: Uint8ClampedArray,
  lut: ShinyPaletteEntry | null | undefined,
  speciesId: number
): Uint8ClampedArray {
  const swapMap = new Map<number, [number, number, number]>();
  let explicitHueShift: number | null = null;

  const registerPair = (fromHex: string, toHex: string) => {
    const f = parseHexRgb(fromHex);
    const t = parseHexRgb(toHex);
    if (f && t) {
      swapMap.set((f[0] << 16) | (f[1] << 8) | f[2], t);
    }
  };

  if (lut) {
    if (Array.isArray(lut)) {
      for (const pair of lut) {
        if (Array.isArray(pair) && pair.length >= 2) {
          registerPair(pair[0], pair[1]);
        }
      }
    } else if ('normal' in lut && 'shiny' in lut && Array.isArray(lut.normal) && Array.isArray(lut.shiny)) {
      const len = Math.min(lut.normal.length, lut.shiny.length);
      for (let i = 0; i < len; i++) {
        registerPair(lut.normal[i], lut.shiny[i]);
      }
    } else if ('swaps' in lut || 'hueShift' in lut) {
      const typed = lut as { hueShift?: number; swaps?: Record<string, string> | Array<[string, string]> };
      if (typeof typed.hueShift === 'number') {
        explicitHueShift = typed.hueShift;
      }
      if (Array.isArray(typed.swaps)) {
        for (const [f, t] of typed.swaps) registerPair(f, t);
      } else if (typed.swaps && typeof typed.swaps === 'object') {
        for (const [f, t] of Object.entries(typed.swaps)) registerPair(f, t);
      }
    } else {
      for (const [f, t] of Object.entries(lut)) {
        if (typeof t === 'string') registerPair(f, t);
      }
    }
  }

  // Deterministic appealing hue shift if no explicit LUT swaps exist for this species
  const fallbackHue = explicitHueShift ?? (75 + ((speciesId * 53) % 210));
  const useLookup = swapMap.size > 0;

  for (let i = 0; i < pixels.length; i += 4) {
    const a = pixels[i + 3];
    if (a === 0) continue;
    const r = pixels[i];
    const g = pixels[i + 1];
    const b = pixels[i + 2];

    if (useLookup) {
      const key = (r << 16) | (g << 8) | b;
      const mapped = swapMap.get(key);
      if (mapped) {
        pixels[i] = mapped[0];
        pixels[i + 1] = mapped[1];
        pixels[i + 2] = mapped[2];
        continue;
      }
      // Tolerance match (±6 per channel) for PNG slight differences
      let matched = false;
      for (const [k, target] of swapMap) {
        const kr = (k >> 16) & 255;
        const kg = (k >> 8) & 255;
        const kb = k & 255;
        if (Math.abs(r - kr) <= 6 && Math.abs(g - kg) <= 6 && Math.abs(b - kb) <= 6) {
          pixels[i] = target[0];
          pixels[i + 1] = target[1];
          pixels[i + 2] = target[2];
          matched = true;
          break;
        }
      }
      if (matched) continue;
    }

    // Preserve near-black outlines and pure white eye highlights
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    if (maxC < 32 || (minC > 235 && maxC - minC < 15)) continue;

    if (!useLookup) {
      const [sr, sg, sb] = shiftHueRgb(r, g, b, fallbackHue);
      pixels[i] = sr;
      pixels[i + 1] = sg;
      pixels[i + 2] = sb;
    }
  }

  return pixels;
}

export interface TrimmedBounds {
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

/**
 * Scan RGBA pixel data and return the tight bounding box around non-transparent pixels (`alpha > threshold`).
 * Falls back to full frame if empty. Pure helper usable cleanly in Node/Vitest and Canvas runtimes.
 */
export function computeTrimmedAlphaBounds(
  pixels: Uint8ClampedArray,
  width: number,
  height: number,
  alphaThreshold = 10
): TrimmedBounds {
  const w = Math.max(1, Math.floor(width));
  const h = Math.max(1, Math.floor(height));
  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    const rowOff = y * w * 4;
    for (let x = 0; x < w; x++) {
      if (pixels[rowOff + x * 4 + 3] > alphaThreshold) {
        if (x < minX) minX = x;
        if (y < minY) minY = y;
        if (x > maxX) maxX = x;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { sx: 0, sy: 0, sw: w, sh: h };
  }
  return {
    sx: minX,
    sy: minY,
    sw: maxX - minX + 1,
    sh: maxY - minY + 1,
  };
}

function createScratchCanvas(w: number, h: number): HTMLCanvasElement | OffscreenCanvas | null {
  if (typeof OffscreenCanvas !== 'undefined') {
    return new OffscreenCanvas(w, h);
  }
  if (typeof document !== 'undefined') {
    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    return c;
  }
  return null;
}

function parseCoord(raw: { x: number; y: number } | [number, number] | undefined, fallback: { x: number; y: number }): { x: number; y: number } {
  if (!raw) return fallback;
  if (Array.isArray(raw) && raw.length >= 2) {
    return { x: Number(raw[0]) || fallback.x, y: Number(raw[1]) || fallback.y };
  }
  if (typeof raw === 'object' && 'x' in raw && 'y' in raw) {
    return { x: Number(raw.x) || fallback.x, y: Number(raw.y) || fallback.y };
  }
  return fallback;
}

interface PokemonManifestFile {
  spriteSize?: number;
  framesPerSpecies?: number;
  sheets?: Array<{ file: string; width?: number; height?: number }>;
  species?: Record<
    string,
    {
      id: number;
      sheet: string;
      x: number;
      y: number;
      w: number;
      h: number;
      frames?: Array<{ x: number; y: number; w: number; h: number }>;
    }
  >;
}

interface RawAnchorsWrapper {
  spriteSize?: number;
  anchors?: Record<string, RawAnchorEntry>;
}

interface RawShinyWrapper {
  format?: string;
  palettes?: ShinyPaletteTable;
}

/**
 * Manages hot-swappable HD-Pixel asset packs (`/assets/packs/${pack}/`),
 * O(1) Shiny Palette-Swap OffscreenCanvas caching, anchor points, and
 * clean procedural pixel fallbacks when sheets are loading or unavailable.
 */
export class PixelAssetManager {
  public pack: string;
  public basePath: string;
  public manifest: AssetPackManifest | null = null;
  public tilesetImage: HTMLImageElement | null = null;
  public trainerPaperdollImage: HTMLImageElement | null = null;
  public uiIconsImage: HTMLImageElement | null = null;
  public pokemonSheets: Array<{ meta: PokemonSheetManifestEntry; image: HTMLImageElement }> = [];
  public pokemonSheetImagesByFile: Map<string, HTMLImageElement> = new Map();
  public pokemonSpeciesFrames: Map<
    number,
    { sheet: string; frames: Array<{ x: number; y: number; w: number; h: number }> }
  > = new Map();
  public shinyPalettes: ShinyPaletteTable = {};
  public pokemonAnchors: Map<number, PokemonAnchorPoints> = new Map();
  public formAnchors: Map<string, PokemonAnchorPoints> = new Map();
  /** Base path for real official Pokemon Normal/Shiny PNG sprites (`{base}/{normal|shiny}/{0001..1025}.png`). */
  public pokemonSpritesBasePath = '/assets/pokemon';
  /** Optional callback fired whenever an on-demand official Pokemon sprite finishes loading. */
  public onSpriteLoaded: (() => void) | null = null;
  /** Monotonic revision incremented whenever cached custom art or packs reload, used to invalidate baked layer caches. */
  public assetRevision = 0;
  /** Optional cache-bust query token appended to asset URLs during live reload. */
  public cacheBustToken: string | number | null = null;

  private shinyCache: Map<string, HTMLCanvasElement | OffscreenCanvas> = new Map();
  private hdPokemonCache: Map<string, HTMLImageElement> = new Map();
  private hdPokemonPending: Set<string> = new Set();
  private hdPokemonFailed: Set<string> = new Set();
  private animFrames: Map<string, AnimatedSpriteManifestEntry> = new Map();
  private trimmedBoundsCache: Map<string, TrimmedBounds> = new Map();
  private customArtCache: Map<string, HTMLImageElement> = new Map();
  private characterMipCache: Map<string, HTMLCanvasElement | OffscreenCanvas> = new Map();
  private customArtPending: Set<string> = new Set();
  private customArtFailed: Set<string> = new Set();
  private loadingPromise: Promise<void> | null = null;
  private loadedCount = 0;
  private totalCount = 1;
  private _isLoaded = false;
  public readonly errors: string[] = [];

  constructor(pack = 'default', basePath = '/assets/packs') {
    this.pack = pack;
    this.basePath = basePath.replace(/\/+$/, '');
  }

  public get packUrl(): string {
    return `${this.basePath}/${this.pack}`;
  }

  public get isLoaded(): boolean {
    return this._isLoaded;
  }

  public get loadProgress(): number {
    return this.totalCount > 0 ? Math.min(1, this.loadedCount / this.totalCount) : 1;
  }

  public get shinyCacheSize(): number {
    return this.shinyCache.size;
  }

  /** Switch to another asset pack (e.g., custom Aseprite pack) and reset caches. */
  public async setPack(pack: string): Promise<void> {
    this.pack = pack;
    this.dispose();
    await this.loadAll();
  }

  /** Clear cached images and shiny offscreen canvases. */
  public dispose(): void {
    this.manifest = null;
    this.tilesetImage = null;
    this.trainerPaperdollImage = null;
    this.uiIconsImage = null;
    this.pokemonSheets = [];
    this.pokemonSheetImagesByFile.clear();
    this.pokemonSpeciesFrames.clear();
    this.shinyPalettes = {};
    this.pokemonAnchors.clear();
    this.formAnchors.clear();
    this.shinyCache.clear();
    this.hdPokemonCache.clear();
    this.hdPokemonPending.clear();
    this.hdPokemonFailed.clear();
    this.animFrames.clear();
    this.trimmedBoundsCache.clear();
    this.customArtCache.clear();
    this.characterMipCache.clear();
    this.customArtPending.clear();
    this.customArtFailed.clear();
    this.loadingPromise = null;
    this._isLoaded = false;
    this.loadedCount = 0;
    this.totalCount = 1;
    this.errors.length = 0;
    this.assetRevision++;
  }

  /** Build a URL with optional cache-bust query token (ignores blob: and data: URLs). */
  private resolveAssetUrl(rawUrl: string, bustOverride?: string | number | null): string {
    const token = bustOverride !== undefined ? bustOverride : this.cacheBustToken;
    if (token === null || token === '' || rawUrl.startsWith('blob:') || rawUrl.startsWith('data:')) {
      return rawUrl;
    }
    const clean = rawUrl.replace(/([?&])v=[^&]*&?/g, '$1').replace(/[?&]$/, '');
    const sep = clean.includes('?') ? '&' : '?';
    return `${clean}${sep}v=${encodeURIComponent(String(token))}`;
  }

  private applyCorsAttribute(img: HTMLImageElement, url: string): void {
    const isFilePage = typeof location !== 'undefined' && location.protocol === 'file:';
    const isHttpUrl = url.startsWith('http://') || url.startsWith('https://');
    if (!isFilePage || isHttpUrl) {
      img.crossOrigin = 'anonymous';
    }
  }

  /** Load manifest, JSON tables, and all spritesheets from `/assets/packs/${pack}/`. */
  public loadAll(): Promise<void> {
    if (this.loadingPromise) return this.loadingPromise;
    this.loadingPromise = this.performLoad();
    return this.loadingPromise;
  }

  private async performLoad(): Promise<void> {
    this._isLoaded = false;
    this.loadedCount = 0;
    this.errors.length = 0;

    // 1. Load manifest.json, pokemon_manifest.json, and optional anim_frames.json in parallel
    const [manifestData, pokeManifest] = await Promise.all([
      this.fetchJson<AssetPackManifest>(`${this.packUrl}/manifest.json`),
      this.fetchJson<PokemonManifestFile>(`${this.packUrl}/pokemon_manifest.json`),
    ]);
    // Optional animated battle spritesheet manifest (fail-silent when offline or not scraped)
    if (typeof fetch === 'function') {
      fetch(this.resolveAssetUrl(`${this.pokemonSpritesBasePath}/anim_frames.json`))
        .then((res) => (res.ok ? (res.json() as Promise<AnimatedFramesManifest>) : null))
        .then((data) => {
          if (data) this.ingestAnimFramesManifest(data);
        })
        .catch(() => {
          // Optional asset: ignore cleanly
        });
    }

    this.manifest = manifestData ?? {
      pack: this.pack,
      tileSize: TILE_SIZE,
      tileset: 'tileset_16x16.png',
      trainerPaperdoll: 'trainer_paperdoll.png',
      uiIcons: 'ui_icons.png',
      palettesShiny: 'palettes_shiny.json',
      pokemonAnchors: 'pokemon_anchors.json',
      pokemonSheets: [
        'pokemon_sheet_0.png',
        'pokemon_sheet_1.png',
        'pokemon_sheet_2.png',
        'pokemon_sheet_3.png',
      ],
      pokemonCellSize: 32,
      pokemonCols: 16,
      pokemonPerSheet: 48,
    };

    // Index exact per-species frames from pokemon_manifest.json when present (100% pixel-perfect 32x32 crop!)
    this.pokemonSpeciesFrames.clear();
    if (pokeManifest?.species) {
      for (const [key, entry] of Object.entries(pokeManifest.species)) {
        const id = Number(entry.id ?? key);
        if (!Number.isFinite(id) || !entry.sheet) continue;
        const frames =
          entry.frames && entry.frames.length > 0
            ? entry.frames
            : [{ x: entry.x, y: entry.y, w: entry.w, h: entry.h }];
        this.pokemonSpeciesFrames.set(id, { sheet: entry.sheet, frames });
      }
    }

    const rawSheets: Array<string | PokemonSheetManifestEntry> =
      pokeManifest?.sheets && pokeManifest.sheets.length > 0
        ? pokeManifest.sheets.map((s) => s.file)
        : (this.manifest.pokemonSheets ??
            this.manifest.pokemon_sheets ?? [
              'pokemon_sheet_0.png',
              'pokemon_sheet_1.png',
              'pokemon_sheet_2.png',
              'pokemon_sheet_3.png',
            ]);
    const perSheet = this.manifest.pokemonPerSheet ?? 48;
    const cellSize = pokeManifest?.spriteSize ?? this.manifest.pokemonCellSize ?? 32;
    const cols = this.manifest.pokemonCols ?? 16;

    const sheetEntries: PokemonSheetManifestEntry[] = rawSheets.map((item, idx) => {
      if (typeof item === 'string') {
        return {
          file: item,
          startId: idx * perSheet + 1,
          endId: (idx + 1) * perSheet,
          cols,
          cellWidth: cellSize,
          cellHeight: cellSize,
        };
      }
      return {
        startId: item.startId ?? idx * perSheet + 1,
        endId: item.endId ?? (idx + 1) * perSheet,
        cols: item.cols ?? cols,
        cellWidth: item.cellWidth ?? cellSize,
        cellHeight: item.cellHeight ?? cellSize,
        ...item,
      };
    });

    this.totalCount = 5 + sheetEntries.length;

    const tilesetFile = this.manifest.tileset ?? 'tileset_16x16.png';
    const paperdollFile = this.manifest.trainerPaperdoll ?? 'trainer_paperdoll.png';
    const uiIconsFile = this.manifest.uiIcons ?? 'ui_icons.png';
    const shinyFile = this.manifest.palettesShiny ?? 'palettes_shiny.json';
    const anchorsFile = this.manifest.pokemonAnchors ?? 'pokemon_anchors.json';

    const tasks: Array<Promise<void>> = [
      this.loadImage(`${this.packUrl}/${tilesetFile}`).then((img) => {
        this.tilesetImage = img;
        this.loadedCount++;
      }),
      this.loadImage(`${this.packUrl}/${paperdollFile}`).then((img) => {
        this.trainerPaperdollImage = img;
        this.loadedCount++;
      }),
      this.loadImage(`${this.packUrl}/${uiIconsFile}`).then((img) => {
        this.uiIconsImage = img;
        this.loadedCount++;
      }),
      this.fetchJson<RawShinyWrapper | ShinyPaletteTable>(`${this.packUrl}/${shinyFile}`).then((raw) => {
        if (raw) {
          const unwrapped =
            'palettes' in raw && raw.palettes && typeof raw.palettes === 'object'
              ? (raw.palettes as ShinyPaletteTable)
              : (raw as ShinyPaletteTable);
          this.shinyPalettes = unwrapped;
        }
        this.loadedCount++;
      }),
      this.fetchJson<{
        spriteSize?: number;
        anchors?: Record<string, RawAnchorEntry>;
        formAnchors?: Record<string, RawAnchorEntry>;
      } | Record<string, RawAnchorEntry>>(`${this.packUrl}/${anchorsFile}`).then(
        (raw) => {
          if (raw) {
            if ('anchors' in raw && raw.anchors && typeof raw.anchors === 'object') {
              const srcSize = Number(raw.spriteSize) || 32;
              this.ingestAnchors(
                raw.anchors as Record<string, RawAnchorEntry>,
                srcSize,
                raw.formAnchors as Record<string, RawAnchorEntry> | undefined,
              );
            } else {
              this.ingestAnchors(raw as Record<string, RawAnchorEntry>, 64);
            }
          }
          this.loadedCount++;
        },
      ),
      ...sheetEntries.map((meta) =>
        this.loadImage(`${this.packUrl}/${meta.file}`).then((img) => {
          if (img) {
            this.pokemonSheets.push({ meta, image: img });
            this.pokemonSheetImagesByFile.set(meta.file, img);
          }
          this.loadedCount++;
        }),
      ),
    ];

    await Promise.all(tasks);
    this.pokemonSheets.sort((a, b) => (a.meta.startId ?? 0) - (b.meta.startId ?? 0));
    this._isLoaded = true;
  }

  private ingestAnchors(
    raw: Record<string, RawAnchorEntry>,
    sourceSpriteSize = 64,
    rawForms?: Record<string, RawAnchorEntry>,
  ): void {
    this.pokemonAnchors.clear();
    this.formAnchors.clear();
    const scaleTo64 = sourceSpriteSize > 0 ? 64 / sourceSpriteSize : 1;
    const scalePt = (pt: { x: number; y: number }) => ({
      x: Math.round(pt.x * scaleTo64),
      y: Math.round(pt.y * scaleTo64),
    });
    const toAnchorPts = (entry: RawAnchorEntry): PokemonAnchorPoints => ({
      head: scalePt(parseCoord(entry.head, DEFAULT_ANCHORS.head)),
      neck: scalePt(parseCoord(entry.neck, DEFAULT_ANCHORS.neck)),
      aura: scalePt(parseCoord(entry.aura, DEFAULT_ANCHORS.aura)),
      battleSize: entry.battleSize ?? entry.battle_size ?? 64,
      overworldSize: entry.overworldSize ?? entry.overworld_size ?? 32,
    });
    for (const [key, entry] of Object.entries(raw)) {
      const id = Number(key);
      if (!Number.isFinite(id) || !entry) continue;
      this.pokemonAnchors.set(id, toAnchorPts(entry));
    }
    if (rawForms && typeof rawForms === 'object') {
      for (const [formId, entry] of Object.entries(rawForms)) {
        if (formId && entry) {
          this.formAnchors.set(formId, toAnchorPts(entry));
        }
      }
    }
  }

  private async fetchJson<T>(url: string, noStore = false): Promise<T | null> {
    if (typeof fetch !== 'function') return null;
    try {
      const targetUrl = this.resolveAssetUrl(url, noStore ? Date.now() : undefined);
      const res = await fetch(targetUrl, noStore ? { cache: 'no-store' } : undefined);
      if (!res.ok) {
        this.errors.push(`HTTP ${res.status}: ${url}`);
        return null;
      }
      return (await res.json()) as T;
    } catch (err) {
      this.errors.push(`Fetch failed (${url}): ${String(err)}`);
      return null;
    }
  }

  private loadImage(url: string): Promise<HTMLImageElement | null> {
    if (typeof Image === 'undefined') return Promise.resolve(null);
    return new Promise((resolve) => {
      const resolvedUrl = this.resolveAssetUrl(url);
      const img = new Image();
      this.applyCorsAttribute(img, resolvedUrl);
      img.onload = () => resolve(img);
      img.onerror = () => {
        this.errors.push(`Image load failed: ${url}`);
        resolve(null);
      };
      img.src = resolvedUrl;
    });
  }

  /** Retrieve anchor points for attaching COS-* cosmetics to any Pokemon species or alternate form. */
  public getPokemonAnchors(speciesId: number, formId?: string | null): PokemonAnchorPoints {
    if (formId) {
      const formPts = this.formAnchors.get(formId);
      if (formPts) return formPts;
    }
    return this.pokemonAnchors.get(speciesId) ?? DEFAULT_ANCHORS;
  }

  /** Look up tile source rectangle in `tileset_16x16.png` if loaded. */
  public getTileRect(tileId: number, tileKey?: string): SpriteRect | null {
    if (!this.tilesetImage) return null;
    const size = this.manifest?.tileSize ?? TILE_SIZE;
    const cols = this.manifest?.tilesetCols ?? Math.max(1, Math.floor(this.tilesetImage.width / size));

    if (tileKey && this.manifest?.tileMap && tileKey in this.manifest.tileMap) {
      const entry = this.manifest.tileMap[tileKey];
      if (typeof entry === 'number') {
        const col = entry % cols;
        const row = Math.floor(entry / cols);
        return { image: this.tilesetImage, sx: col * size, sy: row * size, sw: size, sh: size };
      }
      return { image: this.tilesetImage, sx: entry.col * size, sy: entry.row * size, sw: size, sh: size };
    }

    const col = tileId % cols;
    const row = Math.floor(tileId / cols);
    if ((row + 1) * size > this.tilesetImage.height) return null;
    return { image: this.tilesetImage, sx: col * size, sy: row * size, sw: size, sh: size };
  }

  /** Look up Trainer Paper-Doll sprite cell in `trainer_paperdoll.png` if loaded. */
  public getPaperDollRect(
    layer: 'BASE' | OutfitSlot,
    styleIndex: number,
    facing: Direction,
    walkFrame: number
  ): SpriteRect | null {
    if (!this.trainerPaperdollImage) return null;
    const cw = this.manifest?.trainerCellWidth ?? 16;
    const ch = this.manifest?.trainerCellHeight ?? 24;
    const dirRow = facing === 'down' ? 0 : facing === 'left' ? 1 : facing === 'right' ? 2 : 3;
    const layerOffset =
      layer === 'BASE' ? 0 : layer === 'LEGS_BOOTS' ? 1 : layer === 'BODY' ? 2 : layer === 'HEAD' ? 3 : 4;
    const frameCol = (walkFrame % 4) + layerOffset * 4;
    const row = dirRow + styleIndex * 4;
    const sx = frameCol * cw;
    const sy = row * ch;
    if (sx + cw > this.trainerPaperdollImage.width || sy + ch > this.trainerPaperdollImage.height) {
      return null;
    }
    return { image: this.trainerPaperdollImage, sx, sy, sw: cw, sh: ch };
  }

  /** Look up UI icon rectangle in `ui_icons.png` if loaded. */
  public getUiIconRect(iconKey: string): SpriteRect | null {
    if (!this.uiIconsImage) return null;
    const mapped = this.manifest?.uiIconMap?.[iconKey];
    if (!mapped) return null;
    return {
      image: this.uiIconsImage,
      sx: mapped.x,
      sy: mapped.y,
      sw: mapped.w,
      sh: mapped.h,
    };
  }

  public get isPixelCrisp(): boolean {
    return Boolean(this.manifest?.pixelCrisp);
  }

  /** Lazily load a manifest-registered custom PNG (battle_bg or landmark) without 404 probes. */
  private getManifestCustomImage(cacheKey: string, relPath: string | undefined): HTMLImageElement | null {
    if (!relPath) return null;
    const cached = this.customArtCache.get(cacheKey);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      return cached;
    }
    if (
      typeof Image === 'undefined' ||
      this.customArtPending.has(cacheKey) ||
      this.customArtFailed.has(cacheKey)
    ) {
      return null;
    }
    this.customArtPending.add(cacheKey);
    const baseUrl = relPath.startsWith('/') || relPath.startsWith('http') ? relPath : `${this.packUrl}/${relPath}`;
    const resolvedUrl = this.resolveAssetUrl(baseUrl);
    const img = new Image();
    this.applyCorsAttribute(img, resolvedUrl);
    img.onload = () => {
      this.customArtPending.delete(cacheKey);
      this.customArtCache.set(cacheKey, img);
      this.assetRevision++;
      this.onSpriteLoaded?.();
    };
    img.onerror = () => {
      this.customArtPending.delete(cacheKey);
      this.customArtFailed.add(cacheKey);
    };
    img.src = resolvedUrl;
    return null;
  }

  /** Inject or override the active manifest map in memory (used by live preview tools). */
  public setManifest(manifest: AssetPackManifest): void {
    this.manifest = manifest;
    this._isLoaded = true;
    this.assetRevision++;
  }

  /** Inject a decoded HTMLImageElement directly into custom art cache and invalidate baked layers. */
  public injectCustomImage(cacheKey: string, img: HTMLImageElement): void {
    this.customArtPending.delete(cacheKey);
    this.customArtFailed.delete(cacheKey);
    this.customArtCache.set(cacheKey, img);
    this.characterMipCache.delete(cacheKey);
    this.assetRevision++;
    this.onSpriteLoaded?.();
  }

  /**
   * Reload a single custom art entry with cache-busting without flicker:
   * the previous image stays active until the new one finishes decoding.
   */
  public reloadCustomImage(
    cacheKey: string,
    relPath: string | undefined,
    bustToken: string | number = Date.now(),
  ): Promise<boolean> {
    if (!relPath || typeof Image === 'undefined') return Promise.resolve(false);
    const baseUrl =
      relPath.startsWith('/') ||
      relPath.startsWith('http') ||
      relPath.startsWith('blob:') ||
      relPath.startsWith('data:')
        ? relPath
        : `${this.packUrl}/${relPath}`;
    const resolvedUrl = this.resolveAssetUrl(baseUrl, bustToken);
    return new Promise((resolve) => {
      const img = new Image();
      this.applyCorsAttribute(img, resolvedUrl);
      img.onload = () => {
        this.customArtPending.delete(cacheKey);
        this.customArtFailed.delete(cacheKey);
        this.customArtCache.set(cacheKey, img);
        this.characterMipCache.delete(cacheKey);
        this.assetRevision++;
        this.onSpriteLoaded?.();
        resolve(true);
      };
      img.onerror = () => {
        resolve(false);
      };
      img.src = resolvedUrl;
    });
  }

  /**
   * Re-fetch manifest.json (no-store) and hot-reload custom art PNGs matching `onlyRelPaths`
   * (or all registered terrains, props, landmarks, battle BGs, battle FX, and characters when omitted).
   */
  public async reloadManifestAndArt(opts?: {
    onlyRelPaths?: string[];
    bustToken?: number;
    skipManifestFetch?: boolean;
  }): Promise<{ reloaded: number; failed: number; manifestUpdated: boolean }> {
    const bust = opts?.bustToken ?? Date.now();
    this.cacheBustToken = bust;

    let manifestUpdated = false;
    if (!opts?.skipManifestFetch) {
      const nextManifest = await this.fetchJson<AssetPackManifest>(`${this.packUrl}/manifest.json`, true);
      if (nextManifest) {
        this.manifest = nextManifest;
        this._isLoaded = true;
        manifestUpdated = true;
      }
    }

    const m = this.manifest;
    if (!m) {
      return { reloaded: 0, failed: 0, manifestUpdated };
    }

    const filterSet =
      opts?.onlyRelPaths && opts.onlyRelPaths.length > 0
        ? new Set(opts.onlyRelPaths.map((p) => p.replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase()))
        : null;

    const entries: Array<[string, string]> = [];
    const addSection = (prefix: string, map?: Record<string, string>) => {
      if (!map) return;
      for (const [k, rel] of Object.entries(map)) {
        if (!rel) continue;
        const normRel = rel.replace(/\\/g, '/').replace(/^\/+/, '').toLowerCase();
        if (!filterSet || filterSet.has(normRel) || filterSet.has(k.toLowerCase())) {
          entries.push([`${prefix}:${k}`, rel]);
        }
      }
    };

    addSection('terrain', m.terrains);
    addSection('prop', m.props);
    addSection('landmark', m.landmarks);
    addSection('battle_bg', m.battleBackgrounds);
    addSection('battle_fx', m.battleFx);
    addSection('char', m.characters);
    addSection('char_sheet', m.characterSheets);
    addSection('portrait', m.portraits);

    const results = await Promise.all(
      entries.map(([cacheKey, rel]) => this.reloadCustomImage(cacheKey, rel, bust)),
    );
    const reloaded = results.filter(Boolean).length;
    const failed = results.length - reloaded;
    if (manifestUpdated && reloaded === 0) {
      this.assetRevision++;
      this.onSpriteLoaded?.();
    }
    return { reloaded, failed, manifestUpdated };
  }

  /** Retrieve custom 960x540 battle background PNG for a biome if registered in manifest.json. */
  public getBattleBackgroundImage(biome: string): HTMLImageElement | null {
    return this.getManifestCustomImage(`battle_bg:${biome}`, this.manifest?.battleBackgrounds?.[biome]);
  }

  /** Retrieve custom transparent overworld landmark PNG (`pokecenter`, `pokemart`, `gym`, `house`, `oak_lab`, `tower`). */
  public getLandmarkImage(kind: string): HTMLImageElement | null {
    return this.getManifestCustomImage(`landmark:${kind}`, this.manifest?.landmarks?.[kind]);
  }

  /** Retrieve custom 256x256 seamless painted terrain texture (`grass`, `tall_grass`, `dirt_path`, `stone_plaza`, `sand`, `snow`, `water`, `wood_bridge`). */
  public getTerrainTexture(kind: string): HTMLImageElement | null {
    return this.getManifestCustomImage(`terrain:${kind}`, this.manifest?.terrains?.[kind]);
  }

  /** Retrieve custom transparent HD-2D overworld nature/wood prop (`tree`, `pine_tree`, `palm_tree`, `bush`, `fence`, `sign`, `rock`, `statue`, `flowers`, `tall_grass`, `bfs_*`, etc.). */
  public getPropImage(kind: string): HTMLImageElement | null {
    return this.getManifestCustomImage(`prop:${kind}`, this.manifest?.props?.[kind]);
  }

  /** Retrieve custom transparent HD-2D battle arena terrain overlay or hazard sprite (`terrain_*`, `hazard_*`). */
  public getBattleFxImage(kind: string): HTMLImageElement | null {
    return this.getManifestCustomImage(`battle_fx:${kind}`, this.manifest?.battleFx?.[kind]);
  }

  /** Retrieve custom NPC Hologram Portrait image (`portraits/<npc_id>.png`) if declared in manifest. */
  public getPortraitImage(npcKey: string): HTMLImageElement | null {
    const clean = npcKey.toLowerCase().replace(/[^a-z0-9_]+/g, '_');
    const rel =
      this.manifest?.portraits?.[npcKey] ??
      this.manifest?.portraits?.[clean];
    if (!rel) return null;
    return this.getManifestCustomImage(`portrait:${clean}`, rel);
  }

  /** Resolve optional external BGM track URL from manifest (`audio.bgm`). */
  public getAudioBgmUrl(track: string): string | null {
    const rel = this.manifest?.audio?.bgm?.[track];
    if (!rel) return null;
    return this.resolveAssetUrl(`${this.packUrl}/${rel.replace(/^\/+/, '')}`);
  }

  /** Resolve optional external Pokémon cry audio URL from manifest (`audio.criesDir`). */
  public getPokemonCryUrl(speciesId: number): string | null {
    const dir = this.manifest?.audio?.criesDir;
    if (!dir) return null;
    const padded = String(speciesId).padStart(4, '0');
    return this.resolveAssetUrl(`${this.packUrl}/${dir.replace(/\/+$/, '')}/${padded}.ogg`);
  }

  /** Retrieve directional HD-2D overworld character sprite (`player_classic`, `nurse`, `mart`, `oak`, etc.) with optional 4-beat walk frame (`0/2=idle`, `1=walk1`, `3=walk2`). */
  public getCharacterImage(
    roleKey: string,
    facing: 'up' | 'down' | 'left' | 'right',
    walkFrame = 0
  ): HTMLImageElement | null {
    const chars = this.manifest?.characters;
    if (!chars) return null;
    const dirKey = facing === 'right' ? (chars[`${roleKey}_right`] ? 'right' : 'left') : facing;
    const step = ((walkFrame % 4) + 4) % 4;
    const candidates =
      step === 1
        ? [`${roleKey}_${dirKey}_walk1`, `${roleKey}_${dirKey}`]
        : step === 3
          ? [`${roleKey}_${dirKey}_walk2`, `${roleKey}_${dirKey}_walk1`, `${roleKey}_${dirKey}`]
          : [`${roleKey}_${dirKey}`];
    for (const key of candidates) {
      const rel = chars[key];
      if (rel) {
        const img = this.getManifestCustomImage(`char:${key}`, rel);
        if (img) return img;
      }
    }
    return null;
  }

  private getOrBuildCharacterMip(
    cacheKey: string,
    img: HTMLImageElement,
  ): HTMLImageElement | HTMLCanvasElement | OffscreenCanvas {
    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    if (w < 400 || h < 600) return img;
    const existing = this.characterMipCache.get(cacheKey);
    if (existing) return existing;

    const mw = Math.max(1, Math.round(w * 0.5));
    const mh = Math.max(1, Math.round(h * 0.5));
    const mip = createScratchCanvas(mw, mh);
    if (!mip) return img;
    const ctx = mip.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
    if (!ctx) return img;
    if ('imageSmoothingEnabled' in ctx) ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, mw, mh);
    this.characterMipCache.set(cacheKey, mip);
    return mip;
  }

  /**
   * Look up directional HD-2D sprite cell from a unified `4x3` / `3x3` sheet (`manifest.characterSheets`)
   * or legacy loose per-pose PNG (`manifest.characters`). Supports half-res mip caching for Overworld (`preferHighRes=false`)
   * vs full-res cell rendering for the Wardrobe Mirror (`preferHighRes=true`).
   */
  public getCharacterSpriteRect(
    roleKey: string,
    facing: 'up' | 'down' | 'left' | 'right',
    walkFrame = 0,
    preferHighRes = false,
  ): { rect: SpriteRect; flipped: boolean } | null {
    const sheets = this.manifest?.characterSheets;
    const sheetRel = sheets?.[roleKey];
    const step = ((walkFrame % 4) + 4) % 4;

    if (sheetRel) {
      const cacheKey = `char_sheet:${roleKey}`;
      const img = this.getManifestCustomImage(cacheKey, sheetRel);
      if (!img) return null;
      const srcImg = preferHighRes ? img : this.getOrBuildCharacterMip(cacheKey, img);
      const totalW =
        srcImg === img ? img.naturalWidth || img.width || 504 : srcImg.width;
      const totalH =
        srcImg === img ? img.naturalHeight || img.height || 864 : srcImg.height;
      const cols = 3;
      const rows = totalH / Math.max(1, totalW) >= 1.3 ? 4 : 3;
      const cellW = totalW / cols;
      const cellH = totalH / rows;
      const col = step === 1 ? 1 : step === 3 ? 2 : 0;

      if (rows === 4) {
        const row = facing === 'down' ? 0 : facing === 'left' ? 1 : facing === 'right' ? 2 : 3;
        return {
          rect: { image: srcImg, sx: col * cellW, sy: row * cellH, sw: cellW, sh: cellH },
          flipped: false,
        };
      }
      const row = facing === 'down' ? 0 : facing === 'up' ? 2 : 1;
      return {
        rect: { image: srcImg, sx: col * cellW, sy: row * cellH, sw: cellW, sh: cellH },
        flipped: facing === 'right',
      };
    }

    const legacyImg = this.getCharacterImage(roleKey, facing, step);
    if (!legacyImg) return null;
    const chars = this.manifest?.characters;
    const w = legacyImg.naturalWidth || legacyImg.width || 0;
    const h = legacyImg.naturalHeight || legacyImg.height || 0;
    return {
      rect: { image: legacyImg, sx: 0, sy: 0, sw: w, sh: h },
      flipped: facing === 'right' && !chars?.[`${roleKey}_right`],
    };
  }

  /** Whether this character + direction has dedicated multi-frame walk sprites loaded in the manifest. */
  public hasCharacterWalkFrames(roleKey: string, facing: 'up' | 'down' | 'left' | 'right'): boolean {
    if (this.manifest?.characterSheets?.[roleKey]) return true;
    const chars = this.manifest?.characters;
    if (!chars) return false;
    const dirKey = facing === 'right' ? (chars[`${roleKey}_right`] ? 'right' : 'left') : facing;
    return Boolean(chars[`${roleKey}_${dirKey}_walk1`]);
  }

  /**
   * Lazily load and cache official Normal/Shiny Pokemon PNG sprites
   * (`/assets/pokemon/{normal|shiny|back-normal|back-shiny}/{0001..1025}.png`)
   * or Alternate Form PNG sprites (`/assets/pokemon/forms/{normal|shiny}/{formId}.png`).
   */
  public getHdPokemonImage(
    speciesId: number,
    isShiny = false,
    side: 'front' | 'back' = 'front',
    formId?: string | null
  ): HTMLImageElement | null {
    if (formId) {
      const formFolder = isShiny ? 'shiny' : 'normal';
      const formKey = `form_${formId}_${formFolder}`;
      const cachedForm = this.hdPokemonCache.get(formKey);
      if (cachedForm && cachedForm.complete && cachedForm.naturalWidth > 0) {
        return cachedForm;
      }
      if (typeof Image !== 'undefined' && !this.hdPokemonPending.has(formKey) && !this.hdPokemonFailed.has(formKey)) {
        this.hdPokemonPending.add(formKey);
        const formUrl = this.resolveAssetUrl(`${this.pokemonSpritesBasePath}/forms/${formFolder}/${formId}.png`);
        const img = new Image();
        this.applyCorsAttribute(img, formUrl);
        img.onload = () => {
          this.hdPokemonPending.delete(formKey);
          this.hdPokemonCache.set(formKey, img);
          this.onSpriteLoaded?.();
        };
        img.onerror = () => {
          this.hdPokemonPending.delete(formKey);
          this.hdPokemonFailed.add(formKey);
        };
        img.src = formUrl;
        // Fall through to base species sprite while alternate form loads asynchronously
      }
    }
    if (!Number.isFinite(speciesId) || speciesId < 1 || speciesId > 1025) return null;
    if (side === 'back' && speciesId > 649) return null;
    const folder =
      side === 'back'
        ? isShiny
          ? 'back-shiny'
          : 'back-normal'
        : isShiny
          ? 'shiny'
          : 'normal';
    const key = `${speciesId}_${folder}`;
    const cached = this.hdPokemonCache.get(key);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      return cached;
    }
    if (typeof Image === 'undefined' || this.hdPokemonPending.has(key) || this.hdPokemonFailed.has(key)) {
      return null;
    }
    this.hdPokemonPending.add(key);
    const padded = String(speciesId).padStart(4, '0');
    const url = this.resolveAssetUrl(`${this.pokemonSpritesBasePath}/${folder}/${padded}.png`);
    const img = new Image();
    this.applyCorsAttribute(img, url);
    img.onload = () => {
      this.hdPokemonPending.delete(key);
      this.hdPokemonCache.set(key, img);
      this.onSpriteLoaded?.();
    };
    img.onerror = () => {
      this.hdPokemonPending.delete(key);
      this.hdPokemonFailed.add(key);
    };
    img.src = url;
    return null;
  }

  /**
   * Measure and cache the non-transparent bounding box of an official Pokemon sprite
   * so excessive padding inside `back-normal` (96x96) and `normal` (128x128) is trimmed cleanly.
   */
  private getTrimmedImageBounds(cacheKey: string, img: HTMLImageElement): TrimmedBounds {
    const cached = this.trimmedBoundsCache.get(cacheKey);
    if (cached) return cached;

    const w = img.naturalWidth || img.width;
    const h = img.naturalHeight || img.height;
    const full: TrimmedBounds = { sx: 0, sy: 0, sw: Math.max(1, w), sh: Math.max(1, h) };
    if (w <= 0 || h <= 0) return full;

    const scratch = createScratchCanvas(w, h);
    if (!scratch) {
      this.trimmedBoundsCache.set(cacheKey, full);
      return full;
    }
    try {
      const ctx = scratch.getContext('2d', { willReadFrequently: true } as CanvasRenderingContext2DSettings) as
        | CanvasRenderingContext2D
        | OffscreenCanvasRenderingContext2D
        | null;
      if (!ctx || typeof ctx.getImageData !== 'function') {
        this.trimmedBoundsCache.set(cacheKey, full);
        return full;
      }
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const data = ctx.getImageData(0, 0, w, h).data;
      const bounds = computeTrimmedAlphaBounds(data, w, h);
      this.trimmedBoundsCache.set(cacheKey, bounds);
      return bounds;
    } catch {
      this.trimmedBoundsCache.set(cacheKey, full);
      return full;
    }
  }

  /** Register animated horizontal strip metadata from `anim_frames.json` or test fixtures. */
  public ingestAnimFramesManifest(manifest: AnimatedFramesManifest): void {
    this.animFrames.clear();
    const defaultFps = Number(manifest.fps) || 12;
    const entries = manifest.entries ?? {};
    for (const [key, entry] of Object.entries(entries)) {
      if (!entry || !entry.file || entry.frameCount <= 0 || entry.frameW <= 0 || entry.frameH <= 0) continue;
      this.animFrames.set(key, {
        file: entry.file,
        frameCount: Math.max(1, Math.floor(entry.frameCount)),
        frameW: Math.max(1, Math.floor(entry.frameW)),
        frameH: Math.max(1, Math.floor(entry.frameH)),
        fps: entry.fps ?? defaultFps,
      });
    }
  }

  /** Inject an in-memory animated strip image for tests or hot reload. */
  public injectAnimatedStripImage(animKey: string, img: HTMLImageElement): void {
    const cacheKey = `anim_${animKey}`;
    this.hdPokemonPending.delete(cacheKey);
    this.hdPokemonFailed.delete(cacheKey);
    this.hdPokemonCache.set(cacheKey, img);
    this.assetRevision++;
  }

  /**
   * Look up a time-sliced horizontal animated spritesheet rect for battle rendering
   * (`anim_frames.json`), returning `null` while loading or when unavailable.
   */
  public getPokemonAnimatedBattleRect(
    speciesId: number,
    isShiny = false,
    timeMs = 0,
    side: 'front' | 'back' = 'front',
    formId?: string | null
  ): (SpriteRect & { isTrueBack?: boolean; isAnimated?: boolean }) | null {
    const variant = isShiny ? 'shiny' : 'normal';
    const candidateKeys: Array<{ key: string; isBackStrip: boolean }> = [];
    if (formId) {
      if (side === 'back') {
        candidateKeys.push({ key: `form_${formId}_back-${variant}`, isBackStrip: true });
      }
      candidateKeys.push({ key: `form_${formId}_${variant}`, isBackStrip: false });
    }
    if (side === 'back') {
      candidateKeys.push({ key: `${speciesId}_back-${variant}`, isBackStrip: true });
    }
    candidateKeys.push({ key: `${speciesId}_${variant}`, isBackStrip: false });

    let chosenKey: string | null = null;
    let chosenEntry: AnimatedSpriteManifestEntry | null = null;
    let isBackStrip = false;
    for (const cand of candidateKeys) {
      const found = this.animFrames.get(cand.key);
      if (found) {
        chosenKey = cand.key;
        chosenEntry = found;
        isBackStrip = cand.isBackStrip;
        break;
      }
    }
    if (!chosenKey || !chosenEntry) return null;

    const cacheKey = `anim_${chosenKey}`;
    const cached = this.hdPokemonCache.get(cacheKey);
    if (cached && cached.complete && cached.naturalWidth > 0) {
      const fps = chosenEntry.fps ?? 12;
      const frameIndex =
        Math.floor(Math.max(0, timeMs / 1000) * fps) % Math.max(1, chosenEntry.frameCount);
      const sx = frameIndex * chosenEntry.frameW;
      if (sx + chosenEntry.frameW <= cached.naturalWidth && chosenEntry.frameH <= cached.naturalHeight) {
        return {
          image: cached,
          sx,
          sy: 0,
          sw: chosenEntry.frameW,
          sh: chosenEntry.frameH,
          isTrueBack: isBackStrip,
          isAnimated: true,
        };
      }
      return null;
    }

    if (
      typeof Image !== 'undefined' &&
      !this.hdPokemonPending.has(cacheKey) &&
      !this.hdPokemonFailed.has(cacheKey)
    ) {
      this.hdPokemonPending.add(cacheKey);
      const url = this.resolveAssetUrl(`${this.pokemonSpritesBasePath}/animated/${chosenEntry.file}`);
      const img = new Image();
      this.applyCorsAttribute(img, url);
      img.onload = () => {
        this.hdPokemonPending.delete(cacheKey);
        this.hdPokemonCache.set(cacheKey, img);
        this.onSpriteLoaded?.();
      };
      img.onerror = () => {
        this.hdPokemonPending.delete(cacheKey);
        this.hdPokemonFailed.add(cacheKey);
      };
      img.src = url;
    }
    return null;
  }

  /** Prefer animated battle spritesheet frame when available, seamlessly falling back to static PNGs. */
  public getPokemonBattleRect(
    speciesId: number,
    isShiny = false,
    timeMs = 0,
    side: 'front' | 'back' = 'front',
    formId?: string | null
  ): (SpriteRect & { isTrueBack?: boolean; isAnimated?: boolean }) | null {
    const animRect = this.getPokemonAnimatedBattleRect(speciesId, isShiny, timeMs, side, formId);
    if (animRect) return animRect;
    const staticFrame = Math.floor(timeMs / 520) % 2;
    return this.getPokemonSpriteRect(speciesId, isShiny, staticFrame, side, formId);
  }

  /**
   * Look up a Pokemon sprite rect. Supports authentic official Back-Sprites (`side === 'back'`)
   * for Gen 1-5 (649 species), Alternate Forms (`formId`), and official Normal/Shiny sprites for all 1,025 species!
   */
  public getPokemonSpriteRect(
    speciesId: number,
    isShiny = false,
    frameIndex = 0,
    side: 'front' | 'back' = 'front',
    formId?: string | null
  ): (SpriteRect & { isTrueBack?: boolean }) | null {
    if (side === 'back' && formId) {
      const formImg = this.getHdPokemonImage(speciesId, isShiny, 'front', formId);
      if (formImg) {
        const bounds = this.getTrimmedImageBounds(`form_${formId}_${isShiny ? 'shiny' : 'normal'}`, formImg);
        return {
          image: formImg,
          ...bounds,
          isTrueBack: false,
        };
      }
    }

    if (side === 'back') {
      const backImg = this.getHdPokemonImage(speciesId, isShiny, 'back');
      if (backImg) {
        const bounds = this.getTrimmedImageBounds(`${speciesId}_${isShiny ? 'back-shiny' : 'back-normal'}`, backImg);
        return {
          image: backImg,
          ...bounds,
          isTrueBack: true,
        };
      }
    }

    const hdImg = this.getHdPokemonImage(speciesId, isShiny, 'front', formId);
    if (hdImg) {
      const folder = formId
        ? `form_${formId}_${isShiny ? 'shiny' : 'normal'}`
        : `${speciesId}_${isShiny ? 'shiny' : 'normal'}`;
      const bounds = this.getTrimmedImageBounds(folder, hdImg);
      return {
        image: hdImg,
        ...bounds,
        isTrueBack: false,
      };
    }

    const baseRect = this.findBasePokemonRect(speciesId, frameIndex);
    if (!baseRect) return null;
    if (!isShiny) return baseRect;

    const cacheKey = `${speciesId}_shiny_${frameIndex}`;
    const cached = this.shinyCache.get(cacheKey);
    if (cached) {
      return { image: cached, sx: 0, sy: 0, sw: baseRect.sw, sh: baseRect.sh };
    }

    const swapped = this.buildShinyCachedCanvas(speciesId, baseRect);
    if (!swapped) return baseRect;
    this.shinyCache.set(cacheKey, swapped);
    return { image: swapped, sx: 0, sy: 0, sw: baseRect.sw, sh: baseRect.sh };
  }

  private findBasePokemonRect(speciesId: number, frameIndex = 0): SpriteRect | null {
    // 1. Exact lookup from pokemon_manifest.json (100% pixel-accurate single 32x32 frame!)
    const exact = this.pokemonSpeciesFrames.get(speciesId);
    if (exact) {
      const img = this.pokemonSheetImagesByFile.get(exact.sheet);
      if (img && exact.frames.length > 0) {
        const frame = exact.frames[((frameIndex % exact.frames.length) + exact.frames.length) % exact.frames.length];
        if (frame.x + frame.w <= img.width && frame.y + frame.h <= img.height) {
          return { image: img, sx: frame.x, sy: frame.y, sw: frame.w, sh: frame.h };
        }
      }
    }

    // 2. Fallback sheet-grid lookup
    for (const sheet of this.pokemonSheets) {
      const { meta, image } = sheet;
      const frame = meta.frames?.[String(speciesId)];
      if (frame) {
        return { image, sx: frame.x, sy: frame.y, sw: frame.w, sh: frame.h };
      }
      const start = meta.startId ?? 1;
      const end = meta.endId ?? start + 47;
      if (speciesId >= start && speciesId <= end) {
        const index = speciesId - start;
        const cw = meta.cellWidth ?? 32;
        const ch = meta.cellHeight ?? 32;
        const cols = meta.cols ?? Math.max(1, Math.floor(image.width / cw));
        const col = index % cols;
        const row = Math.floor(index / cols);
        const sx = col * cw;
        const sy = row * ch;
        if (sx + cw <= image.width && sy + ch <= image.height) {
          return { image, sx, sy, sw: cw, sh: ch };
        }
      }
    }
    return null;
  }

  private buildShinyCachedCanvas(
    speciesId: number,
    baseRect: SpriteRect
  ): HTMLCanvasElement | OffscreenCanvas | null {
    const canvas = createScratchCanvas(baseRect.sw, baseRect.sh);
    if (!canvas) return null;
    const ctx = canvas.getContext('2d') as CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D | null;
    if (!ctx) return null;
    setPixelCrisp(ctx);
    ctx.drawImage(
      baseRect.image,
      baseRect.sx,
      baseRect.sy,
      baseRect.sw,
      baseRect.sh,
      0,
      0,
      baseRect.sw,
      baseRect.sh
    );
    try {
      const imgData = ctx.getImageData(0, 0, baseRect.sw, baseRect.sh);
      const lut = this.shinyPalettes[String(speciesId)] ?? null;
      applyShinyPaletteToImageData(imgData.data, lut, speciesId);
      ctx.putImageData(imgData, 0, 0);
      return canvas;
    } catch {
      // Cross-origin tainted canvas fallback
      return canvas;
    }
  }

  /**
   * Clean procedural HD-Pixel fallback for any Pokemon species (1..181+)
   * when spritesheets are not yet loaded, ensuring zero blank canvases.
   */
  public drawFallbackPokemon(
    ctx: CanvasRenderingContext2D,
    speciesId: number,
    dx: number,
    dy: number,
    size: number,
    opts?: { isShiny?: boolean; isBack?: boolean; primaryType?: PokemonType; facing?: Direction }
  ): void {
    setPixelCrisp(ctx);
    const isShiny = opts?.isShiny ?? false;
    const isBack = opts?.isBack ?? false;

    const h = hashCoords(speciesId * 97 + 13, speciesId, 7);
    const derivedType: PokemonType = opts?.primaryType ?? ALL_TYPES[speciesId % ALL_TYPES.length];
    const basePal = TYPE_PALETTE[derivedType];

    let bodyColor = basePal.main;
    let darkColor = basePal.dark;
    let lightColor = basePal.light;
    if (isShiny) {
      const parsedMain = parseHexRgb(bodyColor);
      const parsedDark = parseHexRgb(darkColor);
      const parsedLight = parseHexRgb(lightColor);
      const shift = 95 + ((speciesId * 41) % 170);
      if (parsedMain) bodyColor = rgbToHex(...shiftHueRgb(parsedMain[0], parsedMain[1], parsedMain[2], shift));
      if (parsedDark) darkColor = rgbToHex(...shiftHueRgb(parsedDark[0], parsedDark[1], parsedDark[2], shift));
      if (parsedLight) lightColor = rgbToHex(...shiftHueRgb(parsedLight[0], parsedLight[1], parsedLight[2], shift));
    }

    // Draw on a crisp 16x16 pixel grid scaled evenly to `size`
    const px = Math.max(1, Math.floor(size / 16));
    const ox = Math.round(dx + (size - px * 16) / 2);
    const oy = Math.round(dy + (size - px * 16) / 2);

    const rect = (gx: number, gy: number, gw: number, gh: number, color: string) => {
      ctx.fillStyle = color;
      ctx.fillRect(ox + gx * px, oy + gy * px, gw * px, gh * px);
    };

    const bodyShape = h % 4; // 0: round/biped, 1: quadruped, 2: winged, 3: tall/serpent

    // Ground shadow
    rect(4, 14, 8, 1, 'rgba(15, 23, 42, 0.35)');

    if (bodyShape === 0) {
      // Cute biped/starter silhouette with colored outline
      rect(4, 3, 8, 10, darkColor);
      rect(3, 5, 10, 7, darkColor);
      rect(5, 4, 6, 8, bodyColor);
      rect(4, 6, 8, 5, bodyColor);
      // Belly highlight
      rect(6, 8, 4, 3, lightColor);
      // Ears / crest
      rect(3, 2, 2, 3, darkColor);
      rect(4, 2, 1, 2, bodyColor);
      rect(11, 2, 2, 3, darkColor);
      rect(11, 2, 1, 2, bodyColor);
      // Feet
      rect(4, 12, 3, 2, darkColor);
      rect(9, 12, 3, 2, darkColor);
      // Tail
      rect(12, 9, 2, 2, lightColor);
    } else if (bodyShape === 1) {
      // Quadruped beast silhouette
      rect(2, 6, 11, 6, darkColor);
      rect(3, 7, 9, 4, bodyColor);
      rect(4, 8, 5, 2, lightColor);
      // Head
      rect(2, 3, 6, 5, darkColor);
      rect(3, 4, 4, 3, bodyColor);
      rect(2, 2, 2, 2, darkColor);
      rect(6, 2, 2, 2, darkColor);
      // Legs
      rect(3, 12, 2, 2, darkColor);
      rect(10, 12, 2, 2, darkColor);
      // Tail
      rect(13, 5, 2, 3, lightColor);
    } else if (bodyShape === 2) {
      // Winged creature silhouette
      rect(1, 4, 4, 5, darkColor);
      rect(2, 5, 3, 3, lightColor);
      rect(11, 4, 4, 5, darkColor);
      rect(11, 5, 3, 3, lightColor);
      // Core body
      rect(5, 3, 6, 9, darkColor);
      rect(6, 4, 4, 7, bodyColor);
      rect(7, 7, 2, 3, lightColor);
      // Talons
      rect(5, 12, 2, 2, '#EAB308');
      rect(9, 12, 2, 2, '#EAB308');
    } else {
      // Tall/Dragonic guardian silhouette
      rect(5, 2, 6, 11, darkColor);
      rect(6, 3, 4, 9, bodyColor);
      rect(4, 7, 8, 5, darkColor);
      rect(5, 8, 6, 3, bodyColor);
      rect(6, 6, 4, 5, lightColor);
      // Horns
      rect(4, 1, 2, 2, lightColor);
      rect(10, 1, 2, 2, lightColor);
      // Claws
      rect(4, 12, 3, 2, darkColor);
      rect(9, 12, 3, 2, darkColor);
    }

    // Eyes (hidden on back sprite or facing up)
    if (!isBack && opts?.facing !== 'up') {
      const eyeY = bodyShape === 1 ? 5 : 5;
      const eyeLeft = bodyShape === 1 ? 3 : 5;
      const eyeRight = bodyShape === 1 ? 6 : 9;
      rect(eyeLeft, eyeY, 2, 2, '#1E293B');
      rect(eyeLeft, eyeY, 1, 1, '#FFFFFF');
      rect(eyeRight, eyeY, 2, 2, '#1E293B');
      rect(eyeRight, eyeY, 1, 1, '#FFFFFF');
    }
  }

  /** Clean procedural fallback for UI icons (Pokeball, swords, heart, BFS badges). */
  public drawFallbackUiIcon(
    ctx: CanvasRenderingContext2D,
    iconKey: string,
    dx: number,
    dy: number,
    size = 16
  ): void {
    setPixelCrisp(ctx);
    const x = Math.round(dx);
    const y = Math.round(dy);
    const s = Math.max(8, Math.round(size));
    const half = Math.floor(s / 2);

    if (iconKey === 'battle' || iconKey === 'swords') {
      // Crossed pixel swords
      ctx.fillStyle = '#F8FAFC';
      for (let i = 2; i < s - 2; i++) {
        ctx.fillRect(x + i, y + i, 2, 2);
        ctx.fillRect(x + (s - 2 - i), y + i, 2, 2);
      }
      ctx.fillStyle = '#F59E0B';
      ctx.fillRect(x + 2, y + s - 5, 4, 2);
      ctx.fillRect(x + s - 6, y + s - 5, 4, 2);
      return;
    }

    // Default: crisp pixel Poké Ball icon
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x + 2, y + 1, s - 4, s - 2);
    ctx.fillRect(x + 1, y + 2, s - 2, s - 4);
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(x + 2, y + 2, s - 4, half - 2);
    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(x + 2, y + half, s - 4, half - 2);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x + 1, y + half - 1, s - 2, 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(x + half - 2, y + half - 2, 4, 4);
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(x + half - 1, y + half - 1, 2, 2);
  }
}
