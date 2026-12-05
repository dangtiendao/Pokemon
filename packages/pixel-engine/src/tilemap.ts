import type { PixelAssetManager } from './assetLoader';
import {
  applyHandcraftedKantoLayout,
  isHandcraftedKantoZone,
  type HandcraftedBuildContext,
} from './handcraftedKanto';
import {
  applyInteriorZoneLayout,
  isInteriorTilemapZone,
} from './interiorZones';
import {
  applyArchetypeTopology,
  getRegionalPalette,
  traceBezierPathPoints,
  type BiomeArchetypeId,
  type UrbanDistrictLayoutId,
  type WorldChestPlacement,
  type WorldSignPlacement,
} from './mapArchetypes';
import {
  TILE_SIZE,
  createSeededRng,
  hashCoords,
  setPixelCrisp,
} from './palette';
import type {
  BFSId,
  BfsObstacle,
  GridPoint,
  LightSource,
  MapPortal,
  MapZoneDef,
} from './types';

export const TileId = {
  // Ground layer (0..31)
  GRASS: 0,
  GRASS_ALT: 1,
  DIRT_PATH: 2,
  STONE_PATH: 3,
  WATER: 4,
  DEEP_WATER: 5,
  SAND: 6,
  CAVE_FLOOR: 7,
  VOLCANO_FLOOR: 8,
  LAVA: 9,
  ICE_FLOOR: 10,
  SNOW: 11,
  INDOOR_FLOOR: 12,
  LEAGUE_CARPET: 13,
  BRIDGE: 14,
  TALL_GRASS: 15,
  FLOWERS: 16,
  PLAZA_TILE: 17,
  SWAMP_WATER: 18,
  RUINS_FLOOR: 19,
  METRO_ROAD: 20,
  ULTRA_FLOOR: 21,
  ZERO_FLOOR: 22,

  // Decor / Structure / Obstacle layer (32+)
  NONE: 32,
  TREE: 33,
  PINE_TREE: 34,
  PALM_TREE: 35,
  ROCK: 36,
  FENCE: 37,
  SIGN: 38,
  LAMP_POST: 39,
  CAVE_WALL: 40,
  VOLCANO_ROCK: 41,
  ICE_PILLAR: 42,
  INDOOR_WALL: 43,
  STATUE: 44,
  BUSH: 45,
  PORTAL_MAT: 46,

  // Buildings
  POKECENTER_ROOF: 50,
  POKECENTER_WALL: 51,
  POKECENTER_DOOR: 52,
  POKEMART_ROOF: 53,
  POKEMART_WALL: 54,
  POKEMART_DOOR: 55,
  GYM_ROOF: 56,
  GYM_WALL: 57,
  GYM_DOOR: 58,
  HOUSE_ROOF: 59,
  HOUSE_WALL: 60,
  HOUSE_DOOR: 61,

  // BFS Field Skill Obstacles
  BFS_CUT: 70,
  BFS_FLASH: 71,
  BFS_ROCK_SMASH: 72,
  BFS_FLY_PAD: 73,
  BFS_SURF_EDGE: 74,
  BFS_STRENGTH: 75,
  BFS_WATERFALL: 76,
  BFS_DIVE_WHIRLPOOL: 77,

  // Biome-Specific Scenic Props (80+)
  DESERT_CACTUS: 80,
  SWAMP_TREE: 81,
  RUINS_PILLAR: 82,
  CANYON_ROCK: 83,
  METRO_LAMP: 84,
  METRO_PLANTER: 85,
  ULTRA_CRYSTAL: 86,
  ZERO_CRYSTAL: 87,

  // HD-2D Overworld Elevation, 1-Way Ledges, World Chests & Plaza Landmarks
  CLIFF_WALL: 88,
  CLIFF_STAIRS: 89,
  LEDGE_DOWN: 90,
  LEDGE_LEFT: 91,
  LEDGE_RIGHT: 92,
  CHEST_RARE: 93,
  CHEST_SUPPLY: 94,
  FOUNTAIN: 95,
  FLOWER_BED: 96,
} as const;

export type TileIdValue = (typeof TileId)[keyof typeof TileId];

export interface ZoneBuilding {
  kind: 'pokecenter' | 'pokemart' | 'gym' | 'house';
  x: number;
  y: number;
  w: number;
  h: number;
  doorX: number;
  doorY: number;
  label: string;
  accentColor: string;
  region?: MapZoneDef['region'];
  zoneId?: string;
}

export interface ZoneTilemap {
  zoneId: string;
  region?: MapZoneDef['region'];
  biome: MapZoneDef['biome'];
  accentColor: string;
  width: number;
  height: number;
  spawnX: number;
  spawnY: number;
  ground: TileIdValue[][];
  decor: TileIdValue[][];
  collision: boolean[][];
  encounter: boolean[][];
  portals: MapPortal[];
  obstacles: BfsObstacle[];
  obstacleMap: Map<string, BfsObstacle>;
  buildings: ZoneBuilding[];
  lightSources: LightSource[];
  seed: number;
  elevation: number[][];
  chests: WorldChestPlacement[];
  shakingPatches: GridPoint[];
  signs: WorldSignPlacement[];
  archetype?: BiomeArchetypeId;
  urbanLayout?: UrbanDistrictLayoutId;
}

export interface YSortedRenderItem {
  /** World Y sorting key in virtual pixels (typically feet Y). */
  sortY: number;
  draw: (ctx: CanvasRenderingContext2D) => void;
}

export interface PathfinderOptions {
  /** Maximum expanded nodes before aborting (default 4000). */
  maxNodes?: number;
  /** If true and goal is blocked, walks to the nearest walkable tile adjacent to goal. */
  allowGoalBlocked?: boolean;
  /** Extra dynamically blocked `"x,y"` tile coordinates (e.g. locked BFS obstacles or NPCs). */
  extraBlocked?: Set<string>;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function coordKey(x: number, y: number): string {
  return `${x},${y}`;
}

function bfsTileForId(bfsId: BFSId): TileIdValue {
  switch (bfsId) {
    case 'BFS-01': return TileId.BFS_CUT;
    case 'BFS-02': return TileId.BFS_FLASH;
    case 'BFS-03': return TileId.BFS_ROCK_SMASH;
    case 'BFS-04': return TileId.BFS_FLY_PAD;
    case 'BFS-05': return TileId.BFS_SURF_EDGE;
    case 'BFS-06': return TileId.BFS_STRENGTH;
    case 'BFS-07': return TileId.BFS_WATERFALL;
    case 'BFS-08': return TileId.BFS_DIVE_WHIRLPOOL;
  }
}

/**
 * Check if a tile is walkable taking into account static terrain collision
 * and optional unlocked Buddy Field Skills (`unlockedBfs`).
 */
export function isTileWalkable(
  tilemap: ZoneTilemap,
  x: number,
  y: number,
  unlockedBfs?: ReadonlySet<BFSId> | readonly BFSId[],
  fromX?: number,
  fromY?: number,
): boolean {
  if (x < 0 || y < 0 || x >= tilemap.width || y >= tilemap.height) return false;
  if (tilemap.collision[y][x]) return false;

  const decorTile = tilemap.decor[y][x];
  if (decorTile === TileId.LEDGE_DOWN && fromY !== undefined && y <= fromY) {
    return false;
  }
  if (decorTile === TileId.LEDGE_LEFT && fromX !== undefined && x >= fromX) {
    return false;
  }
  if (decorTile === TileId.LEDGE_RIGHT && fromX !== undefined && x <= fromX) {
    return false;
  }

  const obs = tilemap.obstacleMap.get(coordKey(x, y));
  if (obs && unlockedBfs) {
    const hasSkill = Array.isArray(unlockedBfs)
      ? unlockedBfs.includes(obs.bfs_id)
      : (unlockedBfs as ReadonlySet<BFSId>).has(obs.bfs_id);
    if (!hasSkill) return false;
  }
  return true;
}

/**
 * Deterministic generator building a rich, visually varied, 100% navigable
 * 2D tilemap for ANY `MapZoneDef`.
 *
 * Guarantees:
 * - Same `zone.layout_seed` always yields the exact same tilemap.
 * - `spawn_x/spawn_y` and EVERY `portal` are walkable (`collision === false`).
 * - EVERY `portal`, building door, `npc` adjacent tile, and `obstacle` is guaranteed
 *   connected to `(spawn_x, spawn_y)` via a BFS connectivity pass (never wall-trapped).
 * - Automatically places PokéCenter (`has_pokecenter`), PokéMart (`has_pokemart`),
 *   Gym (`gym_id`), tall grass/encounter tiles (`spawns.length > 0`), and biome landmarks.
 */
export function buildZoneTilemap(
  zone: MapZoneDef,
  npcs?: ReadonlyArray<{ x: number; y: number }>
): ZoneTilemap {
  const width = Math.max(8, Math.floor(zone.width));
  const height = Math.max(8, Math.floor(zone.height));
  const spawnX = clamp(Math.floor(zone.spawn_x), 1, width - 2);
  const spawnY = clamp(Math.floor(zone.spawn_y), 1, height - 2);
  const seed = (zone.layout_seed || 1337) >>> 0;
  const rng = createSeededRng(seed);

  const ground: TileIdValue[][] = [];
  const decor: TileIdValue[][] = [];
  const collision: boolean[][] = [];
  const encounter: boolean[][] = [];
  const elevation: number[][] = [];

  // 1. Initialize biome base terrain
  const baseGround = getBiomeBaseGround(zone.biome);
  const borderDecor = getBiomeBorderDecor(zone.biome);

  for (let y = 0; y < height; y++) {
    const gRow: TileIdValue[] = [];
    const dRow: TileIdValue[] = [];
    const cRow: boolean[] = [];
    const eRow: boolean[] = [];
    for (let x = 0; x < width; x++) {
      let g: TileIdValue = baseGround;
      let d: TileIdValue = TileId.NONE;
      let solid = false;

      const h = hashCoords(seed, x, y) % 100;
      if (zone.biome === 'town' || zone.biome === 'route' || zone.biome === 'forest') {
        if (h < 22) g = TileId.GRASS_ALT;
        else if (h < 27 && zone.biome !== 'forest') g = TileId.FLOWERS;
      } else if (zone.biome === 'island') {
        const edgeDist = Math.min(x, y, width - 1 - x, height - 1 - y);
        if (edgeDist === 0) {
          g = TileId.DEEP_WATER;
          solid = true;
        } else if (edgeDist === 1) {
          g = TileId.WATER;
          solid = true;
        } else if (edgeDist <= 3) {
          g = TileId.SAND;
        } else {
          g = h < 25 ? TileId.GRASS_ALT : TileId.GRASS;
        }
      } else if (zone.biome === 'water') {
        const edgeDist = Math.min(x, y, width - 1 - x, height - 1 - y);
        if (edgeDist === 0) {
          g = TileId.DEEP_WATER;
          solid = true;
        } else {
          g = TileId.WATER;
          // Create navigable boardwalk / sandbar islands across water routes
          const wave = Math.sin(x * 0.45 + seed * 0.01) + Math.cos(y * 0.45);
          if (wave > 0.65) {
            g = TileId.SAND;
            solid = false;
          } else {
            solid = true;
          }
        }
      } else if (zone.biome === 'ice') {
        g = h < 45 ? TileId.SNOW : TileId.ICE_FLOOR;
      } else if (zone.biome === 'volcano') {
        g = TileId.VOLCANO_FLOOR;
      } else if (zone.biome === 'league') {
        g = TileId.PLAZA_TILE;
      } else if (zone.biome === 'desert') {
        g = TileId.SAND;
      } else if (zone.biome === 'swamp') {
        g = h < 22 ? TileId.GRASS_ALT : h < 36 ? TileId.SWAMP_WATER : TileId.DIRT_PATH;
        if (g === TileId.SWAMP_WATER) solid = true;
      } else if (zone.biome === 'ruins') {
        g = h < 42 ? TileId.RUINS_FLOOR : h < 65 ? TileId.STONE_PATH : TileId.CAVE_FLOOR;
      } else if (zone.biome === 'city_metro') {
        g = h < 48 ? TileId.METRO_ROAD : TileId.PLAZA_TILE;
      } else if (zone.biome === 'canyon') {
        g = h < 48 ? TileId.DIRT_PATH : TileId.CAVE_FLOOR;
      } else if (zone.biome === 'ultra_space') {
        g = h < 35 ? TileId.PLAZA_TILE : TileId.ULTRA_FLOOR;
      } else if (zone.biome === 'area_zero') {
        g = h < 38 ? TileId.ZERO_FLOOR : TileId.GRASS_ALT;
      }

      // Perimeter border framing
      const isBorder = x === 0 || y === 0 || x === width - 1 || y === height - 1;
      if (isBorder && zone.biome !== 'water' && zone.biome !== 'island') {
        d = borderDecor;
        solid = true;
      }

      gRow.push(g);
      dRow.push(d);
      cRow.push(solid);
      eRow.push(false);
    }
    ground.push(gRow);
    decor.push(dRow);
    collision.push(cRow);
    encounter.push(eRow);
    elevation.push(new Array<number>(width).fill(0));
  }

  // Track reserved coordinates (portals, spawn, NPCs, obstacles) so buildings/decor never clobber them
  const reserved = new Set<string>();
  const reserveRadius = (cx: number, cy: number, r: number) => {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        const nx = cx + dx;
        const ny = cy + dy;
        if (nx >= 0 && ny >= 0 && nx < width && ny < height) {
          reserved.add(coordKey(nx, ny));
        }
      }
    }
  };

  reserveRadius(spawnX, spawnY, 1);

  const clampedPortals: MapPortal[] = zone.portals.map((p) => ({
    ...p,
    x: clamp(Math.floor(p.x), 0, width - 1),
    y: clamp(Math.floor(p.y), 0, height - 1),
  }));
  for (const p of clampedPortals) {
    reserveRadius(p.x, p.y, 1);
  }

  const clampedObstacles: BfsObstacle[] = zone.obstacles.map((o) => ({
    ...o,
    x: clamp(Math.floor(o.x), 1, width - 2),
    y: clamp(Math.floor(o.y), 1, height - 2),
  }));
  const obstacleMap = new Map<string, BfsObstacle>();
  for (const o of clampedObstacles) {
    obstacleMap.set(coordKey(o.x, o.y), o);
    reserveRadius(o.x, o.y, 1);
  }

  const npcCoords: GridPoint[] = (npcs ?? []).map((n) => ({
    x: clamp(Math.floor(n.x), 1, width - 2),
    y: clamp(Math.floor(n.y), 1, height - 2),
  }));
  for (const n of npcCoords) {
    reserveRadius(n.x, n.y, 1);
  }

  const buildings: ZoneBuilding[] = [];
  const lightSources: LightSource[] = [];
  const pathTile = getBiomePathTile(zone.biome);
  let chests: WorldChestPlacement[] = [];
  let signs: WorldSignPlacement[] = [];
  let archetypeResult: ReturnType<typeof applyArchetypeTopology> | null = null;

  const customCtx: HandcraftedBuildContext = {
    zone,
    width,
    height,
    spawnX,
    spawnY,
    ground,
    decor,
    collision,
    encounter,
    elevation,
    buildings,
    lightSources,
    portals: clampedPortals,
    reserved,
    tileIds: TileId,
  };

  if (isInteriorTilemapZone(zone.id)) {
    const res = applyInteriorZoneLayout(customCtx);
    chests = res.chests;
    signs = res.signs;
  } else if (isHandcraftedKantoZone(zone.id)) {
    const res = applyHandcraftedKantoLayout(customCtx);
    chests = res.chests;
    signs = res.signs;
  } else {
    // 2. Place required landmark buildings (PokéCenter, PokéMart, Gym, plus decorative town house)
  const tryPlaceBuilding = (
    kind: ZoneBuilding['kind'],
    prefW: number,
    prefH: number,
    label: string,
    accentColor: string,
    preferSide: 'left' | 'right' | 'center'
  ): ZoneBuilding | null => {
    const sizes: Array<[number, number]> = [
      [prefW, prefH],
      [Math.min(prefW, 4), Math.min(prefH, 3)],
      [3, 3],
    ];
    for (const [bw, bh] of sizes) {
      if (bw > width - 4 || bh > height - 4) continue;

      const xOrder: number[] = [];
      const minX = 2;
      const maxX = width - bw - 2;
      if (preferSide === 'left') {
        for (let x = minX; x <= maxX; x++) xOrder.push(x);
      } else if (preferSide === 'right') {
        for (let x = maxX; x >= minX; x--) xOrder.push(x);
      } else {
        const mid = Math.floor((minX + maxX) / 2);
        for (let offset = 0; offset <= maxX - minX; offset++) {
          if (mid - offset >= minX) xOrder.push(mid - offset);
          if (offset > 0 && mid + offset <= maxX) xOrder.push(mid + offset);
        }
      }

      for (let by = 2; by <= height - bh - 3; by++) {
        for (const bx of xOrder) {
          let ok = true;
          // Require 1-tile apron around building + open front entrance row
          for (let dy = -1; dy <= bh + 1 && ok; dy++) {
            for (let dx = -1; dx <= bw && ok; dx++) {
              const cx = bx + dx;
              const cy = by + dy;
              if (cx < 1 || cy < 1 || cx >= width - 1 || cy >= height - 1) {
                ok = false;
                break;
              }
              if (reserved.has(coordKey(cx, cy))) {
                ok = false;
                break;
              }
            }
          }
          if (!ok) continue;

          // Commit building tiles
          const roofTile =
            kind === 'pokecenter'
              ? TileId.POKECENTER_ROOF
              : kind === 'pokemart'
                ? TileId.POKEMART_ROOF
                : kind === 'gym'
                  ? TileId.GYM_ROOF
                  : TileId.HOUSE_ROOF;
          const wallTile =
            kind === 'pokecenter'
              ? TileId.POKECENTER_WALL
              : kind === 'pokemart'
                ? TileId.POKEMART_WALL
                : kind === 'gym'
                  ? TileId.GYM_WALL
                  : TileId.HOUSE_WALL;
          const doorTile =
            kind === 'pokecenter'
              ? TileId.POKECENTER_DOOR
              : kind === 'pokemart'
                ? TileId.POKEMART_DOOR
                : kind === 'gym'
                  ? TileId.GYM_DOOR
                  : TileId.HOUSE_DOOR;

          const doorX = bx + Math.floor(bw / 2);
          const doorY = by + bh - 1;

          for (let dy = 0; dy < bh; dy++) {
            for (let dx = 0; dx < bw; dx++) {
              const cx = bx + dx;
              const cy = by + dy;
              ground[cy][cx] = TileId.PLAZA_TILE;
              if (dy < Math.ceil(bh / 2)) {
                decor[cy][cx] = roofTile;
                collision[cy][cx] = true;
              } else if (cx === doorX && cy === doorY) {
                decor[cy][cx] = doorTile;
                collision[cy][cx] = false;
              } else {
                decor[cy][cx] = wallTile;
                collision[cy][cx] = true;
              }
              reserved.add(coordKey(cx, cy));
            }
          }
          // Front mat walkable & lit
          ground[doorY + 1][doorX] = TileId.STONE_PATH;
          decor[doorY + 1][doorX] = TileId.NONE;
          collision[doorY + 1][doorX] = false;
          reserved.add(coordKey(doorX, doorY + 1));

          // Gym flanking statues
          if (kind === 'gym') {
            if (bx >= 2 && !reserved.has(coordKey(doorX - 2, doorY + 1))) {
              decor[doorY + 1][doorX - 2] = TileId.STATUE;
              collision[doorY + 1][doorX - 2] = true;
            }
            if (bx + bw < width - 2 && !reserved.has(coordKey(doorX + 2, doorY + 1))) {
              decor[doorY + 1][doorX + 2] = TileId.STATUE;
              collision[doorY + 1][doorX + 2] = true;
            }
          }

          lightSources.push({
            x: doorX + 0.5,
            y: doorY + 0.2,
            color: kind === 'pokecenter' ? '#FFB88C' : kind === 'pokemart' ? '#93C5FD' : '#FDE68A',
            radius: 44,
            intensity: 1.0,
          });

          const b: ZoneBuilding = {
            kind,
            x: bx,
            y: by,
            w: bw,
            h: bh,
            doorX,
            doorY,
            label,
            accentColor,
            region: zone.region,
            zoneId: zone.id,
          };
          buildings.push(b);
          return b;
        }
      }
    }
    return null;
  };

  if (zone.has_pokecenter) {
    tryPlaceBuilding('pokecenter', 5, 4, 'POKÉ CENTER', '#EF4444', 'left');
  }
  if (zone.has_pokemart) {
    tryPlaceBuilding('pokemart', 4, 4, 'POKÉ MART', '#3B82F6', 'right');
  }
  if (zone.gym_id) {
    tryPlaceBuilding('gym', 6, 4, 'GYM', zone.accent_color || '#F59E0B', 'center');
  }
  if (zone.biome === 'town' && width >= 18 && height >= 14) {
    tryPlaceBuilding('house', 4, 3, 'HOUSE', zone.accent_color || '#8B5CF6', 'right');
  }

  // 3. Biome-specific scenic environmental features (ponds, lava pools, tree groves, ice crystals)
  addBiomeScenicFeatures(zone.biome, width, height, rng, ground, decor, collision, reserved, lightSources);

  // 4. Wild encounter patches when zone has wild spawns
  if (zone.spawns.length > 0) {
    placeWildEncounterZones(zone, width, height, rng, ground, decor, collision, encounter, reserved);
  }

    // 4.5 Apply 6 Biome Topology Archetypes / 4 Urban District Layouts, Plateaus, Ledges, Chests & Signs
    archetypeResult = applyArchetypeTopology({
      zone,
      width,
      height,
      spawnX,
      spawnY,
      seed,
      ground: ground as unknown as number[][],
      decor: decor as unknown as number[][],
      collision,
      encounter,
      elevation,
      reserved,
      lightSources,
      portals: clampedPortals,
      pathTile,
      tileIds: TileId,
      isBuildingSolid: (t) => isBuildingSolidTile(t as TileIdValue),
    });
    chests = archetypeResult.chests;
    signs = archetypeResult.signs;
  }

  // 5. Carve curved Bezier biome roads from spawn to portals, building doors, NPCs, obstacles, chests & signs
  const carveTileWalkable = (x: number, y: number, layPath: boolean) => {
    if (x < 0 || y < 0 || x >= width || y >= height) return;
    if (
      ground[y][x] === TileId.WATER ||
      ground[y][x] === TileId.DEEP_WATER ||
      ground[y][x] === TileId.SWAMP_WATER ||
      ground[y][x] === TileId.LAVA
    ) {
      ground[y][x] = TileId.BRIDGE;
    } else if (layPath && ground[y][x] !== TileId.TALL_GRASS) {
      ground[y][x] = pathTile;
    }
    const d = decor[y][x];
    if (d === TileId.CLIFF_WALL) {
      decor[y][x] = TileId.CLIFF_STAIRS;
    } else if (
      d !== TileId.POKECENTER_DOOR &&
      d !== TileId.POKEMART_DOOR &&
      d !== TileId.GYM_DOOR &&
      d !== TileId.HOUSE_DOOR &&
      d !== TileId.PORTAL_MAT &&
      d !== TileId.CLIFF_STAIRS &&
      d !== TileId.CHEST_RARE &&
      d !== TileId.CHEST_SUPPLY &&
      d !== TileId.SIGN
    ) {
      decor[y][x] = TileId.NONE;
    }
    if (
      d !== TileId.CHEST_RARE &&
      d !== TileId.CHEST_SUPPLY &&
      d !== TileId.SIGN
    ) {
      collision[y][x] = false;
    }
  };

  // Clear central spawn area
  carveTileWalkable(spawnX, spawnY, false);

  if (!isInteriorTilemapZone(zone.id) && !isHandcraftedKantoZone(zone.id)) {
    if (zone.biome === 'town' || zone.biome === 'league' || zone.biome === 'indoor') {
      ground[spawnY][spawnX] = pathTile;
    }
    if (zone.biome === 'town' || zone.biome === 'league') {
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = spawnX + dx;
          const ny = spawnY + dy;
          if (nx >= 1 && ny >= 1 && nx < width - 1 && ny < height - 1 && !collision[ny][nx]) {
            ground[ny][nx] = zone.biome === 'league' ? TileId.LEAGUE_CARPET : TileId.PLAZA_TILE;
          }
        }
      }
    }

    // Smooth Bezier winding road carver (main arteries 2-wide in hubs/valleys, trails 1-wide elsewhere)
    const carveCorridor = (
      ax: number,
      ay: number,
      bx: number,
      by: number,
      layPath: boolean,
      wideRoad = false,
    ) => {
      const bendSign = ((ax + by + seed) & 1) === 0 ? 1 : -1;
      const bendMag = Math.min(4.2, Math.max(1.5, Math.hypot(bx - ax, by - ay) * 0.16)) * bendSign;
      const pts = traceBezierPathPoints(ax, ay, bx, by, bendMag);
      for (const pt of pts) {
        const px = clamp(pt.x, 1, width - 2);
        const py = clamp(pt.y, 1, height - 2);
        if (!isBuildingSolidTile(decor[py][px])) {
          carveTileWalkable(px, py, layPath);
        }
        if (wideRoad && px + 1 < width - 1 && !isBuildingSolidTile(decor[py][px + 1]) && decor[py][px + 1] === TileId.NONE) {
          carveTileWalkable(px + 1, py, layPath);
        }
      }
      carveTileWalkable(bx, by, layPath);
    };

    const isWideHub = zone.biome === 'town' || zone.biome === 'city_metro' || zone.biome === 'league';
    for (const p of clampedPortals) {
      carveCorridor(spawnX, spawnY, p.x, p.y, true, isWideHub);
      decor[p.y][p.x] = TileId.PORTAL_MAT;
      collision[p.y][p.x] = false;
      encounter[p.y][p.x] = false;
      const inX = clamp(p.x, 1, width - 2);
      const inY = clamp(p.y, 1, height - 2);
      carveTileWalkable(inX, inY, true);
    }

    for (const b of buildings) {
      carveCorridor(spawnX, spawnY, b.doorX, Math.min(height - 2, b.doorY + 1), true, isWideHub);
      collision[b.doorY][b.doorX] = false;
    }

    for (const n of npcCoords) {
      carveCorridor(spawnX, spawnY, n.x, n.y, false, false);
      encounter[n.y][n.x] = false;
    }

    for (const ch of chests) {
      const adjY = ch.y + 1 < height - 1 ? ch.y + 1 : ch.y - 1;
      carveCorridor(spawnX, spawnY, ch.x, adjY, true, false);
    }

    for (const sg of signs) {
      const adjY = sg.y + 1 < height - 1 ? sg.y + 1 : sg.y - 1;
      carveCorridor(spawnX, spawnY, sg.x, adjY, true, false);
    }

    for (const o of clampedObstacles) {
      carveCorridor(spawnX, spawnY, o.x, o.y, false, false);
      decor[o.y][o.x] = bfsTileForId(o.bfs_id);
      collision[o.y][o.x] = false;
      encounter[o.y][o.x] = false;
    }

    // 6. Place decorative street lamps along town/league/route/city_metro roads (never blocking paths)
    if (zone.biome === 'town' || zone.biome === 'league' || zone.biome === 'route' || zone.biome === 'city_metro') {
      const lampTarget = zone.biome === 'city_metro' ? 8 : zone.biome === 'town' ? 6 : 4;
      let placedLamps = 0;
      for (let attempt = 0; attempt < 40 && placedLamps < lampTarget; attempt++) {
        const lx = 2 + Math.floor(rng() * (width - 4));
        const ly = 2 + Math.floor(rng() * (height - 4));
        if (reserved.has(coordKey(lx, ly)) || collision[ly][lx] || decor[ly][lx] !== TileId.NONE) continue;
        const nearPath =
          ground[ly][lx - 1] === pathTile ||
          ground[ly][lx + 1] === pathTile ||
          ground[ly - 1][lx] === pathTile ||
          ground[ly + 1][lx] === pathTile;
        if (!nearPath || ground[ly][lx] === pathTile) continue;
        decor[ly][lx] = zone.biome === 'city_metro' ? TileId.METRO_LAMP : TileId.LAMP_POST;
        collision[ly][lx] = true;
        lightSources.push({
          x: lx + 0.5,
          y: ly + 0.25,
          color: zone.biome === 'city_metro' ? '#7DD3FC' : '#FFD27D',
          radius: zone.biome === 'city_metro' ? 46 : 40,
          intensity: 0.95,
        });
        placedLamps++;
      }
    }
  }

  // 7. STRICT CONNECTIVITY GUARANTEE PASS (BFS flood-fill from spawn)
  // Guarantees spawn, every portal, every building front mat, every NPC, and every obstacle
  // are 100% reachable via walkable tiles with ZERO possibility of getting stuck in walls!
  const mustReach: GridPoint[] = [
    ...clampedPortals.map((p) => ({ x: p.x, y: p.y })),
    ...buildings.map((b) => ({ x: b.doorX, y: Math.min(height - 1, b.doorY + 1) })),
    ...npcCoords,
    ...clampedObstacles.map((o) => ({ x: o.x, y: o.y })),
    ...chests.map((c) => ({ x: c.x, y: Math.min(height - 2, c.y + 1) })),
  ];

  // Ensure all required targets themselves are walkable first
  collision[spawnY][spawnX] = false;
  if (isBuildingSolidTile(decor[spawnY][spawnX])) decor[spawnY][spawnX] = TileId.NONE;
  for (const pt of mustReach) {
    collision[pt.y][pt.x] = false;
    if (
      decor[pt.y][pt.x] !== TileId.PORTAL_MAT &&
      decor[pt.y][pt.x] !== TileId.CLIFF_STAIRS &&
      decor[pt.y][pt.x] !== TileId.CHEST_RARE &&
      decor[pt.y][pt.x] !== TileId.CHEST_SUPPLY &&
      decor[pt.y][pt.x] !== TileId.SIGN &&
      !isBfsTile(decor[pt.y][pt.x]) &&
      !isDoorTile(decor[pt.y][pt.x])
    ) {
      decor[pt.y][pt.x] = TileId.NONE;
    }
  }

  ensureConnectivity(width, height, spawnX, spawnY, mustReach, ground, decor, collision, pathTile);

  // Re-assert portal mats & BFS obstacle visuals on top of carved paths
  for (const p of clampedPortals) {
    decor[p.y][p.x] = TileId.PORTAL_MAT;
    collision[p.y][p.x] = false;
  }
  for (const o of clampedObstacles) {
    decor[o.y][o.x] = bfsTileForId(o.bfs_id);
    collision[o.y][o.x] = false;
  }

  // Final pass to collect up to 3 guaranteed walkable Shaking Grass tiles
  const finalShaking: GridPoint[] = [];
  if (zone.spawns.length > 0) {
    for (let y = 2; y < height - 2 && finalShaking.length < 3; y++) {
      for (let x = 2; x < width - 2 && finalShaking.length < 3; x++) {
        if (encounter[y][x] && !collision[y][x] && decor[y][x] === TileId.NONE) {
          if ((hashCoords(seed + 409, x, y) % 19) === 0) {
            finalShaking.push({ x, y });
          }
        }
      }
    }
    if (finalShaking.length === 0) {
      for (let y = 2; y < height - 2 && finalShaking.length < 2; y++) {
        for (let x = 2; x < width - 2 && finalShaking.length < 2; x++) {
          if (encounter[y][x] && !collision[y][x] && decor[y][x] === TileId.NONE) {
            finalShaking.push({ x, y });
          }
        }
      }
    }
  }

  return {
    zoneId: zone.id,
    region: zone.region,
    biome: zone.biome,
    accentColor: zone.accent_color || '#7AC74C',
    width,
    height,
    spawnX,
    spawnY,
    ground,
    decor,
    collision,
    encounter,
    portals: clampedPortals,
    obstacles: clampedObstacles,
    obstacleMap,
    buildings,
    lightSources,
    seed,
    elevation,
    chests,
    shakingPatches: finalShaking,
    signs,
    ...(archetypeResult ? { archetype: archetypeResult.archetype } : {}),
    ...(archetypeResult?.urbanLayout ? { urbanLayout: archetypeResult.urbanLayout } : {}),
  };
}

