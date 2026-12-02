import { createSeededRng, hashCoords } from './palette';
import type { GridPoint, LightSource, MapPortal, MapZoneDef } from './types';

export type RegionId = NonNullable<MapZoneDef['region']>;

export type BiomeArchetypeId =
  | 'WindingRiverValley'
  | 'SplitPlateauLedges'
  | 'ForestClearingLoop'
  | 'CavernChambers'
  | 'CoastalArchipelago'
  | 'UrbanDistrict';

export type UrbanDistrictLayoutId =
  | 'PlazaFountain'
  | 'TerracedPromenade'
  | 'HarborBoardwalk'
  | 'BoulevardGrid';

export interface RegionalPalette {
  region: RegionId;
  grassTintRgba: string;
  foliageAccentHex: string;
  ambientTone: string;
}

export interface WorldChestPlacement {
  id: string;
  x: number;
  y: number;
  kind: 'rare' | 'supply';
}

export interface WorldSignPlacement {
  x: number;
  y: number;
  text: string;
}

export const REGIONAL_PALETTES: Record<RegionId, RegionalPalette> = {
  kanto: { region: 'kanto', grassTintRgba: 'rgba(16, 185, 129, 0.04)', foliageAccentHex: '#4ADE80', ambientTone: '#DCFCE7' },
  johto: { region: 'johto', grassTintRgba: 'rgba(245, 158, 11, 0.08)', foliageAccentHex: '#FBBF24', ambientTone: '#FEF3C7' },
  hoenn: { region: 'hoenn', grassTintRgba: 'rgba(20, 184, 166, 0.06)', foliageAccentHex: '#2DD4BF', ambientTone: '#CCFBF1' },
  sinnoh: { region: 'sinnoh', grassTintRgba: 'rgba(56, 189, 248, 0.07)', foliageAccentHex: '#60A5FA', ambientTone: '#E0F2FE' },
  unova: { region: 'unova', grassTintRgba: 'rgba(100, 116, 139, 0.06)', foliageAccentHex: '#94A3B8', ambientTone: '#E2E8F0' },
  kalos: { region: 'kalos', grassTintRgba: 'rgba(192, 132, 252, 0.07)', foliageAccentHex: '#E879F9', ambientTone: '#FAE8FF' },
  alola: { region: 'alola', grassTintRgba: 'rgba(45, 212, 191, 0.07)', foliageAccentHex: '#F472B6', ambientTone: '#FEF08A' },
  galar: { region: 'galar', grassTintRgba: 'rgba(52, 211, 153, 0.06)', foliageAccentHex: '#34D399', ambientTone: '#D1FAE5' },
  hisui: { region: 'hisui', grassTintRgba: 'rgba(163, 230, 53, 0.07)', foliageAccentHex: '#A3E635', ambientTone: '#ECFCCB' },
  paldea: { region: 'paldea', grassTintRgba: 'rgba(251, 146, 60, 0.08)', foliageAccentHex: '#FB923C', ambientTone: '#FFEDD5' },
  sevii: { region: 'sevii', grassTintRgba: 'rgba(56, 189, 248, 0.06)', foliageAccentHex: '#38BDF8', ambientTone: '#E0F2FE' },
};

export function getRegionalPalette(region?: RegionId): RegionalPalette {
  return REGIONAL_PALETTES[region ?? 'kanto'] ?? REGIONAL_PALETTES.kanto;
}

export function pickBiomeArchetype(zone: MapZoneDef): BiomeArchetypeId {
  if (zone.biome === 'town' || zone.biome === 'city_metro' || zone.biome === 'league' || zone.biome === 'indoor') {
    return 'UrbanDistrict';
  }
  if (zone.biome === 'water' || zone.biome === 'island') {
    return 'CoastalArchipelago';
  }
  if (zone.biome === 'cave' || zone.biome === 'volcano' || zone.biome === 'ultra_space' || zone.biome === 'area_zero') {
    return 'CavernChambers';
  }
  if (zone.biome === 'forest' || zone.biome === 'swamp') {
    return (zone.layout_seed % 3 === 0) ? 'SplitPlateauLedges' : 'ForestClearingLoop';
  }
  if (zone.biome === 'canyon' || zone.biome === 'ruins' || zone.biome === 'ice') {
    return (zone.layout_seed % 2 === 0) ? 'SplitPlateauLedges' : 'CavernChambers';
  }
  const routeChoices: BiomeArchetypeId[] = ['WindingRiverValley', 'SplitPlateauLedges', 'ForestClearingLoop'];
  return routeChoices[Math.abs(zone.layout_seed) % routeChoices.length]!;
}

