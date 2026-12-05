import fs from 'node:fs';
import path from 'node:path';
import { MOVES_LIST, ZONES_BY_ID } from '@pokemon/game-data';
import {
  INTERIOR_ZONES_BY_ID,
  INTERIOR_ZONE_IDS,
  getNpcsForZoneOrInterior,
  resolveZoneOrInteriorDef,
} from '@pokemon/shared';
import { describe, expect, it } from 'vitest';
import {
  ALL_MOVE_VFX_STYLES,
  CANONICAL_MOVE_VFX_OVERRIDES,
  HANDCRAFTED_KANTO_ZONE_IDS,
  OFFENSIVE_VFX_STYLES,
  PixelAssetManager,
  PixelBattleRenderer,
  PixelOverworldRenderer,
  STATUS_VFX_STYLES,
  TILE_SIZE,
  TileId,
  UnifiedInputController,
  VIRTUAL_HEIGHT,
  VIRTUAL_WIDTH,
  applyShinyPaletteToImageData,
  buildZoneTilemap,
  computeTrimmedAlphaBounds,
  computeViewportLayout,
  detectContextBfs,
  drawCanonicalOffensiveVfx,
  drawCanonicalStatusVfx,
  drawCombatantStatusAura,
  drawElementalMoveVfx,
  drawTrainerPaperDoll,
  findGridPath,
  getDirectionalShadowOffset,
  getRegionalPalette,
  getTimeLightingConfig,
  getWeatherParticleCount,
  isHandcraftedKantoZone,
  isInteriorTilemapZone,
  isStatusVfxStyle,
  isTileWalkable,
  resolveBattleSpriteSize,
  resolveElementalSheetCharacterKey,
  resolveHdCharacterKey,
  resolveMoveVfxSpec,
  resolveOutfitPieceColors,
  resolveSpecialOutfitCharacterKey,
  type BattleSnapshot,
  type InputActionEvent,
  type MapZoneDef,
  type MoveVfxStyle,
  type OverworldPlayerState,
  type PrimaryStatus,
  type TimePeriod,
  type VfxRenderContext,
  type WeatherType,
} from './index';

function makeZone(overrides: Partial<MapZoneDef> = {}): MapZoneDef {
  return {
    id: 'test-zone',
    name: 'Test Zone',
    name_vi: 'Khu Thử Nghiệm',
    region: 'kanto',
    chapter: 1,
    tier_min_level: 3,
    tier_max_level: 8,
    biome: 'town',
    width: 28,
    height: 20,
    spawn_x: 14,
    spawn_y: 10,
    has_pokecenter: true,
    has_pokemart: true,
    gym_id: 'gym-pewter',
    portals: [
      { x: 14, y: 0, target_zone: 'route-north', target_x: 10, target_y: 18, label: 'North Gate' },
      { x: 27, y: 10, target_zone: 'route-east', target_x: 1, target_y: 10, label: 'East Gate' },
      { x: 0, y: 10, target_zone: 'route-west', target_x: 26, target_y: 10, label: 'West Gate' },
      { x: 14, y: 19, target_zone: 'route-south', target_x: 10, target_y: 1, label: 'South Gate' },
    ],
    obstacles: [
      { x: 6, y: 15, bfs_id: 'BFS-01', label: 'Cut Tree' },
      { x: 22, y: 15, bfs_id: 'BFS-03', label: 'Cracked Rock' },
    ],
    spawns: [
      { species_id: 16, min_level: 3, max_level: 5, weight: 50, method: 'grass' },
      { species_id: 25, min_level: 4, max_level: 6, weight: 10, method: 'grass' },
    ],
    npcs: ['npc-oak', 'npc-brock'],
    layout_seed: 202604,
    accent_color: '#B6A136',
    ...overrides,
  };
}

describe('buildZoneTilemap', () => {
  it('is 100% deterministic for the same layout_seed', () => {
    const zone = makeZone();
    const mapA = buildZoneTilemap(zone);
    const mapB = buildZoneTilemap(zone);

    expect(mapA.ground).toEqual(mapB.ground);
    expect(mapA.decor).toEqual(mapB.decor);
    expect(mapA.collision).toEqual(mapB.collision);
    expect(mapA.encounter).toEqual(mapB.encounter);
    expect(mapA.buildings).toEqual(mapB.buildings);
  });

  it('places PokéCenter, PokéMart, Gym, and wild tall-grass encounters when configured', () => {
    const zone = makeZone({
      has_pokecenter: true,
      has_pokemart: true,
      gym_id: 'gym-brock',
      width: 32,
      height: 24,
    });
    const map = buildZoneTilemap(zone);

    const kinds = new Set(map.buildings.map((b) => b.kind));
    expect(kinds.has('pokecenter')).toBe(true);
    expect(kinds.has('pokemart')).toBe(true);
    expect(kinds.has('gym')).toBe(true);

    let encounterTiles = 0;
    for (let y = 0; y < map.height; y++) {
      for (let x = 0; x < map.width; x++) {
        if (map.encounter[y][x]) encounterTiles++;
      }
    }
    expect(encounterTiles).toBeGreaterThan(0);
    expect(map.lightSources.length).toBeGreaterThan(0);
  });

  it('guarantees spawn, all portals, NPCs, and BFS obstacles are walkable and connected across all 10 biomes', () => {
    const biomes: MapZoneDef['biome'][] = [
      'town',
      'route',
      'forest',
      'cave',
      'water',
      'indoor',
      'volcano',
      'ice',
      'island',
      'league',
    ];

    for (let i = 0; i < biomes.length; i++) {
      const biome = biomes[i];
      const zone = makeZone({
        id: `zone-${biome}`,
        biome,
        layout_seed: 1000 + i * 77,
        has_pokecenter: biome === 'town',
        has_pokemart: biome === 'town',
        gym_id: biome === 'town' ? 'gym-test' : undefined,
        portals: [
          { x: 0, y: 9, target_zone: 'west', target_x: 1, target_y: 9, label: 'West' },
          { x: 27, y: 12, target_zone: 'east', target_x: 1, target_y: 12, label: 'East' },
          { x: 14, y: 0, target_zone: 'north', target_x: 14, target_y: 18, label: 'North' },
          { x: 2, y: 19, target_zone: 'south-corner', target_x: 2, target_y: 1, label: 'South Corner' },
        ],
        obstacles: [{ x: 20, y: 6, bfs_id: 'BFS-06', label: 'Strength Boulder' }],
      });

      const npcs = [
        { x: 8, y: 8 },
        { x: 22, y: 14 },
      ];
      const tilemap = buildZoneTilemap(zone, npcs);

      // Spawn MUST be walkable
      expect(tilemap.collision[tilemap.spawnY][tilemap.spawnX]).toBe(false);

      // Every portal MUST be walkable and reachable from spawn via A*
      for (const portal of tilemap.portals) {
        expect(tilemap.collision[portal.y][portal.x]).toBe(false);
        const path = findGridPath(tilemap, tilemap.spawnX, tilemap.spawnY, portal.x, portal.y);
        expect(path.length).toBeGreaterThan(0);
        expect(path[path.length - 1]).toEqual({ x: portal.x, y: portal.y });
      }

      // Every obstacle MUST be reachable from spawn
      for (const obs of tilemap.obstacles) {
        const path = findGridPath(tilemap, tilemap.spawnX, tilemap.spawnY, obs.x, obs.y);
        expect(path.length).toBeGreaterThan(0);
        // Locked BFS blocks dynamic walkability check; unlocked allows it
        expect(isTileWalkable(tilemap, obs.x, obs.y, [])).toBe(false);
        expect(isTileWalkable(tilemap, obs.x, obs.y, [obs.bfs_id])).toBe(true);
      }

      // Every NPC MUST be reachable from spawn
      for (const npc of npcs) {
        const path = findGridPath(tilemap, tilemap.spawnX, tilemap.spawnY, npc.x, npc.y);
        expect(path.length).toBeGreaterThan(0);
      }
    }
  });
});

describe('findGridPath (A* Pathfinder)', () => {
  it('finds shortest path around a U-shaped wall barrier', () => {
    // 7x7 grid with a U-shaped wall separating (1,3) and (5,3)
    const grid = Array.from({ length: 7 }, () => Array(7).fill(false));
    grid[2][3] = true;
    grid[3][3] = true;
    grid[4][3] = true;
    grid[2][2] = true;
    grid[4][2] = true;

    const path = findGridPath(grid, 1, 3, 5, 3);
    expect(path.length).toBeGreaterThan(4);
    expect(path[path.length - 1]).toEqual({ x: 5, y: 3 });

    // Every step must be orthogonally adjacent and walkable
    let prev = { x: 1, y: 3 };
    for (const step of path) {
      expect(Math.abs(step.x - prev.x) + Math.abs(step.y - prev.y)).toBe(1);
      expect(grid[step.y][step.x]).toBe(false);
      prev = step;
    }
  });

  it('returns empty array when already at goal or goal is completely walled off', () => {
    const grid = Array.from({ length: 5 }, () => Array(5).fill(false));
    expect(findGridPath(grid, 2, 2, 2, 2)).toEqual([]);

    // Enclose (4,4) completely
    grid[3][4] = true;
    grid[4][3] = true;
    expect(findGridPath(grid, 0, 0, 4, 4)).toEqual([]);
  });

  it('walks to closest walkable neighbor when tapping a blocked NPC with allowGoalBlocked', () => {
    const grid = Array.from({ length: 6 }, () => Array(6).fill(false));
    grid[3][3] = true; // NPC standing here

    const path = findGridPath(grid, 1, 3, 3, 3, { allowGoalBlocked: true });
    expect(path.length).toBeGreaterThan(0);
    const last = path[path.length - 1];
    expect(Math.abs(last.x - 3) + Math.abs(last.y - 3)).toBe(1);
    expect(grid[last.y][last.x]).toBe(false);
  });
});