function getBiomeBaseGround(biome: MapZoneDef['biome']): TileIdValue {
  switch (biome) {
    case 'cave': return TileId.CAVE_FLOOR;
    case 'volcano': return TileId.VOLCANO_FLOOR;
    case 'ice': return TileId.SNOW;
    case 'water': return TileId.WATER;
    case 'indoor': return TileId.INDOOR_FLOOR;
    case 'league': return TileId.PLAZA_TILE;
    case 'island':
    case 'desert': return TileId.SAND;
    case 'swamp': return TileId.DIRT_PATH;
    case 'ruins': return TileId.RUINS_FLOOR;
    case 'canyon': return TileId.CAVE_FLOOR;
    case 'city_metro': return TileId.METRO_ROAD;
    case 'ultra_space': return TileId.ULTRA_FLOOR;
    case 'area_zero': return TileId.ZERO_FLOOR;
    default: return TileId.GRASS;
  }
}

function getBiomeBorderDecor(biome: MapZoneDef['biome']): TileIdValue {
  switch (biome) {
    case 'forest': return TileId.PINE_TREE;
    case 'swamp': return TileId.SWAMP_TREE;
    case 'cave': return TileId.CAVE_WALL;
    case 'ruins': return TileId.RUINS_PILLAR;
    case 'canyon': return TileId.CANYON_ROCK;
    case 'volcano': return TileId.VOLCANO_ROCK;
    case 'ice': return TileId.ICE_PILLAR;
    case 'ultra_space': return TileId.ULTRA_CRYSTAL;
    case 'area_zero': return TileId.ZERO_CRYSTAL;
    case 'indoor':
    case 'league': return TileId.INDOOR_WALL;
    case 'city_metro': return TileId.METRO_PLANTER;
    case 'island': return TileId.PALM_TREE;
    case 'desert': return TileId.DESERT_CACTUS;
    default: return TileId.TREE;
  }
}

function getBiomePathTile(biome: MapZoneDef['biome']): TileIdValue {
  switch (biome) {
    case 'town':
    case 'ruins': return TileId.STONE_PATH;
    case 'city_metro': return TileId.METRO_ROAD;
    case 'league': return TileId.LEAGUE_CARPET;
    case 'indoor': return TileId.INDOOR_FLOOR;
    case 'cave':
    case 'canyon': return TileId.CAVE_FLOOR;
    case 'volcano': return TileId.VOLCANO_FLOOR;
    case 'ice': return TileId.ICE_FLOOR;
    case 'ultra_space': return TileId.PLAZA_TILE;
    case 'area_zero': return TileId.STONE_PATH;
    case 'water': return TileId.BRIDGE;
    case 'island':
    case 'desert': return TileId.SAND;
    default: return TileId.DIRT_PATH;
  }
}

function isBuildingSolidTile(tile: TileIdValue): boolean {
  return (
    tile === TileId.POKECENTER_ROOF ||
    tile === TileId.POKECENTER_WALL ||
    tile === TileId.POKEMART_ROOF ||
    tile === TileId.POKEMART_WALL ||
    tile === TileId.GYM_ROOF ||
    tile === TileId.GYM_WALL ||
    tile === TileId.HOUSE_ROOF ||
    tile === TileId.HOUSE_WALL
  );
}

function isDoorTile(tile: TileIdValue): boolean {
  return (
    tile === TileId.POKECENTER_DOOR ||
    tile === TileId.POKEMART_DOOR ||
    tile === TileId.GYM_DOOR ||
    tile === TileId.HOUSE_DOOR
  );
}

function isBfsTile(tile: TileIdValue): boolean {
  return tile >= TileId.BFS_CUT && tile <= TileId.BFS_DIVE_WHIRLPOOL;
}

function addBiomeScenicFeatures(
  biome: MapZoneDef['biome'],
  width: number,
  height: number,
  rng: () => number,
  ground: TileIdValue[][],
  decor: TileIdValue[][],
  collision: boolean[][],
  reserved: Set<string>,
  lightSources: LightSource[]
): void {
  const canPlace = (x: number, y: number) =>
    x >= 2 &&
    y >= 2 &&
    x < width - 2 &&
    y < height - 2 &&
    !reserved.has(coordKey(x, y)) &&
    decor[y][x] === TileId.NONE &&
    !collision[y][x];

  // Add small scenic water pond, swamp pool, crystal pool or lava pool
  if (
    biome === 'town' ||
    biome === 'route' ||
    biome === 'cave' ||
    biome === 'volcano' ||
    biome === 'ice' ||
    biome === 'swamp' ||
    biome === 'area_zero'
  ) {
    const poolCount = biome === 'volcano' ? 3 : biome === 'swamp' ? 2 : 1;
    for (let p = 0; p < poolCount; p++) {
      const px = 3 + Math.floor(rng() * Math.max(1, width - 8));
      const py = 3 + Math.floor(rng() * Math.max(1, height - 7));
      const pw = 2 + Math.floor(rng() * 3);
      const ph = 2 + Math.floor(rng() * 2);
      const liquid =
        biome === 'volcano'
          ? TileId.LAVA
          : biome === 'swamp'
            ? TileId.SWAMP_WATER
            : TileId.WATER;
      for (let dy = 0; dy < ph; dy++) {
        for (let dx = 0; dx < pw; dx++) {
          const x = px + dx;
          const y = py + dy;
          if (!canPlace(x, y)) continue;
          ground[y][x] = liquid;
          collision[y][x] = true;
        }
      }
      if (biome === 'volcano') {
        lightSources.push({ x: px + pw / 2, y: py + ph / 2, color: '#FF6B35', radius: 48, intensity: 1.1 });
      } else if (biome === 'area_zero') {
        lightSources.push({ x: px + pw / 2, y: py + ph / 2, color: '#67E8F9', radius: 42, intensity: 0.9 });
      }
    }
  }

  // Scatter biome trees, rocks, pillars, palms, crystals, or bushes
  const obstacleTile =
    biome === 'forest'
      ? TileId.PINE_TREE
      : biome === 'swamp'
        ? TileId.SWAMP_TREE
        : biome === 'cave'
          ? TileId.ROCK
          : biome === 'ruins'
            ? TileId.RUINS_PILLAR
            : biome === 'canyon'
              ? TileId.CANYON_ROCK
              : biome === 'volcano'
                ? TileId.VOLCANO_ROCK
                : biome === 'ice'
                  ? TileId.ICE_PILLAR
                  : biome === 'ultra_space'
                    ? TileId.ULTRA_CRYSTAL
                    : biome === 'area_zero'
                      ? TileId.ZERO_CRYSTAL
                      : biome === 'island'
                        ? TileId.PALM_TREE
                        : biome === 'desert'
                          ? TileId.DESERT_CACTUS
                          : biome === 'city_metro'
                            ? TileId.METRO_PLANTER
                            : biome === 'league'
                              ? TileId.STATUE
                              : biome === 'indoor'
                                ? TileId.BUSH
                                : TileId.TREE;

  const density =
    biome === 'forest'
      ? 0.14
      : biome === 'cave' || biome === 'volcano'
        ? 0.09
        : biome === 'route' || biome === 'ice' || biome === 'island'
          ? 0.06
          : 0.03;

  const targetCount = Math.floor(width * height * density);
  for (let i = 0; i < targetCount; i++) {
    const x = 2 + Math.floor(rng() * (width - 4));
    const y = 2 + Math.floor(rng() * (height - 4));
    if (!canPlace(x, y)) continue;
    decor[y][x] = obstacleTile;
    collision[y][x] = true;
  }

  // Add wooden signposts in towns & routes
  if (biome === 'town' || biome === 'route' || biome === 'forest') {
    for (let i = 0; i < 2; i++) {
      const sx = 2 + Math.floor(rng() * (width - 4));
      const sy = 2 + Math.floor(rng() * (height - 4));
      if (canPlace(sx, sy)) {
        decor[sy][sx] = TileId.SIGN;
        collision[sy][sx] = true;
      }
    }
  }
}

function placeWildEncounterZones(
  zone: MapZoneDef,
  width: number,
  height: number,
  rng: () => number,
  ground: TileIdValue[][],
  decor: TileIdValue[][],
  collision: boolean[][],
  encounter: boolean[][],
  reserved: Set<string>
): void {
  const isGrassBiome =
    zone.biome === 'route' ||
    zone.biome === 'forest' ||
    zone.biome === 'town' ||
    zone.biome === 'island';

  if (isGrassBiome) {
    const patchCount = zone.biome === 'forest' ? 5 : zone.biome === 'route' ? 4 : 2;
    for (let p = 0; p < patchCount; p++) {
      const cx = 2 + Math.floor(rng() * Math.max(1, width - 6));
      const cy = 2 + Math.floor(rng() * Math.max(1, height - 6));
      const pw = 3 + Math.floor(rng() * 4);
      const ph = 2 + Math.floor(rng() * 3);
      for (let dy = 0; dy < ph; dy++) {
        for (let dx = 0; dx < pw; dx++) {
          const x = cx + dx;
          const y = cy + dy;
          if (x < 1 || y < 1 || x >= width - 1 || y >= height - 1) continue;
          if (reserved.has(coordKey(x, y)) || collision[y][x] || decor[y][x] !== TileId.NONE) continue;
          if (ground[y][x] === TileId.GRASS || ground[y][x] === TileId.GRASS_ALT || ground[y][x] === TileId.FLOWERS) {
            ground[y][x] = TileId.TALL_GRASS;
            encounter[y][x] = true;
          }
        }
      }
    }
  } else {
    // Cave / Volcano / Ice / Water: walkable encounter tiles scattered across open terrain
    for (let y = 2; y < height - 2; y++) {
      for (let x = 2; x < width - 2; x++) {
        if (collision[y][x] || decor[y][x] !== TileId.NONE || reserved.has(coordKey(x, y))) continue;
        if ((hashCoords(zone.layout_seed + 77, x, y) % 100) < 40) {
          encounter[y][x] = true;
        }
      }
    }
  }
}

function ensureConnectivity(
  width: number,
  height: number,
  spawnX: number,
  spawnY: number,
  targets: GridPoint[],
  ground: TileIdValue[][],
  decor: TileIdValue[][],
  collision: boolean[][],
  pathTile: TileIdValue
): void {
  const floodFill = (): Set<number> => {
    const visited = new Set<number>();
    const queue: number[] = [spawnY * width + spawnX];
    visited.add(spawnY * width + spawnX);
    let head = 0;
    const dirs = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ];
    while (head < queue.length) {
      const idx = queue[head++];
      const x = idx % width;
      const y = (idx - x) / width;
      for (const [dx, dy] of dirs) {
        const nx = x + dx;
        const ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
        if (collision[ny][nx]) continue;
        const nIdx = ny * width + nx;
        if (!visited.has(nIdx)) {
          visited.add(nIdx);
          queue.push(nIdx);
        }
      }
    }
    return visited;
  };

  let reachable = floodFill();

  for (const t of targets) {
    const tIdx = t.y * width + t.x;
    if (reachable.has(tIdx)) continue;

    // Find closest tile already in the reachable component
    let bestX = spawnX;
    let bestY = spawnY;
    let bestDist = Infinity;
    for (const rIdx of reachable) {
      const rx = rIdx % width;
      const ry = (rIdx - rx) / width;
      const dist = Math.abs(rx - t.x) + Math.abs(ry - t.y);
      if (dist < bestDist) {
        bestDist = dist;
        bestX = rx;
        bestY = ry;
      }
    }

    // Carve direct walkable connection from target to (bestX, bestY)
    let cx = t.x;
    let cy = t.y;
    while (cx !== bestX || cy !== bestY) {
      if (cx !== bestX) cx += cx < bestX ? 1 : -1;
      else if (cy !== bestY) cy += cy < bestY ? 1 : -1;

      if (collision[cy][cx]) {
        collision[cy][cx] = false;
        if (
          ground[cy][cx] === TileId.WATER ||
          ground[cy][cx] === TileId.DEEP_WATER ||
          ground[cy][cx] === TileId.SWAMP_WATER ||
          ground[cy][cx] === TileId.LAVA
        ) {
          ground[cy][cx] = TileId.BRIDGE;
        } else if (ground[cy][cx] !== TileId.TALL_GRASS) {
          ground[cy][cx] = pathTile;
        }
        if (
          decor[cy][cx] === TileId.CLIFF_WALL
        ) {
          decor[cy][cx] = TileId.CLIFF_STAIRS;
        } else if (
          decor[cy][cx] !== TileId.PORTAL_MAT &&
          decor[cy][cx] !== TileId.CLIFF_STAIRS &&
          decor[cy][cx] !== TileId.CHEST_RARE &&
          decor[cy][cx] !== TileId.CHEST_SUPPLY &&
          decor[cy][cx] !== TileId.SIGN &&
          !isBfsTile(decor[cy][cx]) &&
          !isDoorTile(decor[cy][cx])
        ) {
          decor[cy][cx] = TileId.NONE;
        }
      }
    }
    reachable = floodFill();
  }
}

