import type {
  BfsObstacle,
  MapPortal,
  MapZoneDef,
  NpcTrainerDef,
  PokemonSpecies,
  PokemonType,
  QuestDef,
  RaidBossDef,
  RegionId,
  TimePeriod,
  TrainerPokemonSpec,
  WeatherType,
  WildSpawnEntry,
} from '../../../packages/game-data/src/types.ts';

export const DAY_ONLY: TimePeriod[] = ['MORNING_06_10', 'DAY_10_18'];
export const NIGHT_ONLY: TimePeriod[] = ['NIGHT_20_06'];
export const DUSK_NIGHT: TimePeriod[] = ['DUSK_18_20', 'NIGHT_20_06'];
export const RAIN_ONLY: WeatherType[] = ['rain'];
export const SUN_ONLY: WeatherType[] = ['sun'];
export const SAND_ONLY: WeatherType[] = ['sandstorm'];
export const SNOW_ONLY: WeatherType[] = ['snow'];

export const sp = (
  species_id: number,
  min_level: number,
  max_level: number,
  weight: number,
  opts?: {
    time_periods?: TimePeriod[];
    weathers?: WeatherType[];
    method?: WildSpawnEntry['method'];
  },
): WildSpawnEntry => ({
  species_id,
  min_level,
  max_level,
  weight,
  ...(opts?.time_periods ? { time_periods: opts.time_periods } : {}),
  ...(opts?.weathers ? { weathers: opts.weathers } : {}),
  ...(opts?.method ? { method: opts.method } : {}),
});

export interface PortalLink {
  from: string;
  fromX: number;
  fromY: number;
  to: string;
  toX: number;
  toY: number;
  labelTo: string;
  labelBack: string;
  reqBfsTo?: MapPortal['required_bfs'];
  reqBfsBack?: MapPortal['required_bfs'];
  reqQuestTo?: string;
}

export type ZoneBlueprint = Omit<MapZoneDef, 'portals' | 'npcs'>;

export interface RegionPack {
  zones: ZoneBlueprint[];
  portals: PortalLink[];
  npcs: NpcTrainerDef[];
  quests: QuestDef[];
  raidBosses: RaidBossDef[];
}

export interface CompactZoneSpec {
  id: string;
  name: string;
  name_vi: string;
  region: RegionId;
  chapter: number;
  minLv: number;
  maxLv: number;
  biome: MapZoneDef['biome'];
  accent: string;
  seed: number;
  spawns?: WildSpawnEntry[];
  pokecenter?: boolean;
  pokemart?: boolean;
  fly?: boolean;
  gymId?: string;
  obstacles?: BfsObstacle[];
  w?: number;
  h?: number;
}

export function mkZone(s: CompactZoneSpec): ZoneBlueprint {
  const width = s.w ?? 30;
  const height = s.h ?? 24;
  return {
    id: s.id,
    name: s.name,
    name_vi: s.name_vi,
    region: s.region,
    chapter: s.chapter,
    tier_min_level: s.minLv,
    tier_max_level: s.maxLv,
    biome: s.biome,
    width,
    height,
    spawn_x: Math.floor(width / 2),
    spawn_y: Math.floor(height / 2),
    ...(s.fly ? { fly_unlocked_by_default: true } : {}),
    ...(s.pokecenter ? { has_pokecenter: true } : {}),
    ...(s.pokemart ? { has_pokemart: true } : {}),
    ...(s.gymId ? { gym_id: s.gymId } : {}),
    obstacles: s.obstacles ?? [],
    spawns: s.spawns ?? [],
    layout_seed: s.seed,
    accent_color: s.accent,
  };
}

export function mkLink(
  from: string,
  to: string,
  labelTo: string,
  labelBack: string,
  opts?: {
    fromPos?: [number, number];
    toPos?: [number, number];
    reqBfsTo?: MapPortal['required_bfs'];
    reqBfsBack?: MapPortal['required_bfs'];
    reqQuestTo?: string;
  },
): PortalLink {
  const [fromX, fromY] = opts?.fromPos ?? [29, 12];
  const [toX, toY] = opts?.toPos ?? [0, 12];
  return {
    from,
    fromX,
    fromY,
    to,
    toX,
    toY,
    labelTo,
    labelBack,
    ...(opts?.reqBfsTo ? { reqBfsTo: opts.reqBfsTo } : {}),
    ...(opts?.reqBfsBack ? { reqBfsBack: opts.reqBfsBack } : {}),
    ...(opts?.reqQuestTo ? { reqQuestTo: opts.reqQuestTo } : {}),
  };
}

const DEFAULT_MOVES_BY_TYPE: Record<PokemonType, string[]> = {
  normal: ['hyper-voice', 'body-slam', 'double-edge', 'protect'],
  fire: ['flamethrower', 'fire-blast', 'flare-blitz', 'will-o-wisp'],
  water: ['surf', 'hydro-pump', 'ice-beam', 'scald'],
  grass: ['energy-ball', 'giga-drain', 'leaf-blade', 'sleep-powder'],
  electric: ['thunderbolt', 'thunder', 'volt-switch', 'thunder-wave'],
  ice: ['ice-beam', 'blizzard', 'icicle-crash', 'freeze-dry'],
  fighting: ['close-combat', 'aura-sphere', 'drain-punch', 'bulk-up'],
  poison: ['sludge-bomb', 'sludge-wave', 'poison-jab', 'toxic'],
  ground: ['earthquake', 'earth-power', 'high-horsepower', 'stealth-rock'],
  flying: ['air-slash', 'hurricane', 'brave-bird', 'roost'],
  psychic: ['psychic', 'psyshock', 'calm-mind', 'shadow-ball'],
  bug: ['bug-buzz', 'x-scissor', 'u-turn', 'quiver-dance'],
  rock: ['stone-edge', 'rock-slide', 'power-gem', 'stealth-rock'],
  ghost: ['shadow-ball', 'shadow-claw', 'will-o-wisp', 'hex'],
  dragon: ['dragon-pulse', 'draco-meteor', 'outrage', 'dragon-dance'],
  dark: ['dark-pulse', 'crunch', 'knock-off', 'nasty-plot'],
  steel: ['flash-cannon', 'iron-head', 'bullet-punch', 'iron-defense'],
  fairy: ['moonblast', 'dazzling-gleam', 'play-rough', 'calm-mind'],
};