export function pickUrbanDistrictLayout(zone: MapZoneDef): UrbanDistrictLayoutId {
  if (zone.biome === 'league' || zone.biome === 'indoor') return 'TerracedPromenade';
  if (zone.id.includes('vermilion') || zone.id.includes('cerulean') || zone.id.includes('slateport') || zone.id.includes('harbor') || zone.id.includes('port')) {
    return 'HarborBoardwalk';
  }
  const choices: UrbanDistrictLayoutId[] = ['PlazaFountain', 'TerracedPromenade', 'HarborBoardwalk', 'BoulevardGrid'];
  return choices[Math.abs(zone.layout_seed) % choices.length]!;
}

export interface ArchetypeGridContext {
  zone: MapZoneDef;
  width: number;
  height: number;
  spawnX: number;
  spawnY: number;
  seed: number;
  ground: number[][];
  decor: number[][];
  collision: boolean[][];
  encounter: boolean[][];
  elevation: number[][];
  reserved: Set<string>;
  lightSources: LightSource[];
  portals: MapPortal[];
  pathTile: number;
  tileIds: {
    GRASS: number;
    GRASS_ALT: number;
    DIRT_PATH: number;
    STONE_PATH: number;
    WATER: number;
    DEEP_WATER: number;
    SAND: number;
    BRIDGE: number;
    TALL_GRASS: number;
    FLOWERS: number;
    PLAZA_TILE: number;
    NONE: number;
    TREE: number;
    PINE_TREE: number;
    ROCK: number;
    SIGN: number;
    CLIFF_WALL: number;
    CLIFF_STAIRS: number;
    LEDGE_DOWN: number;
    CHEST_RARE: number;
    CHEST_SUPPLY: number;
    FOUNTAIN: number;
    FLOWER_BED: number;
    METRO_PLANTER: number;
  };
  isBuildingSolid: (t: number) => boolean;
}

function key(x: number, y: number): string {
  return `${x},${y}`;
}

export function traceBezierPathPoints(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  bendOffset: number,
): GridPoint[] {
  const dx = bx - ax;
  const dy = by - ay;
  const dist = Math.hypot(dx, dy);
  if (dist < 1) return [{ x: bx, y: by }];

  const nx = -dy / dist;
  const ny = dx / dist;
  const ctrlX = (ax + bx) * 0.5 + nx * bendOffset;
  const ctrlY = (ay + by) * 0.5 + ny * bendOffset;

  const steps = Math.max(8, Math.ceil(dist * 2.2));
  const points: GridPoint[] = [];
  let prevX = Math.round(ax);
  let prevY = Math.round(ay);
  points.push({ x: prevX, y: prevY });

  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const inv = 1 - t;
    const fx = inv * inv * ax + 2 * inv * t * ctrlX + t * t * bx;
    const fy = inv * inv * ay + 2 * inv * t * ctrlY + t * t * by;
    const tx = Math.round(fx);
    const ty = Math.round(fy);
    // Emit 4-neighbor orthogonal steps so diagonals never leave broken gaps
    while (prevX !== tx || prevY !== ty) {
      if (Math.abs(tx - prevX) >= Math.abs(ty - prevY)) {
        prevX += tx > prevX ? 1 : -1;
      } else {
        prevY += ty > prevY ? 1 : -1;
      }
      points.push({ x: prevX, y: prevY });
    }
  }
  return points;
}

