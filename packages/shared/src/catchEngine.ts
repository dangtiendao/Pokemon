import {
  POKEBALLS_BY_ID,
  POKEMON_BY_ID,
  type MapZoneDef,
  type PokemonType,
  type PrimaryStatus,
} from '@pokemon/game-data';
import type { WardrobeState, WorldClockState } from './protocol';
import { SeededRng } from './rng';
import { computeOutfitPvEBonuses } from './stats';
import { isUmbreonWindow } from './worldClock';

/**
 * Canonical weight table (kg) for heavy / notable Kanto & Sevii species
 * used by Heavy Ball when targetWeightKg is not explicitly provided.
 * Doc 03 Section 3.5B:
 *   < 100 kg -> -20 | 100..199.9 kg -> 0 | 200..299.9 kg -> +20 | >= 300 kg -> +30
 */
export const SPECIES_WEIGHT_KG: Readonly<Record<number, number>> = {
  3: 100.0,   // Venusaur
  6: 90.5,    // Charizard
  9: 85.5,    // Blastoise
  59: 155.0,  // Arcanine
  68: 130.0,  // Machamp
  76: 300.0,  // Golem
  91: 132.5,  // Cloyster
  95: 210.0,  // Onix
  103: 120.0, // Exeggutor
  112: 120.0, // Rhydon
  115: 80.0,  // Kangaskhan
  130: 235.0, // Gyarados
  131: 220.0, // Lapras
  143: 460.0, // Snorlax
  144: 55.4,  // Articuno
  145: 52.6,  // Zapdos
  146: 60.0,  // Moltres
  149: 210.0, // Dragonite
  150: 122.0, // Mewtwo
  208: 400.0, // Steelix
  212: 118.0, // Scizor
  230: 152.0, // Kingdra
  248: 202.0, // Tyranitar
  376: 550.0, // Metagross
  445: 95.0,  // Garchomp
  462: 180.0, // Magnezone
  464: 282.8, // Rhyperior
  465: 128.6, // Tangrowth
  466: 138.6, // Electivire
  467: 68.0,  // Magmortar
  900: 89.0,  // Kleavor
};

export interface CatchAttemptParams {
  speciesId: number;
  ballId: string;
  currentHp: number;
  maxHp: number;
  targetLevel: number;
  status?: PrimaryStatus;
  turn?: number;
  /** Explicit Bonus_gear multiplier (1.0..1.20). If omitted and wardrobe is provided, derived automatically. */
  bonusGear?: number;
  /** Optional trainer wardrobe for automatic PvE Bonus_gear derivation (ignored if isPvP = true). */
  wardrobe?: WardrobeState | null;
  /** Enforces Zero-P2W PvP Firewall (always sets Bonus_gear = 1.0). */
  isPvP?: boolean;
  /** World clock for Dusk Ball night / WE-06 Eclipse check. */
  clock?: WorldClockState | null;
  /** Zone biome (e.g. 'cave' for Dusk Ball, 'water' for Dive Ball). */
  zoneBiome?: MapZoneDef['biome'];
  /** Encounter method ('grass' | 'water' | 'cave' | 'fish'). */
  encounterMethod?: 'grass' | 'water' | 'cave' | 'fish';
  /** Explicit override for dark/cave/night environment (Dusk Ball). */
  isCaveOrDark?: boolean;
  /** Explicit override for water/fishing/surfing/diving encounter (Dive Ball). */
  isWaterEncounter?: boolean;
  /** Whether this species has already been caught in Pokedex (Repeat Ball). */
  alreadyCaught?: boolean;
  /** Full caught Pokedex species list (used for Repeat Ball & Critical Capture M_dex). */
  pokedexCaught?: readonly number[];
  /** Caught Pokedex count override (for Critical Capture M_dex). */
  pokedexCaughtCount?: number;
  /** Whether the trainer owns Catching Charm from RQ-07 (+25% Critical Capture). */
  hasCatchingCharm?: boolean;
  /** Optional explicit target weight in kg (for Heavy Ball). */
  targetWeightKg?: number;
  /** Deterministic RNG for shake checks & critical capture roll. */
  rng?: SeededRng;
}

export interface CatchAttemptResult {
  caught: boolean;
  /** Number of shakes before capture or breakout (0..3). */
  shakes: number;
  criticalCapture: boolean;
  /** Overall analytical catch probability in [0, 1]. */
  catchProbability: number;
  /** Effective Poké Ball multiplier used in formula. */
  ballMultiplier: number;
  /** Modified integer catch rate `a`. */
  modifiedCatchRate: number;
  /** Status multiplier applied (1.0, 1.5, or 2.5). */
  statusMultiplier: number;
  /** Elemental Outfit PvE Bonus_gear applied (1.0..1.20). */
  bonusGear: number;
  /** True for Heal Ball (restores 100% HP/PP and cures status on capture). */
  healsOnCapture: boolean;
  /** 2 for Luxury Ball, 1 otherwise. */
  friendshipMultiplier: number;
}