describe('computeViewportLayout (PC Integer Scaling & Mobile Safe-Area Tile Expansion)', () => {
  it('uses strict integer scaling of 480x270 on PC viewports', () => {
    const fullHd = computeViewportLayout({ containerWidth: 1920, containerHeight: 1080, mode: 'pc' });
    expect(fullHd.virtualWidth).toBe(VIRTUAL_WIDTH);
    expect(fullHd.virtualHeight).toBe(VIRTUAL_HEIGHT);
    expect(fullHd.scale).toBe(4);
    expect(fullHd.displayWidth).toBe(1920);
    expect(fullHd.displayHeight).toBe(1080);
    expect(fullHd.extraTilesX).toBe(0);

    const qhd = computeViewportLayout({ containerWidth: 1440, containerHeight: 810, mode: 'pc' });
    expect(qhd.scale).toBe(3);
    expect(qhd.displayWidth).toBe(1440);
    expect(qhd.displayHeight).toBe(810);

    const hd720 = computeViewportLayout({ containerWidth: 1280, containerHeight: 720, mode: 'pc' });
    expect(hd720.scale).toBe(2);
    expect(hd720.displayWidth).toBe(960);
    expect(hd720.displayHeight).toBe(540);
    expect(hd720.offsetX).toBe(160);
    expect(hd720.offsetY).toBe(90);
  });

  it('expands horizontal tiles on ultrawide 20:9 / 19.5:9 Mobile screens without stretching pixels', () => {
    // 20:9 phone in landscape (e.g. 900x405 CSS @ DPR 3) with notch safe-area insets
    const mob = computeViewportLayout({
      containerWidth: 900,
      containerHeight: 405,
      devicePixelRatio: 3,
      mode: 'mobile',
      safeAreaInsets: { left: 32, right: 16, top: 0, bottom: 12 },
    });

    expect(mob.isPortrait).toBe(false);
    expect(mob.virtualHeight).toBe(VIRTUAL_HEIGHT);
    expect(mob.virtualWidth).toBeGreaterThan(VIRTUAL_WIDTH);
    expect(mob.virtualWidth % 16).toBe(0);
    expect(mob.extraTilesX).toBeGreaterThan(0);

    // Square pixel check: X scale === Y scale (zero non-uniform distortion)
    const ratioX = mob.displayWidth / mob.virtualWidth;
    const ratioY = mob.displayHeight / mob.virtualHeight;
    expect(Math.abs(ratioX - ratioY)).toBeLessThan(0.02);
  });

  it('handles Mobile portrait orientation cleanly with square pixels', () => {
    const portrait = computeViewportLayout({
      containerWidth: 390,
      containerHeight: 844,
      devicePixelRatio: 3,
      mode: 'mobile',
    });
    expect(portrait.isPortrait).toBe(true);
    expect(portrait.virtualHeight).toBeGreaterThan(VIRTUAL_HEIGHT);
    expect(portrait.scale).toBeGreaterThanOrEqual(1);
  });

  it('preserves 270px GBA/DS zoom on wide PC stages and square pixels on taller stages', () => {
    for (const [w, h, wide] of [
      [1280, 668, true],
      [1366, 716, true],
      [1920, 1028, true],
      [1440, 848, false],
    ] as const) {
      const vp = computeViewportLayout({
        containerWidth: w,
        containerHeight: h,
        mode: 'pc',
        adaptivePcFill: true,
      });
      if (wide) expect(vp.virtualHeight).toBe(VIRTUAL_HEIGHT);
      else expect(vp.virtualWidth).toBe(VIRTUAL_WIDTH);
      expect(vp.displayWidth).toBe(w);
      expect(vp.displayHeight).toBe(h);
      const ratioX = vp.displayWidth / vp.virtualWidth;
      const ratioY = vp.displayHeight / vp.virtualHeight;
      expect(Math.abs(ratioX - ratioY)).toBeLessThan(0.02);
    }
  });

  it('maps screenToTile accurately below top header and under object-fit cover', () => {
    const zone = makeZone({ width: 30, height: 24 });
    const tm = buildZoneTilemap(zone);
    const renderer = new PixelOverworldRenderer({
      mode: 'pc',
      adaptivePcFill: true,
    });
    const fakeCanvas = {
      width: 0,
      height: 0,
      style: {} as Record<string, string>,
      getContext: () => null,
      getBoundingClientRect: () => ({
        left: 0,
        top: 52,
        width: 1280,
        height: 668,
        right: 1280,
        bottom: 720,
      }),
    } as unknown as HTMLCanvasElement;

    renderer.attach(fakeCanvas);
    renderer.resize(1280, 668, 1);
    renderer.setTilemap(tm);
    renderer.setLocalPlayerId('p1');
    renderer.upsertPlayer({
      player_id: 'p1',
      display_name: 'Red',
      zone_id: tm.zoneId,
      channel: 1,
      x: 14,
      y: 0,
      facing: 'up',
      platform: 'pc',
      outfit_visual: { HEAD: null, BODY: null, LEGS_BOOTS: null, ACCESSORY_CLOAK: null },
      outfit_tier: 1,
      partner_species_id: null,
      partner_is_shiny: false,
      partner_is_alpha: false,
      partner_cosmetic_id: null,
      in_battle: false,
    });

    const mockCtx = {
      save() {},
      restore() {},
      scale() {},
      fillRect() {},
      strokeRect() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      closePath() {},
      fill() {},
      stroke() {},
      arc() {},
      ellipse() {},
      quadraticCurveTo() {},
      fillText() {},
      measureText: () => ({ width: 40 }),
      drawImage() {},
      translate() {},
      rotate() {},
      createLinearGradient: () => ({ addColorStop() {} }),
      createRadialGradient: () => ({ addColorStop() {} }),
    } as unknown as CanvasRenderingContext2D;

    renderer.renderFrame(1000, 16, mockCtx);
    const cam = renderer.getCameraPosition();
    expect(cam.y).toBe(0); // strictly inside map bounds (no dark void above y=0!)

    // Clicking inside top row right below 52px header maps directly to tile y=0!
    const vp = renderer.getViewportLayout();
    const scaleX = 1280 / vp.virtualWidth;
    const scaleY = 668 / vp.virtualHeight;
    const clickX = (14 * TILE_SIZE + 8 - cam.x) * scaleX;
    const clickY = 52 + (0 * TILE_SIZE + 8 - cam.y) * scaleY;
    const tile = renderer.screenToTile(clickX, clickY);
    expect(tile).toEqual({ x: 14, y: 0 });
  });
});

describe('Lighting & Weather (4 SSOT-3 Time Periods + 50% Mobile Low-Power Mode)', () => {
  it('defines distinct lighting presets for all 4 time periods', () => {
    const periods: TimePeriod[] = ['MORNING_06_10', 'DAY_10_18', 'DUSK_18_20', 'NIGHT_20_06'];
    const configs = periods.map((p) => getTimeLightingConfig(p));

    // All 4 tints must be distinct
    const uniqueTints = new Set(configs.map((c) => c.tintColor));
    expect(uniqueTints.size).toBe(4);

    // Day has zero darkness & zero streetlamp glow; Night has maximum darkness & full streetlamp glow
    expect(getTimeLightingConfig('DAY_10_18').darknessAlpha).toBe(0);
    expect(getTimeLightingConfig('DAY_10_18').lampIntensity).toBe(0);
    expect(getTimeLightingConfig('DUSK_18_20').lampIntensity).toBeGreaterThan(0.4);
    expect(getTimeLightingConfig('NIGHT_20_06').lampIntensity).toBe(1);
    expect(getTimeLightingConfig('NIGHT_20_06').darknessAlpha).toBeGreaterThan(
      getTimeLightingConfig('DUSK_18_20').darknessAlpha
    );
  });

  it('reduces weather particle density by 50% in lowPowerMode', () => {
    const weathers: WeatherType[] = ['rain', 'sun', 'sandstorm', 'snow', 'heavy_fog'];
    for (const w of weathers) {
      const normal = getWeatherParticleCount(w, false);
      const low = getWeatherParticleCount(w, true);
      expect(normal).toBeGreaterThan(0);
      expect(low).toBe(Math.ceil(normal * 0.5));
      expect(low).toBeLessThan(normal);
    }
  });
});

