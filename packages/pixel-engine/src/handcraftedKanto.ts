import type { WorldChestPlacement, WorldSignPlacement } from './mapArchetypes';
import type { TileId as TileIdMap, TileIdValue, ZoneBuilding } from './tilemap';
import type { LightSource, MapPortal, MapZoneDef } from './types';

export const HANDCRAFTED_KANTO_ZONE_IDS = [
  'pallet_town',
  'viridian_forest',
  'pewter_city',
  'mt_moon',
  'cerulean_city',
  'vermilion_city',
  'celadon_city',
  'saffron_city',
  'indigo_plateau',
  'cerulean_cave',
] as const;

export type HandcraftedKantoZoneId = (typeof HANDCRAFTED_KANTO_ZONE_IDS)[number];

const HANDCRAFTED_SET = new Set<string>(HANDCRAFTED_KANTO_ZONE_IDS);

export function isHandcraftedKantoZone(zoneId: string): zoneId is HandcraftedKantoZoneId {
  return HANDCRAFTED_SET.has(zoneId);
}

export interface HandcraftedBuildContext {
  zone: MapZoneDef;
  width: number;
  height: number;
  spawnX: number;
  spawnY: number;
  ground: TileIdValue[][];
  decor: TileIdValue[][];
  collision: boolean[][];
  encounter: boolean[][];
  elevation: number[][];
  buildings: ZoneBuilding[];
  lightSources: LightSource[];
  portals: MapPortal[];
  reserved: Set<string>;
  tileIds: typeof TileIdMap;
}

export interface HandcraftedBuildResult {
  chests: WorldChestPlacement[];
  signs: WorldSignPlacement[];
}

function key(x: number, y: number): string {
  return `${x},${y}`;
}

function inBounds(w: number, h: number, x: number, y: number): boolean {
  return x >= 1 && y >= 1 && x < w - 1 && y < h - 1;
}

function setGround(ctx: HandcraftedBuildContext, x: number, y: number, tile: TileIdValue): void {
  if (x >= 0 && y >= 0 && x < ctx.width && y < ctx.height) {
    ctx.ground[y][x] = tile;
  }
}

function setDecor(
  ctx: HandcraftedBuildContext,
  x: number,
  y: number,
  tile: TileIdValue,
  solid = false,
): void {
  if (x < 0 || y < 0 || x >= ctx.width || y >= ctx.height) return;
  if (ctx.reserved.has(key(x, y)) && solid) return;
  ctx.decor[y][x] = tile;
  ctx.collision[y][x] = solid;
  if (solid) ctx.encounter[y][x] = false;
}

function fillGroundRect(
  ctx: HandcraftedBuildContext,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  tile: TileIdValue,
): void {
  const TileId = ctx.tileIds;
  for (let y = Math.max(1, y0); y <= Math.min(ctx.height - 2, y1); y++) {
    for (let x = Math.max(1, x0); x <= Math.min(ctx.width - 2, x1); x++) {
      ctx.ground[y][x] = tile;
      if (ctx.decor[y][x] !== TileId.NONE && ctx.collision[y][x]) {
        ctx.decor[y][x] = TileId.NONE;
        ctx.collision[y][x] = false;
      }
    }
  }
}

function fillDecorRect(
  ctx: HandcraftedBuildContext,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  tile: TileIdValue,
  solid: boolean,
): void {
  for (let y = Math.max(1, y0); y <= Math.min(ctx.height - 2, y1); y++) {
    for (let x = Math.max(1, x0); x <= Math.min(ctx.width - 2, x1); x++) {
      setDecor(ctx, x, y, tile, solid);
    }
  }
}

function fillEncounterRect(
  ctx: HandcraftedBuildContext,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  groundTile?: TileIdValue,
): void {
  const TileId = ctx.tileIds;
  const gTile = groundTile ?? TileId.TALL_GRASS;
  for (let y = Math.max(1, y0); y <= Math.min(ctx.height - 2, y1); y++) {
    for (let x = Math.max(1, x0); x <= Math.min(ctx.width - 2, x1); x++) {
      if (ctx.reserved.has(key(x, y))) continue;
      ctx.ground[y][x] = gTile;
      ctx.decor[y][x] = TileId.NONE;
      ctx.collision[y][x] = false;
      ctx.encounter[y][x] = true;
    }
  }
}