/**
 * Status catch multiplier (Doc 03 Section 3.3A & 3.5A):
 * - Sleep / Freeze: 2.5x
 * - Burn / Paralysis / Poison / Badly Poisoned: 1.5x
 * - Healthy: 1.0x
 */
export function getStatusCatchMultiplier(status: PrimaryStatus = 'none'): number {
  switch (status) {
    case 'sleep':
    case 'freeze':
      return 2.5;
    case 'burn':
    case 'paralysis':
    case 'poison':
    case 'bad_poison':
      return 1.5;
    default:
      return 1.0;
  }
}

/**
 * Heavy Ball flat additive modifier on species capture_rate (Doc 03 Section 3.5B):
 * - < 100 kg: -20
 * - 100..199.9 kg: 0
 * - 200..299.9 kg: +20
 * - >= 300 kg: +30
 */
export function getHeavyBallModifier(weightKg: number): number {
  if (weightKg < 100) return -20;
  if (weightKg < 200) return 0;
  if (weightKg < 300) return 20;
  return 30;
}

/**
 * Critical Capture Pokedex multiplier M_dex (Doc 03 Section 3.5A):
 * 0-30: 0.0 | 31-60: 0.5 | 61-100: 1.0 | 101-140: 1.5 | 141-170: 2.0 | 171-181: 2.5
 */
export function getCriticalCaptureDexMultiplier(pokedexCaughtCount: number): number {
  if (pokedexCaughtCount <= 30) return 0.0;
  if (pokedexCaughtCount <= 60) return 0.5;
  if (pokedexCaughtCount <= 100) return 1.0;
  if (pokedexCaughtCount <= 140) return 1.5;
  if (pokedexCaughtCount <= 170) return 2.0;
  return 2.5;
}

/**
 * Resolves the effective Poké Ball multiplier across all 16 Season 1 Poké Balls.
 */
export function getPokeBallMultiplier(
  ballId: string,
  targetTypes: readonly PokemonType[],
  context: {
    turn: number;
    targetLevel: number;
    isWaterEncounter: boolean;
    isDarkOrNight: boolean;
    alreadyCaught: boolean;
  },
): number {
  switch (ballId) {
    case 'poke-ball':
    case 'luxury-ball':
    case 'premier-ball':
    case 'heavy-ball':
    case 'heal-ball':
      return 1.0;
    case 'great-ball':
    case 'safari-ball':
      return 1.5;
    case 'ultra-ball':
      return 2.0;
    case 'master-ball':
      return 255;
    case 'net-ball':
      return targetTypes.includes('water') || targetTypes.includes('bug') ? 3.5 : 1.0;
    case 'dive-ball':
      return context.isWaterEncounter ? 3.5 : 1.0;
    case 'dusk-ball':
      return context.isDarkOrNight ? 3.0 : 1.0;
    case 'quick-ball':
      return context.turn <= 1 ? 5.0 : 1.0;
    case 'timer-ball':
      // min(4.0, 1.0 + 0.3 * turns_elapsed) -> reaches 4.0x from Turn 11 onwards
      return Math.min(4.0, Number((1.0 + 0.3 * Math.max(0, context.turn - 1)).toFixed(4)));
    case 'repeat-ball':
      return context.alreadyCaught ? 3.5 : 1.0;
    case 'nest-ball':
      return Math.max(1.0, (41 - context.targetLevel) / 10);
    default: {
      const def = POKEBALLS_BY_ID[ballId];
      return def ? def.base_multiplier : 1.0;
    }
  }
}

/**
 * Authoritative SSOT v1.2 Catch Engine (Doc 03 Section 3.5):
 * Supports all 16 Season 1 Poké Balls, status multipliers (2.5x / 1.5x),
 * Elemental Outfit Bonus_gear (1.15x - 1.20x PvE only), Critical Capture
 * (with Catching Charm RQ-07), and deterministic 4-shake / 1-shake checks.
 */
