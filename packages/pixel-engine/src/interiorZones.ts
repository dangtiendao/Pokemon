import type { HandcraftedBuildContext, HandcraftedBuildResult } from './handcraftedKanto';
import type { TileIdValue } from './tilemap';

const INTERIOR_ID_SET = new Set([
  'interior_pokecenter',
  'interior_pokemart',
  'interior_oaks_lab',
  'interior_gym',
]);

export function isInteriorTilemapZone(zoneId: string): boolean {
  return INTERIOR_ID_SET.has(zoneId);
}

/**
 * Populates one of the 4 Enterable Interior Templates (`interior_pokecenter`,
 * `interior_pokemart`, `interior_oaks_lab`, `interior_gym`) cleanly inside `buildZoneTilemap`.
 */
export function applyInteriorZoneLayout(ctx: HandcraftedBuildContext): HandcraftedBuildResult {
  const TileId = ctx.tileIds;
  const { width: w, height: h, spawnX, spawnY } = ctx;

  // Base indoor floor & sealed room walls
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const isEdge = x === 0 || y === 0 || x === w - 1 || y === h - 1;
      ctx.ground[y][x] = TileId.INDOOR_FLOOR;
      ctx.decor[y][x] = isEdge ? TileId.INDOOR_WALL : TileId.NONE;
      ctx.collision[y][x] = isEdge;
      ctx.encounter[y][x] = false;
      ctx.elevation[y][x] = 0;
    }
  }

  const putDecor = (x: number, y: number, tile: TileIdValue, solid: boolean) => {
    if (x < 1 || y < 1 || x >= w - 1 || y >= h - 1) return;
    ctx.decor[y][x] = tile;
    ctx.collision[y][x] = solid;
  };

  const addWarmLight = (x: number, y: number, color: string, radius = 52) => {
    ctx.lightSources.push({ x: x + 0.5, y: y + 0.3, color, radius, intensity: 1.05 });
  };

  switch (ctx.zone.id) {
    case 'interior_pokecenter': {
      // Scarlet healing carpet down the hall + flanking desk bays + PC terminal corner
      for (let y = 5; y <= h - 2; y++) {
        ctx.ground[y][6] = TileId.LEAGUE_CARPET;
        ctx.ground[y][7] = TileId.LEAGUE_CARPET;
        ctx.ground[y][8] = TileId.LEAGUE_CARPET;
      }
      // Nurse Joy healing counter desk (leaving (7,5) open directly in front of Nurse at (7,4))
      for (let x = 4; x <= 9; x++) {
        if (x === 7) continue;
        putDecor(x, 4, TileId.FENCE, true);
      }
      putDecor(5, 2, TileId.STATUE, true);
      putDecor(8, 2, TileId.STATUE, true);
      putDecor(11, 3, TileId.METRO_LAMP, true); // PC Box terminal beacon
      putDecor(2, 9, TileId.FLOWER_BED, false);
      putDecor(w - 3, 9, TileId.FLOWER_BED, false);
      addWarmLight(7, 4, '#FCA5A5', 60);
      addWarmLight(11, 3, '#7DD3FC', 44);
      break;
    }

    case 'interior_pokemart': {
      // Crisp blue checkered floor + west checkout counter + merchandise aisles
      for (let y = 2; y < h - 2; y++) {
        for (let x = 2; x < w - 2; x++) {
          ctx.ground[y][x] = (x + y) % 2 === 0 ? TileId.PLAZA_TILE : TileId.INDOOR_FLOOR;
        }
      }
      for (let y = 3; y <= 7; y++) {
        putDecor(3, y, TileId.FENCE, true);
      }
      // Item shelves on east side with wide walking lanes
      for (let x = 8; x <= 11; x++) {
        putDecor(x, 3, TileId.INDOOR_WALL, true);
        putDecor(x, 6, TileId.INDOOR_WALL, true);
      }
      putDecor(11, 9, TileId.FLOWER_BED, false);
      addWarmLight(4, 5, '#93C5FD', 56);
      addWarmLight(10, 4, '#E0F2FE', 50);
      break;
    }

    case 'interior_oaks_lab': {
      // Research hall: wall bookcases north, Starter Table on east bench, carpet walkway
      for (let y = 5; y <= h - 2; y++) {
        ctx.ground[y][7] = TileId.LEAGUE_CARPET;
        ctx.ground[y][8] = TileId.LEAGUE_CARPET;
      }
      for (let x = 2; x <= 5; x++) {
        putDecor(x, 2, TileId.INDOOR_WALL, true);
      }
      for (let x = 10; x <= 13; x++) {
        putDecor(x, 2, TileId.INDOOR_WALL, true);
      }
      // Iconic PokéBall Research Table
      putDecor(10, 5, TileId.STATUE, true);
      putDecor(11, 5, TileId.FENCE, true);
      putDecor(12, 5, TileId.STATUE, true);
      putDecor(2, 10, TileId.FLOWER_BED, false);
      putDecor(13, 10, TileId.FLOWER_BED, false);
      addWarmLight(8, 4, '#A7F3D0', 58);
      addWarmLight(11, 5, '#FDE68A', 46);
      break;
    }

    case 'interior_gym': {
      // 8+ Elemental Gym Arena Themes keyed by gym_id (leader's specialty type)
      const gymTheme = (ctx.zone.gym_id ?? 'rock').toLowerCase();
      const isWaterIce = gymTheme === 'water' || gymTheme === 'ice';
      const isElectric = gymTheme === 'electric' || gymTheme === 'steel';
      const isGrassBug = gymTheme === 'grass' || gymTheme === 'bug';
      const isFire = gymTheme === 'fire';
      const isPsychicGhost = gymTheme === 'psychic' || gymTheme === 'ghost' || gymTheme === 'fairy';
      const isPoisonDark = gymTheme === 'poison' || gymTheme === 'dark';
      const isRockGround = gymTheme === 'rock' || gymTheme === 'ground';

      // 1. Elemental Arena Base Floor
      const baseFloor = isFire
        ? TileId.VOLCANO_FLOOR
        : isWaterIce
          ? (gymTheme === 'ice' ? TileId.ICE_FLOOR : TileId.STONE_PATH)
          : isElectric
            ? TileId.METRO_ROAD
            : isGrassBug
              ? TileId.GRASS
              : isPsychicGhost
                ? (gymTheme === 'psychic' ? TileId.ULTRA_FLOOR : TileId.ZERO_FLOOR)
                : isPoisonDark || isRockGround
                  ? TileId.RUINS_FLOOR
                  : TileId.INDOOR_FLOOR;
      for (let y = 1; y < h - 1; y++) {
        for (let x = 1; x < w - 1; x++) {
          ctx.ground[y][x] = baseFloor;
        }
      }

      // 2. Center Challenger Walkway (always clear & unobstructed)
      const walkwayTile = isWaterIce
        ? TileId.BRIDGE
        : isRockGround
          ? TileId.DIRT_PATH
          : TileId.LEAGUE_CARPET;
      for (let y = 6; y <= h - 2; y++) {
        ctx.ground[y][7] = walkwayTile;
        ctx.ground[y][8] = walkwayTile;
      }

      // 3. Side Perimeter Decorative Pools / Flora / Lava Moats (col 1..2 & w-3..w-2)
      if (isWaterIce || isFire || isPoisonDark) {
        const moatTile = isFire
          ? TileId.LAVA
          : isPoisonDark
            ? TileId.SWAMP_WATER
            : gymTheme === 'ice'
              ? TileId.ICE_FLOOR
              : TileId.WATER;
        for (let y = 7; y <= h - 3; y++) {
          for (const mx of [1, 2, w - 3, w - 2]) {
            ctx.ground[y][mx] = moatTile;
            ctx.collision[y][mx] = moatTile === TileId.LAVA || moatTile === TileId.WATER || moatTile === TileId.SWAMP_WATER;
          }
        }
      } else if (isGrassBug) {
        for (let y = 7; y <= h - 3; y += 2) {
          putDecor(2, y, TileId.FLOWER_BED, false);
          putDecor(w - 3, y, TileId.FLOWER_BED, false);
          putDecor(1, y + 1, TileId.BUSH, true);
          putDecor(w - 2, y + 1, TileId.BUSH, true);
        }
      }

      // 4. Raised North Dais for Gym Leader
      for (let y = 2; y <= 5; y++) {
        for (let x = 3; x <= w - 4; x++) {
          ctx.ground[y][x] = isPsychicGhost ? TileId.ZERO_FLOOR : TileId.PLAZA_TILE;
          ctx.elevation[y][x] = 1;
        }
      }
      for (let x = 3; x <= w - 4; x++) {
        putDecor(x, 6, TileId.CLIFF_WALL, true);
      }
      putDecor(7, 6, TileId.CLIFF_STAIRS, false);
      putDecor(8, 6, TileId.CLIFF_STAIRS, false);
      ctx.ground[6][7] = walkwayTile;
      ctx.ground[6][8] = walkwayTile;

      // 5. Elemental Pillars & Lighting along arena edges (cols 3 and w-4)
      const pillarTile = isRockGround
        ? TileId.CANYON_ROCK
        : isFire
          ? TileId.VOLCANO_ROCK
          : isWaterIce
            ? (gymTheme === 'ice' ? TileId.ICE_PILLAR : TileId.FOUNTAIN)
            : isPsychicGhost
              ? (gymTheme === 'psychic' ? TileId.ULTRA_CRYSTAL : TileId.ZERO_CRYSTAL)
              : isGrassBug
                ? TileId.TREE
                : isPoisonDark
                  ? TileId.RUINS_PILLAR
                  : TileId.STATUE;
      const lampTile = isElectric ? TileId.METRO_LAMP : TileId.LAMP_POST;
      const lightColor = isFire
        ? '#FB923C'
        : isWaterIce
          ? '#38BDF8'
          : isElectric
            ? '#FDE047'
            : isPsychicGhost
              ? '#E879F9'
              : isGrassBug
                ? '#4ADE80'
                : isPoisonDark
                  ? '#A855F7'
                  : '#FDBA74';

      for (let y = 8; y <= 14; y += 3) {
        putDecor(3, y, pillarTile, true);
        putDecor(w - 4, y, pillarTile, true);
        putDecor(3, y - 1, lampTile, true);
        putDecor(w - 4, y - 1, lampTile, true);
        addWarmLight(3, y - 1, lightColor, 46);
        addWarmLight(w - 4, y - 1, lightColor, 46);
      }
      addWarmLight(8, 4, lightColor, 68);
      break;
    }
  }

  // Exit portal mats along bottom door & clear spawn
  for (const p of ctx.portals) {
    ctx.ground[p.y][p.x] = TileId.LEAGUE_CARPET;
    ctx.decor[p.y][p.x] = TileId.PORTAL_MAT;
    ctx.collision[p.y][p.x] = false;
  }
  ctx.collision[spawnY][spawnX] = false;
  ctx.decor[spawnY][spawnX] = TileId.NONE;

  return { chests: [], signs: [] };
}