function drawPathLine(
  ctx: HandcraftedBuildContext,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  tile: TileIdValue,
  wide = true,
): void {
  const TileId = ctx.tileIds;
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let x = x0;
  let y = y0;
  while (true) {
    for (let dx = 0; dx <= (wide ? 1 : 0); dx++) {
      const px = Math.min(ctx.width - 2, Math.max(1, x + dx));
      const py = Math.min(ctx.height - 2, Math.max(1, y));
      if (
        ctx.ground[py][px] === TileId.WATER ||
        ctx.ground[py][px] === TileId.DEEP_WATER
      ) {
        ctx.ground[py][px] = TileId.BRIDGE;
      } else if (ctx.ground[py][px] !== TileId.BRIDGE) {
        ctx.ground[py][px] = tile;
      }
      if (!isDoorOrPortal(TileId, ctx.decor[py][px])) {
        ctx.decor[py][px] = TileId.NONE;
        ctx.collision[py][px] = false;
      }
    }
    if (x === x1 && y === y1) break;
    if (x !== x1) x += sx;
    else if (y !== y1) y += sy;
  }
}

function isDoorOrPortal(TileId: typeof TileIdMap, t: TileIdValue): boolean {
  return (
    t === TileId.PORTAL_MAT ||
    t === TileId.POKECENTER_DOOR ||
    t === TileId.POKEMART_DOOR ||
    t === TileId.GYM_DOOR ||
    t === TileId.HOUSE_DOOR ||
    t === TileId.CLIFF_STAIRS
  );
}

function placeBuildingAt(
  ctx: HandcraftedBuildContext,
  kind: ZoneBuilding['kind'],
  bx: number,
  by: number,
  bw: number,
  bh: number,
  label: string,
  accentColor: string,
): ZoneBuilding {
  const TileId = ctx.tileIds;
  const x = Math.max(2, Math.min(ctx.width - bw - 2, bx));
  const y = Math.max(2, Math.min(ctx.height - bh - 3, by));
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

  const doorX = x + Math.floor(bw / 2);
  const doorY = y + bh - 1;
  for (let dy = 0; dy < bh; dy++) {
    for (let dx = 0; dx < bw; dx++) {
      const cx = x + dx;
      const cy = y + dy;
      ctx.ground[cy][cx] = TileId.PLAZA_TILE;
      if (dy < Math.ceil(bh / 2)) {
        ctx.decor[cy][cx] = roofTile;
        ctx.collision[cy][cx] = true;
      } else if (cx === doorX && cy === doorY) {
        ctx.decor[cy][cx] = doorTile;
        ctx.collision[cy][cx] = false;
      } else {
        ctx.decor[cy][cx] = wallTile;
        ctx.collision[cy][cx] = true;
      }
      ctx.encounter[cy][cx] = false;
      ctx.reserved.add(key(cx, cy));
    }
  }
  setGround(ctx, doorX, doorY + 1, TileId.STONE_PATH);
  ctx.decor[doorY + 1][doorX] = TileId.NONE;
  ctx.collision[doorY + 1][doorX] = false;
  ctx.lightSources.push({
    x: doorX + 0.5,
    y: doorY + 0.25,
    color: kind === 'pokecenter' ? '#FFB88C' : kind === 'pokemart' ? '#93C5FD' : '#FDE68A',
    radius: 44,
    intensity: 1.0,
  });

  if (kind === 'gym') {
    if (inBounds(ctx.width, ctx.height, doorX - 2, doorY + 1)) {
      setDecor(ctx, doorX - 2, doorY + 1, TileId.STATUE, true);
    }
    if (inBounds(ctx.width, ctx.height, doorX + 2, doorY + 1)) {
      setDecor(ctx, doorX + 2, doorY + 1, TileId.STATUE, true);
    }
  }

  const building: ZoneBuilding = {
    kind,
    x,
    y,
    w: bw,
    h: bh,
    doorX,
    doorY,
    label,
    accentColor,
    region: ctx.zone.region,
    zoneId: ctx.zone.id,
  };
  ctx.buildings.push(building);
  return building;
}