export function calculateCatchAttempt(params: CatchAttemptParams): CatchAttemptResult {
  const species = POKEMON_BY_ID[params.speciesId];
  if (!species) {
    throw new Error(`Unknown speciesId in calculateCatchAttempt: ${params.speciesId}`);
  }

  const rng = params.rng ?? new SeededRng((Date.now() ^ Math.imul(params.speciesId, 16777619)) >>> 0);
  const turn = Math.max(1, Math.floor(params.turn ?? 1));
  const maxHp = Math.max(1, Math.floor(params.maxHp));
  const currentHp = Math.max(1, Math.min(maxHp, Math.floor(params.currentHp)));
  const status: PrimaryStatus = params.status ?? 'none';

  const isWaterEncounter =
    params.isWaterEncounter ??
    (params.encounterMethod === 'water' ||
      params.encounterMethod === 'fish' ||
      params.zoneBiome === 'water');

  const isDarkOrNight =
    (params.isCaveOrDark ?? false) ||
    params.encounterMethod === 'cave' ||
    params.zoneBiome === 'cave' ||
    (params.clock ? isUmbreonWindow(params.clock) : false);

  const alreadyCaught =
    params.alreadyCaught ??
    (params.pokedexCaught ? params.pokedexCaught.includes(species.id) : false);

  const pokedexCaughtCount =
    params.pokedexCaughtCount ?? (params.pokedexCaught ? params.pokedexCaught.length : 0);

  const ballMultiplier = getPokeBallMultiplier(params.ballId, species.types, {
    turn,
    targetLevel: params.targetLevel,
    isWaterEncounter,
    isDarkOrNight,
    alreadyCaught,
  });

  const statusMultiplier = getStatusCatchMultiplier(status);

  let bonusGear = 1.0;
  if (!params.isPvP) {
    if (params.bonusGear !== undefined) {
      bonusGear = Math.max(1.0, Math.min(1.2, params.bonusGear));
    } else if (params.wardrobe) {
      bonusGear = computeOutfitPvEBonuses(params.wardrobe, false, species.types).bonusGear;
    }
  }

  const healsOnCapture = params.ballId === 'heal-ball';
  const friendshipMultiplier = params.ballId === 'luxury-ball' ? 2 : 1;

  // Master Ball: guaranteed 100% immediate capture
  if (params.ballId === 'master-ball') {
    return {
      caught: true,
      shakes: 3,
      criticalCapture: false,
      catchProbability: 1.0,
      ballMultiplier: 255,
      modifiedCatchRate: 255,
      statusMultiplier,
      bonusGear,
      healsOnCapture,
      friendshipMultiplier,
    };
  }

  // Heavy Ball modifies species capture_rate directly (clamped to [1, 255])
  let rateEff = species.capture_rate;
  if (params.ballId === 'heavy-ball') {
    const weightKg = params.targetWeightKg ?? SPECIES_WEIGHT_KG[species.id] ?? 50;
    rateEff = Math.max(1, Math.min(255, rateEff + getHeavyBallModifier(weightKg)));
  }

  const a = Math.floor(
    (((3 * maxHp - 2 * currentHp) * rateEff * ballMultiplier) / (3 * maxHp)) *
      statusMultiplier *
      bonusGear,
  );

  // Instant capture when modified catch rate a >= 255
  if (a >= 255) {
    return {
      caught: true,
      shakes: 3,
      criticalCapture: false,
      catchProbability: 1.0,
      ballMultiplier,
      modifiedCatchRate: a,
      statusMultiplier,
      bonusGear,
      healsOnCapture,
      friendshipMultiplier,
    };
  }

  const safeA = Math.max(1, a);
  const b = Math.min(65536, Math.floor(65536 / Math.pow(255 / safeA, 3 / 16)));
  const singleShakeProb = b / 65536;

  // Critical Capture probability (Doc 03 Section 3.5A)
  const mDex = getCriticalCaptureDexMultiplier(pokedexCaughtCount);
  const mCharm = params.hasCatchingCharm ? 1.25 : 1.0;
  const critNumerator = Math.floor((safeA * mDex * mCharm) / 6);
  const critProb = Math.min(1, critNumerator / 256);

  const normalCatchProb = Math.pow(singleShakeProb, 4);
  const catchProbability = Math.min(
    1,
    critProb * singleShakeProb + (1 - critProb) * normalCatchProb,
  );

  const criticalCapture = critProb > 0 && rng.chance(critProb);

  if (criticalCapture) {
    const passed = rng.int(0, 65535) < b;
    return {
      caught: passed,
      shakes: passed ? 1 : 0,
      criticalCapture: true,
      catchProbability,
      ballMultiplier,
      modifiedCatchRate: safeA,
      statusMultiplier,
      bonusGear,
      healsOnCapture,
      friendshipMultiplier,
    };
  }

  // Standard 4 shake checks (0..3 shakes on fail, 3 shakes on success)
  for (let check = 0; check < 4; check++) {
    if (rng.int(0, 65535) >= b) {
      return {
        caught: false,
        shakes: check,
        criticalCapture: false,
        catchProbability,
        ballMultiplier,
        modifiedCatchRate: safeA,
        statusMultiplier,
        bonusGear,
        healsOnCapture,
        friendshipMultiplier,
      };
    }
  }

  return {
    caught: true,
    shakes: 3,
    criticalCapture: false,
    catchProbability,
    ballMultiplier,
    modifiedCatchRate: safeA,
    statusMultiplier,
    bonusGear,
    healsOnCapture,
    friendshipMultiplier,
  };
}