describe('Shiny Palette-Swap & UnifiedInputController', () => {
  it('applies exact shiny palette LUT swaps while preserving transparency', () => {
    // 3 pixels: red (#FF0000), transparent, black outline (#101010)
    const pixels = new Uint8ClampedArray([
      255, 0, 0, 255,
      0, 255, 0, 0,
      16, 16, 16, 255,
    ]);
    applyShinyPaletteToImageData(pixels, { '#FF0000': '#FFD700' }, 6);
    expect([pixels[0], pixels[1], pixels[2], pixels[3]]).toEqual([255, 215, 0, 255]);
    expect(pixels[7]).toBe(0); // transparent pixel unchanged
    expect([pixels[8], pixels[9], pixels[10]]).toEqual([16, 16, 16]); // dark outline preserved

    // Fallback default anchors exist even before sheets are loaded
    const assets = new PixelAssetManager('default');
    const anchors = assets.getPokemonAnchors(25);
    expect(anchors.head.x).toBeGreaterThan(0);
    expect(anchors.neck.y).toBeGreaterThan(anchors.head.y);
  });

  it('handles PC hotkeys (WASD, 1-4, F1-F8), Mobile virtual D-Pad, Tap-to-Move, and Context BFS', () => {
    const input = new UnifiedInputController();
    const events: InputActionEvent[] = [];
    input.onAction((e) => events.push(e));

    input.handleKeyDown({ code: 'KeyW', repeat: false, target: null, preventDefault: () => {} });
    input.handleKeyDown({ code: 'ShiftLeft', repeat: false, target: null, preventDefault: () => {} });
    expect(input.getNextDirection()).toBe('up');
    expect(input.isSprinting()).toBe(true);

    input.handleKeyDown({ code: 'Digit2', repeat: false, target: null, preventDefault: () => {} });
    input.handleKeyDown({ code: 'F5', repeat: false, target: null, preventDefault: () => {} });
    input.handleKeyDown({ code: 'KeyZ', repeat: false, target: null, preventDefault: () => {} });
    input.handleKeyUp({ code: 'KeyW' });
    input.handleKeyUp({ code: 'ShiftLeft' });

    expect(events).toEqual([
      { type: 'BATTLE_MOVE', moveIndex: 1 },
      { type: 'TRIGGER_BFS', bfsId: 'BFS-05' },
      { type: 'INTERACT' },
    ]);

    // Tap-to-Move A* queue + Context BFS detection
    const zone = makeZone({
      obstacles: [{ x: 14, y: 9, bfs_id: 'BFS-01', label: 'Cut Bush' }],
    });
    const tilemap = buildZoneTilemap(zone);
    const ctxBfs = detectContextBfs(tilemap, 14, 10, 'up', ['BFS-01']);
    expect(ctxBfs?.bfsId).toBe('BFS-01');
    expect(ctxBfs?.unlocked).toBe(true);

    // Ensure TileId.BFS_CUT was placed on obstacle tile
    expect(tilemap.decor[9][14]).toBe(TileId.BFS_CUT);

    // Tap-to-Move steps forward, then gets cancelled immediately by virtual D-Pad
    input.planPathToTile(tilemap, tilemap.spawnX, tilemap.spawnY, tilemap.portals[0].x, tilemap.portals[0].y);
    expect(input.getActivePath().length).toBeGreaterThan(0);
    expect(input.getNextDirection(tilemap.spawnX, tilemap.spawnY)).not.toBeNull();

    input.setVirtualDirection('right');
    expect(input.getActivePath().length).toBe(0);
    expect(input.getNextDirection()).toBe('right');
  });
});

function createMockCanvas2dContext(): { ctx: CanvasRenderingContext2D; saveDepth: () => number } {
  let depth = 0;
  const noop = () => {};
  const mockGradient = { addColorStop: noop };
  const ctx = {
    fillStyle: '#000000',
    strokeStyle: '#000000',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    globalAlpha: 1,
    globalCompositeOperation: 'source-over',
    font: '10px sans-serif',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    imageSmoothingEnabled: false,
    imageSmoothingQuality: 'low',
    save: () => {
      depth += 1;
    },
    restore: () => {
      depth -= 1;
    },
    scale: noop,
    translate: noop,
    rotate: noop,
    clip: noop,
    beginPath: noop,
    closePath: noop,
    moveTo: noop,
    lineTo: noop,
    quadraticCurveTo: noop,
    bezierCurveTo: noop,
    arc: noop,
    ellipse: noop,
    rect: noop,
    fill: noop,
    stroke: noop,
    fillRect: noop,
    strokeRect: noop,
    clearRect: noop,
    fillText: noop,
    strokeText: noop,
    measureText: (text: string) => ({ width: text.length * 6 }),
    setLineDash: noop,
    drawImage: noop,
    createLinearGradient: () => mockGradient,
    createRadialGradient: () => mockGradient,
  };
  return { ctx: ctx as unknown as CanvasRenderingContext2D, saveDepth: () => depth };
}

function makeBattleSnapshot(overrides: Partial<BattleSnapshot> = {}): BattleSnapshot {
  const emptyHazards = {
    stealth_rock: false,
    spikes: 0,
    toxic_spikes: 0,
    sticky_web: false,
    reflect_turns: 0,
    light_screen_turns: 0,
    aurora_veil_turns: 0,
    tailwind_turns: 0,
  };
  const emptyStages = { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 };

  return {
    battle_id: 'battle-vfx-test-1',
    mode: 'WILD',
    turn: 1,
    weather: 'clear',
    weather_turns: 0,
    terrain: 'none',
    terrain_turns: 0,
    pvp_firewall_active: false,
    normalized_lv50: false,
    can_catch: true,
    can_run: true,
    can_mega: true,
    mega_used: false,
    opponent_name: 'Wild Bulbasaur',
    player_active: {
      uid: 'p-charmander',
      species_id: 4,
      name: 'Charmander',
      level: 10,
      types: ['fire'],
      current_hp: 30,
      max_hp: 30,
      status: 'none',
      ability: 'blaze',
      is_shiny: false,
      is_alpha: false,
      is_mega: false,
      held_item_id: null,
      cosmetic_id: null,
      stages: { ...emptyStages },
    },
    opponent_active: {
      uid: 'o-bulbasaur',
      species_id: 1,
      name: 'Bulbasaur',
      level: 9,
      types: ['grass', 'poison'],
      current_hp: 28,
      max_hp: 28,
      status: 'none',
      ability: 'overgrow',
      is_shiny: false,
      is_alpha: false,
      is_mega: false,
      held_item_id: null,
      cosmetic_id: null,
      stages: { ...emptyStages },
    },
    player_party_summary: [
      {
        uid: 'p-charmander',
        species_id: 4,
        name: 'Charmander',
        hp: 30,
        max_hp: 30,
        status: 'none',
        fainted: false,
      },
    ],
    opponent_party_remaining: 1,
    player_hazards: { ...emptyHazards },
    opponent_hazards: { ...emptyHazards },
    status: 'ACTIVE',
    logs: [],
    ...overrides,
  };
}