export function applyArchetypeTopology(ctx: ArchetypeGridContext): {
  archetype: BiomeArchetypeId;
  urbanLayout?: UrbanDistrictLayoutId;
  chests: WorldChestPlacement[];
  shakingPatches: GridPoint[];
  signs: WorldSignPlacement[];
} {
  const {
    zone,
    width,
    height,
    spawnX,
    spawnY,
    seed,
    ground,
    decor,
    collision,
    encounter,
    elevation,
    reserved,
    lightSources,
    portals,
    tileIds,
    isBuildingSolid,
  } = ctx;

  const rng = createSeededRng(seed ^ 0x9e3779b9);
  const archetype = pickBiomeArchetype(zone);
  let urbanLayout: UrbanDistrictLayoutId | undefined;

  const canModify = (x: number, y: number): boolean =>
    x >= 2 &&
    y >= 2 &&
    x < width - 2 &&
    y < height - 2 &&
    !reserved.has(key(x, y)) &&
    !isBuildingSolid(decor[y]![x]!);

  if (archetype === 'UrbanDistrict') {
    urbanLayout = pickUrbanDistrictLayout(zone);
    if (urbanLayout === 'PlazaFountain') {
      const fx = Math.max(3, Math.min(width - 4, spawnX));
      const fy = Math.max(3, Math.min(height - 4, spawnY - 2));
      if (canModify(fx, fy)) {
        decor[fy]![fx] = tileIds.FOUNTAIN;
        collision[fy]![fx] = true;
        reserved.add(key(fx, fy));
        lightSources.push({ x: fx + 0.5, y: fy + 0.5, color: '#7DD3FC', radius: 36, intensity: 0.85 });
      }
      for (const [dx, dy] of [[-2, -2], [2, -2], [-2, 2], [2, 2]] as const) {
        const bx = fx + dx;
        const by = fy + dy;
        if (canModify(bx, by) && decor[by]![bx] === tileIds.NONE) {
          decor[by]![bx] = tileIds.FLOWER_BED;
          collision[by]![bx] = true;
        }
      }
    } else if (urbanLayout === 'HarborBoardwalk') {
      const waterRows = Math.max(3, Math.floor(height * 0.2));
      const waterStartY = height - waterRows - 1;
      for (let y = waterStartY; y < height - 1; y++) {
        for (let x = 2; x < width - 2; x++) {
          if (!canModify(x, y)) continue;
          if (y === waterStartY) {
            ground[y]![x] = tileIds.SAND;
          } else {
            ground[y]![x] = tileIds.WATER;
            collision[y]![x] = true;
          }
        }
      }
      // Build wooden boardwalk pier over harbor bay
      const pierX = Math.max(4, Math.min(width - 5, Math.floor(width * 0.5)));
      for (let y = waterStartY; y < height - 2; y++) {
        if (!reserved.has(key(pierX, y))) {
          ground[y]![pierX] = tileIds.BRIDGE;
          collision[y]![pierX] = false;
        }
      }
    } else if (urbanLayout === 'TerracedPromenade') {
      const cliffRow = Math.max(5, Math.min(height - 8, Math.floor(height * 0.36)));
      const stairX = Math.max(4, Math.min(width - 5, spawnX));
      for (let y = 2; y < cliffRow; y++) {
        for (let x = 2; x < width - 2; x++) {
          elevation[y]![x] = 1;
        }
      }
      for (let x = 2; x < width - 2; x++) {
        if (!canModify(x, cliffRow)) continue;
        if (Math.abs(x - stairX) <= 1) {
          decor[cliffRow]![x] = tileIds.CLIFF_STAIRS;
          ground[cliffRow]![x] = tileIds.STONE_PATH;
          collision[cliffRow]![x] = false;
        } else {
          decor[cliffRow]![x] = tileIds.CLIFF_WALL;
          collision[cliffRow]![x] = true;
        }
      }
    } else {
      // BoulevardGrid: flowerbed avenue dividers
      const midY = Math.max(4, Math.min(height - 5, spawnY));
      for (let x = 4; x < width - 4; x += 4) {
        if (canModify(x, midY - 2) && decor[midY - 2]![x] === tileIds.NONE) {
          decor[midY - 2]![x] = zone.biome === 'city_metro' ? tileIds.METRO_PLANTER : tileIds.FLOWER_BED;
          collision[midY - 2]![x] = true;
        }
      }
    }
  } else if (archetype === 'WindingRiverValley') {
    const horizontal = (seed & 1) === 0;
    if (horizontal) {
      const baseY = Math.max(5, Math.min(height - 6, Math.floor(height * (0.4 + (rng() - 0.5) * 0.14))));
      const bridge1X = Math.max(4, Math.min(width - 5, Math.floor(width * 0.34)));
      const bridge2X = Math.max(4, Math.min(width - 5, Math.floor(width * 0.68)));
      for (let x = 1; x < width - 1; x++) {
        const wy = Math.max(3, Math.min(height - 4, Math.round(baseY + Math.sin(x * 0.28 + seed * 0.1) * 2)));
        for (let dy = 0; dy <= 1; dy++) {
          const ry = wy + dy;
          if (!canModify(x, ry)) continue;
          if (Math.abs(x - bridge1X) <= 0 || Math.abs(x - bridge2X) <= 0) {
            ground[ry]![x] = tileIds.BRIDGE;
            collision[ry]![x] = false;
          } else {
            ground[ry]![x] = tileIds.WATER;
            collision[ry]![x] = true;
          }
        }
      }
    } else {
      const baseX = Math.max(6, Math.min(width - 7, Math.floor(width * 0.52)));
      const bridgeY = Math.max(4, Math.min(height - 5, Math.floor(height * 0.5)));
      for (let y = 1; y < height - 1; y++) {
        const wx = Math.max(4, Math.min(width - 5, Math.round(baseX + Math.cos(y * 0.32 + seed * 0.1) * 2)));
        for (let dx = 0; dx <= 1; dx++) {
          const rx = wx + dx;
          if (!canModify(rx, y)) continue;
          if (Math.abs(y - bridgeY) <= 1) {
            ground[y]![rx] = tileIds.BRIDGE;
            collision[y]![rx] = false;
          } else {
            ground[y]![rx] = tileIds.WATER;
            collision[y]![rx] = true;
          }
        }
      }
    }
  } else if (archetype === 'SplitPlateauLedges') {
    const ridgeY = Math.max(5, Math.min(height - 7, Math.floor(height * 0.42)));
    const stair1X = Math.max(4, Math.min(width - 5, Math.floor(width * 0.25)));
    const ledgeX1 = Math.max(4, Math.min(width - 5, Math.floor(width * 0.55)));
    const ledgeX2 = Math.max(4, Math.min(width - 5, Math.floor(width * 0.72)));

    for (let y = 2; y < ridgeY; y++) {
      for (let x = 2; x < width - 2; x++) {
        elevation[y]![x] = 1;
      }
    }
    for (let x = 2; x < width - 2; x++) {
      if (!canModify(x, ridgeY)) continue;
      if (Math.abs(x - stair1X) <= 1) {
        decor[ridgeY]![x] = tileIds.CLIFF_STAIRS;
        collision[ridgeY]![x] = false;
      } else if (Math.abs(x - ledgeX1) <= 1 || Math.abs(x - ledgeX2) <= 1) {
        decor[ridgeY]![x] = tileIds.LEDGE_DOWN;
        // Ledge allows walking south (from ridgeY-1 down through ridgeY) while directional guard blocks upward jump
        collision[ridgeY]![x] = false;
      } else {
        decor[ridgeY]![x] = tileIds.CLIFF_WALL;
        collision[ridgeY]![x] = true;
      }
    }
  } else if (archetype === 'ForestClearingLoop') {
    const cx = Math.floor(width / 2);
    const cy = Math.floor(height / 2);
    const rx = Math.max(4, Math.floor(width * 0.24));
    const ry = Math.max(3, Math.floor(height * 0.24));
    for (let y = 3; y < height - 3; y++) {
      for (let x = 3; x < width - 3; x++) {
        const dNorm = Math.hypot((x - cx) / rx, (y - cy) / ry);
        if (dNorm < 0.55 && canModify(x, y)) {
          decor[y]![x] = zone.biome === 'forest' ? tileIds.PINE_TREE : tileIds.TREE;
          collision[y]![x] = true;
        }
      }
    }
  }

  // Place 1 Rare Chest + 1 Daily Supply Chest on scenic off-path pockets
  const chests: WorldChestPlacement[] = [];
  const tryPlaceChest = (chestId: string, kind: 'rare' | 'supply', prefX: number, prefY: number) => {
    for (let radius = 0; radius <= 6; radius++) {
      for (let dy = -radius; dy <= radius; dy++) {
        for (let dx = -radius; dx <= radius; dx++) {
          const cx = prefX + dx;
          const cy = prefY + dy;
          if (!canModify(cx, cy)) continue;
          if (ground[cy]![cx] === tileIds.WATER || ground[cy]![cx] === tileIds.DEEP_WATER) continue;
          decor[cy]![cx] = kind === 'rare' ? tileIds.CHEST_RARE : tileIds.CHEST_SUPPLY;
          collision[cy]![cx] = true;
          encounter[cy]![cx] = false;
          reserved.add(key(cx, cy));
          lightSources.push({
            x: cx + 0.5,
            y: cy + 0.4,
            color: kind === 'rare' ? '#FBBF24' : '#34D399',
            radius: 26,
            intensity: 0.85,
          });
          chests.push({ id: chestId, x: cx, y: cy, kind });
          return;
        }
      }
    }
  };

  const cornerVariant = Math.abs(seed) % 4;
  const rarePrefX = cornerVariant % 2 === 0 ? Math.max(3, Math.floor(width * 0.16)) : Math.min(width - 4, Math.floor(width * 0.84));
  const rarePrefY = cornerVariant < 2 ? Math.max(3, Math.floor(height * 0.2)) : Math.min(height - 4, Math.floor(height * 0.78));
  tryPlaceChest('rare_1', 'rare', rarePrefX, rarePrefY);

  const supplyPrefX = Math.max(3, Math.min(width - 4, width - rarePrefX));
  const supplyPrefY = Math.max(3, Math.min(height - 4, Math.floor(height * 0.35)));
  tryPlaceChest('supply_1', 'supply', supplyPrefX, supplyPrefY);

  // Place 1–2 interactive SIGNs near spawn / road intersections with real portal directions
  const signs: WorldSignPlacement[] = [];
  const portalHints = portals.slice(0, 3).map((p) => p.label).join(' • ');
  const signText = portalHints
    ? `${zone.name_vi} (Lv.${zone.tier_min_level}–${zone.tier_max_level}) — Lối đi: ${portalHints}`
    : `${zone.name_vi} (Lv.${zone.tier_min_level}–${zone.tier_max_level})`;

  const signCandidates: Array<[number, number]> = [
    [Math.max(2, spawnX - 2), Math.max(2, spawnY - 1)],
    [Math.min(width - 3, spawnX + 3), Math.max(2, spawnY + 1)],
  ];
  for (const [sx, sy] of signCandidates) {
    if (canModify(sx, sy) && decor[sy]![sx] === tileIds.NONE && ground[sy]![sx] !== tileIds.WATER) {
      decor[sy]![sx] = tileIds.SIGN;
      collision[sy]![sx] = true;
      reserved.add(key(sx, sy));
      signs.push({ x: sx, y: sy, text: signText });
      if (signs.length >= 2) break;
    }
  }

  // Pick 2–3 Shaking Grass spots later (once encounter tiles are finalized, caller can also filter/populate,
  // or compute here from any grass patches / post-pass in tilemap.ts)
  const shakingPatches: GridPoint[] = [];
  for (let y = 2; y < height - 2; y++) {
    for (let x = 2; x < width - 2; x++) {
      if (encounter[y]![x] && !collision[y]![x] && decor[y]![x] === tileIds.NONE) {
        if ((hashCoords(seed + 409, x, y) % 23) === 0 && shakingPatches.length < 3) {
          shakingPatches.push({ x, y });
        }
      }
    }
  }

  return {
    archetype,
    ...(urbanLayout ? { urbanLayout } : {}),
    chests,
    shakingPatches,
    signs,
  };
}