// =============================================================================
// FAST BINARY-HEAP A* PATHFINDER (Mobile Tap-to-Move & PC Click-to-Walk)
// =============================================================================

interface AStarNode {
  x: number;
  y: number;
  g: number;
  f: number;
}

class MinHeap {
  private items: AStarNode[] = [];

  public get size(): number {
    return this.items.length;
  }

  public push(node: AStarNode): void {
    this.items.push(node);
    let idx = this.items.length - 1;
    while (idx > 0) {
      const parent = (idx - 1) >> 1;
      if (this.items[parent].f <= this.items[idx].f) break;
      const tmp = this.items[parent];
      this.items[parent] = this.items[idx];
      this.items[idx] = tmp;
      idx = parent;
    }
  }

  public pop(): AStarNode | undefined {
    const top = this.items[0];
    const last = this.items.pop();
    if (this.items.length > 0 && last) {
      this.items[0] = last;
      let idx = 0;
      const len = this.items.length;
      while (true) {
        const left = (idx << 1) + 1;
        const right = left + 1;
        let smallest = idx;
        if (left < len && this.items[left].f < this.items[smallest].f) smallest = left;
        if (right < len && this.items[right].f < this.items[smallest].f) smallest = right;
        if (smallest === idx) break;
        const tmp = this.items[idx];
        this.items[idx] = this.items[smallest];
        this.items[smallest] = tmp;
        idx = smallest;
      }
    }
    return top;
  }
}

/**
 * Fast 4-directional A* grid pathfinder for Mobile Tap-to-Move and PC Click-to-Walk.
 *
 * Accepts either a `boolean[][]` collision grid (`true` = blocked) or a `ZoneTilemap`.
 * Returns an ordered array of steps from the tile AFTER `(startX, startY)` up to the goal,
 * or `[]` when already at goal or no valid path exists.
 */
export function findGridPath(
  gridOrTilemap: boolean[][] | ZoneTilemap,
  startX: number,
  startY: number,
  goalX: number,
  goalY: number,
  options?: PathfinderOptions
): GridPoint[] {
  const collision = Array.isArray(gridOrTilemap) ? gridOrTilemap : gridOrTilemap.collision;
  const height = collision.length;
  const width = height > 0 ? collision[0].length : 0;
  if (width === 0 || height === 0) return [];

  const sx = Math.floor(startX);
  const sy = Math.floor(startY);
  let gx = Math.floor(goalX);
  let gy = Math.floor(goalY);

  if (sx < 0 || sy < 0 || sx >= width || sy >= height) return [];
  if (gx < 0 || gy < 0 || gx >= width || gy >= height) return [];
  if (sx === gx && sy === gy) return [];

  const extraBlocked = options?.extraBlocked;
  const isBlocked = (x: number, y: number): boolean => {
    if (x < 0 || y < 0 || x >= width || y >= height) return true;
    if (collision[y][x]) return true;
    if (extraBlocked && extraBlocked.has(coordKey(x, y))) return true;
    return false;
  };

  // If tapping a blocked NPC/obstacle with allowGoalBlocked, pick closest walkable neighbor
  if (isBlocked(gx, gy)) {
    if (!options?.allowGoalBlocked) return [];
    const neighbors: GridPoint[] = [
      { x: gx, y: gy + 1 },
      { x: gx, y: gy - 1 },
      { x: gx - 1, y: gy },
      { x: gx + 1, y: gy },
    ].filter((pt) => !isBlocked(pt.x, pt.y));
    if (neighbors.length === 0) return [];
    neighbors.sort(
      (a, b) =>
        Math.abs(a.x - sx) + Math.abs(a.y - sy) - (Math.abs(b.x - sx) + Math.abs(b.y - sy))
    );
    gx = neighbors[0].x;
    gy = neighbors[0].y;
    if (sx === gx && sy === gy) return [];
  }

  const maxNodes = options?.maxNodes ?? 4000;
  const total = width * height;
  const gScore = new Float32Array(total);
  gScore.fill(Infinity);
  const cameFrom = new Int32Array(total);
  cameFrom.fill(-1);
  const closed = new Uint8Array(total);

  const startIdx = sy * width + sx;
  const goalIdx = gy * width + gx;
  gScore[startIdx] = 0;

  const open = new MinHeap();
  open.push({ x: sx, y: sy, g: 0, f: Math.abs(gx - sx) + Math.abs(gy - sy) });

  const dirs = [
    [0, 1],
    [0, -1],
    [1, 0],
    [-1, 0],
  ];

  let expanded = 0;
  while (open.size > 0 && expanded < maxNodes) {
    const current = open.pop()!;
    const cIdx = current.y * width + current.x;
    if (closed[cIdx]) continue;
    closed[cIdx] = 1;
    expanded++;

    if (cIdx === goalIdx) {
      const path: GridPoint[] = [];
      let trace = goalIdx;
      while (trace !== startIdx && trace !== -1) {
        const tx = trace % width;
        const ty = (trace - tx) / width;
        path.push({ x: tx, y: ty });
        trace = cameFrom[trace];
      }
      path.reverse();
      return path;
    }

    for (const [dx, dy] of dirs) {
      const nx = current.x + dx;
      const ny = current.y + dy;
      if (isBlocked(nx, ny)) continue;
      if (!Array.isArray(gridOrTilemap)) {
        const dt = gridOrTilemap.decor[ny]?.[nx];
        if (dt === TileId.LEDGE_DOWN && ny <= current.y) continue;
        if (dt === TileId.LEDGE_LEFT && nx >= current.x) continue;
        if (dt === TileId.LEDGE_RIGHT && nx <= current.x) continue;
      }
      const nIdx = ny * width + nx;
      if (closed[nIdx]) continue;

      const tentativeG = current.g + 1;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = cIdx;
        gScore[nIdx] = tentativeG;
        // Slight cross-product tie-breaker prefers crisp straight corridors
        const h = Math.abs(gx - nx) + Math.abs(gy - ny);
        open.push({ x: nx, y: ny, g: tentativeG, f: tentativeG + h * 1.001 });
      }
    }
  }

  return [];
}

// =============================================================================
// HD-PIXEL TILEMAP LAYER RENDERER (Frustum-Culled, Animated, Y-Sorted)
// =============================================================================

const GROUND_CACHE_SCALE = 2;
const MAX_CACHED_ZONES = 6;
const staticGroundCache = new Map<string, HTMLCanvasElement>();

function isAnimatedGroundTile(tile: TileIdValue): boolean {
  return (
    tile === TileId.WATER ||
    tile === TileId.DEEP_WATER ||
    tile === TileId.SWAMP_WATER ||
    tile === TileId.TALL_GRASS ||
    tile === TileId.FLOWERS ||
    tile === TileId.LAVA ||
    tile === TileId.ULTRA_FLOOR ||
    tile === TileId.ZERO_FLOOR
  );
}

const TERRAIN_MASK_KEYS = [
  'grass',
  'tall_grass',
  'dirt_path',
  'stone_plaza',
  'sand',
  'snow',
  'water',
  'wood_bridge',
  'cave_floor',
  'volcano_floor',
  'lava',
  'ice_floor',
  'indoor_floor',
  'league_carpet',
  'swamp_water',
  'ruins_floor',
  'metro_road',
  'ultra_floor',
  'zero_floor',
] as const;

function computeLoadedTerrainMask(assets: PixelAssetManager | null): number {
  if (!assets) return 0;
  let mask = 0;
  for (let i = 0; i < TERRAIN_MASK_KEYS.length; i++) {
    if (assets.getTerrainTexture(TERRAIN_MASK_KEYS[i])) {
      mask |= 1 << i;
    }
  }
  return mask;
}

function drawTerrainSubtile(
  ctx: CanvasRenderingContext2D,
  tex: HTMLImageElement,
  sx: number,
  sy: number,
  col: number,
  row: number,
  w: number,
  h: number,
  offsetX = 0,
  offsetY = 0,
  seed = 0,
  pixelCrisp = false,
  allowVariantHash = true
): void {
  const tw = tex.naturalWidth || tex.width || 256;
  const th = tex.naturalHeight || tex.height || 256;
  const cellW = Math.max(16, Math.floor(tw / 4));
  const cellH = Math.max(16, Math.floor(th / 4));
  const hv = allowVariantHash ? hashCoords(seed, col, row) : 0;
  const subCol = allowVariantHash ? hv % 4 : ((col % 4) + 4) % 4;
  const subRow = allowVariantHash ? (hv >> 2) % 4 : ((row % 4) + 4) % 4;
  const srcX = Math.max(0, Math.min(tw - cellW, subCol * cellW + offsetX));
  const srcY = Math.max(0, Math.min(th - cellH, subRow * cellH + offsetY));
  const halfTexel = !pixelCrisp && cellW >= 32 ? 0.5 : 0;
  const prevSmooth = ctx.imageSmoothingEnabled;
  if (pixelCrisp || cellW <= 24) {
    ctx.imageSmoothingEnabled = false;
  } else {
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
  }
  ctx.drawImage(
    tex,
    srcX + halfTexel,
    srcY + halfTexel,
    cellW - halfTexel * 2,
    cellH - halfTexel * 2,
    sx,
    sy,
    w,
    h
  );
  ctx.imageSmoothingEnabled = prevSmooth;
}

function drawCenteredProp(
  ctx: CanvasRenderingContext2D,
  propImg: HTMLImageElement,
  sx: number,
  sy: number,
  targetW: number,
  targetH: number,
  swayPx = 0,
  shadowRx = 7.5,
  shadowRy = 2.8,
  anchorOffsetY = 14.5,
  pixelCrisp = false
): void {
  const natW = propImg.naturalWidth || propImg.width || targetW;
  const natH = propImg.naturalHeight || propImg.height || targetH;
  const isPixelNative = pixelCrisp || !ctx.imageSmoothingEnabled;
  // In pixel-crisp mode, prefer 1:1 native pixel dimensions when sprite already fits tile prop bounds
  const dw = isPixelNative && natW <= targetW + 6 && natH <= targetH + 6
    ? natW
    : Math.max(8, Math.round(natW * Math.min(targetW / Math.max(1, natW), targetH / Math.max(1, natH))));
  const dh = isPixelNative && natW <= targetW + 6 && natH <= targetH + 6
    ? natH
    : Math.max(8, Math.round(natH * Math.min(targetW / Math.max(1, natW), targetH / Math.max(1, natH))));
  const cx = sx + TILE_SIZE / 2;
  const dx = Math.round(cx - dw / 2 + (isPixelNative ? Math.round(swayPx) : swayPx));
  const dy = Math.round(sy + anchorOffsetY - dh);

  ctx.save();
  ctx.fillStyle = 'rgba(14, 20, 16, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, sy + anchorOffsetY - 0.5, shadowRx, shadowRy, 0, 0, Math.PI * 2);
  ctx.fill();
  const shouldSmooth = !pixelCrisp && ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = shouldSmooth;
  if (shouldSmooth && 'imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(propImg, dx, dy, dw, dh);
  ctx.restore();
}

export function clearTilemapGroundCache(): void {
  staticGroundCache.clear();
}

function isMeadowTile(t: TileIdValue | undefined): boolean {
  return t === TileId.GRASS || t === TileId.GRASS_ALT || t === TileId.TALL_GRASS || t === TileId.FLOWERS;
}

function getOrBakeStaticGround(tilemap: ZoneTilemap, assets: PixelAssetManager | null = null): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const terrainMask = computeLoadedTerrainMask(assets);
  const hasFlowersProp = assets?.getPropImage('flowers') ? 1 : 0;
  const hasTallGrassProp = assets?.getPropImage('tall_grass') ? 1 : 0;
  const assetRev = assets?.assetRevision ?? 0;
  const regKey = tilemap.region ?? 'kanto';
  const accentKey = tilemap.accentColor ?? '';
  const crisp = Boolean(assets?.isPixelCrisp);
  const cacheScale = GROUND_CACHE_SCALE;
  const key = `${tilemap.zoneId}:${regKey}:${accentKey}:${tilemap.seed}:${tilemap.width}x${tilemap.height}:r${assetRev}:c${cacheScale}:t${terrainMask}:p${hasFlowersProp}:g${hasTallGrassProp}`;
  const existing = staticGroundCache.get(key);
  if (existing) {
    // Refresh LRU order
    staticGroundCache.delete(key);
    staticGroundCache.set(key, existing);
    return existing;
  }

  const canvas = document.createElement('canvas');
  canvas.width = tilemap.width * TILE_SIZE * cacheScale;
  canvas.height = tilemap.height * TILE_SIZE * cacheScale;
  const bCtx = canvas.getContext('2d');
  if (!bCtx) return null;

  const regPalette = getRegionalPalette(tilemap.region);

  bCtx.save();
  bCtx.scale(cacheScale, cacheScale);
  if (crisp) {
    bCtx.imageSmoothingEnabled = false;
  }
  for (let row = 0; row < tilemap.height; row++) {
    const sy = row * TILE_SIZE;
    for (let col = 0; col < tilemap.width; col++) {
      const sx = col * TILE_SIZE;
      const tile = tilemap.ground[row][col];
      if (!isAnimatedGroundTile(tile)) {
        drawHdGroundTile(bCtx, tilemap, tile, sx, sy, col, row, 0, 0, assets);
      } else if (tile === TileId.TALL_GRASS && assets?.getPropImage('tall_grass')) {
        // Bake flat seamless grass base so live swaying 2-layer tufts can occlude feet cleanly
        drawHdGroundTile(bCtx, tilemap, TileId.GRASS, sx, sy, col, row, 0, 0, assets);
      }

      // Apply Regional Palette Tint & Crisp Pixel Micro-Details on meadow tiles
      if (isMeadowTile(tile)) {
        if (tilemap.region && tilemap.region !== 'kanto') {
          bCtx.fillStyle = regPalette.grassTintRgba;
          bCtx.fillRect(sx, sy, TILE_SIZE + 0.08, TILE_SIZE + 0.08);
        }
        const mh = hashCoords(tilemap.seed + 97, col, row);
        if ((mh & 7) === 0 && tile !== TileId.TALL_GRASS) {
          bCtx.fillStyle = regPalette.foliageAccentHex;
          bCtx.fillRect(sx + 3 + (mh % 9), sy + 4 + ((mh >> 4) % 8), 1, 1);
          bCtx.fillRect(sx + 4 + (mh % 9), sy + 3 + ((mh >> 4) % 8), 1, 1);
        }
      }

      // Organic grass-blade edge overhang where Dirt Path meets Meadow Grass
      if (tile === TileId.DIRT_PATH) {
        const edgeColor = regPalette.foliageAccentHex;
        const dh = hashCoords(tilemap.seed + 31, col, row);
        bCtx.fillStyle = '#3F8E35';
        if (row > 0 && isMeadowTile(tilemap.ground[row - 1]?.[col])) {
          bCtx.fillRect(sx + 2 + (dh % 6), sy, 2, 1);
          bCtx.fillStyle = edgeColor;
          bCtx.fillRect(sx + 8 + ((dh >> 3) % 5), sy, 1, 1);
        }
        if (col > 0 && isMeadowTile(tilemap.ground[row]?.[col - 1])) {
          bCtx.fillStyle = '#3F8E35';
          bCtx.fillRect(sx, sy + 3 + ((dh >> 2) % 8), 1, 2);
        }
        if (col + 1 < tilemap.width && isMeadowTile(tilemap.ground[row]?.[col + 1])) {
          bCtx.fillStyle = '#3F8E35';
          bCtx.fillRect(sx + 15, sy + 4 + ((dh >> 5) % 8), 1, 2);
        }
      }

      if (row > 0) {
        const northDecor = tilemap.decor[row - 1][col];
        if (
          northDecor !== TileId.NONE &&
          northDecor !== TileId.PORTAL_MAT &&
          northDecor !== TileId.SIGN &&
          northDecor !== TileId.LAMP_POST &&
          northDecor !== TileId.METRO_LAMP &&
          tilemap.decor[row][col] === TileId.NONE
        ) {
          bCtx.fillStyle = 'rgba(12, 24, 38, 0.18)';
          bCtx.fillRect(sx, sy, TILE_SIZE + 0.08, 3);
          bCtx.fillStyle = 'rgba(12, 24, 38, 0.08)';
          bCtx.fillRect(sx, sy + 3, TILE_SIZE + 0.08, 2);
        }
      }
    }
  }
  bCtx.restore();

  if (staticGroundCache.size >= MAX_CACHED_ZONES) {
    const oldest = staticGroundCache.keys().next().value;
    if (oldest) staticGroundCache.delete(oldest);
  }
  staticGroundCache.set(key, canvas);
  return canvas;
}

/**
 * Render ground tiles with 4-bit cardinal Auto-Tiling (smooth path borders,
 * animated water shorelines with foam, sunlit meadow grass, cast ambient-occlusion
 * shadows, swaying tall grass/flowers, and glowing portal chevrons).
 * Uses a 2x HD Offscreen static ground cache for high FPS across PC & Mobile.
 */
export function renderTilemapGround(
  ctx: CanvasRenderingContext2D,
  tilemap: ZoneTilemap,
  assets: PixelAssetManager | null,
  cameraX: number,
  cameraY: number,
  viewW: number,
  viewH: number,
  timeMs: number
): void {
  const startCol = Math.max(0, Math.floor(cameraX / TILE_SIZE));
  const endCol = Math.min(tilemap.width - 1, Math.ceil((cameraX + viewW) / TILE_SIZE));
  const startRow = Math.max(0, Math.floor(cameraY / TILE_SIZE));
  const endRow = Math.min(tilemap.height - 1, Math.ceil((cameraY + viewH) / TILE_SIZE));

  const animFrame = Math.floor(timeMs / 220) % 4;
  const hasExplicitTileMap = Boolean(
    assets?.manifest?.tileMap && Object.keys(assets.manifest.tileMap).length > 0
  );

  // Fast blit static ground layer from Offscreen cache (2x crisp HD-Pixel detail with smoothing disabled)
  const crisp = Boolean(assets?.isPixelCrisp);
  const cacheScale = GROUND_CACHE_SCALE;
  const baked = !hasExplicitTileMap ? getOrBakeStaticGround(tilemap, assets) : null;
  if (baked) {
    const srcX = Math.max(0, startCol * TILE_SIZE);
    const srcY = Math.max(0, startRow * TILE_SIZE);
    const srcW = Math.max(TILE_SIZE, (endCol - startCol + 1) * TILE_SIZE);
    const srcH = Math.max(TILE_SIZE, (endRow - startRow + 1) * TILE_SIZE);
    if (crisp) {
      ctx.imageSmoothingEnabled = false;
    }
    ctx.drawImage(
      baked,
      srcX * cacheScale,
      srcY * cacheScale,
      srcW * cacheScale,
      srcH * cacheScale,
      srcX - cameraX,
      srcY - cameraY,
      srcW,
      srcH
    );
  }

  for (let row = startRow; row <= endRow; row++) {
    const sy = row * TILE_SIZE - cameraY;
    for (let col = startCol; col <= endCol; col++) {
      const sx = col * TILE_SIZE - cameraX;
      const tile = tilemap.ground[row][col];

      if (baked) {
        if (isAnimatedGroundTile(tile)) {
          if (tile === TileId.TALL_GRASS && assets?.getPropImage('tall_grass')) {
            // Draw grass contact shadow in ground layer; swaying blade canopy renders Y-sorted in entity pass!
            ctx.fillStyle = 'rgba(20, 48, 20, 0.20)';
            ctx.fillRect(sx + 2, sy + 12, 12, 3);
          } else {
            drawHdGroundTile(ctx, tilemap, tile, sx, sy, col, row, animFrame, timeMs, assets);
          }
        }
      } else {
        const tileMapped = Boolean(
          assets?.manifest?.tileMap && assets.manifest.tileMap[String(tile)] !== undefined
        );
        const rect = tileMapped ? (assets?.getTileRect(tile) ?? null) : null;
        if (rect && !isAnimatedGroundTile(tile)) {
          ctx.drawImage(
            rect.image,
            rect.sx,
            rect.sy,
            rect.sw,
            rect.sh,
            sx,
            sy,
            TILE_SIZE + 0.08,
            TILE_SIZE + 0.08
          );
        } else {
          drawHdGroundTile(ctx, tilemap, tile, sx, sy, col, row, animFrame, timeMs, assets);
        }

        // Subtle cast ambient-occlusion shadow directly south of trees, walls & buildings
        if (row > 0) {
          const northDecor = tilemap.decor[row - 1][col];
          if (
            northDecor !== TileId.NONE &&
            northDecor !== TileId.PORTAL_MAT &&
            northDecor !== TileId.SIGN &&
            northDecor !== TileId.LAMP_POST &&
            northDecor !== TileId.METRO_LAMP &&
            tilemap.decor[row][col] === TileId.NONE
          ) {
            ctx.fillStyle = 'rgba(12, 24, 38, 0.16)';
            ctx.fillRect(sx, sy, TILE_SIZE + 0.08, 3.5);
            ctx.fillStyle = 'rgba(12, 24, 38, 0.07)';
            ctx.fillRect(sx, sy + 3.5, TILE_SIZE + 0.08, 2);
          }
        }
      }

      // Glowing portal directional travel mat
      if (tilemap.decor[row][col] === TileId.PORTAL_MAT) {
        drawPortalMat(ctx, sx, sy, col, row, tilemap, timeMs, assets);
      }
    }
  }
}