describe('Canonical Move VFX Catalog, Renderers & Battle Choreography', () => {
  it('resolves 100% of all 816 moves in MOVES_LIST to valid canonical specs with accurate iconic styles', () => {
    expect(MOVES_LIST.length).toBeGreaterThanOrEqual(800);
    expect(Object.keys(CANONICAL_MOVE_VFX_OVERRIDES).length).toBeGreaterThanOrEqual(180);

    const validStyles = new Set<string>(ALL_MOVE_VFX_STYLES);
    expect(OFFENSIVE_VFX_STYLES.length).toBe(29);
    expect(STATUS_VFX_STYLES.length).toBe(9);
    expect(ALL_MOVE_VFX_STYLES.length).toBe(38);

    for (const move of MOVES_LIST) {
      const spec = resolveMoveVfxSpec({
        moveName: move.display_name,
        moveType: move.type,
        moveCategory: move.category,
      });
      expect(validStyles.has(spec.style)).toBe(true);
      expect(spec.isStatusStyle).toBe(isStatusVfxStyle(spec.style));
      expect(spec.durationMs).toBeGreaterThan(0);
      expect(spec.impactRatio).toBeGreaterThan(0);
      expect(spec.impactRatio).toBeLessThanOrEqual(1);
      expect(spec.primaryColor).toBeTruthy();

      // Vietnamese localized name resolves identically to canonical English display_name
      if (move.name_vi) {
        const viSpec = resolveMoveVfxSpec({
          moveName: move.name_vi,
          moveType: move.type,
          moveCategory: move.category,
        });
        expect(viSpec.style).toBe(spec.style);
      }
    }

    // Verify iconic canonical move mappings
    const iconicExpected: Array<[string, MoveVfxStyle]> = [
      ['Flamethrower', 'flame_stream'],
      ['Fire Blast', 'fire_blast_kanji'],
      ['Thunderbolt', 'electric_bolt'],
      ['Hydro Pump', 'water_jet'],
      ['Surf', 'surf_wave'],
      ['Razor Leaf', 'leaf_barrage'],
      ['Vine Whip', 'whip_tail'],
      ['Scratch', 'claw_slash'],
      ['Slash', 'claw_slash'],
      ['Bite', 'fang_bite'],
      ['Crunch', 'fang_bite'],
      ['Earthquake', 'earth_quake'],
      ['Growl', 'sound_wave'],
      ['Swords Dance', 'stat_boost'],
      ['Protect', 'barrier_shield'],
      ['Recover', 'heal_drain'],
      ['Giga Drain', 'heal_drain'],
      ['Shadow Ball', 'orb_projectile'],
      ['Psychic', 'wave_pulse'],
      ['Draco Meteor', 'meteor_rain'],
      ['Hyper Beam', 'energy_beam'],
      ['Solar Beam', 'energy_beam'],
      ['Ice Beam', 'energy_beam'],
    ];

    for (const [moveName, expectedStyle] of iconicExpected) {
      const spec = resolveMoveVfxSpec({ moveName });
      expect(spec.style, `${moveName} should resolve to ${expectedStyle}`).toBe(expectedStyle);
    }
  });

  it('renders all 38 distinct MoveVfxStyle values and all persistent PrimaryStatus auras with zero errors', () => {
    const { ctx, saveDepth } = createMockCanvas2dContext();
    const sampleProgresses = [0, 0.25, 0.5, 0.85, 1];

    for (const style of ALL_MOVE_VFX_STYLES) {
      const isStatus = isStatusVfxStyle(style);
      for (const progress of sampleProgresses) {
        const rc: VfxRenderContext = {
          ctx,
          spec: {
            style,
            isStatusStyle: isStatus,
            primaryColor: '#F97316',
            secondaryColor: '#38BDF8',
            accentColor: '#FEF08A',
            durationMs: 650,
            impactRatio: 0.5,
            shakeMagnitude: isStatus ? 0 : 3.5,
            actorMotion: isStatus ? 'rise' : 'lunge',
            targetMotion: isStatus ? 'none' : 'shake',
          },
          moveType: 'fire',
          actorX: 132,
          actorY: 194,
          targetX: 350,
          targetY: 92,
          actorSide: 'player',
          targetSide: 'opponent',
          progress,
          timeMs: 1200 + progress * 650,
          lowPowerMode: false,
        };

        expect(() => {
          if (isStatus) {
            drawCanonicalStatusVfx(rc);
          } else {
            drawCanonicalOffensiveVfx(rc);
          }
        }).not.toThrow();
        expect(saveDepth()).toBe(0);
      }
    }

    // All persistent primary status auras (burn, paralysis, poison, bad_poison, sleep, freeze, none)
    const statuses: PrimaryStatus[] = ['none', 'burn', 'paralysis', 'poison', 'bad_poison', 'sleep', 'freeze'];
    for (const status of statuses) {
      expect(() => {
        drawCombatantStatusAura(ctx, status, 350, 92, 30, 2400, false);
        drawCombatantStatusAura(ctx, status, 132, 194, 30, 2850, true);
      }).not.toThrow();
      expect(saveDepth()).toBe(0);
    }

    // Legacy drawElementalMoveVfx wrapper remains backwards-compatible
    expect(() => {
      drawElementalMoveVfx(ctx, 'fire', 350, 92, 0.5, 1500);
      drawElementalMoveVfx(ctx, 'electric', 132, 194, 0.6, 1600);
    }).not.toThrow();
    expect(saveDepth()).toBe(0);
  });

  it('schedules sequential canonical move VFX cleanly in PixelBattleRenderer.setSnapshot and renders all frames', () => {
    const renderer = new PixelBattleRenderer({
      biome: 'route',
      timePeriod: 'DAY_10_18',
      showHud: true,
    });
    const { ctx, saveDepth } = createMockCanvas2dContext();

    // Initial battle snapshot
    const initialSnap = makeBattleSnapshot();
    renderer.setSnapshot(initialSnap, 1000);

    // Turn 1: Player uses Ember (with Burn inflict), Opponent uses Growl (with stat drop)
    const turn1Snap = makeBattleSnapshot({
      turn: 2,
      player_active: {
        ...initialSnap.player_active,
        current_hp: 24,
        status: 'paralysis',
      },
      opponent_active: {
        ...initialSnap.opponent_active,
        current_hp: 10,
        status: 'burn',
      },
      logs: [
        {
          turn: 1,
          text: 'Charmander sử dụng Tia Lửa!',
          kind: 'info',
          move_name: 'Ember',
          move_category: 'Special',
          actor_side: 'player',
          target_side: 'opponent',
          vfx_type: 'fire',
          vfx_event: 'move',
        },
        {
          turn: 1,
          text: 'Bulbasaur chịu 18 sát thương! Siêu hiệu quả!',
          kind: 'super',
          move_name: 'Ember',
          move_category: 'Special',
          actor_side: 'player',
          target_side: 'opponent',
        },
        {
          turn: 1,
          text: 'Bulbasaur bị bỏng!',
          kind: 'status',
          target_side: 'opponent',
          vfx_type: 'fire',
          vfx_event: 'status_inflict',
        },
        {
          turn: 1,
          text: 'Bulbasaur sử dụng Gầm Gừ!',
          kind: 'info',
          move_name: 'Growl',
          move_category: 'Status',
          actor_side: 'opponent',
          target_side: 'player',
          vfx_type: 'normal',
          vfx_event: 'move',
        },
        {
          turn: 1,
          text: 'Tấn công của Charmander giảm xuống!',
          kind: 'status',
          target_side: 'player',
          vfx_type: 'normal',
          vfx_event: 'stat_down',
        },
      ],
    });

    expect(() => renderer.setSnapshot(turn1Snap, 2000)).not.toThrow();

    // Also test backwards-compatible 3-arg and 4-arg triggerMoveVfx calls
    expect(() => renderer.triggerMoveVfx('electric', 'opponent', 3800)).not.toThrow();
    expect(() =>
      renderer.triggerMoveVfx('water', 'opponent', 4500, {
        moveName: 'Hydro Pump',
        moveCategory: 'Special',
        actorSide: 'player',
        vfxEvent: 'move',
      })
    ).not.toThrow();

    // Render across the full staggered timeline (Ember -> impact -> Burn -> Growl -> stat_down -> Thunderbolt -> Hydro Pump)
    for (const t of [2000, 2150, 2320, 2550, 2900, 3200, 3600, 4050, 4800, 5600]) {
      expect(() => renderer.render(ctx, t)).not.toThrow();
      expect(saveDepth()).toBe(0);
    }
  });
});

function makeOverworldPlayer(overrides: Partial<OverworldPlayerState> = {}): OverworldPlayerState {
  return {
    player_id: 'player-local-1',
    display_name: 'Red',
    zone_id: 'test-zone',
    channel: 1,
    x: 10,
    y: 10,
    facing: 'right',
    platform: 'pc',
    outfit_visual: {
      HEAD: null,
      BODY: null,
      LEGS_BOOTS: null,
      ACCESSORY_CLOAK: null,
    },
    outfit_tier: 1,
    partner_species_id: 25,
    partner_is_shiny: false,
    partner_is_alpha: false,
    partner_cosmetic_id: null,
    in_battle: false,
    ...overrides,
  };
}