const TYPE_FOR_SPECIES_FALLBACK = new Map<number, PokemonSpecies>();
let validMoveSet: Set<string> | null = null;

export function initRegionRosterContext(
  pokemonList: PokemonSpecies[],
  moveNames: Set<string>,
): void {
  TYPE_FOR_SPECIES_FALLBACK.clear();
  for (const p of pokemonList) {
    TYPE_FOR_SPECIES_FALLBACK.set(p.id, p);
  }
  validMoveSet = moveNames;
}

export function mkMon(species_id: number, level: number, moves?: string[], ability?: string): TrainerPokemonSpec {
  const spDef = TYPE_FOR_SPECIES_FALLBACK.get(species_id);
  let chosenMoves = moves;
  if (!chosenMoves || chosenMoves.length === 0) {
    if (spDef && spDef.level_up_moves.length > 0 && validMoveSet) {
      const legal = spDef.level_up_moves
        .filter((m) => m.level <= level && validMoveSet!.has(m.move))
        .slice(-4)
        .map((m) => m.move);
      chosenMoves = legal.length > 0 ? legal : undefined;
    }
    if (!chosenMoves || chosenMoves.length === 0) {
      const pType = spDef?.types[0] ?? 'normal';
      chosenMoves = DEFAULT_MOVES_BY_TYPE[pType] ?? DEFAULT_MOVES_BY_TYPE.normal;
    }
  }
  const resolvedAbility = ability ?? spDef?.abilities[0]?.name;
  return {
    species_id,
    level,
    moves: chosenMoves,
    ...(resolvedAbility ? { ability: resolvedAbility } : {}),
  };
}

/**
 * Distributes any unplaced species from [idMin..idMax] onto compatible zones in a region
 * based on biome/type affinity so 100% of species 1..1025 have authentic wild encounters.
 */
export function distributeRegionalSpecies(
  zones: ZoneBlueprint[],
  idMin: number,
  idMax: number,
  pokemonList: PokemonSpecies[],
): void {
  const alreadyPlaced = new Set<number>();
  for (const z of zones) {
    for (const entry of z.spawns) {
      alreadyPlaced.add(entry.species_id);
    }
  }

  const candidates = pokemonList.filter((p) => p.id >= idMin && p.id <= idMax && !alreadyPlaced.has(p.id));
  if (candidates.length === 0 || zones.length === 0) return;

  const preferredBiomes = (p: PokemonSpecies): string[] => {
    const t = p.types[0];
    if (p.is_legendary || p.is_mythical) return ['league', 'ruins', 'ultra_space', 'area_zero', 'cave', 'island'];
    switch (t) {
      case 'water': return ['water', 'island', 'swamp', 'town'];
      case 'fire': return ['volcano', 'desert', 'canyon', 'route'];
      case 'ice': return ['ice', 'cave'];
      case 'rock':
      case 'ground':
      case 'steel': return ['cave', 'canyon', 'desert', 'ruins', 'volcano'];
      case 'grass':
      case 'bug': return ['forest', 'swamp', 'route'];
      case 'ghost':
      case 'dark':
      case 'psychic': return ['ruins', 'cave', 'swamp', 'city_metro', 'indoor', 'area_zero'];
      case 'dragon': return ['cave', 'canyon', 'ruins', 'league', 'area_zero'];
      default: return ['route', 'forest', 'town', 'city_metro'];
    }
  };

  for (const p of candidates) {
    const prefs = preferredBiomes(p);
    let matchedZones = zones.filter((z) => prefs.includes(z.biome));
    if (matchedZones.length === 0) matchedZones = zones;

    // Pick deterministic zone by species id; place legends in highest-tier matching zone
    const targetZone = p.is_legendary || p.is_mythical
      ? [...matchedZones].sort((a, b) => b.tier_max_level - a.tier_max_level)[0]!
      : matchedZones[p.id % matchedZones.length]!;

    const minLv = p.is_legendary || p.is_mythical
      ? Math.max(targetZone.tier_min_level, Math.min(100, targetZone.tier_max_level))
      : targetZone.tier_min_level;
    const maxLv = Math.min(100, Math.max(minLv, targetZone.tier_max_level));
    const weight = p.is_legendary || p.is_mythical ? 2 : p.rarity === 'pseudo_legendary' ? 4 : p.rarity === 'rare' ? 8 : 16;
    const method: WildSpawnEntry['method'] =
      targetZone.biome === 'water'
        ? 'water'
        : targetZone.biome === 'cave' || targetZone.biome === 'volcano' || targetZone.biome === 'ruins'
          ? 'cave'
          : 'grass';

    targetZone.spawns.push(sp(p.id, minLv, maxLv, weight, { method }));
  }
}