/**
 * Render multi-tile composite landmark buildings (PokéCenter, PokéMart, Gym, Kanto Houses),
 * lush overlapping 2.5D trees, BFS obstacles, and dynamic entities in strict Y-sorted order.
 */
export function renderTilemapDecorAndEntities(
  ctx: CanvasRenderingContext2D,
  tilemap: ZoneTilemap,
  assets: PixelAssetManager | null,
  cameraX: number,
  cameraY: number,
  viewW: number,
  viewH: number,
  timeMs: number,
  dynamicEntities: YSortedRenderItem[]
): void {
  const startCol = Math.max(0, Math.floor(cameraX / TILE_SIZE) - 2);
  const endCol = Math.min(tilemap.width - 1, Math.ceil((cameraX + viewW) / TILE_SIZE) + 2);
  const startRow = Math.max(0, Math.floor(cameraY / TILE_SIZE) - 2);
  const endRow = Math.min(tilemap.height - 1, Math.ceil((cameraY + viewH) / TILE_SIZE) + 2);

  const drawList: YSortedRenderItem[] = [...dynamicEntities];

  // Track cells owned by composite ZoneBuildings so we draw ONE cohesive architectural
  // landmark per building instead of disconnected repetitive 16x16 blocks!
  const buildingCells = new Set<string>();
  for (const b of tilemap.buildings) {
    for (let by = b.y; by < b.y + b.h; by++) {
      for (let bx = b.x; bx < b.x + b.w; bx++) {
        buildingCells.add(`${bx},${by}`);
      }
    }
    const bxPx = b.x * TILE_SIZE - cameraX;
    const byPx = b.y * TILE_SIZE - cameraY;
    const bwPx = b.w * TILE_SIZE;
    const bhPx = b.h * TILE_SIZE;
    if (bxPx + bwPx < -32 || byPx + bhPx < -32 || bxPx > viewW + 32 || byPx > viewH + 32) {
      continue;
    }
    drawList.push({
      sortY: (b.y + b.h) * TILE_SIZE,
      draw: (c) => drawCompositeBuilding(c, b, bxPx, byPx, bwPx, bhPx, timeMs, assets),
    });
  }

  for (let row = startRow; row <= endRow; row++) {
    const sy = row * TILE_SIZE - cameraY;
    const sortY = (row + 1) * TILE_SIZE;
    for (let col = startCol; col <= endCol; col++) {
      const groundTile = tilemap.ground[row][col];
      if (groundTile === TileId.TALL_GRASS) {
        const tallProp = assets?.getPropImage('tall_grass') ?? null;
        if (tallProp) {
          const sx = col * TILE_SIZE - cameraX;
          drawList.push({
            // Draw slightly after actor standing on `row` so grass blades cover ankles/boots,
            // while remaining behind actors standing one tile south (`row + 1`).
            sortY: sortY + 2,
            draw: (c) => {
              const isCrisp = Boolean(assets?.isPixelCrisp);
              const flipX = ((col * 17 + row * 31) & 1) === 1 ? -1 : 1;
              c.save();
              c.imageSmoothingEnabled = !isCrisp;
              if (isCrisp) {
                const swayPx = Math.round(Math.sin(timeMs * 0.0032 + col * 0.75 + row * 0.45));
                c.translate(Math.round(sx + 8 + swayPx), Math.round(sy + 16));
                c.scale(flipX, 1);
                c.drawImage(tallProp, -8, -16, 16, 16);
              } else {
                const sway = Math.sin(timeMs * 0.0032 + col * 0.75 + row * 0.45) * 0.085;
                const jitterX = (((col * 13 + row * 7) % 3) - 1) * 0.5;
                c.translate(sx + 8 + jitterX, sy + 15.0);
                c.transform(1, 0, sway, 1, 0, 0);
                c.scale(flipX, 1);
                c.drawImage(tallProp, -8.5, -15.5, 17, 16);
              }
              c.restore();
            },
          });
        }
      }

      const tile = tilemap.decor[row][col];
      if (tile === TileId.NONE || tile === TileId.PORTAL_MAT) continue;
      if (buildingCells.has(`${col},${row}`) && isBuildingTile(tile)) continue;
      const sx = col * TILE_SIZE - cameraX;
      const accent = tilemap.accentColor;

      drawList.push({
        sortY,
        draw: (c) => drawHdDecorTile(c, tile, sx, sy, col, row, timeMs, accent, assets, tilemap.region),
      });
    }
  }

  const prevSmooth = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = !(assets?.isPixelCrisp ?? false);
  drawList.sort((a, b) => a.sortY - b.sortY);
  for (const item of drawList) {
    item.draw(ctx);
  }
  ctx.imageSmoothingEnabled = prevSmooth;
}

function isBuildingTile(tile: TileIdValue): boolean {
  return (
    tile === TileId.POKECENTER_ROOF ||
    tile === TileId.POKECENTER_WALL ||
    tile === TileId.POKECENTER_DOOR ||
    tile === TileId.POKEMART_ROOF ||
    tile === TileId.POKEMART_WALL ||
    tile === TileId.POKEMART_DOOR ||
    tile === TileId.GYM_ROOF ||
    tile === TileId.GYM_WALL ||
    tile === TileId.GYM_DOOR ||
    tile === TileId.HOUSE_ROOF ||
    tile === TileId.HOUSE_WALL ||
    tile === TileId.HOUSE_DOOR
  );
}

function isPathTile(t: TileIdValue | undefined): boolean {
  return t === TileId.DIRT_PATH || t === TileId.STONE_PATH || t === TileId.PLAZA_TILE;
}

function isMetroRoadTile(t: TileIdValue | undefined): boolean {
  return t === TileId.METRO_ROAD;
}

function isWaterTile(t: TileIdValue | undefined): boolean {
  return t === TileId.WATER || t === TileId.DEEP_WATER;
}

function getGroundNeighbor(tilemap: ZoneTilemap, col: number, row: number): TileIdValue | undefined {
  if (row < 0 || row >= tilemap.height || col < 0 || col >= tilemap.width) return undefined;
  return tilemap.ground[row][col];
}

function safeClip(ctx: CanvasRenderingContext2D): void {
  if (typeof ctx.clip === 'function') ctx.clip();
}

interface NeighborMask8 {
  n: boolean;
  s: boolean;
  w: boolean;
  e: boolean;
  nw: boolean;
  ne: boolean;
  sw: boolean;
  se: boolean;
}

function getNeighborMask8(
  tilemap: ZoneTilemap,
  col: number,
  row: number,
  matchFn: (t: TileIdValue | undefined) => boolean,
  oobMatches = false
): NeighborMask8 {
  const check = (c: number, r: number): boolean => {
    const t = getGroundNeighbor(tilemap, c, r);
    return t === undefined ? oobMatches : matchFn(t);
  };
  return {
    n: check(col, row - 1),
    s: check(col, row + 1),
    w: check(col - 1, row),
    e: check(col + 1, row),
    nw: check(col - 1, row - 1),
    ne: check(col + 1, row - 1),
    sw: check(col - 1, row + 1),
    se: check(col + 1, row + 1),
  };
}

/**
 * Trace a C1-smooth 8-neighbor rounded tile silhouette supporting:
 * - Outer convex rounded corners (`outerRadius`)
 * - Inner concave L-bend sweeps across adjacent tiles (`flare`) with exact 45deg C1 tangent match
 * - Organic edge wobble (`wobbleAmp`) on straight exposed edges
 * - Clean interior seam elimination (`joinOutset`) when used as stroke path
 */
function traceOrganicBlobPath(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  inset: number,
  mask: NeighborMask8,
  outerRadius: number,
  col: number,
  row: number,
  wobbleAmp = 0,
  joinOutset = 0
): void {
  const ex0 = sx;
  const ey0 = sy;
  const ex1 = sx + TILE_SIZE;
  const ey1 = sy + TILE_SIZE;

  const x0 = ex0 + (mask.w ? -joinOutset : inset);
  const y0 = ey0 + (mask.n ? -joinOutset : inset);
  const x1 = ex1 + (mask.e ? joinOutset + 0.08 : -inset);
  const y1 = ey1 + (mask.s ? joinOutset + 0.08 : -inset);

  const rw = Math.max(2, x1 - x0);
  const rh = Math.max(2, y1 - y0);
  const maxR = Math.max(0, Math.min(outerRadius, rw * 0.48, rh * 0.48));
  const flare = inset > 0 ? Math.min(4.2, Math.max(inset + 0.8, outerRadius * 0.68)) : 0;

  const rTL = !mask.n && !mask.w ? maxR : 0;
  const rTR = !mask.n && !mask.e ? maxR : 0;
  const rBR = !mask.s && !mask.e ? maxR : 0;
  const rBL = !mask.s && !mask.w ? maxR : 0;

  const fTL_H = !mask.n && mask.w && mask.nw ? flare : 0;
  const fTR_H = !mask.n && mask.e && mask.ne ? flare : 0;
  const fTR_V = mask.n && !mask.e && mask.ne ? flare : 0;
  const fBR_V = mask.s && !mask.e && mask.se ? flare : 0;
  const fBR_H = !mask.s && mask.e && mask.se ? flare : 0;
  const fBL_H = !mask.s && mask.w && mask.sw ? flare : 0;
  const fBL_V = mask.s && !mask.w && mask.sw ? flare : 0;
  const fTL_V = mask.n && !mask.w && mask.nw ? flare : 0;

  const wTop = !mask.n && wobbleAmp > 0 ? Math.sin(col * 2.7 + row * 1.9) * wobbleAmp : 0;
  const wBot = !mask.s && wobbleAmp > 0 ? Math.sin(col * 2.7 + (row + 1) * 1.9) * wobbleAmp : 0;
  const wLeft = !mask.w && wobbleAmp > 0 ? Math.cos(col * 2.1 + row * 3.1) * wobbleAmp : 0;
  const wRight = !mask.e && wobbleAmp > 0 ? Math.cos((col + 1) * 2.1 + row * 3.1) * wobbleAmp : 0;

  const topStartX = fTL_H > 0 ? ex0 + fTL_H : x0 + rTL;
  const topEndX = fTR_H > 0 ? ex1 - fTR_H : x1 - rTR;
  const rightStartY = fTR_V > 0 ? ey0 + fTR_V : y0 + rTR;
  const rightEndY = fBR_V > 0 ? ey1 - fBR_V : y1 - rBR;
  const botStartX = fBR_H > 0 ? ex1 - fBR_H : x1 - rBR;
  const botEndX = fBL_H > 0 ? ex0 + fBL_H : x0 + rBL;
  const leftStartY = fBL_V > 0 ? ey1 - fBL_V : y1 - rBL;
  const leftEndY = fTL_V > 0 ? ey0 + fTL_V : y0 + rTL;

  ctx.beginPath();
  // Start at top-left after corner transition
  if (fTL_H > 0) {
    ctx.moveTo(x0, ey0);
    if (joinOutset > 0) ctx.lineTo(ex0, ey0);
    ctx.quadraticCurveTo(ex0 + inset, ey0 + inset, topStartX, y0);
  } else {
    ctx.moveTo(topStartX, y0);
  }

  // Top edge
  if (wTop !== 0 && topEndX - topStartX > 3.5) {
    ctx.quadraticCurveTo((topStartX + topEndX) * 0.5, y0 + wTop, topEndX, y0);
  } else {
    ctx.lineTo(topEndX, y0);
  }

  // Top-right corner
  if (rTR > 0) {
    ctx.quadraticCurveTo(x1, y0, x1, rightStartY);
  } else if (fTR_H > 0) {
    ctx.quadraticCurveTo(ex1 - inset, ey0 + inset, ex1, ey0);
    if (joinOutset > 0) ctx.lineTo(x1, ey0);
    ctx.lineTo(x1, rightStartY);
  } else if (fTR_V > 0) {
    ctx.lineTo(x1, ey0);
    if (joinOutset > 0) ctx.lineTo(ex1, ey0);
    ctx.quadraticCurveTo(ex1 - inset, ey0 + inset, x1, rightStartY);
  } else {
    ctx.lineTo(x1, rightStartY);
  }

  // Right edge
  if (wRight !== 0 && rightEndY - rightStartY > 3.5) {
    ctx.quadraticCurveTo(x1 + wRight, (rightStartY + rightEndY) * 0.5, x1, rightEndY);
  } else {
    ctx.lineTo(x1, rightEndY);
  }

  // Bottom-right corner
  if (rBR > 0) {
    ctx.quadraticCurveTo(x1, y1, botStartX, y1);
  } else if (fBR_V > 0) {
    ctx.quadraticCurveTo(ex1 - inset, ey1 - inset, ex1, ey1);
    if (joinOutset > 0) ctx.lineTo(ex1, y1);
    ctx.lineTo(botStartX, y1);
  } else if (fBR_H > 0) {
    ctx.lineTo(ex1, y1);
    if (joinOutset > 0) ctx.lineTo(ex1, ey1);
    ctx.quadraticCurveTo(ex1 - inset, ey1 - inset, botStartX, y1);
  } else {
    ctx.lineTo(botStartX, y1);
  }

  // Bottom edge
  if (wBot !== 0 && botStartX - botEndX > 3.5) {
    ctx.quadraticCurveTo((botStartX + botEndX) * 0.5, y1 + wBot, botEndX, y1);
  } else {
    ctx.lineTo(botEndX, y1);
  }

  // Bottom-left corner
  if (rBL > 0) {
    ctx.quadraticCurveTo(x0, y1, x0, leftStartY);
  } else if (fBL_H > 0) {
    ctx.quadraticCurveTo(ex0 + inset, ey1 - inset, ex0, ey1);
    if (joinOutset > 0) ctx.lineTo(x0, ey1);
    ctx.lineTo(x0, leftStartY);
  } else if (fBL_V > 0) {
    ctx.lineTo(x0, y1);
    if (joinOutset > 0) ctx.lineTo(ex0, ey1);
    ctx.quadraticCurveTo(ex0 + inset, ey1 - inset, x0, leftStartY);
  } else {
    ctx.lineTo(x0, leftStartY);
  }

  // Left edge
  if (wLeft !== 0 && leftStartY - leftEndY > 3.5) {
    ctx.quadraticCurveTo(x0 + wLeft, (leftStartY + leftEndY) * 0.5, x0, leftEndY);
  } else {
    ctx.lineTo(x0, leftEndY);
  }

  // Close back to top-left corner
  if (rTL > 0) {
    ctx.quadraticCurveTo(x0, y0, topStartX, y0);
  } else if (fTL_V > 0) {
    ctx.quadraticCurveTo(ex0 + inset, ey0 + inset, ex0, ey0);
    if (joinOutset > 0) ctx.lineTo(ex0, y0);
  } else if (fTL_H > 0) {
    if (joinOutset > 0) ctx.lineTo(x0, ey0);
  }

  ctx.closePath();
}

function getTerrainLayerPriority(t: TileIdValue): number {
  switch (t) {
    case TileId.CAVE_FLOOR:
    case TileId.VOLCANO_FLOOR:
    case TileId.ICE_FLOOR:
    case TileId.INDOOR_FLOOR:
      return 1;
    case TileId.GRASS:
    case TileId.GRASS_ALT:
    case TileId.FLOWERS:
    case TileId.TALL_GRASS:
    case TileId.RUINS_FLOOR:
      return 2;
    case TileId.SAND:
    case TileId.SNOW:
    case TileId.ZERO_FLOOR:
    case TileId.ULTRA_FLOOR:
    case TileId.LEAGUE_CARPET:
      return 3;
    default:
      return 2;
  }
}

/** Find the natural surrounding ground tile beneath a rounded path, fluid pool, or layered patch. */
function resolveSurroundingBaseTile(
  tilemap: ZoneTilemap,
  col: number,
  row: number,
  excludeFn: (t: TileIdValue | undefined) => boolean
): TileIdValue {
  const offsets: Array<[number, number]> = [
    [0, -1], [0, 1], [-1, 0], [1, 0],
    [-1, -1], [1, -1], [-1, 1], [1, 1],
  ];
  for (const [dc, dr] of offsets) {
    const n = getGroundNeighbor(tilemap, col + dc, row + dr);
    if (
      n !== undefined &&
      !excludeFn(n) &&
      !isWaterTile(n) &&
      n !== TileId.SWAMP_WATER &&
      n !== TileId.LAVA &&
      !isPathTile(n) &&
      !isMetroRoadTile(n) &&
      n !== TileId.BRIDGE
    ) {
      return n === TileId.TALL_GRASS || n === TileId.FLOWERS ? TileId.GRASS : n;
    }
  }
  const fallback = getBiomeBaseGround(tilemap.biome);
  if (fallback === TileId.WATER) return TileId.SAND;
  if (fallback === TileId.METRO_ROAD) return TileId.STONE_PATH;
  if (fallback === TileId.PLAZA_TILE) return TileId.INDOOR_FLOOR;
  if (fallback === TileId.DIRT_PATH) return TileId.GRASS_ALT;
  return fallback;
}