describe('PixelOverworldRenderer Smooth 60 FPS Movement, Partner Trail & Camera', () => {
  it('produces strictly monotonic velocity-matched sub-pixel motion with zero pause gaps across chained steps', () => {
    const renderer = new PixelOverworldRenderer({ mode: 'pc', targetFps: 60 });
    const { ctx, saveDepth } = createMockCanvas2dContext();
    const map = buildZoneTilemap(makeZone({ width: 40, height: 30, spawn_x: 10, spawn_y: 10 }));
    const stepMs = PixelOverworldRenderer.WALK_STEP_MS;
    const dtMs = 1000 / 60;
    const expectedDeltaPerFrame = (TILE_SIZE / stepMs) * dtMs;

    renderer.setTilemap(map);
    renderer.setLocalPlayerId('player-local-1');
    renderer.setLocalStepSpeed(stepMs);

    let logicalX = 10;
    const player = makeOverworldPlayer({ x: logicalX, y: 10, facing: 'right' });
    renderer.setPlayers([player]);
    renderer.renderFrame(0, 0, ctx);

    // Chain 4 consecutive tiles using exact fractional step-progress carryover (same as PC/Mobile RAF loop)
    let stepProgress = 0;
    logicalX += 1;
    renderer.upsertPlayer({ ...player, x: logicalX });

    const sampledX: number[] = [];
    const frameDeltas: number[] = [];
    let prevX = renderer.getActorVisualState('player-local-1')!.visualX;

    // Simulate 38 frames (~633ms -> crosses 3+ full tile boundaries smoothly!)
    for (let frame = 1; frame <= 38; frame++) {
      stepProgress += dtMs / stepMs;
      if (stepProgress >= 1 && logicalX < 14) {
        stepProgress -= 1;
        logicalX += 1;
        renderer.upsertPlayer({ ...player, x: logicalX });
        // Also simulate React store echo calling setPlayers right after step
        renderer.setPlayers([{ ...player, x: logicalX }]);
      }

      renderer.renderFrame(frame * dtMs, dtMs, ctx);
      expect(saveDepth()).toBe(0);

      const state = renderer.getActorVisualState('player-local-1')!;
      const dx = state.visualX - prevX;
      sampledX.push(state.visualX);
      frameDeltas.push(dx);
      prevX = state.visualX;
    }

    // Strictly monotonic sub-pixel positions across every single 16.67ms frame (ZERO pause gaps!)
    for (let i = 1; i < sampledX.length; i++) {
      expect(sampledX[i]).toBeGreaterThan(sampledX[i - 1]);
    }
    for (const dx of frameDeltas) {
      expect(dx).toBeGreaterThan(0);
      expect(Math.abs(dx - expectedDeltaPerFrame)).toBeLessThan(0.08);
    }

    // Sprint speed smoothly accelerates velocity to match SPRINT_STEP_MS
    const sprintMs = PixelOverworldRenderer.SPRINT_STEP_MS;
    const expectedSprintDelta = (TILE_SIZE / sprintMs) * dtMs;
    renderer.setLocalStepSpeed(sprintMs);
    logicalX += 1;
    renderer.upsertPlayer({ ...player, x: logicalX });
    const beforeSprintX = renderer.getActorVisualState('player-local-1')!.visualX;
    renderer.renderFrame(40 * dtMs, dtMs, ctx);
    const sprintDx = renderer.getActorVisualState('player-local-1')!.visualX - beforeSprintX;
    expect(Math.abs(sprintDx - expectedSprintDelta)).toBeLessThan(0.08);
    expect(sprintDx).toBeGreaterThan(expectedDeltaPerFrame * 1.4);
  });

  it('smoothly interpolates Partner Pokémon toward prevTile instead of snapping instantaneously', () => {
    const renderer = new PixelOverworldRenderer({ mode: 'mobile', targetFps: 60 });
    const { ctx, saveDepth } = createMockCanvas2dContext();
    const map = buildZoneTilemap(makeZone({ width: 32, height: 24, spawn_x: 10, spawn_y: 10 }));

    renderer.setTilemap(map);
    renderer.setLocalPlayerId('player-local-1');
    renderer.setLocalStepSpeed(PixelOverworldRenderer.WALK_STEP_MS);

    const startPlayer = makeOverworldPlayer({ x: 10, y: 10, facing: 'right', partner_species_id: 25 });
    renderer.setPlayers([startPlayer]);
    renderer.renderFrame(0, 0, ctx);

    const initial = renderer.getActorVisualState('player-local-1')!;
    // Partner begins 1 tile behind trainer (tile 9 -> 144px)
    expect(initial.partnerVisualX).toBe(9 * TILE_SIZE);
    expect(initial.partnerVisualY).toBe(10 * TILE_SIZE);

    // Trainer steps right from (10,10) -> (11,10); partner target becomes prevTile (10,10) = 160px
    renderer.upsertPlayer({ ...startPlayer, x: 11, y: 10, facing: 'right' });

    // Immediately after upsert (before frame advances), partner must NOT have snapped to 160px!
    const beforeAdvance = renderer.getActorVisualState('player-local-1')!;
    expect(beforeAdvance.partnerVisualX).toBe(9 * TILE_SIZE);

    const partnerTrailX: number[] = [beforeAdvance.partnerVisualX];
    const dtMs = 1000 / 60;
    for (let f = 1; f <= 11; f++) {
      renderer.renderFrame(f * dtMs, dtMs, ctx);
      expect(saveDepth()).toBe(0);
      partnerTrailX.push(renderer.getActorVisualState('player-local-1')!.partnerVisualX);
    }

    // Intermediate frames must show continuous fractional progression (not an instant jump)
    expect(partnerTrailX[1]).toBeGreaterThan(9 * TILE_SIZE);
    expect(partnerTrailX[1]).toBeLessThan(10 * TILE_SIZE);
    expect(partnerTrailX[5]).toBeGreaterThan(partnerTrailX[1]);
    expect(partnerTrailX[5]).toBeLessThan(10 * TILE_SIZE);
    // Final frame arrives cleanly at prevTile (10, 10)
    expect(partnerTrailX[partnerTrailX.length - 1]).toBeCloseTo(10 * TILE_SIZE, 2);

    // Idle grace window prevents leg-twitch on immediate arrival, then resets to idle frame 0 after > 85ms
    renderer.renderFrame(12 * dtMs, 16.67, ctx);
    expect(renderer.getActorVisualState('player-local-1')!.isMoving).toBe(true);
    for (let f = 0; f < 6; f++) {
      renderer.renderFrame((13 + f) * dtMs, 20, ctx);
    }
    const rested = renderer.getActorVisualState('player-local-1')!;
    expect(rested.isMoving).toBe(false);
    expect(rested.walkFrame).toBe(0);
  });

  it('preserves camera state without snapping when setTilemap is called with the same zoneId', () => {
    const renderer = new PixelOverworldRenderer({ mode: 'mobile', targetFps: 60 });
    const { ctx } = createMockCanvas2dContext();
    const zoneDef = makeZone({ id: 'pallet_town', width: 50, height: 40, spawn_x: 20, spawn_y: 18 });
    const mapV1 = buildZoneTilemap(zoneDef);
    const mapV2SameZone = buildZoneTilemap(zoneDef);

    renderer.setTilemap(mapV1);
    renderer.setLocalPlayerId('player-local-1');
    const player = makeOverworldPlayer({ zone_id: 'pallet_town', x: 20, y: 18, facing: 'right' });
    renderer.setPlayers([player]);
    renderer.renderFrame(0, 16.67, ctx);

    const startCam = renderer.getCameraPosition();
    expect(startCam.initialized).toBe(true);

    // Move trainer 2 tiles right and render partway so camera is actively smoothly tracking
    renderer.upsertPlayer({ ...player, x: 21, y: 18 });
    for (let f = 1; f <= 6; f++) {
      renderer.renderFrame(f * 16.67, 16.67, ctx);
    }
    const midCam = renderer.getCameraPosition();
    expect(midCam.x).toBeGreaterThan(startCam.x);

    // Calling setTilemap with the SAME zoneId (e.g. NPC/quest re-memoization) MUST preserve camera cleanly!
    renderer.setTilemap(mapV2SameZone);
    const afterSameZone = renderer.getCameraPosition();
    expect(afterSameZone.initialized).toBe(true);
    expect(afterSameZone.x).toBeCloseTo(midCam.x, 5);
    expect(afterSameZone.y).toBeCloseTo(midCam.y, 5);

    // Switching to a DIFFERENT zoneId resets camera initialization so it centers on the new zone
    const nextZone = buildZoneTilemap(
      makeZone({ id: 'route_1', width: 50, height: 40, spawn_x: 12, spawn_y: 12 })
    );
    renderer.setTilemap(nextZone);
    expect(renderer.getCameraPosition().initialized).toBe(false);
  });
});