function addLamp(ctx: HandcraftedBuildContext, x: number, y: number, color = '#FFD27D', metro = false): void {
  const TileId = ctx.tileIds;
  if (!inBounds(ctx.width, ctx.height, x, y)) return;
  if (ctx.reserved.has(key(x, y))) return;
  setDecor(ctx, x, y, metro ? TileId.METRO_LAMP : TileId.LAMP_POST, true);
  ctx.lightSources.push({ x: x + 0.5, y: y + 0.25, color, radius: 42, intensity: 0.95 });
}

function addChest(
  ctx: HandcraftedBuildContext,
  chests: WorldChestPlacement[],
  x: number,
  y: number,
  kind: 'rare' | 'supply',
  idx: number,
): void {
  const TileId = ctx.tileIds;
  if (!inBounds(ctx.width, ctx.height, x, y) || ctx.reserved.has(key(x, y))) return;
  setDecor(ctx, x, y, kind === 'rare' ? TileId.CHEST_RARE : TileId.CHEST_SUPPLY, true);
  chests.push({
    id: `${ctx.zone.id}_hc_${kind}_${idx}`,
    kind,
    x,
    y,
  });
}

function addSign(
  ctx: HandcraftedBuildContext,
  signs: WorldSignPlacement[],
  x: number,
  y: number,
  text: string,
): void {
  const TileId = ctx.tileIds;
  if (!inBounds(ctx.width, ctx.height, x, y) || ctx.reserved.has(key(x, y))) return;
  setDecor(ctx, x, y, TileId.SIGN, true);
  signs.push({ x, y, text });
}

/**
 * Handcrafted layout overrides for 10 iconic Kanto landmarks & hubs.
 * Preserves deterministic portal & NPC reachability while giving every
 * iconic Kanto map unmistakable silhouette, elevation, rivers & landmarks.
 */