/** Draw a non-recursive full 16x16 terrain base (used inside rounded clips and underlays). */
function drawFlatBaseTerrain(
  ctx: CanvasRenderingContext2D,
  tilemap: ZoneTilemap,
  tile: TileIdValue,
  sx: number,
  sy: number,
  col: number,
  row: number,
  timeMs: number,
  assets: PixelAssetManager | null = null
): void {
  const h = hashCoords(tilemap.seed, col, row);
  const tileFill = TILE_SIZE + 0.08;
  const crisp = Boolean(assets?.isPixelCrisp);
  const grassTex = assets?.getTerrainTexture('grass') ?? null;

  switch (tile) {
    case TileId.GRASS:
    case TileId.GRASS_ALT:
    case TileId.FLOWERS:
    case TileId.TALL_GRASS: {
      if (grassTex) {
        drawTerrainSubtile(ctx, grassTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
        if (tile === TileId.GRASS_ALT) {
          ctx.fillStyle = 'rgba(42, 68, 30, 0.08)';
          ctx.fillRect(sx, sy, tileFill, tileFill);
        }
        return;
      }
      const subtleWave = Math.sin(col * 0.35 + row * 0.25);
      ctx.fillStyle = tile === TileId.GRASS_ALT ? '#699B4E' : subtleWave > 0.3 ? '#72A555' : '#6DA051';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      const gx = 2 + (h % 10);
      const gy = 3 + ((h >> 4) % 9);
      if ((h & 3) !== 0) {
        ctx.fillStyle = '#53823D';
        ctx.fillRect(sx + gx, sy + gy + 1.5, 3, 1.2);
        ctx.fillStyle = '#89BA65';
        ctx.fillRect(sx + gx + 0.4, sy + gy, 1.0, 2.0);
        ctx.fillRect(sx + gx + 2.0, sy + gy + 0.4, 1.0, 1.8);
      }
      if ((h & 7) === 1) {
        ctx.fillStyle = '#A4CF7B';
        ctx.fillRect(sx + ((h >> 8) % 12) + 1.5, sy + ((h >> 11) % 11) + 2, 1.2, 1.2);
      }
      return;
    }

    case TileId.SAND: {
      const sandTex = assets?.getTerrainTexture('sand') ?? null;
      if (sandTex) {
        drawTerrainSubtile(ctx, sandTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
        return;
      }
      ctx.fillStyle = '#F3DA9E';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      ctx.fillStyle = '#DFBC74';
      ctx.beginPath();
      ctx.arc(sx + 3 + (h % 10), sy + 4 + ((h >> 3) % 9), 1.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF3D4';
      ctx.fillRect(sx + 2 + ((h >> 7) % 10), sy + 3 + ((h >> 10) % 10), 2.5, 0.9);
      return;
    }

    case TileId.CAVE_FLOOR: {
      const caveTex = assets?.getTerrainTexture('cave_floor') ?? null;
      if (caveTex) {
        drawTerrainSubtile(ctx, caveTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
        return;
      }
      ctx.fillStyle = '#62584E';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      drawRoundRect(ctx, sx + 2 + (h % 9), sy + 2 + ((h >> 4) % 9), 3.6, 2.2, 0.8, '#4E453D');
      ctx.fillStyle = '#7D7165';
      ctx.fillRect(sx + 2 + ((h >> 8) % 10), sy + 2 + ((h >> 11) % 10), 2.2, 1.0);
      return;
    }

    case TileId.VOLCANO_FLOOR: {
      const volcTex = assets?.getTerrainTexture('volcano_floor') ?? null;
      if (volcTex) {
        drawTerrainSubtile(ctx, volcTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
        return;
      }
      ctx.fillStyle = '#3F3338';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      drawRoundRect(ctx, sx + 1.5 + (h % 9), sy + 2 + ((h >> 4) % 9), 4.5, 2.4, 0.9, '#2B2226');
      ctx.fillStyle = '#7C4842';
      ctx.fillRect(sx + 2 + ((h >> 7) % 10), sy + 2 + ((h >> 10) % 10), 2.4, 1.0);
      return;
    }

    case TileId.SNOW: {
      const snowTex = assets?.getTerrainTexture('snow') ?? null;
      if (snowTex) {
        drawTerrainSubtile(ctx, snowTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
        return;
      }
      ctx.fillStyle = '#EDF6FC';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      drawRoundRect(ctx, sx + 2 + (h % 9), sy + 3 + ((h >> 4) % 9), 4.0, 1.6, 0.8, '#CBE4F4');
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx + 2 + ((h >> 8) % 10), sy + 2 + ((h >> 11) % 10), 2.4, 1.1);
      return;
    }

    case TileId.ICE_FLOOR: {
      const iceTex = assets?.getTerrainTexture('ice_floor') ?? null;
      if (iceTex) {
        drawTerrainSubtile(ctx, iceTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
        return;
      }
      ctx.fillStyle = '#99DCF0';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.beginPath();
      ctx.moveTo(sx + 2, sy + 11);
      ctx.lineTo(sx + 10, sy + 2);
      ctx.lineTo(sx + 13, sy + 2);
      ctx.lineTo(sx + 5, sy + 11);
      ctx.closePath();
      ctx.fill();
      return;
    }

    case TileId.INDOOR_FLOOR: {
      const indoorTex = assets?.getTerrainTexture('indoor_floor') ?? null;
      if (indoorTex) {
        drawTerrainSubtile(ctx, indoorTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, false);
        return;
      }
      ctx.fillStyle = ((col + row) & 1) === 0 ? '#EAE3D5' : '#DFD6C5';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      ctx.strokeStyle = 'rgba(148, 138, 122, 0.18)';
      ctx.lineWidth = 0.5;
      drawRoundRectStroke(ctx, sx + 0.5, sy + 0.5, 15, 15, 2.2);
      return;
    }

    case TileId.LEAGUE_CARPET: {
      const carpetTex = assets?.getTerrainTexture('league_carpet') ?? null;
      if (carpetTex) {
        drawTerrainSubtile(ctx, carpetTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, false);
        return;
      }
      ctx.fillStyle = '#991B1B';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      drawRoundRect(ctx, sx + 1.5, sy + 1.5, 13, 13, 2.2, '#B91C1C');
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx, sy + 0.4, tileFill, 1.1);
      ctx.fillRect(sx, sy + 14.5, tileFill, 1.1);
      return;
    }

    case TileId.RUINS_FLOOR: {
      const ruinsTex = assets?.getTerrainTexture('ruins_floor') ?? null;
      if (ruinsTex) {
        drawTerrainSubtile(ctx, ruinsTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
        return;
      }
      ctx.fillStyle = '#57534E';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      drawRoundRect(ctx, sx + 0.8, sy + 0.8, 14.4, 14.4, 2.4, '#78716C', '#44403C', 0.6);
      if ((h % 5) === 0) {
        ctx.strokeStyle = 'rgba(167, 243, 208, 0.45)';
        ctx.lineWidth = 0.8;
        drawRoundRectStroke(ctx, sx + 4, sy + 4, 8, 8, 2);
      } else if ((h % 4) === 1) {
        drawRoundRect(ctx, sx + 1.6, sy + 10.2, 4.4, 3.2, 1.4, '#4D7C0F');
      }
      return;
    }

    case TileId.ULTRA_FLOOR: {
      const glow = 0.35 + 0.2 * Math.sin(timeMs * 0.003 + col * 0.7 + row * 0.5);
      const ultraTex = assets?.getTerrainTexture('ultra_floor') ?? null;
      if (ultraTex) {
        drawTerrainSubtile(ctx, ultraTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
        ctx.fillStyle = `rgba(217, 70, 239, ${(glow * 0.25).toFixed(3)})`;
        ctx.fillRect(sx, sy, tileFill, tileFill);
        return;
      }
      ctx.fillStyle = '#1E1B4B';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      drawRoundRect(ctx, sx + 0.8, sy + 0.8, 14.4, 14.4, 2.6, '#312E81', '#6D28D9', 0.65);
      ctx.fillStyle = `rgba(217, 70, 239, ${glow})`;
      ctx.beginPath();
      ctx.moveTo(sx + 8, sy + 3);
      ctx.lineTo(sx + 13, sy + 8);
      ctx.lineTo(sx + 8, sy + 13);
      ctx.lineTo(sx + 3, sy + 8);
      ctx.closePath();
      ctx.fill();
      return;
    }

    case TileId.ZERO_FLOOR: {
      const shimmer = 0.32 + 0.22 * Math.sin(timeMs * 0.0035 + col * 0.5 + row * 0.7);
      const zeroTex = assets?.getTerrainTexture('zero_floor') ?? null;
      if (zeroTex) {
        drawTerrainSubtile(ctx, zeroTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
        ctx.fillStyle = `rgba(34, 211, 238, ${(shimmer * 0.22).toFixed(3)})`;
        ctx.fillRect(sx, sy, tileFill, tileFill);
        return;
      }
      ctx.fillStyle = '#0F293A';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      drawRoundRect(ctx, sx + 0.8, sy + 0.8, 14.4, 14.4, 2.8, '#164E63', '#22D3EE', 0.55);
      drawRoundRect(ctx, sx + 5, sy + 5, 6, 6, 2.2, `rgba(103, 232, 249, ${shimmer})`);
      return;
    }

    case TileId.DIRT_PATH:
    case TileId.STONE_PATH:
    case TileId.PLAZA_TILE: {
      const texKey = tile === TileId.DIRT_PATH ? 'dirt_path' : 'stone_plaza';
      const tex = assets?.getTerrainTexture(texKey) ?? null;
      if (tex) {
        drawTerrainSubtile(ctx, tex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, tile === TileId.DIRT_PATH);
        return;
      }
      ctx.fillStyle = tile === TileId.DIRT_PATH ? '#D9BE8F' : '#DCD6C8';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      return;
    }

    default:
      if (grassTex) {
        drawTerrainSubtile(ctx, grassTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
      } else {
        ctx.fillStyle = '#6AC054';
        ctx.fillRect(sx, sy, tileFill, tileFill);
      }
  }
}

/** Draw an 8-neighbor rounded road/plaza/metro-road with inner concave corner fillets and continuous rim. */
function drawAutoTiledRoad(
  ctx: CanvasRenderingContext2D,
  tilemap: ZoneTilemap,
  tile: TileIdValue,
  sx: number,
  sy: number,
  col: number,
  row: number,
  timeMs: number,
  assets: PixelAssetManager | null
): void {
  const h = hashCoords(tilemap.seed, col, row);
  const tileFill = TILE_SIZE + 0.08;
  const isMetro = tile === TileId.METRO_ROAD;
  const isStone = tile === TileId.STONE_PATH || tile === TileId.PLAZA_TILE;
  const isDirt = tile === TileId.DIRT_PATH;
  const matchFn = isMetro ? isMetroRoadTile : isPathTile;
  const mask = getNeighborMask8(tilemap, col, row, matchFn, false);

  // Architecture uses clean crisp bevels; dirt trails use generous organic wobble & curves
  const inset = isDirt ? 1.7 : 1.1;
  const outerRadius = isDirt ? 6.0 : 3.3;
  const wobbleAmp = isDirt ? 0.72 : 0;

  const baseTile = resolveSurroundingBaseTile(tilemap, col, row, matchFn);
  drawFlatBaseTerrain(ctx, tilemap, baseTile, sx, sy, col, row, timeMs, assets);

  const rx = sx + (mask.w ? 0 : inset);
  const ry = sy + (mask.n ? 0 : inset);
  const rx2 = sx + TILE_SIZE - (mask.e ? -0.08 : inset);
  const ry2 = sy + TILE_SIZE - (mask.s ? -0.08 : inset);
  const rw = Math.max(2, rx2 - rx);
  const rh = Math.max(2, ry2 - ry);

  const texKey = isMetro ? 'metro_road' : isStone ? 'stone_plaza' : 'dirt_path';
  const roadTex = assets?.getTerrainTexture(texKey) ?? null;
  const rimStroke = isMetro
    ? 'rgba(148, 163, 184, 0.45)'
    : isStone
      ? 'rgba(90, 74, 54, 0.42)'
      : 'rgba(98, 72, 42, 0.44)';

  ctx.save();
  traceOrganicBlobPath(ctx, sx, sy, inset, mask, outerRadius, col, row, wobbleAmp, 0);
  safeClip(ctx);

  if (roadTex) {
    drawTerrainSubtile(ctx, roadTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, Boolean(assets?.isPixelCrisp), isDirt);
    if (tile === TileId.PLAZA_TILE) {
      ctx.fillStyle = 'rgba(255, 250, 238, 0.10)';
      ctx.fillRect(rx, ry, rw, rh);
    }
  } else if (isMetro) {
    ctx.fillStyle = '#334155';
    ctx.fillRect(sx, sy, tileFill, tileFill);
    drawRoundRect(ctx, sx + 0.6, sy + 0.6, 14.8, 14.8, 2.2, '#3E4C63');
    if ((col + row) % 2 === 0 && (h % 5) === 0) {
      drawRoundRect(ctx, sx + 5, sy + 7.2, 6, 1.6, 0.8, 'rgba(248, 250, 252, 0.42)');
    }
  } else {
    const baseFill = tile === TileId.PLAZA_TILE ? '#E4DFD3' : isStone ? '#DCD6C8' : '#D9BE8F';
    const rimFill = isStone ? '#B5ADA0' : '#B59460';
    const hiFill = isStone ? '#F3EFE6' : '#EBD6AE';
    ctx.fillStyle = baseFill;
    ctx.fillRect(sx, sy, tileFill, tileFill);
    if (isStone) {
      ctx.strokeStyle = 'rgba(120, 113, 108, 0.28)';
      ctx.lineWidth = 0.65;
      drawRoundRectStroke(ctx, sx + 1.5, sy + 1.5, 6.2, 5.8, 1.6);
      drawRoundRectStroke(ctx, sx + 8.6, sy + 1.5, 5.9, 5.8, 1.6);
      drawRoundRectStroke(ctx, sx + 1.5, sy + 8.4, 8.2, 6.1, 1.6);
      drawRoundRectStroke(ctx, sx + 10.6, sy + 8.4, 3.9, 6.1, 1.6);
      ctx.fillStyle = hiFill;
      ctx.fillRect(sx + 2.4, sy + 2.2, 3.8, 0.9);
      ctx.fillRect(sx + 9.4, sy + 2.2, 3.4, 0.9);
    } else {
      ctx.fillStyle = rimFill;
      ctx.beginPath();
      ctx.arc(sx + 3.5 + (h % 8), sy + 3.5 + ((h >> 4) % 8), 1.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = hiFill;
      ctx.beginPath();
      ctx.arc(sx + 4.5 + ((h >> 7) % 7), sy + 4.5 + ((h >> 10) % 7), 0.95, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Continuous curved border along exposed edges ONLY (avoid seam lines between matching neighbors)
  if (isMetro) {
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.42)';
    ctx.lineWidth = 2.0;
    traceOrganicBlobPath(ctx, sx, sy, inset, mask, outerRadius, col, row, wobbleAmp, 3);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(226, 232, 240, 0.36)';
    ctx.lineWidth = 0.85;
    traceOrganicBlobPath(ctx, sx, sy, inset + 0.65, mask, outerRadius, col, row, wobbleAmp, 3);
    ctx.stroke();
  } else {
    ctx.strokeStyle = rimStroke;
    ctx.lineWidth = isDirt ? 1.5 : 1.25;
    traceOrganicBlobPath(ctx, sx, sy, inset, mask, outerRadius, col, row, wobbleAmp, 3);
    ctx.stroke();
  }
  ctx.restore();

  // Subtle rounded grass tufts overhanging natural trails on grass biomes
  if (isDirt && (baseTile === TileId.GRASS || baseTile === TileId.GRASS_ALT)) {
    ctx.fillStyle = '#4E823D';
    if (!mask.n) drawRoundRect(ctx, sx + 2.4 + (h % 7), sy + 1.0, 2.8, 1.3, 0.6, '#4E823D');
    if (!mask.s) drawRoundRect(ctx, sx + 4 + ((h >> 3) % 7), sy + 13.8, 2.8, 1.3, 0.6, '#4E823D');
    if (!mask.w) drawRoundRect(ctx, sx + 1.0, sy + 3.2 + ((h >> 5) % 7), 1.3, 2.8, 0.6, '#4E823D');
    if (!mask.e) drawRoundRect(ctx, sx + 13.8, sy + 3.2 + ((h >> 6) % 7), 1.3, 2.8, 0.6, '#4E823D');
  }
}

/** Draw curved 8-neighbor rounded shorelines for WATER, DEEP_WATER, SWAMP_WATER, and LAVA pools. */
function drawRoundedFluidTile(
  ctx: CanvasRenderingContext2D,
  tilemap: ZoneTilemap,
  kind: 'water' | 'deep_water' | 'swamp' | 'lava',
  sx: number,
  sy: number,
  col: number,
  row: number,
  animFrame: number,
  timeMs: number,
  assets: PixelAssetManager | null
): void {
  const h = hashCoords(tilemap.seed, col, row);
  const tileFill = TILE_SIZE + 0.08;
  const isFluidWater = kind === 'water' || kind === 'deep_water';
  const matchFn = isFluidWater
    ? isWaterTile
    : kind === 'swamp'
      ? (t: TileIdValue | undefined) => t === TileId.SWAMP_WATER
      : (t: TileIdValue | undefined) => t === TileId.LAVA;

  const mask = getNeighborMask8(tilemap, col, row, matchFn, true);
  const hasExposedEdge = !mask.n || !mask.s || !mask.w || !mask.e;
  const inset = 1.7;
  const outerRadius = 6.2;
  const wobbleAmp = 0.85;

  const baseTile = resolveSurroundingBaseTile(tilemap, col, row, matchFn);
  if (hasExposedEdge || !mask.nw || !mask.ne || !mask.sw || !mask.se) {
    drawFlatBaseTerrain(ctx, tilemap, baseTile, sx, sy, col, row, timeMs, assets);
  }

  const rx = sx + (mask.w ? 0 : inset);
  const ry = sy + (mask.n ? 0 : inset);
  const rx2 = sx + TILE_SIZE - (mask.e ? -0.08 : inset);
  const ry2 = sy + TILE_SIZE - (mask.s ? -0.08 : inset);
  const rw = Math.max(2, rx2 - rx);
  const rh = Math.max(2, ry2 - ry);

  const rimColor = isFluidWater
    ? '#BFA36F'
    : kind === 'swamp'
      ? '#4E5D2B'
      : '#5C2418';
  const innerGlowColor = isFluidWater
    ? `rgba(224, 242, 254, ${(0.42 + 0.16 * Math.sin(timeMs * 0.0035 + col * 0.8 + row * 0.5)).toFixed(3)})`
    : kind === 'swamp'
      ? 'rgba(190, 242, 100, 0.28)'
      : `rgba(251, 146, 60, ${(0.48 + 0.24 * Math.sin(timeMs * 0.005 + col + row)).toFixed(3)})`;

  // 1. Clipped animated liquid body (C1 concave bends + organic exposed shores)
  ctx.save();
  if (hasExposedEdge) {
    traceOrganicBlobPath(ctx, sx, sy, inset, mask, outerRadius, col, row, wobbleAmp, 0);
    safeClip(ctx);
  }

  if (isFluidWater) {
    const crisp = Boolean(assets?.isPixelCrisp);
    const waterTex = assets?.getTerrainTexture('water') ?? null;
    if (waterTex) {
      drawTerrainSubtile(ctx, waterTex, sx, sy, col, row, tileFill, tileFill, animFrame * 2, 0, tilemap.seed, crisp, true);
    } else {
      ctx.fillStyle = '#2E8AE0';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      const shimmerX = ((col * 5 + animFrame * 3) % 10) + 1.5;
      drawRoundRect(ctx, sx + shimmerX, sy + 6.5, 4.8, 1.3, 0.65, 'rgba(186, 230, 253, 0.52)');
      drawRoundRect(ctx, sx + ((shimmerX + 6) % 11) + 1, sy + 11.2, 3.2, 1.1, 0.55, 'rgba(255, 255, 255, 0.45)');
    }

    // HD-2D Real-time Mirrored Shoreline / Tree / Building Wave Reflections
    const northDecor = row > 0 ? tilemap.decor[row - 1]?.[col] : undefined;
    const northDecor2 = row > 1 ? tilemap.decor[row - 2]?.[col] : undefined;
    const hasTallTreeNorth =
      northDecor === TileId.TREE ||
      northDecor === TileId.PINE_TREE ||
      northDecor === TileId.PALM_TREE ||
      northDecor === TileId.SWAMP_TREE ||
      northDecor2 === TileId.TREE ||
      northDecor2 === TileId.PINE_TREE;
    const hasNorthSolid =
      northDecor !== undefined &&
      northDecor !== TileId.NONE &&
      northDecor !== TileId.PORTAL_MAT;
    const wavePhase = timeMs * 0.0042 + col * 0.9 + row * 0.65;
    if (hasTallTreeNorth || hasNorthSolid) {
      const reflColor = hasTallTreeNorth ? 'rgba(18, 74, 48, 0.34)' : 'rgba(28, 42, 68, 0.28)';
      const bands = hasTallTreeNorth ? 4 : 3;
      ctx.fillStyle = reflColor;
      for (let b = 0; b < bands; b++) {
        const bw = Math.max(4, 12 - b * 2);
        const bx = Math.round(sx + (16 - bw) * 0.5 + Math.sin(wavePhase + b * 1.1) * 1.3);
        const by = sy + 1 + b * 3;
        ctx.fillRect(bx, by, bw, 2);
      }
    } else if (!mask.n) {
      // Soft shoreline sand/grass reflection + sunlit water crest
      const sShift = Math.round(Math.sin(wavePhase) * 1.2);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.28)';
      ctx.fillRect(sx + 2 + sShift, sy + 2, 11, 1);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.fillRect(sx + 4 - sShift, sy + 5, 7, 1);
    } else if (((col + row) & 1) === 0) {
      const shimmerShift = Math.round(Math.sin(wavePhase * 0.85) * 1.4);
      ctx.fillStyle = 'rgba(224, 242, 254, 0.22)';
      ctx.fillRect(sx + 4 + shimmerShift, sy + 7, 6, 1);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.30)';
      ctx.fillRect(sx + 6 + shimmerShift, sy + 7, 2, 1);
    }

    // Smooth rounded deep-water contour inside shallow water
    if (kind === 'deep_water') {
      const deepMask = getNeighborMask8(tilemap, col, row, (t) => t === TileId.DEEP_WATER, true);
      ctx.save();
      traceOrganicBlobPath(ctx, sx, sy, 1.2, deepMask, 5.2, col, row, 0.6, 0);
      ctx.fillStyle = waterTex ? 'rgba(14, 48, 96, 0.34)' : 'rgba(20, 62, 128, 0.52)';
      ctx.fill();
      ctx.restore();
    }
  } else if (kind === 'swamp') {
    const crisp = Boolean(assets?.isPixelCrisp);
    const swampTex = assets?.getTerrainTexture('swamp_water') ?? null;
    const wave = Math.sin(timeMs * 0.0025 + col * 0.8 + row * 0.5) * 1.1;
    if (swampTex) {
      drawTerrainSubtile(ctx, swampTex, sx, sy, col, row, tileFill, tileFill, animFrame * 2, 0, tilemap.seed, crisp, true);
      drawRoundRect(ctx, sx + 3 + wave * 0.5, sy + 6, 5.5, 1.2, 0.6, 'rgba(190, 242, 100, 0.18)');
    } else {
      ctx.fillStyle = '#365314';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      drawRoundRect(ctx, sx + 1, sy + 2, 14, 12, 4, '#4D7C0F');
      drawRoundRect(ctx, sx + 3 + wave * 0.5, sy + 5, 6, 1.4, 0.7, 'rgba(190, 242, 100, 0.35)');
      if ((h & 3) === 0) {
        ctx.fillStyle = '#22C55E';
        ctx.beginPath();
        ctx.arc(sx + 9, sy + 10 + wave * 0.25, 3.0, 0.2, Math.PI * 1.85);
        ctx.lineTo(sx + 9, sy + 10 + wave * 0.25);
        ctx.closePath();
        ctx.fill();
      }
    }
  } else {
    const crisp = Boolean(assets?.isPixelCrisp);
    const pulse = 0.72 + 0.28 * Math.sin(timeMs * 0.0045 + col * 0.8 + row * 0.6);
    const lavaTex = assets?.getTerrainTexture('lava') ?? null;
    if (lavaTex) {
      drawTerrainSubtile(ctx, lavaTex, sx, sy, col, row, tileFill, tileFill, animFrame * 2, 0, tilemap.seed, crisp, true);
      ctx.fillStyle = `rgba(251, 146, 60, ${((pulse - 0.7) * 0.45).toFixed(3)})`;
      ctx.fillRect(sx, sy, tileFill, tileFill);
    } else {
      ctx.fillStyle = '#C92A2A';
      ctx.fillRect(sx, sy, tileFill, tileFill);
      const shift = (animFrame * 2.5) % 12;
      drawRoundRect(ctx, sx + ((1 + shift) % 10), sy + 3, 6.2, 3.2, 1.6, `rgba(249, 115, 22, ${pulse})`);
      drawRoundRect(ctx, sx + ((6 + shift) % 10), sy + 10, 6.0, 3.0, 1.5, `rgba(249, 115, 22, ${pulse})`);
      drawRoundRect(ctx, sx + ((2 + shift) % 10), sy + 3.8, 2.6, 1.3, 0.65, '#FEF08A');
    }
  }

  // 2. Unified shoreline foam + embankment strictly along exposed edges & C1 concave bends
  if (hasExposedEdge) {
    traceOrganicBlobPath(ctx, sx, sy, inset, mask, outerRadius, col, row, wobbleAmp, 3);
    ctx.strokeStyle = innerGlowColor;
    ctx.lineWidth = isFluidWater ? 4.4 : 4.2;
    ctx.stroke();

    ctx.strokeStyle = rimColor;
    ctx.lineWidth = 2.2;
    ctx.stroke();
  }
  ctx.restore();
}

/**
 * Render solid mixed-biome ground tiles (snow drifts on ice, ruins on stone, sand over grass,
 * crystal pads, etc.) with priority-layered 8-neighbor rounded corners so scattered tiles never look square.
 */
function drawLayeredTerrainTile(
  ctx: CanvasRenderingContext2D,
  tilemap: ZoneTilemap,
  tile: TileIdValue,
  sx: number,
  sy: number,
  col: number,
  row: number,
  timeMs: number,
  assets: PixelAssetManager | null,
  outerRadius: number,
  wobbleAmp: number
): void {
  const selfPrio = getTerrainLayerPriority(tile);
  const sameGroupFn = (other: TileIdValue | undefined): boolean => {
    if (other === undefined) return true;
    if (tile === TileId.GRASS || tile === TileId.GRASS_ALT || tile === TileId.FLOWERS || tile === TileId.TALL_GRASS) {
      return other === TileId.GRASS || other === TileId.GRASS_ALT || other === TileId.FLOWERS || other === TileId.TALL_GRASS;
    }
    if (other === tile) return true;
    // Lower-priority tiles stay continuous under higher-priority overlays (zero holes)
    return getTerrainLayerPriority(other) > selfPrio;
  };

  const mask = getNeighborMask8(tilemap, col, row, sameGroupFn, true);
  if (mask.n && mask.s && mask.w && mask.e && mask.nw && mask.ne && mask.sw && mask.se) {
    drawFlatBaseTerrain(ctx, tilemap, tile, sx, sy, col, row, timeMs, assets);
    return;
  }

  // Find lowest-priority adjacent tile to display smoothly beneath exposed rounded edges
  let underTile = resolveSurroundingBaseTile(tilemap, col, row, sameGroupFn);
  const offsets: Array<[number, number]> = [[0, -1], [0, 1], [-1, 0], [1, 0]];
  for (const [dc, dr] of offsets) {
    const nb = getGroundNeighbor(tilemap, col + dc, row + dr);
    if (nb !== undefined && getTerrainLayerPriority(nb) < selfPrio) {
      underTile = nb === TileId.TALL_GRASS || nb === TileId.FLOWERS ? TileId.GRASS : nb;
      break;
    }
  }
  drawFlatBaseTerrain(ctx, tilemap, underTile, sx, sy, col, row, timeMs, assets);

  const inset = tile === TileId.LEAGUE_CARPET ? 1.0 : 1.3;
  ctx.save();
  traceOrganicBlobPath(ctx, sx, sy, inset, mask, outerRadius, col, row, wobbleAmp, 0);
  safeClip(ctx);
  drawFlatBaseTerrain(ctx, tilemap, tile, sx, sy, col, row, timeMs, assets);

  // Soft edge contour for architectural carpet or crystal/snow drifts
  if (tile === TileId.LEAGUE_CARPET || tile === TileId.SNOW || tile === TileId.ZERO_FLOOR || tile === TileId.ULTRA_FLOOR) {
    ctx.strokeStyle =
      tile === TileId.LEAGUE_CARPET
        ? 'rgba(250, 204, 21, 0.72)'
        : tile === TileId.SNOW
          ? 'rgba(186, 230, 253, 0.65)'
          : tile === TileId.ZERO_FLOOR
            ? 'rgba(103, 232, 249, 0.55)'
            : 'rgba(217, 70, 239, 0.55)';
    ctx.lineWidth = 1.1;
    traceOrganicBlobPath(ctx, sx, sy, inset, mask, outerRadius, col, row, wobbleAmp, 3);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHdGroundTile(
  ctx: CanvasRenderingContext2D,
  tilemap: ZoneTilemap,
  tile: TileIdValue,
  sx: number,
  sy: number,
  col: number,
  row: number,
  animFrame: number,
  timeMs: number,
  assets: PixelAssetManager | null = null
): void {
  const h = hashCoords(tilemap.seed, col, row);
  const tileFill = TILE_SIZE + 0.08;
  const grassTex = assets?.getTerrainTexture('grass') ?? null;

  switch (tile) {
    case TileId.GRASS:
    case TileId.GRASS_ALT: {
      drawLayeredTerrainTile(ctx, tilemap, tile, sx, sy, col, row, timeMs, assets, 5.6, 0.65);
      break;
    }

    case TileId.TALL_GRASS: {
      const tallProp = assets?.getPropImage('tall_grass') ?? null;
      if (tallProp) {
        ctx.fillStyle = 'rgba(34, 54, 20, 0.16)';
        ctx.beginPath();
        ctx.ellipse(sx + 8, sy + 13.4, 6.6, 2.3, 0, 0, Math.PI * 2);
        ctx.fill();

        const swayShear = Math.sin(timeMs * 0.0032 + col * 0.75 + row * 0.45) * 0.085;
        const flipX = ((col * 17 + row * 31) & 1) === 1 ? -1 : 1;
        const jitterX = (((col * 13 + row * 7) % 3) - 1) * 0.5;
        ctx.save();
        ctx.translate(sx + 8 + jitterX, sy + 15.0);
        ctx.transform(1, 0, swayShear, 1, 0, 0);
        ctx.scale(flipX, 1);
        ctx.drawImage(tallProp, -9.6, -17.6, 19.2, 18.4);
        ctx.restore();
        break;
      }
      const tallTex = assets?.getTerrainTexture('tall_grass') ?? null;
      if (tallTex) {
        const swayShear = Math.sin(timeMs * 0.0032 + col * 0.7 + row * 0.4) * 0.075;
        drawFlatBaseTerrain(ctx, tilemap, TileId.GRASS, sx, sy, col, row, timeMs, assets);
        ctx.save();
        ctx.translate(sx + 8, sy + 15);
        ctx.transform(1, 0, swayShear, 1, 0, 0);
        drawRoundRect(ctx, -7.2, -14.2, 14.4, 14.4, 4.5, 'rgba(0,0,0,0)');
        safeClip(ctx);
        drawTerrainSubtile(ctx, tallTex, -8, -15, col, row, tileFill, tileFill);
        ctx.restore();
        break;
      }
      // Lush olive-emerald wild encounter meadow fallback with softly rounded clump base
      drawFlatBaseTerrain(ctx, tilemap, TileId.GRASS, sx, sy, col, row, timeMs, assets);
      drawRoundRect(ctx, sx + 0.8, sy + 2.2, 14.4, 13.0, 5.2, '#4A823C');
      drawRoundRect(ctx, sx + 1.2, sy + 10.6, 13.6, 4.4, 2.2, '#36682D');
      const sway = Math.sin(timeMs * 0.004 + col * 0.6 + row * 0.3) * 1.1;
      for (let i = 0; i < 4; i++) {
        const bx = sx + 1.8 + i * 3.7;
        ctx.beginPath();
        ctx.moveTo(bx, sy + 14);
        ctx.lineTo(bx + 1.4 + sway * 0.7, sy + 4);
        ctx.lineTo(bx + 2.8, sy + 14);
        ctx.closePath();
        ctx.fillStyle = '#255220';
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(bx + 0.6, sy + 13.5);
        ctx.lineTo(bx + 1.8 + sway, sy + 2.5);
        ctx.lineTo(bx + 2.9, sy + 13.5);
        ctx.closePath();
        ctx.fillStyle = '#6FA84F';
        ctx.fill();
        ctx.fillStyle = '#C6E799';
        ctx.fillRect(bx + 1.4 + sway, sy + 2.6, 1.0, 1.8);
      }
      break;
    }

    case TileId.FLOWERS: {
      const crisp = Boolean(assets?.isPixelCrisp);
      if (grassTex) {
        drawTerrainSubtile(ctx, grassTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, crisp, true);
      } else {
        drawFlatBaseTerrain(ctx, tilemap, TileId.GRASS, sx, sy, col, row, timeMs, assets);
      }
      const flowersProp = assets?.getPropImage('flowers') ?? null;
      const sway = Math.sin(timeMs * 0.0038 + col + row) * 0.55;
      if (flowersProp) {
        drawCenteredProp(ctx, flowersProp, sx, sy, 15, 14, sway, 5.2, 1.8, 13.8, crisp);
        break;
      }
      const palette =
        h % 3 === 0
          ? ['#F472B6', '#FBCFE8', '#FEF08A']
          : h % 3 === 1
            ? ['#FACC15', '#FEF08A', '#FB923C']
            : ['#60A5FA', '#DBEAFE', '#FEF08A'];
      const spots = [
        [4.5, 5.5],
        [11.2, 4.8],
        [8.0, 11.2],
      ];
      for (const [fx, fy] of spots) {
        ctx.fillStyle = '#387A2C';
        ctx.fillRect(sx + fx - 0.4, sy + fy + 1.2, 0.9, 2.8);
        ctx.fillStyle = palette[0];
        ctx.beginPath();
        ctx.arc(sx + fx + sway, sy + fy, 2.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette[1];
        ctx.beginPath();
        ctx.arc(sx + fx + sway - 0.5, sy + fy - 0.5, 1.0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = palette[2];
        ctx.beginPath();
        ctx.arc(sx + fx + sway, sy + fy, 0.75, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case TileId.DIRT_PATH:
    case TileId.STONE_PATH:
    case TileId.PLAZA_TILE:
    case TileId.METRO_ROAD: {
      drawAutoTiledRoad(ctx, tilemap, tile, sx, sy, col, row, timeMs, assets);
      break;
    }

    case TileId.WATER: {
      drawRoundedFluidTile(ctx, tilemap, 'water', sx, sy, col, row, animFrame, timeMs, assets);
      break;
    }

    case TileId.DEEP_WATER: {
      drawRoundedFluidTile(ctx, tilemap, 'deep_water', sx, sy, col, row, animFrame, timeMs, assets);
      break;
    }

    case TileId.SWAMP_WATER: {
      drawRoundedFluidTile(ctx, tilemap, 'swamp', sx, sy, col, row, animFrame, timeMs, assets);
      break;
    }

    case TileId.LAVA: {
      drawRoundedFluidTile(ctx, tilemap, 'lava', sx, sy, col, row, animFrame, timeMs, assets);
      break;
    }

    case TileId.SAND:
    case TileId.SNOW:
    case TileId.RUINS_FLOOR:
    case TileId.ULTRA_FLOOR:
    case TileId.ZERO_FLOOR: {
      drawLayeredTerrainTile(ctx, tilemap, tile, sx, sy, col, row, timeMs, assets, 5.8, 0.72);
      break;
    }

    case TileId.LEAGUE_CARPET: {
      drawLayeredTerrainTile(ctx, tilemap, tile, sx, sy, col, row, timeMs, assets, 3.2, 0);
      break;
    }

    case TileId.CAVE_FLOOR:
    case TileId.VOLCANO_FLOOR:
    case TileId.ICE_FLOOR:
    case TileId.INDOOR_FLOOR: {
      drawFlatBaseTerrain(ctx, tilemap, tile, sx, sy, col, row, timeMs, assets);
      break;
    }

    case TileId.BRIDGE: {
      const bridgeTex = assets?.getTerrainTexture('wood_bridge') ?? null;
      const bMask = getNeighborMask8(tilemap, col, row, (t) => t === TileId.BRIDGE, false);
      const bInset = 0.8;
      const rx = sx + (bMask.w ? 0 : bInset);
      const ry = sy + (bMask.n ? 0 : bInset);
      const rw = TILE_SIZE - (bMask.w ? 0 : bInset) - (bMask.e ? -0.08 : bInset);
      const rh = TILE_SIZE - (bMask.n ? 0 : bInset) - (bMask.s ? -0.08 : bInset);

      // Show water/riverbed underneath rounded bridge end-caps
      const hasWaterNeighbor =
        isWaterTile(getGroundNeighbor(tilemap, col - 1, row)) ||
        isWaterTile(getGroundNeighbor(tilemap, col + 1, row)) ||
        isWaterTile(getGroundNeighbor(tilemap, col, row - 1)) ||
        isWaterTile(getGroundNeighbor(tilemap, col, row + 1));
      if (!bMask.n || !bMask.s || !bMask.w || !bMask.e) {
        if (hasWaterNeighbor) {
          drawRoundedFluidTile(ctx, tilemap, 'water', sx, sy, col, row, animFrame, timeMs, assets);
        } else {
          const under = resolveSurroundingBaseTile(tilemap, col, row, (t) => t === TileId.BRIDGE);
          drawFlatBaseTerrain(ctx, tilemap, under, sx, sy, col, row, timeMs, assets);
        }
      }

      ctx.save();
      traceOrganicBlobPath(ctx, sx, sy, bInset, bMask, 3.2, col, row, 0, 0);
      safeClip(ctx);
      if (bridgeTex) {
        drawTerrainSubtile(ctx, bridgeTex, sx, sy, col, row, tileFill, tileFill, 0, 0, tilemap.seed, Boolean(assets?.isPixelCrisp), false);
      } else {
        ctx.fillStyle = '#7C4F28';
        ctx.fillRect(sx, sy, tileFill, tileFill);
        for (let py = 1; py < 16; py += 4) {
          drawRoundRect(ctx, sx + 1.2, sy + py, 13.6, 3.0, 1.0, '#A67244');
          ctx.fillStyle = '#C49160';
          ctx.fillRect(sx + 2, sy + py + 0.4, 12, 0.7);
        }
      }
      ctx.fillStyle = 'rgba(54, 34, 16, 0.72)';
      if (!bMask.w) ctx.fillRect(rx, ry, 1.4, rh);
      if (!bMask.e) ctx.fillRect(rx + rw - 1.4, ry, 1.4, rh);
      ctx.restore();
      break;
    }

    default:
      drawFlatBaseTerrain(ctx, tilemap, TileId.GRASS, sx, sy, col, row, timeMs, assets);
  }
}

function drawPortalMat(
  ctx: CanvasRenderingContext2D,
  sx: number,
  sy: number,
  col: number,
  row: number,
  tilemap: ZoneTilemap,
  timeMs: number,
  assets: PixelAssetManager | null = null
): void {
  const pulse = 0.5 + 0.35 * Math.sin(timeMs * 0.005);
  const cx = sx + 8;
  const cy = sy + 8;

  const portalProp = assets?.getPropImage('portal_mat') ?? null;
  if (portalProp) {
    const natW = portalProp.naturalWidth || portalProp.width || 16;
    const natH = portalProp.naturalHeight || portalProp.height || 16;
    const fit = Math.min(18 / Math.max(1, natW), 18 / Math.max(1, natH));
    const dw = Math.max(12, Math.round(natW * fit));
    const dh = Math.max(12, Math.round(natH * fit));
    ctx.save();
    if (typeof ctx.createRadialGradient === 'function') {
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 9.5);
      g.addColorStop(0, `rgba(125, 211, 252, ${Math.min(0.85, pulse)})`);
      g.addColorStop(0.7, `rgba(56, 189, 248, ${pulse * 0.4})`);
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 9.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.imageSmoothingEnabled = !(assets?.isPixelCrisp ?? false);
    ctx.drawImage(portalProp, cx - dw / 2, cy - dh / 2, dw, dh);
    ctx.restore();
  } else {
    // Multi-ring arcane stone runic travel pad fallback
    if (typeof ctx.createRadialGradient === 'function') {
      const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, 8.8);
      g.addColorStop(0, `rgba(125, 211, 252, ${Math.min(0.95, pulse + 0.15)})`);
      g.addColorStop(0.68, `rgba(56, 189, 248, ${pulse * 0.55})`);
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 8.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(30, 41, 59, 0.72)';
    ctx.beginPath();
    ctx.arc(cx, cy, 6.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(250, 204, 21, ${0.6 + pulse * 0.35})`;
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.strokeStyle = `rgba(125, 211, 252, ${0.5 + pulse * 0.4})`;
    ctx.lineWidth = 0.75;
    ctx.beginPath();
    ctx.arc(cx, cy, 4.4, timeMs * 0.002, timeMs * 0.002 + Math.PI * 1.5);
    ctx.stroke();
  }

  // Directional chevron pointing toward map exit
  let angle = 0;
  if (row === 0) angle = -Math.PI / 2;
  else if (row === tilemap.height - 1) angle = Math.PI / 2;
  else if (col === 0) angle = Math.PI;
  else if (col === tilemap.width - 1) angle = 0;
  else angle = -Math.PI / 2;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  const shift = Math.sin(timeMs * 0.007) * 1.3;
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.8;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(-2.5 + shift, -3.5);
  ctx.lineTo(1.5 + shift, 0);
  ctx.lineTo(-2.5 + shift, 3.5);
  ctx.stroke();
  ctx.strokeStyle = '#FEF08A';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-2.5 + shift, -3.5);
  ctx.lineTo(1.5 + shift, 0);
  ctx.lineTo(-2.5 + shift, 3.5);
  ctx.stroke();
  ctx.restore();
}

/**
 * Hand-crafted architectural 2.5D landmark buildings (PokéCenter, PokéMart, Gym, Kanto Houses/Lab)
 * rendered cohesively across their full multi-tile footprint with sloped roofs, roof overhangs,
 * Poké Ball emblems, glowing paned windows, awnings, and doorstep flowers!
 */
function resolveRegionalLandmarkKey(b: ZoneBuilding, assets: PixelAssetManager | null): string {
  if (b.zoneId === 'pallet_town' && b.kind === 'house' && assets?.getLandmarkImage('oak_lab')) {
    return 'oak_lab';
  }
  if (b.zoneId?.includes('tower') && b.kind === 'house' && assets?.getLandmarkImage('tower')) {
    return 'tower';
  }
  const reg = b.region ?? 'kanto';
  if (b.kind === 'house') {
    const variant =
      reg === 'johto' || reg === 'hisui'
        ? 'house_johto'
        : reg === 'alola' || reg === 'hoenn' || reg === 'sevii'
          ? 'house_tropical'
          : reg === 'sinnoh'
            ? 'house_sinnoh'
            : reg === 'unova' || reg === 'kalos' || reg === 'galar' || reg === 'paldea'
              ? 'house_modern'
              : 'house';
    if (assets?.getLandmarkImage(variant)) return variant;
  }
  if (b.kind === 'gym') {
    const variant =
      reg === 'johto' || reg === 'hisui'
        ? 'gym_johto'
        : reg === 'alola' || reg === 'hoenn' || reg === 'sevii'
          ? 'gym_tropical'
          : reg === 'unova' || reg === 'kalos' || reg === 'galar' || reg === 'paldea'
            ? 'gym_modern'
            : 'gym';
    if (assets?.getLandmarkImage(variant)) return variant;
  }
  return b.kind;
}

function drawCompositeBuilding(
  ctx: CanvasRenderingContext2D,
  b: ZoneBuilding,
  x: number,
  y: number,
  w: number,
  h: number,
  timeMs: number,
  assets: PixelAssetManager | null = null
): void {
  // Prefer transparent Landmark PNG (regional variant if available, falling back to core kind)
  const landmarkKey = resolveRegionalLandmarkKey(b, assets);
  const landmarkImg = assets?.getLandmarkImage(landmarkKey) ?? null;
  if (landmarkImg) {
    const natW = landmarkImg.naturalWidth || landmarkImg.width || w;
    const natH = landmarkImg.naturalHeight || landmarkImg.height || h;
    const aspect = natW / Math.max(1, natH);
    const isTallSpire = aspect < 0.72 || landmarkKey === 'tower';
    const drawW = isTallSpire ? Math.round(w * 0.88) : Math.round(w + 6);
    const drawH = Math.max(h, Math.round(drawW / Math.max(0.25, aspect)));
    const drawX = Math.round(x + (w - drawW) / 2);
    const drawY = Math.round(y + h - drawH);
    const doorCx = x + (b.doorX - b.x) * TILE_SIZE + TILE_SIZE / 2;
    const porchY = y + h;

    ctx.save();
    // Cobblestone foundation porch & warm stone doormat connecting seamlessly to road tiles
    const stoneTex = assets?.getTerrainTexture('stone_plaza') ?? null;
    if (stoneTex) {
      ctx.save();
      drawRoundRect(ctx, x - 3, porchY - 4, w + 6, 12, 4.5, 'rgba(0,0,0,0)');
      safeClip(ctx);
      drawTerrainSubtile(ctx, stoneTex, x - 3, porchY - 4, b.x, b.y + b.h, w + 6, 12, 0, 0, 0, Boolean(assets?.isPixelCrisp), false);
      ctx.restore();
    }
    drawRoundRect(ctx, doorCx - 9, porchY - 1, 18, 6, 2, 'rgba(218, 198, 162, 0.72)', 'rgba(72, 54, 34, 0.45)', 0.7);
    // Soft grounded shadow directly beneath building footprint
    drawRoundRect(ctx, drawX + 2, porchY - 5, drawW - 4, 8, 3.5, 'rgba(14, 20, 18, 0.30)');
    const prevSmooth = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = !(assets?.isPixelCrisp ?? false);
    if ('imageSmoothingQuality' in ctx && ctx.imageSmoothingEnabled) {
      ctx.imageSmoothingQuality = 'high';
    }
    ctx.drawImage(landmarkImg, drawX, drawY, drawW, drawH);
    ctx.imageSmoothingEnabled = prevSmooth;
    ctx.restore();
    return;
  }

  ctx.save();

  const roofH = Math.round(h * 0.52);
  const wallY = y + roofH - 3;
  const wallH = h - roofH + 3;
  const doorCenterX = x + (b.doorX - b.x) * TILE_SIZE + TILE_SIZE / 2;
  const doorW = 14;
  const doorH = Math.min(17, wallH - 3);
  const doorX = Math.max(x + 6, Math.min(x + w - doorW - 6, doorCenterX - doorW / 2));
  const doorY = y + h - doorH;

  // Ground ambient drop shadow around base
  ctx.fillStyle = 'rgba(12, 22, 38, 0.28)';
  drawRoundRect(ctx, x - 2, y + h - 4, w + 5, 7, 3, 'rgba(12, 22, 38, 0.28)');

  const reg = b.region ?? 'kanto';
  const isTropical = reg === 'alola' || reg === 'sevii' || reg === 'hoenn';
  const isTraditional = reg === 'johto' || reg === 'hisui';
  const isModern = reg === 'unova' || reg === 'kalos' || reg === 'galar' || reg === 'paldea';

  // --- WALL FACADE ---
  const wallBase =
    b.kind === 'gym'
      ? '#E2E8F0'
      : b.kind === 'pokecenter'
        ? '#FFF7ED'
        : b.kind === 'pokemart'
          ? '#F8FAFC'
          : isTropical
            ? '#FEF3C7'
            : isTraditional
              ? '#F5E8D0'
              : isModern
                ? '#E2E8F0'
                : '#FEFCE8';
  const wallBottom =
    b.kind === 'gym'
      ? '#94A3B8'
      : b.kind === 'pokecenter'
        ? '#E2D4C4'
        : isTraditional
          ? '#A88B68'
          : '#CBD5E1';

  drawRoundRect(ctx, x + 2, wallY, w - 4, wallH, 2.5, wallBase, '#1E293B', 1.1);
  // Stone foundation wainscot
  ctx.fillStyle = wallBottom;
  ctx.fillRect(x + 2.6, y + h - 4.5, w - 5.2, 4.0);
  // Eaves shadow directly beneath overhanging roof
  ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
  ctx.fillRect(x + 2.6, wallY, w - 5.2, 4.5);

  // --- SLOPED 2.5D ROOF ---
  const houseRoofMain = isTropical ? '#0D9488' : isTraditional ? '#475569' : isModern ? '#4F46E5' : '#C25B3E';
  const houseRoofLight = isTropical ? '#5EEAD4' : isTraditional ? '#94A3B8' : isModern ? '#818CF8' : '#E07A5F';
  const houseRoofDark = isTropical ? '#115E59' : isTraditional ? '#1E293B' : isModern ? '#312E81' : '#8C3B26';

  const roofMain =
    b.kind === 'pokecenter'
      ? '#DC2626'
      : b.kind === 'pokemart'
        ? '#2563EB'
        : b.kind === 'gym'
          ? b.accentColor || '#7C3AED'
          : houseRoofMain;
  const roofLight =
    b.kind === 'pokecenter'
      ? '#F87171'
      : b.kind === 'pokemart'
        ? '#60A5FA'
        : b.kind === 'gym'
          ? '#FDE047'
          : houseRoofLight;
  const roofDark =
    b.kind === 'pokecenter'
      ? '#991B1B'
      : b.kind === 'pokemart'
        ? '#1D4ED8'
        : b.kind === 'gym'
          ? '#1E293B'
          : houseRoofDark;

  // Sloped trapezoid roof silhouette overhanging 3px above & sides
  ctx.beginPath();
  ctx.moveTo(x + 6, y - 4);
  ctx.lineTo(x + w - 6, y - 4);
  ctx.lineTo(x + w + 2, wallY + 2);
  ctx.lineTo(x - 2, wallY + 2);
  ctx.closePath();
  ctx.fillStyle = roofMain;
  ctx.fill();
  ctx.strokeStyle = '#1E293B';
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Shingle / roof rib texture lines
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.16)';
  ctx.lineWidth = 0.7;
  for (let ry = y + 2; ry < wallY - 1; ry += 5) {
    ctx.beginPath();
    ctx.moveTo(x + 2, ry);
    ctx.lineTo(x + w - 2, ry);
    ctx.stroke();
  }
  // Roof upper sunlight ridge
  ctx.fillStyle = roofLight;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(x + 8, y - 2.5, w - 16, 3.2);
  ctx.globalAlpha = 1;
  // Roof fascia trim along bottom edge
  ctx.fillStyle = roofDark;
  ctx.fillRect(x - 1, wallY - 1.5, w + 2, 3.2);

  // --- LANDMARK EMBLEMS & SIGNS ---
  if (b.kind === 'pokecenter') {
    // Iconic Poké Ball emblem centered on roof peak!
    const pcx = x + w / 2;
    const pcy = y + roofH * 0.42;
    ctx.beginPath();
    ctx.arc(pcx, pcy, 7.5, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.strokeStyle = '#1E293B';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(pcx, pcy, 6.2, Math.PI, Math.PI * 2);
    ctx.fillStyle = '#EF4444';
    ctx.fill();
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(pcx - 6.8, pcy - 0.9, 13.6, 1.8);
    ctx.beginPath();
    ctx.arc(pcx, pcy, 2.3, 0, Math.PI * 2);
    ctx.fillStyle = '#FFFFFF';
    ctx.fill();
    ctx.stroke();
  } else if (b.kind === 'pokemart') {
    // Crisp blue MART roof sign plaque
    drawRoundRect(ctx, x + w / 2 - 15, y + 3, 30, 11, 2.5, '#EFF6FF', '#1E3A8A', 1.1);
    ctx.fillStyle = '#1D4ED8';
    ctx.font = '900 7px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('MART', x + w / 2, y + 8.8);
  } else if (b.kind === 'gym') {
    // Golden Gym League Emblem + Twin Pillars
    drawRoundRect(ctx, x + w / 2 - 14, y + 3, 28, 11, 2.5, '#1E293B', '#FACC15', 1.2);
    ctx.fillStyle = '#FEF08A';
    ctx.font = '900 7px "Be Vietnam Pro", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GYM', x + w / 2, y + 8.8);
    // Classical flanking pillars
    drawRoundRect(ctx, x + 5, wallY + 1, 5, wallH - 2, 1, '#F8FAFC', '#64748B', 0.8);
    drawRoundRect(ctx, x + w - 10, wallY + 1, 5, wallH - 2, 1, '#F8FAFC', '#64748B', 0.8);
  } else {
    // Cozy Kanto house chimney
    drawRoundRect(ctx, x + w - 15, y - 9, 7, 10, 1, '#9A3412', '#1E293B', 0.9);
    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(x + w - 16, y - 10, 9, 2.2);
  }

  // --- WARM LIT WINDOWS ON BOTH SIDES OF DOOR ---
  const winGlow = 0.88 + 0.12 * Math.sin(timeMs * 0.003 + b.x);
  const winPositions = [x + 7, x + w - 19];
  for (const wx of winPositions) {
    if (wx + 12 > doorX - 2 && wx < doorX + doorW + 2) continue;
    const wy = wallY + 6;
    drawRoundRect(ctx, wx, wy, 12, 10, 1.5, '#1E293B');
    ctx.fillStyle = b.kind === 'pokemart' ? '#BAE6FD' : `rgba(254, 240, 138, ${winGlow})`;
    ctx.fillRect(wx + 1.2, wy + 1.2, 9.6, 7.6);
    // Window cross muntins + glass specular reflection
    ctx.fillStyle = '#475569';
    ctx.fillRect(wx + 5.6, wy + 1.2, 0.9, 7.6);
    ctx.fillRect(wx + 1.2, wy + 4.7, 9.6, 0.9);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.fillRect(wx + 2.0, wy + 2.0, 2.2, 1.8);
    // Cute flower planter box below house windows
    if (b.kind === 'house' || b.kind === 'pokecenter') {
      drawRoundRect(ctx, wx - 0.5, wy + 10.2, 13, 3.2, 0.8, '#92400E', '#451A03', 0.5);
      ctx.fillStyle = '#22C55E';
      ctx.fillRect(wx + 0.8, wy + 9.2, 10.4, 1.8);
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(wx + 2.2, wy + 8.6, 1.8, 1.5);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(wx + 8.0, wy + 8.6, 1.8, 1.5);
    }
  }

  // --- ENTRANCE DOOR & AWNING ---
  drawRoundRect(ctx, doorX - 1, doorY - 1, doorW + 2, doorH + 1, 2, '#1E293B');
  if (b.kind === 'pokecenter' || b.kind === 'pokemart') {
    // Glowing automatic glass sliding doors
    ctx.fillStyle = b.kind === 'pokecenter' ? '#BAE6FD' : '#93C5FD';
    ctx.fillRect(doorX + 0.8, doorY + 0.8, doorW - 1.6, doorH - 1.2);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.fillRect(doorX + 1.8, doorY + 1.5, 3.2, doorH - 3.5);
    ctx.fillStyle = '#334155';
    ctx.fillRect(doorX + doorW / 2 - 0.4, doorY + 0.8, 0.9, doorH - 1.2);
  } else {
    // Rich paneled wooden / bronze door + gold handle
    ctx.fillStyle = b.kind === 'gym' ? '#92400E' : '#854D0E';
    ctx.fillRect(doorX + 0.8, doorY + 0.8, doorW - 1.6, doorH - 1.2);
    ctx.fillStyle = b.kind === 'gym' ? '#B45309' : '#A16207';
    ctx.fillRect(doorX + 2.2, doorY + 2.2, doorW - 4.4, doorH * 0.4);
    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(doorX + doorW - 3.2, doorY + doorH * 0.56, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // Welcoming stone doorstep mat
  drawRoundRect(ctx, doorX - 1, y + h - 0.8, doorW + 2, 2.8, 1, b.kind === 'pokecenter' ? '#EF4444' : '#CBD5E1', '#1E293B', 0.5);

  ctx.restore();
}

function drawHdDecorTile(
  ctx: CanvasRenderingContext2D,
  tile: TileIdValue,
  sx: number,
  sy: number,
  col: number,
  row: number,
  timeMs: number,
  accentColor: string,
  assets: PixelAssetManager | null,
  region?: MapZoneDef['region']
): void {
  const crisp = Boolean(assets?.isPixelCrisp);
  const regPalette = getRegionalPalette(region);
  // ONLY use custom tileset sheet if manifest explicitly maps TileId keys
  const hasExplicitTileMap = Boolean(
    assets?.manifest?.tileMap && assets.manifest.tileMap[String(tile)] !== undefined
  );
  const rect = hasExplicitTileMap ? (assets?.getTileRect(tile) ?? null) : null;
  if (rect && !isBfsTile(tile)) {
    ctx.drawImage(rect.image, rect.sx, rect.sy, rect.sw, rect.sh, sx, sy, TILE_SIZE, TILE_SIZE);
    return;
  }

  switch (tile) {
    case TileId.TREE:
    case TileId.PINE_TREE: {
      const isPine = tile === TileId.PINE_TREE;
      const sway = Math.sin(timeMs * 0.002 + col * 0.7 + row * 0.5) * 0.45;
      const treeProp = assets?.getPropImage(isPine ? 'pine_tree' : 'tree') ?? null;
      if (treeProp) {
        drawCenteredProp(
          ctx,
          treeProp,
          sx,
          sy,
          isPine ? 30 : 34,
          isPine ? 38 : 34,
          sway * 0.6,
          8.5,
          3.2,
          14.8,
          crisp
        );
        if (region && region !== 'kanto') {
          // Subtle regional foliage glints (autumn gold Johto, frost blue Sinnoh, sakura Kalos/Alola)
          const th = hashCoords(col * 31 + row * 17, col, row);
          if ((th & 3) !== 0) {
            ctx.fillStyle = regPalette.foliageAccentHex;
            ctx.globalAlpha = 0.65;
            ctx.fillRect(Math.round(sx + 4 + (th % 7) + sway), Math.round(sy - 8 + ((th >> 3) % 6)), 2, 2);
            ctx.fillRect(Math.round(sx + 8 + ((th >> 2) % 6) + sway), Math.round(sy - 4 + ((th >> 5) % 5)), 2, 1);
            ctx.globalAlpha = 1;
          }
        }
        break;
      }
      // Lush oversized 2.5D rounded Pokémon canopy fallback (22x26)
      const cx = sx + 8;

      // Soft elliptical ground shadow
      ctx.fillStyle = 'rgba(10, 24, 32, 0.30)';
      ctx.beginPath();
      ctx.ellipse(cx, sy + 14.2, 8.2, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Sturdy shaded wooden trunk
      drawRoundRect(ctx, cx - 2.6, sy + 7.5, 5.2, 7.2, 1.2, '#6E4427', '#2E1A0E', 0.75);
      ctx.fillStyle = '#8E5B37';
      ctx.fillRect(cx - 1.5, sy + 8.5, 1.5, 5.2);

      if (isPine) {
        // Layered evergreen pine tiers
        const tiers = [
          { y: sy + 9.5, hw: 8.8, h: 7.5, col: '#164E35', hi: '#22724D' },
          { y: sy + 4.0, hw: 7.4, h: 7.2, col: '#1E6644', hi: '#309062' },
          { y: sy - 1.5, hw: 5.4, h: 6.8, col: '#288256', hi: '#52B778' },
        ];
        for (const t of tiers) {
          ctx.beginPath();
          ctx.moveTo(cx + sway, t.y - t.h);
          ctx.lineTo(cx + t.hw + sway * 0.5, t.y);
          ctx.quadraticCurveTo(cx, t.y + 1.8, cx - t.hw + sway * 0.5, t.y);
          ctx.closePath();
          ctx.fillStyle = t.col;
          ctx.fill();
          ctx.strokeStyle = '#0D3020';
          ctx.lineWidth = 0.75;
          ctx.stroke();

          ctx.beginPath();
          ctx.moveTo(cx + sway, t.y - t.h + 1.0);
          ctx.lineTo(cx + t.hw * 0.55 + sway * 0.5, t.y - 1.5);
          ctx.lineTo(cx - t.hw * 0.35 + sway * 0.5, t.y - 1.8);
          ctx.closePath();
          ctx.fillStyle = t.hi;
          ctx.fill();
        }
      } else {
        // Iconic rounded Kanto broadleaf tree crown (3-tone cel-shaded foliage clusters)
        // Deep underside shadow blob
        ctx.fillStyle = '#18512A';
        ctx.beginPath();
        ctx.ellipse(cx + sway * 0.5, sy + 4.8, 9.6, 7.2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#0E331B';
        ctx.lineWidth = 0.85;
        ctx.stroke();

        // Main mid-green foliage puffs
        ctx.fillStyle = '#2B8340';
        ctx.beginPath();
        ctx.arc(cx - 4.2 + sway, sy + 2.6, 5.4, 0, Math.PI * 2);
        ctx.arc(cx + 4.2 + sway, sy + 2.6, 5.4, 0, Math.PI * 2);
        ctx.arc(cx + sway, sy - 1.5, 6.2, 0, Math.PI * 2);
        ctx.fill();

        // Sunlit warm emerald-lime top crown clusters
        ctx.fillStyle = '#53B753';
        ctx.beginPath();
        ctx.arc(cx - 2.6 + sway, sy - 0.6, 3.8, 0, Math.PI * 2);
        ctx.arc(cx + 2.4 + sway, sy - 1.2, 3.6, 0, Math.PI * 2);
        ctx.arc(cx + sway, sy - 3.6, 3.4, 0, Math.PI * 2);
        ctx.fill();

        // Bright sunlight specular leaf highlights
        ctx.fillStyle = '#8FE36B';
        ctx.beginPath();
        ctx.arc(cx - 1.4 + sway, sy - 3.8, 1.8, 0, Math.PI * 2);
        ctx.arc(cx + 2.2 + sway, sy - 2.8, 1.4, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case TileId.PALM_TREE: {
      const palmProp = assets?.getPropImage('palm_tree') ?? null;
      if (palmProp) {
        const sway = Math.sin(timeMs * 0.0022 + col * 0.6 + row * 0.5) * 0.55;
        drawCenteredProp(ctx, palmProp, sx, sy, 32, 36, sway, 7.2, 2.6, 14.8);
        break;
      }
      const cx = sx + 8;
      ctx.fillStyle = 'rgba(10, 24, 32, 0.25)';
      ctx.beginPath();
      ctx.ellipse(cx, sy + 14.5, 7, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      // Curved tropical palm trunk
      ctx.strokeStyle = '#8B5A2B';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(cx, sy + 14);
      ctx.quadraticCurveTo(cx - 2, sy + 6, cx + 1, sy - 1);
      ctx.stroke();
      // Sweeping palm fronds
      const frondAngles = [-2.5, -1.9, -1.1, -0.4, 0.3];
      for (const a of frondAngles) {
        ctx.strokeStyle = '#15803D';
        ctx.lineWidth = 2.8;
        ctx.beginPath();
        ctx.moveTo(cx + 1, sy - 1);
        ctx.quadraticCurveTo(cx + Math.cos(a) * 6, sy - 5 + Math.sin(a) * 3, cx + Math.cos(a) * 10, sy + 2 + Math.sin(a) * 4);
        ctx.stroke();
        ctx.strokeStyle = '#4ADE80';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      break;
    }

    case TileId.FENCE: {
      const fenceProp = assets?.getPropImage('fence') ?? null;
      if (fenceProp) {
        drawCenteredProp(ctx, fenceProp, sx, sy, 20, 12, 0, 7.6, 1.8, 14.2);
        break;
      }
      // Crisp wooden Kanto picket fence fallback
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      ctx.fillRect(sx, sy + 12.5, 16, 2.5);
      drawRoundRect(ctx, sx, sy + 5.5, 16, 2.6, 0.6, '#E2E8F0', '#475569', 0.6);
      drawRoundRect(ctx, sx, sy + 10.0, 16, 2.2, 0.6, '#CBD5E1', '#475569', 0.6);
      drawRoundRect(ctx, sx + 2, sy + 2.5, 3.2, 11.5, 0.8, '#FFFFFF', '#334155', 0.7);
      drawRoundRect(ctx, sx + 10.8, sy + 2.5, 3.2, 11.5, 0.8, '#FFFFFF', '#334155', 0.7);
      break;
    }

    case TileId.ROCK:
    case TileId.VOLCANO_ROCK:
    case TileId.CAVE_WALL: {
      const rockKey =
        tile === TileId.VOLCANO_ROCK
          ? 'volcano_rock'
          : tile === TileId.CAVE_WALL
            ? 'cave_wall'
            : 'rock';
      const rockProp = assets?.getPropImage(rockKey) ?? (tile !== TileId.ROCK ? assets?.getPropImage('rock') : null) ?? null;
      if (rockProp) {
        drawCenteredProp(ctx, rockProp, sx, sy, 19, 18, 0, 7.2, 2.4, 14.5);
        break;
      }
      const dark = tile === TileId.VOLCANO_ROCK ? '#241B1E' : '#3E3834';
      const main = tile === TileId.VOLCANO_ROCK ? '#533D42' : '#73685F';
      const hi = tile === TileId.VOLCANO_ROCK ? '#855E66' : '#A6998E';
      ctx.fillStyle = 'rgba(10, 16, 28, 0.28)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 14, 7.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, sx + 1, sy + 1.5, 14, 13, 4.2, main, dark, 1.0);
      drawRoundRect(ctx, sx + 2.8, sy + 2.8, 7.5, 4.2, 2, hi);
      break;
    }

    case TileId.ICE_PILLAR: {
      const iceProp = assets?.getPropImage('ice_pillar') ?? null;
      if (iceProp) {
        drawCenteredProp(ctx, iceProp, sx, sy, 18, 28, 0, 6.2, 2.2, 14.8);
        break;
      }
      drawRoundRect(ctx, sx + 2.5, sy - 3, 11, 18, 2.5, '#7DD3FC', '#0284C7', 1.0);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(sx + 4.2, sy - 1, 2.6, 13);
      break;
    }

    case TileId.INDOOR_WALL: {
      const wallProp = assets?.getPropImage('indoor_wall') ?? null;
      if (wallProp) {
        ctx.drawImage(wallProp, sx, sy, 16, 16);
        break;
      }
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(sx, sy, 16, 16);
      drawRoundRect(ctx, sx + 0.5, sy + 0.5, 15, 14.5, 1.2, '#334155', '#0F172A', 0.6);
      // Clean brushed metal / plaster molding trim
      ctx.fillStyle = '#64748B';
      ctx.fillRect(sx + 1, sy + 1, 14, 2.4);
      ctx.fillStyle = '#94A3B8';
      ctx.fillRect(sx + 1, sy + 1, 14, 0.9);
      ctx.fillStyle = '#1E293B';
      ctx.fillRect(sx + 1, sy + 12.8, 14, 1.8);
      break;
    }

    case TileId.LAMP_POST: {
      const lampProp = assets?.getPropImage('lamp_post') ?? null;
      if (lampProp) {
        drawCenteredProp(ctx, lampProp, sx, sy, 17, 28, 0, 5.2, 1.9, 14.8);
        break;
      }
      const cx = sx + 8;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.26)';
      ctx.beginPath();
      ctx.ellipse(cx, sy + 14.5, 4.5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, cx - 1.2, sy + 3.5, 2.4, 11, 0.6, '#334155', '#0F172A', 0.6);
      drawRoundRect(ctx, cx - 3.2, sy + 12.8, 6.4, 2.4, 0.8, '#1E293B');
      // Glowing Victorian lantern head
      drawRoundRect(ctx, cx - 3.2, sy - 1.5, 6.4, 5.5, 1.6, '#FEF08A', '#0F172A', 0.75);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 1.4, sy - 0.2, 2.8, 2.8);
      break;
    }

    case TileId.SIGN: {
      const signProp = assets?.getPropImage('sign') ?? null;
      if (signProp) {
        drawCenteredProp(ctx, signProp, sx, sy, 15, 20, 0, 4.8, 1.8, 14.6);
        break;
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.24)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 14.5, 4.5, 1.8, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, sx + 6.8, sy + 8.5, 2.4, 6.2, 0.6, '#6B4226', '#2D1A0E', 0.6);
      drawRoundRect(ctx, sx + 1.8, sy + 1.5, 12.4, 8.2, 1.8, '#D9A76A', '#4B2E16', 0.9);
      ctx.fillStyle = '#5C3A21';
      ctx.fillRect(sx + 3.8, sy + 4.0, 8.4, 1.1);
      ctx.fillRect(sx + 3.8, sy + 6.3, 6.2, 1.1);
      break;
    }

    case TileId.STATUE: {
      const statueProp = assets?.getPropImage('statue') ?? null;
      if (statueProp) {
        drawCenteredProp(ctx, statueProp, sx, sy, 17, 28, 0, 5.8, 2.2, 14.8);
        break;
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 14.5, 6, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, sx + 2.5, sy + 10, 11, 5, 1.2, '#64748B', '#1E293B', 0.8);
      drawRoundRect(ctx, sx + 4, sy + 1, 8, 10, 2.2, '#CBD5E1', '#334155', 0.8);
      ctx.fillStyle = '#FACC15';
      ctx.beginPath();
      ctx.arc(sx + 8, sy + 5.5, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case TileId.BUSH: {
      const bushProp = assets?.getPropImage('bush') ?? null;
      if (bushProp) {
        drawCenteredProp(ctx, bushProp, sx, sy, 19, 18, 0, 6.8, 2.4, 14.2);
        break;
      }
      ctx.fillStyle = 'rgba(10, 24, 32, 0.22)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 13.5, 6.5, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.arc(sx + 5.5, sy + 9.2, 4.4, 0, Math.PI * 2);
      ctx.arc(sx + 10.5, sy + 9.2, 4.4, 0, Math.PI * 2);
      ctx.arc(sx + 8, sy + 6.8, 4.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(sx + 7, sy + 6.0, 2.6, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    // Fallback individual building tiles (only if outside ZoneBuilding list)
    case TileId.POKECENTER_ROOF:
    case TileId.POKEMART_ROOF:
    case TileId.GYM_ROOF:
    case TileId.HOUSE_ROOF: {
      const roof =
        tile === TileId.POKECENTER_ROOF
          ? '#DC2626'
          : tile === TileId.POKEMART_ROOF
            ? '#2563EB'
            : tile === TileId.GYM_ROOF
              ? accentColor
              : '#C25B3E';
      drawRoundRect(ctx, sx, sy, 16, 16, 1.5, roof, '#1E293B', 0.8);
      break;
    }

    case TileId.POKECENTER_WALL:
    case TileId.POKEMART_WALL:
    case TileId.GYM_WALL:
    case TileId.HOUSE_WALL:
      ctx.fillStyle = '#F8FAFC';
      ctx.fillRect(sx, sy, 16, 16);
      drawRoundRect(ctx, sx + 3, sy + 3, 10, 8, 1.2, '#FEF08A', '#334155', 0.9);
      break;

    case TileId.POKECENTER_DOOR:
    case TileId.POKEMART_DOOR:
    case TileId.GYM_DOOR:
    case TileId.HOUSE_DOOR:
      ctx.fillStyle = '#E2E8F0';
      ctx.fillRect(sx, sy, 16, 16);
      drawRoundRect(ctx, sx + 3, sy + 2, 10, 14, 1.5, '#93C5FD', '#1E293B', 1.0);
      break;

    // 8 Buddy Field Skills (BFS-01..BFS-08) Obstacles
    case TileId.BFS_CUT: {
      const bfsProp = assets?.getPropImage('bfs_cut') ?? null;
      if (bfsProp) {
        const sway = Math.sin(timeMs * 0.003 + col + row) * 0.35;
        drawCenteredProp(ctx, bfsProp, sx, sy, 19, 19, sway, 6.5, 2.2, 14.2);
        break;
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 13.5, 6, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#166534';
      ctx.beginPath();
      ctx.arc(sx + 8, sy + 8, 6.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.arc(sx + 7.2, sy + 6.8, 3.8, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case TileId.BFS_ROCK_SMASH: {
      const bfsProp = assets?.getPropImage('bfs_rock_smash') ?? null;
      if (bfsProp) {
        drawCenteredProp(ctx, bfsProp, sx, sy, 18, 18, 0, 6.8, 2.4, 14.5);
        break;
      }
      drawRoundRect(ctx, sx + 2, sy + 3, 12, 11, 3.5, '#A8A29E', '#44403C', 1.0);
      ctx.strokeStyle = '#1C1917';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(sx + 7, sy + 4);
      ctx.lineTo(sx + 8.5, sy + 8.5);
      ctx.lineTo(sx + 11, sy + 9.5);
      ctx.moveTo(sx + 8, sy + 8);
      ctx.lineTo(sx + 5.5, sy + 10.5);
      ctx.stroke();
      break;
    }

    case TileId.BFS_STRENGTH: {
      const bfsProp = assets?.getPropImage('bfs_strength') ?? null;
      if (bfsProp) {
        drawCenteredProp(ctx, bfsProp, sx, sy, 19, 19, 0, 7.2, 2.5, 14.6);
        break;
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.3)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 14, 7, 2.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#64748B';
      ctx.beginPath();
      ctx.arc(sx + 8, sy + 8.5, 6.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1E293B';
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.fillStyle = '#CBD5E1';
      ctx.beginPath();
      ctx.arc(sx + 6.2, sy + 6.2, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case TileId.BFS_WATERFALL:
    case TileId.BFS_DIVE_WHIRLPOOL:
    case TileId.BFS_SURF_EDGE: {
      const key =
        tile === TileId.BFS_WATERFALL
          ? 'bfs_waterfall'
          : tile === TileId.BFS_DIVE_WHIRLPOOL
            ? 'bfs_whirlpool'
            : 'bfs_surf_edge';
      const bfsProp = assets?.getPropImage(key) ?? null;
      if (bfsProp) {
        const bob = Math.sin(timeMs * 0.005 + col + row) * 0.45;
        drawCenteredProp(ctx, bfsProp, sx, sy + bob * 0.6, 19, 19, 0, 6.5, 2.0, 14.6);
        break;
      }
      const f = Math.floor(timeMs / 140) % 4;
      drawRoundRect(ctx, sx + 1, sy + 1, 14, 14, 3, '#1D4ED8', '#0F172A', 0.8);
      ctx.fillStyle = '#93C5FD';
      ctx.fillRect(sx + 3, sy + ((f * 3) % 10) + 2, 10, 2.6);
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(sx + 5, sy + ((f * 3 + 5) % 10) + 2, 6, 1.8);
      break;
    }

    case TileId.BFS_FLASH:
    case TileId.BFS_FLY_PAD: {
      const key = tile === TileId.BFS_FLASH ? 'bfs_flash' : 'bfs_fly_pad';
      const bfsProp = assets?.getPropImage(key) ?? null;
      const pulse = 0.55 + 0.35 * Math.sin(timeMs * 0.007);
      if (bfsProp) {
        ctx.save();
        if (typeof ctx.createRadialGradient === 'function') {
          const g = ctx.createRadialGradient(sx + 8, sy + 8, 1, sx + 8, sy + 8, 9.5);
          g.addColorStop(0, `rgba(250, 204, 21, ${(pulse * 0.55).toFixed(3)})`);
          g.addColorStop(1, 'rgba(250, 204, 21, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(sx + 8, sy + 8, 9.5, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        drawCenteredProp(ctx, bfsProp, sx, sy, 18, 19, 0, 6.2, 2.0, 14.6);
        break;
      }
      ctx.fillStyle = `rgba(250, 204, 21, ${pulse})`;
      ctx.beginPath();
      ctx.arc(sx + 8, sy + 8, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.arc(sx + 8, sy + 8, 2.5, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case TileId.DESERT_CACTUS: {
      const cactusProp = assets?.getPropImage('desert_cactus') ?? null;
      if (cactusProp) {
        drawCenteredProp(ctx, cactusProp, sx, sy, 18, 26, 0, 5.8, 2.0, 14.8);
        break;
      }
      const cx = sx + 8;
      ctx.fillStyle = 'rgba(120, 53, 15, 0.24)';
      ctx.beginPath();
      ctx.ellipse(cx, sy + 14.2, 5.5, 2.0, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, cx - 2.3, sy + 1, 4.6, 13, 2, '#16A34A', '#14532D', 0.8);
      drawRoundRect(ctx, cx - 5.6, sy + 5, 3.6, 4.2, 1.4, '#15803D', '#14532D', 0.7);
      drawRoundRect(ctx, cx + 2.0, sy + 3.5, 3.6, 4.6, 1.4, '#22C55E', '#14532D', 0.7);
      ctx.fillStyle = '#86EFAC';
      ctx.fillRect(cx - 0.8, sy + 2.5, 1.2, 9.5);
      break;
    }

    case TileId.SWAMP_TREE: {
      const sway = Math.sin(timeMs * 0.002 + col + row) * 0.5;
      const swampProp = assets?.getPropImage('swamp_tree') ?? null;
      if (swampProp) {
        drawCenteredProp(ctx, swampProp, sx, sy, 30, 34, sway * 0.6, 8.0, 2.8, 14.8);
        break;
      }
      const cx = sx + 8;
      ctx.fillStyle = 'rgba(20, 30, 12, 0.30)';
      ctx.beginPath();
      ctx.ellipse(cx, sy + 14.2, 7.5, 2.8, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, cx - 2.4, sy + 6.5, 4.8, 8, 1.2, '#4B3621', '#1F140A', 0.75);
      ctx.fillStyle = '#3F6212';
      ctx.beginPath();
      ctx.ellipse(cx + sway, sy + 2.5, 8.8, 6.2, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#1A2E05';
      ctx.lineWidth = 0.8;
      ctx.stroke();
      // Hanging willow moss strands
      ctx.fillStyle = '#84CC16';
      ctx.fillRect(cx - 5 + sway, sy + 5, 1.4, 5.2);
      ctx.fillRect(cx + 3.8 + sway, sy + 4.5, 1.4, 5.8);
      break;
    }

    case TileId.RUINS_PILLAR: {
      const pillarProp = assets?.getPropImage('ruins_pillar') ?? null;
      if (pillarProp) {
        drawCenteredProp(ctx, pillarProp, sx, sy, 18, 28, 0, 6.2, 2.2, 14.8);
        break;
      }
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 14.5, 6.5, 2.4, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, sx + 3, sy - 2, 10, 16, 1.5, '#A8A29E', '#292524', 0.9);
      ctx.fillStyle = '#D6D3D1';
      ctx.fillRect(sx + 4.5, sy - 0.5, 2.4, 12.5);
      // Vine moss wrap
      ctx.fillStyle = '#4D7C0F';
      ctx.fillRect(sx + 3.4, sy + 4, 9.2, 2.2);
      ctx.fillRect(sx + 6, sy + 9, 6.4, 2.0);
      break;
    }

    case TileId.CANYON_ROCK: {
      const canyonProp = assets?.getPropImage('canyon_rock') ?? null;
      if (canyonProp) {
        drawCenteredProp(ctx, canyonProp, sx, sy, 19, 18, 0, 7.2, 2.4, 14.5);
        break;
      }
      ctx.fillStyle = 'rgba(67, 20, 7, 0.28)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 14, 7.5, 2.6, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, sx + 1.2, sy + 1, 13.6, 13.4, 3.2, '#C2410C', '#431407', 0.95);
      drawRoundRect(ctx, sx + 2.4, sy + 2.2, 11.2, 4.4, 1.6, '#FB923C');
      ctx.fillStyle = '#9A3412';
      ctx.fillRect(sx + 2, sy + 8.5, 12, 1.8);
      break;
    }

    case TileId.METRO_LAMP: {
      const metroLampProp = assets?.getPropImage('metro_lamp') ?? null;
      if (metroLampProp) {
        drawCenteredProp(ctx, metroLampProp, sx, sy, 17, 28, 0, 5.0, 1.8, 14.8);
        break;
      }
      const cx = sx + 8;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.beginPath();
      ctx.ellipse(cx, sy + 14.5, 4.2, 1.6, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, cx - 1, sy + 2.5, 2, 12, 0.5, '#64748B', '#0F172A', 0.6);
      drawRoundRect(ctx, cx - 4.5, sy - 1.5, 9, 4.2, 1.4, '#38BDF8', '#0F172A', 0.75);
      ctx.fillStyle = '#E0F2FE';
      ctx.fillRect(cx - 2.8, sy - 0.5, 5.6, 2);
      break;
    }

    case TileId.METRO_PLANTER: {
      const planterProp = assets?.getPropImage('metro_planter') ?? null;
      if (planterProp) {
        drawCenteredProp(ctx, planterProp, sx, sy, 19, 19, 0, 6.8, 2.2, 14.6);
        break;
      }
      drawRoundRect(ctx, sx + 1.5, sy + 7.5, 13, 7, 1.6, '#94A3B8', '#1E293B', 0.8);
      ctx.fillStyle = '#15803D';
      ctx.beginPath();
      ctx.arc(sx + 5.5, sy + 6, 3.8, 0, Math.PI * 2);
      ctx.arc(sx + 10.5, sy + 6, 3.8, 0, Math.PI * 2);
      ctx.arc(sx + 8, sy + 3.8, 4.0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#F472B6';
      ctx.fillRect(sx + 4.5, sy + 4.2, 1.8, 1.8);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(sx + 9.5, sy + 4.5, 1.8, 1.8);
      break;
    }

    case TileId.ULTRA_CRYSTAL:
    case TileId.ZERO_CRYSTAL: {
      const isZero = tile === TileId.ZERO_CRYSTAL;
      const pulse = 0.75 + 0.25 * Math.sin(timeMs * 0.005 + col + row);
      const crysProp = assets?.getPropImage(isZero ? 'zero_crystal' : 'ultra_crystal') ?? null;
      if (crysProp) {
        ctx.save();
        ctx.globalAlpha = 0.85 + 0.15 * pulse;
        drawCenteredProp(ctx, crysProp, sx, sy, 19, 22, 0, 6.2, 2.2, 14.6);
        ctx.restore();
        break;
      }
      const body = isZero ? '#06B6D4' : '#9333EA';
      const hi = isZero ? '#A5F3FC' : '#F0ABFC';
      const dark = isZero ? '#0E7490' : '#4C1D95';
      ctx.save();
      ctx.globalAlpha = pulse;
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.moveTo(sx + 8, sy - 2);
      ctx.lineTo(sx + 13.5, sy + 6.5);
      ctx.lineTo(sx + 11.5, sy + 14.5);
      ctx.lineTo(sx + 4.5, sy + 14.5);
      ctx.lineTo(sx + 2.5, sy + 6.5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = dark;
      ctx.lineWidth = 0.9;
      ctx.stroke();
      ctx.fillStyle = hi;
      ctx.beginPath();
      ctx.moveTo(sx + 8, sy - 1);
      ctx.lineTo(sx + 11, sy + 6.2);
      ctx.lineTo(sx + 7.5, sy + 12);
      ctx.lineTo(sx + 5, sy + 6.2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    case TileId.CLIFF_WALL: {
      const cliffProp = assets?.getPropImage('cliff_wall') ?? null;
      if (cliffProp) {
        ctx.drawImage(cliffProp, sx, sy - 1, 16, 17);
        break;
      }
      // Multi-layered HD-2D earth strata & chiseled rock face (replaces flat brown stripes)
      ctx.fillStyle = 'rgba(15, 23, 42, 0.28)';
      ctx.fillRect(sx, sy + 14.2, 16, 2.2);
      ctx.fillStyle = '#3D2B1F';
      ctx.fillRect(sx, sy + 1, 16, 15);
      drawRoundRect(ctx, sx + 0.4, sy + 2.6, 7.2, 6.2, 1.2, '#6E5038', '#2C1D13', 0.65);
      drawRoundRect(ctx, sx + 8.0, sy + 2.6, 7.6, 6.2, 1.2, '#5F432E', '#2C1D13', 0.65);
      drawRoundRect(ctx, sx + 0.4, sy + 9.2, 9.8, 6.2, 1.2, '#543B28', '#2C1D13', 0.65);
      drawRoundRect(ctx, sx + 10.6, sy + 9.2, 5.0, 6.2, 1.2, '#684B34', '#2C1D13', 0.65);
      ctx.fillStyle = '#8C6A4D';
      ctx.fillRect(sx + 1.2, sy + 3.2, 5.4, 1.2);
      ctx.fillRect(sx + 8.8, sy + 3.2, 5.4, 1.2);
      // Natural overhanging moss / regional rim
      drawRoundRect(ctx, sx, sy - 0.5, 16, 3.6, 1.3, accentColor || '#4D8B31', '#1E293B', 0.55);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
      ctx.fillRect(sx + 1, sy + 0.2, 14, 0.9);
      break;
    }

    case TileId.CLIFF_STAIRS: {
      const stairsProp = assets?.getPropImage('cliff_stairs') ?? null;
      if (stairsProp) {
        ctx.drawImage(stairsProp, sx, sy, 16, 16);
        break;
      }
      // Carved stone stairway with warm rim highlights & step riser shadows
      ctx.fillStyle = '#47423B';
      ctx.fillRect(sx + 0.6, sy, 14.8, 16);
      ctx.fillStyle = '#6B6257';
      ctx.fillRect(sx + 0.6, sy, 1.6, 16);
      ctx.fillRect(sx + 13.8, sy, 1.6, 16);
      for (let st = 0; st < 4; st++) {
        const syStep = sy + 0.5 + st * 4;
        ctx.fillStyle = '#332E28';
        ctx.fillRect(sx + 2.2, syStep + 2.8, 11.6, 1.2);
        drawRoundRect(
          ctx,
          sx + 2.0,
          syStep,
          12.0,
          3.0,
          0.6,
          st % 2 === 0 ? '#C7BFB0' : '#B5AC9C',
          '#44403C',
          0.45
        );
        ctx.fillStyle = 'rgba(255, 251, 235, 0.45)';
        ctx.fillRect(sx + 2.6, syStep + 0.5, 10.8, 0.7);
      }
      break;
    }

    case TileId.LEDGE_DOWN:
    case TileId.LEDGE_LEFT:
    case TileId.LEDGE_RIGHT: {
      const ledgeProp = tile === TileId.LEDGE_DOWN ? (assets?.getPropImage('ledge_down') ?? null) : null;
      if (ledgeProp) {
        ctx.drawImage(ledgeProp, sx, sy - 1, 16, 17);
        break;
      }
      if (tile === TileId.LEDGE_DOWN) {
        drawRoundRect(ctx, sx + 0.4, sy + 4, 15.2, 7.5, 2.2, '#6A4C32', '#26190E', 0.85);
        drawRoundRect(ctx, sx + 0.8, sy + 4.4, 14.4, 2.6, 1.2, '#9A724E');
        ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
        ctx.fillRect(sx + 1, sy + 11.4, 14, 2.5);
      } else {
        drawRoundRect(ctx, sx + 4, sy + 0.4, 7.5, 15.2, 2.2, '#6A4C32', '#26190E', 0.85);
        drawRoundRect(ctx, sx + 4.4, sy + 0.8, 2.6, 14.4, 1.2, '#9A724E');
      }
      break;
    }

    case TileId.CHEST_RARE:
    case TileId.CHEST_SUPPLY: {
      const isRare = tile === TileId.CHEST_RARE;
      const chestProp = assets?.getPropImage(isRare ? 'rare_chest' : 'daily_supply') ?? null;
      if (chestProp) {
        drawCenteredProp(ctx, chestProp, sx, sy, 18, 18, 0, 6.2, 2.2, 14.4);
        break;
      }
      const shimmer = 0.65 + 0.35 * Math.sin(timeMs * 0.005 + col);
      ctx.fillStyle = 'rgba(15, 23, 42, 0.34)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 14.2, 6.5, 2.2, 0, 0, Math.PI * 2);
      ctx.fill();
      // Chamfered Poké-supply / treasure crate with metallic straps & bevel shading
      drawRoundRect(
        ctx,
        sx + 2,
        sy + 3.8,
        12,
        10.0,
        1.8,
        isRare ? '#78350F' : '#1E3A5F',
        '#0F172A',
        0.9
      );
      drawRoundRect(
        ctx,
        sx + 2.2,
        sy + 3.6,
        11.6,
        4.4,
        1.5,
        isRare ? '#D97706' : '#0EA5E9',
        '#0F172A',
        0.65
      );
      // Metal corner straps & top specular line
      ctx.fillStyle = isRare ? '#FDE68A' : '#E2E8F0';
      ctx.fillRect(sx + 3.4, sy + 4.1, 9.2, 0.8);
      ctx.fillRect(sx + 3.8, sy + 3.9, 1.3, 9.6);
      ctx.fillRect(sx + 10.9, sy + 3.9, 1.3, 9.6);
      drawRoundRect(ctx, sx + 6.5, sy + 6.9, 3.0, 3.0, 0.6, isRare ? '#FEF08A' : '#38BDF8', '#0F172A', 0.6);
      if (shimmer > 0.84) {
        const gsx = sx + 12;
        const gsy = sy + 2;
        ctx.fillStyle = '#FFFBEB';
        ctx.fillRect(gsx - 1, gsy, 3, 1);
        ctx.fillRect(gsx, gsy - 1, 1, 3);
      }
      break;
    }

    case TileId.FOUNTAIN: {
      const fountainProp = assets?.getPropImage('fountain') ?? null;
      if (fountainProp) {
        drawCenteredProp(ctx, fountainProp, sx, sy, 26, 26, 0, 9.2, 3.2, 15.2);
        break;
      }
      const pulse = Math.sin(timeMs * 0.006) * 1.4;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.25)';
      ctx.beginPath();
      ctx.ellipse(sx + 8, sy + 13.5, 8.8, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
      drawRoundRect(ctx, sx + 0.5, sy + 4.5, 15, 9.5, 4.2, '#CBD5E1', '#334155', 0.9);
      drawRoundRect(ctx, sx + 2.2, sy + 6.0, 11.6, 6.2, 3.0, '#38BDF8', '#0284C7', 0.6);
      drawRoundRect(ctx, sx + 6.3, sy + 0.5, 3.4, 7.5, 1.2, '#E2E8F0', '#334155', 0.7);
      ctx.fillStyle = '#E0F2FE';
      ctx.beginPath();
      ctx.arc(sx + 8, sy - 0.8 + pulse * 0.4, 2.2, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case TileId.FLOWER_BED: {
      const flowerBedProp = assets?.getPropImage('flower_bed') ?? null;
      if (flowerBedProp) {
        drawCenteredProp(ctx, flowerBedProp, sx, sy, 18, 17, 0, 6.6, 2.2, 14.6);
        break;
      }
      // Subtle timber-edged garden bed with shaded foliage bed + natural multi-petal clusters
      ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
      drawRoundRect(ctx, sx + 1.2, sy + 4.4, 13.8, 10.6, 2.2, 'rgba(15, 23, 42, 0.22)');
      drawRoundRect(ctx, sx + 1, sy + 3.5, 14, 10.5, 2.2, '#63432B', '#2C1D13', 0.75);
      drawRoundRect(ctx, sx + 2, sy + 4.4, 12, 8.2, 1.6, '#26532B');
      ctx.fillStyle = '#3B7A3E';
      ctx.fillRect(sx + 2.8, sy + 5.0, 10.4, 3.4);
      const blossomPal = [
        ['#F472B6', '#FBCFE8'],
        ['#FACC15', '#FEF08A'],
        ['#60A5FA', '#DBEAFE'],
        ['#FB7185', '#FFE4E6'],
      ];
      const clusters = [
        [4.2, 6.4],
        [11.4, 6.0],
        [5.2, 10.2],
        [10.8, 10.4],
        [8.0, 8.2],
      ];
      for (let i = 0; i < clusters.length; i++) {
        const [bx, by] = clusters[i]!;
        const pal = blossomPal[(i + col + row) % blossomPal.length]!;
        ctx.fillStyle = '#1E4620';
        ctx.fillRect(sx + bx - 1.5, sy + by - 0.5, 3, 2);
        ctx.fillStyle = pal[0]!;
        ctx.fillRect(sx + bx - 1.3, sy + by - 1.1, 2.6, 1.6);
        ctx.fillRect(sx + bx - 0.7, sy + by - 1.6, 1.4, 2.6);
        ctx.fillStyle = pal[1]!;
        ctx.fillRect(sx + bx - 0.5, sy + by - 0.6, 1.0, 1.0);
      }
      break;
    }

    default:
      break;
  }
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 1
): void {
  if (w <= 0 || h <= 0) return;
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawRoundRectStroke(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
  ctx.stroke();
}