describe('17-Biome HD-2D Tilemap & Battle Stage Upgrades', () => {
  it('generates distinct biome tiles and passes connectivity across all 17 biomes', () => {
    const allBiomes: MapZoneDef['biome'][] = [
      'town',
      'route',
      'forest',
      'cave',
      'water',
      'indoor',
      'volcano',
      'ice',
      'island',
      'league',
      'desert',
      'swamp',
      'ruins',
      'city_metro',
      'canyon',
      'ultra_space',
      'area_zero',
    ];

    const battle = new PixelBattleRenderer({ targetFps: 60 });
    const { ctx, saveDepth } = createMockCanvas2dContext();

    for (let i = 0; i < allBiomes.length; i++) {
      const biome = allBiomes[i];
      const zone = makeZone({
        id: `biome-check-${biome}`,
        biome,
        layout_seed: 9000 + i * 31,
        has_pokecenter: biome === 'town' || biome === 'city_metro',
        has_pokemart: biome === 'town' || biome === 'city_metro',
        gym_id: biome === 'town' ? 'gym-test' : undefined,
      });
      const tilemap = buildZoneTilemap(zone);
      expect(tilemap.region).toBe('kanto');
      expect(tilemap.collision[tilemap.spawnY][tilemap.spawnX]).toBe(false);
      for (const p of tilemap.portals) {
        const path = findGridPath(tilemap, tilemap.spawnX, tilemap.spawnY, p.x, p.y);
        expect(path.length).toBeGreaterThan(0);
      }

      // Render overworld + battle frame for every single biome without throwing or leaking ctx stack
      const ow = new PixelOverworldRenderer({ mode: 'pc', targetFps: 60 });
      ow.setTilemap(tilemap);
      ow.renderFrame(1000, 16.67, ctx);
      expect(saveDepth()).toBe(0);

      battle.setBiome(biome);
      battle.render(ctx, 1000);
      expect(saveDepth()).toBe(0);
    }

    // Verify Area Zero & Ultra Space no longer reuse snow/ice borders
    const areaZeroMap = buildZoneTilemap(makeZone({ id: 'az', biome: 'area_zero' }));
    expect(areaZeroMap.decor[0][0]).toBe(TileId.ZERO_CRYSTAL);
    const ultraMap = buildZoneTilemap(makeZone({ id: 'us', biome: 'ultra_space' }));
    expect(ultraMap.decor[0][0]).toBe(TileId.ULTRA_CRYSTAL);
    const ruinsMap = buildZoneTilemap(makeZone({ id: 'ru', biome: 'ruins' }));
    expect(ruinsMap.decor[0][0]).toBe(TileId.RUINS_PILLAR);
  });

  it('safely returns null for unregistered custom Battle BGs and Landmarks and respects pixelCrisp flag', () => {
    const mgr = new PixelAssetManager('default', '/assets/packs');
    expect(mgr.isPixelCrisp).toBe(false);
    expect(mgr.getBattleBackgroundImage('desert')).toBeNull();
    expect(mgr.getLandmarkImage('pokecenter')).toBeNull();

    mgr.manifest = { pack: 'pixel-test', pixelCrisp: true };
    expect(mgr.isPixelCrisp).toBe(true);
  });

  it('trims transparent sprite margins, keeps equal Lv.49/Lv.50 base size, and supports 1:1 / 1.18x battle scale mode', () => {
    const w = 96;
    const h = 96;
    const rgba = new Uint8ClampedArray(w * h * 4);
    for (let y = 33; y < 63; y++) {
      for (let x = 30; x < 62; x++) {
        const off = (y * w + x) * 4;
        rgba[off] = 80;
        rgba[off + 1] = 200;
        rgba[off + 2] = 120;
        rgba[off + 3] = 255;
      }
    }
    expect(computeTrimmedAlphaBounds(rgba, w, h)).toEqual({ sx: 30, sy: 33, sw: 32, sh: 30 });
    expect(computeTrimmedAlphaBounds(new Uint8ClampedArray(w * h * 4), w, h)).toEqual({ sx: 0, sy: 0, sw: 96, sh: 96 });

    const snap = makeBattleSnapshot();
    const lv49 = { ...snap.opponent_active, level: 49 };
    const lv50 = { ...snap.player_active, level: 50 };
    expect(resolveBattleSpriteSize(lv49, false)).toBe(64);
    expect(resolveBattleSpriteSize(lv50, false)).toBe(64);
    expect(resolveBattleSpriteSize({ ...lv50, is_mega: true }, false)).toBe(96);
    expect(resolveBattleSpriteSize(lv50, true)).toBe(128);

    const renderer = new PixelBattleRenderer({ targetFps: 60 });
    expect(renderer.getPlayerScaleMode()).toBe('equal');
    renderer.setPlayerScaleMode('perspective');
    expect(renderer.getPlayerScaleMode()).toBe('perspective');

    const { ctx, saveDepth } = createMockCanvas2dContext();
    renderer.setSnapshot(snap);
    renderer.render(ctx, 1000);
    expect(saveDepth()).toBe(0);
  });

  it('supports manifest terrain textures, nature props, directional characters, and partner_form_id without leaking canvas stack', () => {
    const mgr = new PixelAssetManager('default', '/assets/packs');
    expect(mgr.getTerrainTexture('grass')).toBeNull();
    expect(mgr.getPropImage('tree')).toBeNull();
    expect(mgr.getPropImage('tall_grass')).toBeNull();
    expect(mgr.getCharacterImage('player_classic', 'down')).toBeNull();
    expect(mgr.getCharacterImage('player_classic', 'right', 1)).toBeNull();
    expect(mgr.hasCharacterWalkFrames('player_classic', 'left')).toBe(false);

    const ow = new PixelOverworldRenderer({ assets: mgr, mode: 'pc', targetFps: 60 });
    const map = buildZoneTilemap(makeZone({ id: 'overworld-form-test', biome: 'town', has_pokecenter: true }));
    ow.setTilemap(map);
    ow.setPlayers([
      makeOverworldPlayer({
        partner_species_id: 25,
        partner_form_id: 'pikachu-alola-cap',
      }),
    ]);
    const { ctx, saveDepth } = createMockCanvas2dContext();
    ow.renderFrame(1200, 16.67, ctx);
    expect(saveDepth()).toBe(0);
  });

  it('switches cleanly between default HD-2D sprite, 5-layer elemental paper-doll, and 6 Special Outfits', () => {
    // 1. Default unequipped uses static HD-2D sprite key
    expect(resolveHdCharacterKey({ x: 0, y: 0, facing: 'down', baseStyle: 'classic' })).toBe('player_classic');
    expect(resolveHdCharacterKey({ x: 0, y: 0, facing: 'down', baseStyle: 'alt' })).toBe('player_alt');
    expect(resolveSpecialOutfitCharacterKey({})).toBeNull();

    // 2. Standalone non-BODY pieces & mixed multi-type sets use 5-layer Chibi Paper-Doll (null),
    // while uniform sets / BODY-anchored matching sets resolve to `outfit_<type>` 4x3 sprite sheets.
    expect(
      resolveHdCharacterKey({
        x: 0,
        y: 0,
        facing: 'down',
        outfitVisual: { HEAD: 'OUTFIT-FIR-HEAD' },
      }),
    ).toBeNull();
    expect(
      resolveHdCharacterKey({
        x: 0,
        y: 0,
        facing: 'down',
        outfitVisual: { BODY: 'OUTFIT-WAT-BODY' },
      }),
    ).toBe('outfit_water');
    expect(
      resolveElementalSheetCharacterKey({
        HEAD: 'OUTFIT-FIR-HEAD',
        BODY: 'OUTFIT-FIR-BODY',
        LEGS_BOOTS: 'OUTFIT-FIR-LEGS',
        ACCESSORY_CLOAK: 'OUTFIT-FIR-CLOAK',
      }),
    ).toBe('outfit_fire');
    expect(
      resolveElementalSheetCharacterKey({
        HEAD: 'OUTFIT-FIR-HEAD',
        LEGS_BOOTS: 'OUTFIT-FIR-LEGS',
      }),
    ).toBe('outfit_fire');
    expect(
      resolveElementalSheetCharacterKey({
        HEAD: 'OUTFIT-GRA-HEAD',
        BODY: 'OUTFIT-WAT-BODY',
      }),
    ).toBeNull();
    expect(
      resolveHdCharacterKey({
        x: 0,
        y: 0,
        facing: 'down',
        outfitVisual: { LEGS_BOOTS: 'OUTFIT-ELE-LEGS' },
      }),
    ).toBeNull();
    expect(
      resolveHdCharacterKey({
        x: 0,
        y: 0,
        facing: 'down',
        outfitVisual: { ACCESSORY_CLOAK: 'OUTFIT-DRA-CLOAK' },
      }),
    ).toBeNull();

    // 3. All 6 Special Outfits resolve to dedicated HD-2D sprite keys & distinct palettes
    const expectedSpecials: Array<readonly [string, string, string]> = [
      ['special-red-leaf', 'special_red_leaf', '#DC2626'],
      ['special-prismatic-master', 'special_prismatic_master', '#4F46E5'],
      ['special-kanto-professor', 'special_kanto_professor', '#F8FAFC'],
      ['special-mythic-professor', 'special_mythic_professor', '#EDE9FE'],
      ['special-genesis-mew', 'special_genesis_mew', '#F472B6'],
      ['special-tower-sovereign', 'special_tower_sovereign', '#312E81'],
    ];
    for (const [specialId, spriteKey, expectedMain] of expectedSpecials) {
      const visual = {
        HEAD: specialId,
        BODY: specialId,
        LEGS_BOOTS: specialId,
        ACCESSORY_CLOAK: specialId,
      };
      expect(resolveSpecialOutfitCharacterKey(visual)).toBe(spriteKey);
      expect(resolveHdCharacterKey({ x: 0, y: 0, facing: 'down', outfitVisual: visual })).toBe(spriteKey);
      expect(resolveOutfitPieceColors(specialId).main).toBe(expectedMain);
    }

    // 4. Verify mocked PixelAssetManager drawImage behavior across all 3 modes
    const drawnImgs: unknown[] = [];
    const fills: string[] = [];
    const { ctx, saveDepth } = createMockCanvas2dContext();
    const rawDrawImage = ctx.drawImage.bind(ctx);
    ctx.drawImage = ((img: unknown, ...rest: unknown[]) => {
      drawnImgs.push(img);
      return rawDrawImage(img as CanvasImageSource, ...(rest as [number, number]));
    }) as typeof ctx.drawImage;
    const rawCreateGradient = ctx.createLinearGradient.bind(ctx);
    ctx.createLinearGradient = ((x0: number, y0: number, x1: number, y1: number) => {
      const grad = rawCreateGradient(x0, y0, x1, y1);
      const rawAddStop = grad.addColorStop.bind(grad);
      grad.addColorStop = (offset: number, color: string) => {
        if (typeof color === 'string' && color.startsWith('#')) fills.push(color.toUpperCase());
        return rawAddStop(offset, color);
      };
      return grad;
    }) as typeof ctx.createLinearGradient;
    let currentFill = '';
    Object.defineProperty(ctx, 'fillStyle', {
      get: () => currentFill,
      set: (val: string) => {
        currentFill = val;
        if (typeof val === 'string' && val.startsWith('#')) fills.push(val.toUpperCase());
      },
      configurable: true,
    });

    const spriteToken = (name: string) => ({ __sprite: name } as unknown as HTMLImageElement);
    const fakeAssets = {
      getCharacterImage: (key: string) => spriteToken(key),
      hasCharacterWalkFrames: () => true,
    } as unknown as PixelAssetManager;

    // Mode A: Default -> draws player_classic sprite
    drawTrainerPaperDoll(ctx, fakeAssets, { x: 10, y: 10, facing: 'down', outfitVisual: {} });
    expect(drawnImgs).toContainEqual(spriteToken('player_classic'));

    // Mode B: Elemental gear -> skips player_classic PNG & draws custom cap/body/boots colors
    drawnImgs.length = 0;
    fills.length = 0;
    const grassHeadPal = resolveOutfitPieceColors('OUTFIT-GRA-HEAD');
    const waterBodyPal = resolveOutfitPieceColors('OUTFIT-WAT-BODY');
    const electricLegsPal = resolveOutfitPieceColors('OUTFIT-ELE-LEGS');
    drawTrainerPaperDoll(
      ctx,
      fakeAssets,
      {
        x: 10,
        y: 10,
        facing: 'down',
        outfitVisual: {
          HEAD: 'OUTFIT-GRA-HEAD',
          BODY: 'OUTFIT-WAT-BODY',
          LEGS_BOOTS: 'OUTFIT-ELE-LEGS',
        },
        outfitTier: 4,
      },
    );
    expect(drawnImgs).toHaveLength(0);
    expect(fills).toContain(grassHeadPal.light.toUpperCase()); // Grass wreath flowers
    expect(fills).toContain(waterBodyPal.main.toUpperCase()); // Water body main
    expect(fills).toContain(electricLegsPal.main.toUpperCase()); // Electric legs main
    expect(fills).toContain(electricLegsPal.dark.toUpperCase()); // Electric boots dark

    // Mode C: Special Outfit -> draws special_prismatic_master HD-2D sprite without generic cloak overlay
    drawnImgs.length = 0;
    drawTrainerPaperDoll(
      ctx,
      fakeAssets,
      {
        x: 10,
        y: 10,
        facing: 'down',
        outfitVisual: {
          HEAD: 'special-prismatic-master',
          BODY: 'special-prismatic-master',
          LEGS_BOOTS: 'special-prismatic-master',
          ACCESSORY_CLOAK: 'special-prismatic-master',
        },
        outfitTier: 4,
      },
    );
    expect(drawnImgs).toEqual([spriteToken('special_prismatic_master')]);
    expect(saveDepth()).toBe(0);
  });

  it('renders expressive 4-direction walk cycles for HD-2D sprites, 5-layer Chibi outfits, and overworld steps', () => {
    const { ctx, saveDepth } = createMockCanvas2dContext();
    let cropDrawCalls = 0;
    let rotateCalls = 0;
    let transformCalls = 0;
    const rawDrawImage = ctx.drawImage.bind(ctx);
    const rawRotate = ctx.rotate.bind(ctx);
    const rawTransform = typeof ctx.transform === 'function' ? ctx.transform.bind(ctx) : undefined;

    ctx.drawImage = ((...args: unknown[]) => {
      if (args.length >= 9) cropDrawCalls++;
      return rawDrawImage(...(args as [CanvasImageSource, number, number]));
    }) as typeof ctx.drawImage;
    ctx.rotate = ((angle: number) => {
      rotateCalls++;
      return rawRotate(angle);
    }) as typeof ctx.rotate;
    ctx.transform = ((...args: [number, number, number, number, number, number]) => {
      transformCalls++;
      return rawTransform?.(...args);
    }) as typeof ctx.transform;

    const sizedSprite = { naturalWidth: 84, naturalHeight: 108 } as unknown as HTMLImageElement;
    const fakeStaticAssets = {
      getCharacterImage: () => sizedSprite,
      hasCharacterWalkFrames: () => false,
    } as unknown as PixelAssetManager;

    const dirs: Array<'up' | 'down' | 'left' | 'right'> = ['up', 'down', 'left', 'right'];

    // 1. Articulated HD-2D walk for Special Outfits (!hasWalkSprites) in all 4 directions
    for (const facing of dirs) {
      cropDrawCalls = 0;
      transformCalls = 0;
      for (const walkFrame of [0, 1, 2, 3]) {
        drawTrainerPaperDoll(ctx, fakeStaticAssets, {
          x: 24,
          y: 24,
          facing,
          walkFrame,
          isMoving: true,
          outfitVisual: { BODY: 'special-mythic-professor' },
          timeMs: walkFrame * 165,
        });
      }
      // Alternating boot lift (up/down: 3 slices per step frame) or lower-leg pendulum shear (left/right: 2 slices)
      expect(cropDrawCalls).toBeGreaterThanOrEqual(4);
      if (facing === 'left' || facing === 'right') {
        expect(transformCalls).toBeGreaterThanOrEqual(2);
      }
      expect(saveDepth()).toBe(0);
    }

    // 2. Pivoted 5-Layer Chibi walk cycle (mixed elements) in all 4 directions
    for (const facing of dirs) {
      rotateCalls = 0;
      for (const walkFrame of [0, 1, 2, 3]) {
        drawTrainerPaperDoll(ctx, fakeStaticAssets, {
          x: 24,
          y: 24,
          facing,
          walkFrame,
          isMoving: true,
          outfitVisual: {
            HEAD: 'OUTFIT-FIR-HEAD',
            BODY: 'OUTFIT-WAT-BODY',
            LEGS_BOOTS: 'OUTFIT-ELE-LEGS',
            ACCESSORY_CLOAK: 'OUTFIT-DRA-CLOAK',
          },
          outfitTier: 4,
          timeMs: walkFrame * 165,
        });
      }
      expect(rotateCalls).toBeGreaterThanOrEqual(4);
      expect(saveDepth()).toBe(0);
    }

    // 3. Unified 4x3 (504x864 -> 168x216 cell) sheet rect mapping without horizontal mirror on right
    const unifiedMgr = new PixelAssetManager('default', '/assets/packs');
    unifiedMgr.setManifest({
      characterSheets: {
        outfit_fire: 'characters/outfit_fire.png',
      },
    });
    const fakeUnifiedImg = {
      complete: true,
      naturalWidth: 504,
      naturalHeight: 864,
      width: 504,
      height: 864,
    } as unknown as HTMLImageElement;
    unifiedMgr.injectCustomImage('char_sheet:outfit_fire', fakeUnifiedImg);
    expect(unifiedMgr.hasCharacterWalkFrames('outfit_fire', 'right')).toBe(true);
    const rDownIdle = unifiedMgr.getCharacterSpriteRect('outfit_fire', 'down', 0, true);
    const rLeftWalk1 = unifiedMgr.getCharacterSpriteRect('outfit_fire', 'left', 1, true);
    const rRightWalk2 = unifiedMgr.getCharacterSpriteRect('outfit_fire', 'right', 3, true);
    const rUpWalk1 = unifiedMgr.getCharacterSpriteRect('outfit_fire', 'up', 1, true);
    expect(rDownIdle).toEqual({
      rect: { image: fakeUnifiedImg, sx: 0, sy: 0, sw: 168, sh: 216 },
      flipped: false,
    });
    expect(rLeftWalk1).toEqual({
      rect: { image: fakeUnifiedImg, sx: 168, sy: 216, sw: 168, sh: 216 },
      flipped: false,
    });
    expect(rRightWalk2).toEqual({
      rect: { image: fakeUnifiedImg, sx: 336, sy: 432, sw: 168, sh: 216 },
      flipped: false,
    });
    expect(rUpWalk1).toEqual({
      rect: { image: fakeUnifiedImg, sx: 168, sy: 648, sw: 168, sh: 216 },
      flipped: false,
    });

    // 4. Overworld directional step particles & actor walkFrame across up/down/left/right
    const ow = new PixelOverworldRenderer({ assets: null, mode: 'pc', targetFps: 60 });
    const map = buildZoneTilemap(makeZone({ id: 'walk-fx-zone', biome: 'town', has_pokecenter: true }));
    ow.setTilemap(map);
    ow.setLocalPlayerId('walker-1');

    let px = 14;
    let py = 10;
    const basePlayer = makeOverworldPlayer({ player_id: 'walker-1', zone_id: 'walk-fx-zone', x: px, y: py });
    ow.setPlayers([basePlayer]);

    for (const [facing, dx, dy] of [
      ['right', 1, 0],
      ['down', 0, 1],
      ['left', -1, 0],
      ['up', 0, -1],
    ] as const) {
      px += dx;
      py += dy;
      ow.upsertPlayer({ ...basePlayer, x: px, y: py, facing });
      ow.renderFrame(1500, 90, ctx);
      const snap = ow.getActorVisualState('walker-1');
      expect(snap?.isMoving).toBe(true);
      expect(saveDepth()).toBe(0);
    }
  });

  it('generates distinct biome archetypes, chests, signs, shaking patches, and enforces 1-way ledges', () => {
    const routeZone = makeZone({
      id: 'test_route_ledge',
      biome: 'route',
      width: 36,
      height: 28,
      layout_seed: 101,
      spawns: [{ species_id: 25, min_level: 3, max_level: 5, weight: 50, method: 'grass' }],
    });
    const tm = buildZoneTilemap(routeZone);
    expect(tm.chests.length).toBeGreaterThanOrEqual(2);
    expect(tm.signs.length).toBeGreaterThanOrEqual(1);
    expect(tm.shakingPatches.length).toBeGreaterThanOrEqual(1);
    expect(tm.elevation.length).toBe(28);

    // Every chest adjacent tile must be reachable from spawnX, spawnY via A*
    for (const ch of tm.chests) {
      const adjPath = findGridPath(tm, tm.spawnX, tm.spawnY, ch.x, ch.y, { allowGoalBlocked: true });
      expect(adjPath.length).toBeGreaterThan(0);
    }

    // Check 1-way LEDGE_DOWN directional constraint
    tm.decor[10]![10] = TileId.LEDGE_DOWN;
    tm.collision[10]![10] = false;
    expect(isTileWalkable(tm, 10, 10, undefined, 10, 9)).toBe(true); // moving down onto ledge -> allowed
    expect(isTileWalkable(tm, 10, 10, undefined, 10, 11)).toBe(false); // moving up onto ledge -> blocked
  });

  it('builds all 10 handcrafted Kanto maps and 4 enterable interiors with 100% reachability', () => {
    expect(HANDCRAFTED_KANTO_ZONE_IDS).toHaveLength(10);
    for (const zid of HANDCRAFTED_KANTO_ZONE_IDS) {
      expect(isHandcraftedKantoZone(zid)).toBe(true);
      const z = ZONES_BY_ID[zid];
      expect(z).toBeDefined();
      const tm = buildZoneTilemap(z!);
      expect(tm.ground.length).toBe(z!.height);
      expect(tm.ground[0]!.length).toBe(z!.width);
      // Every portal & building front apron must be reachable via A* from spawn
      for (const p of tm.portals) {
        if (p.x === tm.spawnX && p.y === tm.spawnY) continue;
        const path = findGridPath(tm, tm.spawnX, tm.spawnY, p.x, p.y, { maxNodes: 8000 });
        expect(path.length).toBeGreaterThan(0);
      }
      for (const b of tm.buildings) {
        const apronY = Math.min(tm.height - 2, b.doorY + 1);
        const path = findGridPath(tm, tm.spawnX, tm.spawnY, b.doorX, apronY, { maxNodes: 8000 });
        expect(path.length).toBeGreaterThan(0);
      }
    }

    // Check distinctive handcrafted landmarks (Celadon Pond bridge, Indigo carpet stairs, Mt Moon crystal)
    const indigo = buildZoneTilemap(ZONES_BY_ID['indigo_plateau']!);
    expect(indigo.ground.flat().includes(TileId.LEAGUE_CARPET)).toBe(true);
    const cerulean = buildZoneTilemap(ZONES_BY_ID['cerulean_city']!);
    expect(cerulean.ground.flat().includes(TileId.BRIDGE)).toBe(true);

    // 4 Enterable Interior templates
    expect(INTERIOR_ZONE_IDS).toHaveLength(4);
    for (const iid of INTERIOR_ZONE_IDS) {
      expect(isInteriorTilemapZone(iid)).toBe(true);
      const z = INTERIOR_ZONES_BY_ID[iid];
      const npcs = getNpcsForZoneOrInterior(iid, 'pewter_city');
      expect(npcs.length).toBeGreaterThanOrEqual(1);
      const tm = buildZoneTilemap(z, npcs);
      for (const p of tm.portals) {
        const exitPath = findGridPath(tm, tm.spawnX, tm.spawnY, p.x, p.y);
        expect(exitPath.length).toBeGreaterThan(0);
      }
      for (const n of npcs) {
        const talkPath = findGridPath(tm, tm.spawnX, tm.spawnY, n.x, n.y, { allowGoalBlocked: true });
        expect(talkPath.length).toBeGreaterThan(0);
      }
    }
  });

  it('slices time-based animated spritesheet battle frames and falls back cleanly when absent', () => {
    const mgr = new PixelAssetManager('default', '/assets/packs');
    // Before loading or injecting manifest, returns null safely
    expect(mgr.getPokemonAnimatedBattleRect(1, false, 0, 'front')).toBeNull();

    mgr.ingestAnimFramesManifest({
      version: 1,
      fps: 10,
      entries: {
        '25_normal': { file: 'normal/0025.png', frameCount: 4, frameW: 36, frameH: 40, fps: 10 },
        '25_back-normal': { file: 'back-normal/0025.png', frameCount: 4, frameW: 34, frameH: 38, fps: 10 },
      },
    });
    const fakeFrontStrip = { complete: true, naturalWidth: 144, naturalHeight: 40, width: 144, height: 40 } as unknown as HTMLImageElement;
    const fakeBackStrip = { complete: true, naturalWidth: 136, naturalHeight: 38, width: 136, height: 38 } as unknown as HTMLImageElement;
    mgr.injectAnimatedStripImage('25_normal', fakeFrontStrip);
    mgr.injectAnimatedStripImage('25_back-normal', fakeBackStrip);

    const f0 = mgr.getPokemonBattleRect(25, false, 0, 'front');
    const f2 = mgr.getPokemonBattleRect(25, false, 200, 'front');
    const b1 = mgr.getPokemonBattleRect(25, false, 100, 'back');
    expect(f0).toMatchObject({ sx: 0, sy: 0, sw: 36, sh: 40, isAnimated: true, isTrueBack: false });
    expect(f2).toMatchObject({ sx: 72, sy: 0, sw: 36, sh: 40, isAnimated: true });
    expect(b1).toMatchObject({ sx: 34, sy: 0, sw: 34, sh: 38, isAnimated: true, isTrueBack: true });
  });

  it('ships pixel_hd2d pack manifest with pixelCrisp enabled across PC and Mobile', () => {
    const repoRoot = path.resolve(__dirname, '..', '..', '..');
    for (const app of ['client-pc', 'client-mobile']) {
      const manifestPath = path.join(repoRoot, 'apps', app, 'public', 'assets', 'packs', 'pixel_hd2d', 'manifest.json');
      expect(fs.existsSync(manifestPath)).toBe(true);
      const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as {
        packId: string;
        pixelCrisp: boolean;
        terrains: Record<string, string>;
        landmarks: Record<string, string>;
        characterSheets: Record<string, string>;
        battleBackgrounds: Record<string, string>;
      };
      expect(manifest.packId).toBe('pixel_hd2d');
      expect(manifest.pixelCrisp).toBe(true);
      expect(Object.keys(manifest.terrains).length).toBeGreaterThanOrEqual(19);
      expect(Object.keys(manifest.landmarks).length).toBeGreaterThanOrEqual(13);
      expect(Object.keys(manifest.characterSheets).length).toBeGreaterThanOrEqual(33);
      expect(Object.keys(manifest.battleBackgrounds).length).toBeGreaterThanOrEqual(17);
    }
  });

  it('themes interior_gym distinctively per Gym specialty type while keeping 100% A* reachability', () => {
    const rockGym = resolveZoneOrInteriorDef('interior_gym', 'pewter_city')!;
    const waterGym = resolveZoneOrInteriorDef('interior_gym', 'cerulean_city')!;
    const fireGym = resolveZoneOrInteriorDef('interior_gym', 'cinnabar_island')!;
    expect(rockGym.gym_id).toBe('rock');
    expect(waterGym.gym_id).toBe('water');
    expect(fireGym.gym_id).toBe('fire');

    const rockMap = buildZoneTilemap(rockGym, getNpcsForZoneOrInterior('interior_gym', 'pewter_city'));
    const waterMap = buildZoneTilemap(waterGym, getNpcsForZoneOrInterior('interior_gym', 'cerulean_city'));
    const fireMap = buildZoneTilemap(fireGym, getNpcsForZoneOrInterior('interior_gym', 'cinnabar_island'));

    expect(rockMap.ground.flat().includes(TileId.RUINS_FLOOR)).toBe(true);
    expect(waterMap.ground.flat().includes(TileId.WATER)).toBe(true);
    expect(fireMap.ground.flat().includes(TileId.LAVA)).toBe(true);

    for (const [label, zId, tm] of [
      ['pewter', 'pewter_city', rockMap],
      ['cerulean', 'cerulean_city', waterMap],
      ['cinnabar', 'cinnabar_island', fireMap],
    ] as const) {
      const npcs = getNpcsForZoneOrInterior('interior_gym', zId);
      expect(npcs.length, label).toBeGreaterThanOrEqual(3);
      for (const n of npcs) {
        const p = findGridPath(tm, tm.spawnX, tm.spawnY, n.x, n.y, { allowGoalBlocked: true });
        expect(p.length, `${label}:${n.id}`).toBeGreaterThan(0);
      }
    }
  });

  it('renders regional palettes, ambient wildlife, directional shadows, and battle wipe without leaking ctx stack', () => {
    expect(getRegionalPalette('johto').foliageAccentHex).not.toBe(getRegionalPalette('kanto').foliageAccentHex);
    expect(getDirectionalShadowOffset('MORNING_06_10').dx).toBeLessThan(0);
    expect(getDirectionalShadowOffset('DUSK_18_20').dx).toBeGreaterThan(0);

    const { ctx, saveDepth } = createMockCanvas2dContext();
    const renderer = new PixelOverworldRenderer({ mode: 'pc', targetFps: 60 });
    const pallet = buildZoneTilemap(ZONES_BY_ID['pallet_town']!);
    renderer.setTilemap(pallet);
    renderer.setNpcs([{ id: 'villager_1', name: 'Cư Dân', x: 10, y: 12, facing: 'down', role: 'NPC' }]);
    renderer.setLocalPlayerId('p1');
    renderer.upsertPlayer({
      player_id: 'p1',
      display_name: 'Red',
      zone_id: 'pallet_town',
      channel: 1,
      x: 10,
      y: 10,
      facing: 'down',
      platform: 'pc',
      outfit_visual: { HEAD: null, BODY: null, LEGS_BOOTS: null, ACCESSORY_CLOAK: null },
      outfit_tier: 1,
      partner_species_id: 25,
      partner_is_shiny: false,
      partner_is_alpha: false,
      partner_cosmetic_id: null,
      in_battle: false,
    });
    renderer.triggerBattleTransition(320);

    for (const period of ['MORNING_06_10', 'DAY_10_18', 'DUSK_18_20', 'NIGHT_20_06'] as const) {
      renderer.setWorldClock({
        game_hour: 12,
        game_minute: 0,
        period,
        weather: 'clear',
        active_world_event: null,
        server_time_ms: 1000,
      });
      renderer.renderFrame(2000, 16.67, ctx);
      expect(saveDepth()).toBe(0);
    }

    // Verify pixelCrisp locks imageSmoothingEnabled = false after resize & during renderFrame
    const crispMgr = new PixelAssetManager('pixel_hd2d', '/assets/packs');
    crispMgr.manifest = { pack: 'pixel_hd2d', pixelCrisp: true };
    const crispRenderer = new PixelOverworldRenderer({ assets: crispMgr, mode: 'pc', targetFps: 60 });
    const mockStyle: Record<string, string> = {};
    let smoothingAfterScale = true;
    const crispCtx = {
      ...ctx,
      set imageSmoothingEnabled(val: boolean) {
        smoothingAfterScale = val;
      },
      get imageSmoothingEnabled() {
        return smoothingAfterScale;
      },
    } as unknown as CanvasRenderingContext2D;
    const mockCanvas = {
      width: 480,
      height: 270,
      style: mockStyle,
      getContext: () => crispCtx,
    } as unknown as HTMLCanvasElement;
    crispRenderer.attach(mockCanvas);
    crispRenderer.setTilemap(pallet);
    crispRenderer.resize(1280, 720, 1);
    expect(mockStyle.imageRendering).toBe('pixelated');
    crispRenderer.renderFrame(2100, 16.67, crispCtx);
    expect(saveDepth()).toBe(0);
  });
});