export function applyHandcraftedKantoLayout(ctx: HandcraftedBuildContext): HandcraftedBuildResult {
  const TileId = ctx.tileIds;
  const chests: WorldChestPlacement[] = [];
  const signs: WorldSignPlacement[] = [];
  const { width: w, height: h, spawnX, spawnY } = ctx;

  switch (ctx.zone.id as HandcraftedKantoZoneId) {
    case 'pallet_town': {
      // Cozy starter town framed by pine border, two northern homes, Oak's Lab & southern ocean inlet
      fillGroundRect(ctx, 2, h - 5, w - 3, h - 2, TileId.SAND);
      fillGroundRect(ctx, 3, h - 3, w - 4, h - 2, TileId.WATER);
      setGround(ctx, Math.floor(w / 2), h - 3, TileId.BRIDGE);
      setGround(ctx, Math.floor(w / 2), h - 2, TileId.BRIDGE);
      // Twin homes north, Oak's Lab & PokéCenter south-east/south-west
      placeBuildingAt(ctx, 'house', 5, 4, 5, 4, "HERO'S HOUSE", '#EF4444');
      placeBuildingAt(ctx, 'house', w - 10, 4, 5, 4, "RIVAL'S HOUSE", '#6366F1');
      placeBuildingAt(ctx, 'house', w - 11, 12, 6, 4, "OAK'S LAB", '#10B981');
      if (ctx.zone.has_pokecenter) {
        placeBuildingAt(ctx, 'pokecenter', 4, 12, 5, 4, 'POKÉ CENTER', '#EF4444');
      }
      // Central welcome plaza + flower gardens
      fillGroundRect(ctx, spawnX - 3, spawnY - 2, spawnX + 3, spawnY + 2, TileId.PLAZA_TILE);
      fillDecorRect(ctx, 5, 10, 8, 10, TileId.FLOWER_BED, false);
      fillDecorRect(ctx, w - 9, 10, w - 6, 10, TileId.FLOWER_BED, false);
      drawPathLine(ctx, 7, 9, w - 8, 9, TileId.DIRT_PATH, false);
      drawPathLine(ctx, spawnX, 2, spawnX, h - 5, TileId.STONE_PATH, true);
      addLamp(ctx, spawnX - 2, spawnY - 2);
      addLamp(ctx, spawnX + 3, spawnY + 2);
      addSign(ctx, signs, spawnX - 2, 5, 'Pallet Town — Shades of your journey await!');
      addChest(ctx, chests, 3, 18, 'supply', 1);
      addChest(ctx, chests, w - 4, 18, 'rare', 2);
      break;
    }

    case 'viridian_forest': {
      // Twisting conifer labyrinth with perimeter groves, clearing shrine, and Bug Catcher alcoves
      fillDecorRect(ctx, 2, 2, w - 3, h - 3, TileId.TREE, true);
      fillGroundRect(ctx, 4, 4, w - 5, h - 5, TileId.GRASS);
      // Carve twisting forest lanes + interior tree dividers
      fillDecorRect(ctx, 8, 5, 10, h - 8, TileId.PINE_TREE, true);
      fillDecorRect(ctx, w - 11, 7, w - 9, h - 6, TileId.PINE_TREE, true);
      fillDecorRect(ctx, 13, 10, w - 14, 12, TileId.TREE, true);
      // Carve S-curve woodland trails
      drawPathLine(ctx, spawnX, h - 3, spawnX, 15, TileId.DIRT_PATH, true);
      drawPathLine(ctx, 5, 15, w - 6, 15, TileId.DIRT_PATH, false);
      drawPathLine(ctx, 5, 15, 5, 5, TileId.DIRT_PATH, true);
      drawPathLine(ctx, 5, 5, w - 6, 5, TileId.DIRT_PATH, true);
      drawPathLine(ctx, w - 6, 5, w - 6, 15, TileId.DIRT_PATH, true);
      drawPathLine(ctx, Math.floor(w / 2), 5, Math.floor(w / 2), 2, TileId.DIRT_PATH, true);
      // Tall grass Bug-Catcher patches
      fillEncounterRect(ctx, 11, 16, 14, 21);
      fillEncounterRect(ctx, w - 16, 16, w - 12, 20);
      fillEncounterRect(ctx, 6, 7, 7, 13);
      fillEncounterRect(ctx, w - 8, 7, w - 7, 13);
      addLamp(ctx, spawnX - 1, h - 5, '#D9F99D');
      addSign(ctx, signs, spawnX + 2, h - 4, 'Viridian Forest — Keep on the sunlit path!');
      addChest(ctx, chests, 4, 4, 'rare', 1);
      addChest(ctx, chests, w - 5, 20, 'supply', 2);
      break;
    }

    case 'pewter_city': {
      // Rocky northern bluff plateau + Museum + Brock's Gym + cliff stairs
      fillGroundRect(ctx, 3, 2, w - 4, 7, TileId.CAVE_FLOOR);
      for (let x = 3; x < w - 3; x++) {
        ctx.elevation[2][x] = 1;
        ctx.elevation[3][x] = 1;
        ctx.elevation[4][x] = 1;
        ctx.elevation[5][x] = 1;
        ctx.elevation[6][x] = 1;
        setDecor(ctx, x, 7, TileId.CLIFF_WALL, true);
      }
      const stairX = Math.floor(w / 2);
      setDecor(ctx, stairX, 7, TileId.CLIFF_STAIRS, false);
      setDecor(ctx, stairX + 1, 7, TileId.CLIFF_STAIRS, false);
      // Museum on north-west plateau, Gym center-north, PokéCenter/Mart lower terrace
      placeBuildingAt(ctx, 'house', 5, 2, 6, 4, 'PEWTER MUSEUM', '#A8A29E');
      placeBuildingAt(ctx, 'gym', Math.floor(w / 2) - 3, 9, 6, 4, "BROCK'S GYM", '#B45309');
      placeBuildingAt(ctx, 'pokecenter', 4, 15, 5, 4, 'POKÉ CENTER', '#EF4444');
      placeBuildingAt(ctx, 'pokemart', w - 9, 15, 4, 4, 'POKÉ MART', '#3B82F6');
      // 1-way eastern ledge shortcut & boulder accents
      for (let x = 14; x <= w - 12; x++) {
        setDecor(ctx, x, h - 6, TileId.LEDGE_DOWN, false);
      }
      fillGroundRect(ctx, Math.floor(w / 2) - 4, 14, Math.floor(w / 2) + 4, 19, TileId.PLAZA_TILE);
      setDecor(ctx, Math.floor(w / 2), 16, TileId.FOUNTAIN, true);
      drawPathLine(ctx, stairX, 8, stairX, h - 4, TileId.STONE_PATH, true);
      addDecorCluster(ctx, w - 10, 4, TileId.CANYON_ROCK, 4);
      addLamp(ctx, 11, 15);
      addLamp(ctx, w - 11, 15);
      addSign(ctx, signs, stairX + 3, 14, 'Pewter City — Between rugged Crags of Kanto.');
      addChest(ctx, chests, w - 5, 4, 'rare', 1);
      addChest(ctx, chests, 5, h - 5, 'supply', 2);
      break;
    }

    case 'mt_moon': {
      // Twin fossil chambers linked by a central glowing Moon-Crystal cavern + 1-way ledge returns
      fillGroundRect(ctx, 2, 2, w - 3, h - 3, TileId.CAVE_FLOOR);
      fillDecorRect(ctx, 13, 3, 14, h - 4, TileId.CAVE_WALL, true);
      fillDecorRect(ctx, w - 15, 3, w - 14, h - 4, TileId.CAVE_WALL, true);
      // Upper & lower horizontal rock tunnels
      drawPathLine(ctx, 4, 7, w - 5, 7, TileId.CAVE_FLOOR, true);
      drawPathLine(ctx, 4, h - 7, w - 5, h - 7, TileId.CAVE_FLOOR, true);
      // Central crystal shrine
      fillGroundRect(ctx, Math.floor(w / 2) - 3, Math.floor(h / 2) - 3, Math.floor(w / 2) + 3, Math.floor(h / 2) + 3, TileId.RUINS_FLOOR);
      setDecor(ctx, Math.floor(w / 2), Math.floor(h / 2), TileId.ULTRA_CRYSTAL, true);
      ctx.lightSources.push({ x: Math.floor(w / 2) + 0.5, y: Math.floor(h / 2), color: '#C084FC', radius: 64, intensity: 1.25 });
      // Rocky crater ledges
      for (let x = 16; x <= w - 17; x++) {
        setDecor(ctx, x, h - 5, TileId.LEDGE_DOWN, false);
      }
      fillEncounterRect(ctx, 4, 10, 11, 17, TileId.CAVE_FLOOR);
      fillEncounterRect(ctx, w - 12, 10, w - 5, 17, TileId.CAVE_FLOOR);
      addSign(ctx, signs, Math.floor(w / 2) - 2, Math.floor(h / 2) + 3, 'Moon Stone Crater — Clefairy gather at midnight.');
      addChest(ctx, chests, Math.floor(w / 2) + 3, 4, 'rare', 1);
      addChest(ctx, chests, 4, 4, 'supply', 2);
      break;
    }

    case 'cerulean_city': {
      // Iconic riverside town: northern Cerulean River + Wooden Bridge north to Nugget Bridge + Misty's Gym
      fillGroundRect(ctx, 2, 5, w - 3, 7, TileId.WATER);
      for (let y = 5; y <= 7; y++) {
        setGround(ctx, Math.floor(w / 2), y, TileId.BRIDGE);
        setGround(ctx, Math.floor(w / 2) + 1, y, TileId.BRIDGE);
      }
      fillGroundRect(ctx, 4, 9, w - 5, h - 5, TileId.PLAZA_TILE);
      placeBuildingAt(ctx, 'gym', w - 11, 10, 6, 4, "MISTY'S GYM", '#0EA5E9');
      placeBuildingAt(ctx, 'pokecenter', 5, 10, 5, 4, 'POKÉ CENTER', '#EF4444');
      placeBuildingAt(ctx, 'pokemart', 5, 19, 4, 4, 'POKÉ MART', '#3B82F6');
      placeBuildingAt(ctx, 'house', w - 10, 20, 4, 3, 'BIKE SHOP', '#F59E0B');
      setDecor(ctx, Math.floor(w / 2), Math.floor(h / 2), TileId.FOUNTAIN, true);
      fillDecorRect(ctx, Math.floor(w / 2) - 3, Math.floor(h / 2) - 1, Math.floor(w / 2) - 2, Math.floor(h / 2) + 1, TileId.FLOWER_BED, false);
      drawPathLine(ctx, Math.floor(w / 2), 2, Math.floor(w / 2), h - 3, TileId.STONE_PATH, true);
      drawPathLine(ctx, 8, 16, w - 8, 16, TileId.STONE_PATH, true);
      addLamp(ctx, Math.floor(w / 2) - 2, 9, '#7DD3FC');
      addLamp(ctx, Math.floor(w / 2) + 3, 9, '#7DD3FC');
      addSign(ctx, signs, Math.floor(w / 2) + 3, 14, 'Cerulean City — A Mysterious, Blue Aura Surrounds It!');
      addChest(ctx, chests, 3, 3, 'rare', 1);
      addChest(ctx, chests, w - 4, h - 5, 'supply', 2);
      break;
    }

    case 'vermilion_city': {
      // Harbor piers over deep sea + Lt. Surge's Electric Gym Courtyard + S.S. Anne Dock
      fillGroundRect(ctx, 2, h - 7, w - 3, h - 2, TileId.WATER);
      fillGroundRect(ctx, 4, h - 5, w - 5, h - 2, TileId.DEEP_WATER);
      // Twin harbor piers
      const leftPier = 10;
      const rightPier = w - 11;
      for (let y = h - 7; y <= h - 3; y++) {
        setGround(ctx, leftPier, y, TileId.BRIDGE);
        setGround(ctx, leftPier + 1, y, TileId.BRIDGE);
        setGround(ctx, rightPier, y, TileId.BRIDGE);
        setGround(ctx, rightPier + 1, y, TileId.BRIDGE);
      }
      fillGroundRect(ctx, 3, h - 9, w - 4, h - 8, TileId.STONE_PATH);
      placeBuildingAt(ctx, 'gym', Math.floor(w / 2) - 3, 5, 6, 4, "SURGE'S GYM", '#EAB308');
      placeBuildingAt(ctx, 'pokecenter', 4, 5, 5, 4, 'POKÉ CENTER', '#EF4444');
      placeBuildingAt(ctx, 'pokemart', w - 9, 5, 4, 4, 'POKÉ MART', '#3B82F6');
      fillDecorRect(ctx, Math.floor(w / 2) - 5, 11, Math.floor(w / 2) + 5, 11, TileId.FENCE, true);
      setDecor(ctx, Math.floor(w / 2), 11, TileId.NONE, false);
      setDecor(ctx, Math.floor(w / 2) + 1, 11, TileId.NONE, false);
      addLamp(ctx, leftPier - 1, h - 8, '#FACC15', true);
      addLamp(ctx, rightPier + 2, h - 8, '#FACC15', true);
      addSign(ctx, signs, Math.floor(w / 2) - 4, h - 8, 'Vermilion Harbor — S.S. Anne Pier Ahead!');
      addChest(ctx, chests, leftPier, h - 3, 'supply', 1);
      addChest(ctx, chests, rightPier + 1, h - 3, 'rare', 2);
      break;
    }

    case 'celadon_city': {
      // Grand Garden City: central reflection pond + Dept. Store Boulevard + Erika's Floral Gym
      fillGroundRect(ctx, Math.floor(w / 2) - 4, Math.floor(h / 2) - 2, Math.floor(w / 2) + 4, Math.floor(h / 2) + 2, TileId.WATER);
      for (let x = Math.floor(w / 2) - 4; x <= Math.floor(w / 2) + 4; x++) {
        setGround(ctx, x, Math.floor(h / 2), TileId.BRIDGE);
      }
      fillDecorRect(ctx, Math.floor(w / 2) - 6, Math.floor(h / 2) - 4, Math.floor(w / 2) + 6, Math.floor(h / 2) - 3, TileId.FLOWER_BED, false);
      placeBuildingAt(ctx, 'pokemart', 5, 4, 7, 4, 'CELADON DEPT.', '#3B82F6');
      placeBuildingAt(ctx, 'pokecenter', w - 11, 4, 5, 4, 'POKÉ CENTER', '#EF4444');
      placeBuildingAt(ctx, 'house', 6, h - 10, 5, 4, 'GAME CORNER', '#A855F7');
      placeBuildingAt(ctx, 'gym', w - 12, h - 10, 6, 4, "ERIKA'S GYM", '#22C55E');
      fillDecorRect(ctx, w - 14, h - 5, w - 5, h - 5, TileId.FLOWER_BED, false);
      drawPathLine(ctx, 4, Math.floor(h / 2), w - 5, Math.floor(h / 2), TileId.PLAZA_TILE, true);
      drawPathLine(ctx, Math.floor(w / 2), 4, Math.floor(w / 2), h - 5, TileId.STONE_PATH, true);
      addLamp(ctx, 14, 12);
      addLamp(ctx, w - 14, 12);
      addSign(ctx, signs, Math.floor(w / 2) + 3, 12, 'Celadon City — The City of Rainbow Dreams!');
      addChest(ctx, chests, 4, 12, 'supply', 1);
      addChest(ctx, chests, w - 4, Math.floor(h / 2) - 3, 'rare', 2);
      break;
    }

    case 'saffron_city': {
      // Grand 4-Quadrant Cross-Plaza metropolis around central Silph Co. tower & Sabrina's Psychic Gym
      fillGroundRect(ctx, 3, Math.floor(h / 2) - 2, w - 4, Math.floor(h / 2) + 2, TileId.METRO_ROAD);
      fillGroundRect(ctx, Math.floor(w / 2) - 2, 3, Math.floor(w / 2) + 2, h - 4, TileId.METRO_ROAD);
      fillGroundRect(ctx, Math.floor(w / 2) - 5, Math.floor(h / 2) - 4, Math.floor(w / 2) + 5, Math.floor(h / 2) + 4, TileId.PLAZA_TILE);
      placeBuildingAt(ctx, 'house', Math.floor(w / 2) - 3, Math.floor(h / 2) - 4, 6, 4, 'SILPH CO. HQ', '#38BDF8');
      placeBuildingAt(ctx, 'gym', w - 12, 4, 6, 4, "SABRINA'S GYM", '#C084FC');
      placeBuildingAt(ctx, 'house', 6, 4, 5, 4, 'FIGHTING DOJO', '#F97316');
      placeBuildingAt(ctx, 'pokecenter', 6, h - 10, 5, 4, 'POKÉ CENTER', '#EF4444');
      placeBuildingAt(ctx, 'pokemart', w - 10, h - 10, 4, 4, 'POKÉ MART', '#3B82F6');
      addLamp(ctx, Math.floor(w / 2) - 5, Math.floor(h / 2) - 3, '#7DD3FC', true);
      addLamp(ctx, Math.floor(w / 2) + 5, Math.floor(h / 2) - 3, '#7DD3FC', true);
      addLamp(ctx, Math.floor(w / 2) - 5, Math.floor(h / 2) + 3, '#7DD3FC', true);
      addLamp(ctx, Math.floor(w / 2) + 5, Math.floor(h / 2) + 3, '#7DD3FC', true);
      addSign(ctx, signs, Math.floor(w / 2) + 4, Math.floor(h / 2) + 2, 'Saffron City — Golden Hub of Kanto Commerce!');
      addChest(ctx, chests, 4, Math.floor(h / 2) - 4, 'supply', 1);
      addChest(ctx, chests, w - 5, Math.floor(h / 2) + 4, 'rare', 2);
      break;
    }

    case 'indigo_plateau': {
      // Ceremonial League Promenade: Flanking waterfall moats, red carpet stairs ascending to Champions' Hall
      fillGroundRect(ctx, 2, 2, 8, h - 4, TileId.WATER);
      fillGroundRect(ctx, w - 9, 2, w - 3, h - 4, TileId.WATER);
      fillGroundRect(ctx, Math.floor(w / 2) - 3, 5, Math.floor(w / 2) + 3, h - 4, TileId.LEAGUE_CARPET);
      for (let x = 10; x <= w - 11; x++) {
        ctx.elevation[3][x] = 1;
        ctx.elevation[4][x] = 1;
        ctx.elevation[5][x] = 1;
        ctx.elevation[6][x] = 1;
        setDecor(ctx, x, 7, TileId.CLIFF_WALL, true);
      }
      for (let sx = Math.floor(w / 2) - 2; sx <= Math.floor(w / 2) + 2; sx++) {
        setDecor(ctx, sx, 7, TileId.CLIFF_STAIRS, false);
        ctx.ground[7][sx] = TileId.LEAGUE_CARPET;
      }
      placeBuildingAt(ctx, 'gym', Math.floor(w / 2) - 3, 2, 6, 4, 'POKÉMON LEAGUE', '#F59E0B');
      placeBuildingAt(ctx, 'pokecenter', 10, 13, 5, 4, 'LEAGUE CENTER', '#EF4444');
      placeBuildingAt(ctx, 'pokemart', w - 15, 13, 4, 4, 'LEAGUE MART', '#3B82F6');
      for (let y = 9; y <= h - 6; y += 4) {
        setDecor(ctx, Math.floor(w / 2) - 4, y, TileId.STATUE, true);
        setDecor(ctx, Math.floor(w / 2) + 4, y, TileId.STATUE, true);
        addLamp(ctx, Math.floor(w / 2) - 5, y, '#FDE047');
        addLamp(ctx, Math.floor(w / 2) + 5, y, '#FDE047');
      }
      addSign(ctx, signs, Math.floor(w / 2) - 4, h - 7, 'Indigo Plateau — Only Badge Masters May Enter!');
      addChest(ctx, chests, 11, 9, 'rare', 1);
      addChest(ctx, chests, w - 12, 9, 'supply', 2);
      break;
    }

    case 'cerulean_cave': {
      // Crystal Subterranean Labyrinth: subterranean moat + Twin Bridges + Zero Crystals + Mewtwo Dais
      fillGroundRect(ctx, 2, 2, w - 3, h - 3, TileId.CAVE_FLOOR);
      fillGroundRect(ctx, 5, 11, w - 6, 13, TileId.WATER);
      setGround(ctx, 9, 11, TileId.BRIDGE);
      setGround(ctx, 9, 12, TileId.BRIDGE);
      setGround(ctx, 9, 13, TileId.BRIDGE);
      setGround(ctx, w - 10, 11, TileId.BRIDGE);
      setGround(ctx, w - 10, 12, TileId.BRIDGE);
      setGround(ctx, w - 10, 13, TileId.BRIDGE);
      // Boss dais in far north center
      fillGroundRect(ctx, Math.floor(w / 2) - 4, 3, Math.floor(w / 2) + 4, 8, TileId.ZERO_FLOOR);
      setDecor(ctx, Math.floor(w / 2) - 4, 4, TileId.ZERO_CRYSTAL, true);
      setDecor(ctx, Math.floor(w / 2) + 4, 4, TileId.ZERO_CRYSTAL, true);
      ctx.lightSources.push({ x: Math.floor(w / 2), y: 5, color: '#A855F7', radius: 72, intensity: 1.3 });
      fillEncounterRect(ctx, 4, 15, 12, h - 5, TileId.CAVE_FLOOR);
      fillEncounterRect(ctx, w - 13, 15, w - 5, h - 5, TileId.CAVE_FLOOR);
      addSign(ctx, signs, Math.floor(w / 2) + 2, h - 4, 'Cerulean Cave — Unfathomable psychic pressure radiates from the north dais.');
      addChest(ctx, chests, 4, 4, 'rare', 1);
      addChest(ctx, chests, w - 5, 4, 'supply', 2);
      break;
    }
  }

  // Ensure exact spawn and portal mats stay open
  ctx.collision[spawnY][spawnX] = false;
  ctx.encounter[spawnY][spawnX] = false;
  for (const p of ctx.portals) {
    ctx.decor[p.y][p.x] = TileId.PORTAL_MAT;
    ctx.collision[p.y][p.x] = false;
    ctx.encounter[p.y][p.x] = false;
  }
  return { chests, signs };
}

function addDecorCluster(
  ctx: HandcraftedBuildContext,
  cx: number,
  cy: number,
  tile: TileIdValue,
  count: number,
): void {
  const offsets: Array<[number, number]> = [
    [0, 0],
    [2, 0],
    [1, 1],
    [-1, 1],
  ];
  for (let i = 0; i < Math.min(count, offsets.length); i++) {
    const [dx, dy] = offsets[i];
    setDecor(ctx, cx + dx, cy + dy, tile, true);
  }
}
