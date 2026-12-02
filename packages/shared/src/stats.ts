import {
  MOVES_BY_NAME,
  OUTFIT_PIECES_BY_ID,
  OUTFIT_SETS_BY_ID,
  POKEMON_BY_ID,
  type BaseStats,
  type OutfitSlot,
  type PokemonType,
  type WeatherType,
} from '@pokemon/game-data';
import type {
  MoveSlotState,
  NatureName,
  PokemonInstance,
  StatBlock,
  WardrobeState,
} from './protocol';
import { SeededRng } from './rng';

export type BattleStatKey = Exclude<keyof StatBlock, 'hp'>;

export interface NatureModifier {
  name: NatureName;
  increased: BattleStatKey | null;
  decreased: BattleStatKey | null;
}

/**
 * All 25 canonical Pokemon Natures (+10% / -10% or neutral).
 */
export const NATURES: Record<NatureName, NatureModifier> = {
  // Neutral natures (5)
  Hardy: { name: 'Hardy', increased: null, decreased: null },
  Docile: { name: 'Docile', increased: null, decreased: null },
  Serious: { name: 'Serious', increased: null, decreased: null },
  Bashful: { name: 'Bashful', increased: null, decreased: null },
  Quirky: { name: 'Quirky', increased: null, decreased: null },
  // +ATK natures (4)
  Lonely: { name: 'Lonely', increased: 'atk', decreased: 'def' },
  Brave: { name: 'Brave', increased: 'atk', decreased: 'spe' },
  Adamant: { name: 'Adamant', increased: 'atk', decreased: 'spa' },
  Naughty: { name: 'Naughty', increased: 'atk', decreased: 'spd' },
  // +DEF natures (4)
  Bold: { name: 'Bold', increased: 'def', decreased: 'atk' },
  Relaxed: { name: 'Relaxed', increased: 'def', decreased: 'spe' },
  Impish: { name: 'Impish', increased: 'def', decreased: 'spa' },
  Lax: { name: 'Lax', increased: 'def', decreased: 'spd' },
  // +SPE natures (4)
  Timid: { name: 'Timid', increased: 'spe', decreased: 'atk' },
  Hasty: { name: 'Hasty', increased: 'spe', decreased: 'def' },
  Jolly: { name: 'Jolly', increased: 'spe', decreased: 'spa' },
  Naive: { name: 'Naive', increased: 'spe', decreased: 'spd' },
  // +SpA natures (4)
  Modest: { name: 'Modest', increased: 'spa', decreased: 'atk' },
  Mild: { name: 'Mild', increased: 'spa', decreased: 'def' },
  Quiet: { name: 'Quiet', increased: 'spa', decreased: 'spe' },
  Rash: { name: 'Rash', increased: 'spa', decreased: 'spd' },
  // +SpD natures (4)
  Calm: { name: 'Calm', increased: 'spd', decreased: 'atk' },
  Gentle: { name: 'Gentle', increased: 'spd', decreased: 'def' },
  Sassy: { name: 'Sassy', increased: 'spd', decreased: 'spe' },
  Careful: { name: 'Careful', increased: 'spd', decreased: 'spa' },
};

export const NATURE_NAMES: readonly NatureName[] = Object.keys(NATURES) as NatureName[];

export const STAT_KEYS: readonly (keyof StatBlock)[] = [
  'hp',
  'atk',
  'def',
  'spa',
  'spd',
  'spe',
] as const;

export const OUTFIT_SLOTS: readonly OutfitSlot[] = [
  'HEAD',
  'BODY',
  'LEGS_BOOTS',
  'ACCESSORY_CLOAK',
] as const;

export function getNatureMultiplier(nature: NatureName, stat: BattleStatKey): number {
  const mod = NATURES[nature];
  if (!mod) return 1.0;
  if (mod.increased === stat) return 1.1;
  if (mod.decreased === stat) return 0.9;
  return 1.0;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, Math.floor(value)));
}

/**
 * Ensures at least `minPerfect` IVs are 31 without overriding existing 31s.
 */
export function ensurePerfectIvs(ivs: StatBlock, minPerfect: number, rng?: SeededRng): StatBlock {
  const out: StatBlock = {
    hp: clamp(ivs.hp, 0, 31),
    atk: clamp(ivs.atk, 0, 31),
    def: clamp(ivs.def, 0, 31),
    spa: clamp(ivs.spa, 0, 31),
    spd: clamp(ivs.spd, 0, 31),
    spe: clamp(ivs.spe, 0, 31),
  };

  let perfectCount = STAT_KEYS.filter((k) => out[k] === 31).length;
  if (perfectCount >= minPerfect) return out;

  const candidates = STAT_KEYS.filter((k) => out[k] < 31);
  while (perfectCount < minPerfect && candidates.length > 0) {
    const idx = rng ? rng.int(0, candidates.length - 1) : 0;
    const key = candidates.splice(idx, 1)[0]!;
    out[key] = 31;
    perfectCount++;
  }
  return out;
}

/**
 * Ensures at least 3 IVs are 31 for Alpha Pokemon without overriding existing 31s.
 */
export function normalizeAlphaIvs(ivs: StatBlock, rng?: SeededRng): StatBlock {
  return ensurePerfectIvs(ivs, 3, rng);
}

/**
 * Canonical Gen IX Stat Calculation (Doc 03 Section 3.1):
 * - HP   = floor(((2 * B + IV + floor(EV / 4)) * L) / 100) + L + 10  (or 1 if Base HP === 1, e.g. Shedinja)
 * - Stat = floor((floor(((2 * B + IV + floor(EV / 4)) * L) / 100) + 5) * natureMult)
 * - Alpha Pokemon are guaranteed at least 3 perfect IVs (= 31).
 */
export function calculateStats(
  speciesId: number,
  level: number,
  ivs: StatBlock,
  evs: StatBlock,
  nature: NatureName,
  isAlpha: boolean = false,
  baseStatsOverride?: Pick<BaseStats, 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe'>,
): StatBlock {
  const species = POKEMON_BY_ID[speciesId];
  if (!species && !baseStatsOverride) {
    throw new Error(`Unknown speciesId in calculateStats: ${speciesId}`);
  }
  const base = baseStatsOverride ?? species!.base_stats;
  const lv = clamp(level, 1, 100);
  const effIvs = isAlpha
    ? normalizeAlphaIvs(ivs)
    : {
        hp: clamp(ivs.hp, 0, 31),
        atk: clamp(ivs.atk, 0, 31),
        def: clamp(ivs.def, 0, 31),
        spa: clamp(ivs.spa, 0, 31),
        spd: clamp(ivs.spd, 0, 31),
        spe: clamp(ivs.spe, 0, 31),
      };

  const calcNonHp = (stat: BattleStatKey): number => {
    const ev = clamp(evs[stat], 0, 252);
    const raw =
      Math.floor(((2 * base[stat] + effIvs[stat] + Math.floor(ev / 4)) * lv) / 100) + 5;
    return Math.floor(raw * getNatureMultiplier(nature, stat));
  };

  const hpEv = clamp(evs.hp, 0, 252);
  const hp =
    base.hp === 1
      ? 1
      : Math.floor(((2 * base.hp + effIvs.hp + Math.floor(hpEv / 4)) * lv) / 100) + lv + 10;

  return {
    hp,
    atk: calcNonHp('atk'),
    def: calcNonHp('def'),
    spa: calcNonHp('spa'),
    spd: calcNonHp('spd'),
    spe: calcNonHp('spe'),
  };
}

/**
 * Total cumulative EXP required to reach a given level under a Pokemon growth rate.
 */
export function expForLevel(level: number, growthRate: string = 'medium'): number {
  const n = clamp(level, 1, 100);
  if (n <= 1) return 0;

  switch (growthRate) {
    case 'fast':
      return Math.floor((4 * n * n * n) / 5);
    case 'medium':
    case 'medium-fast':
      return n * n * n;
    case 'medium-slow':
      return Math.max(0, Math.floor((6 / 5) * n * n * n - 15 * n * n + 100 * n - 140));
    case 'slow':
      return Math.floor((5 * n * n * n) / 4);
    case 'erratic':
      if (n < 50) return Math.floor((n * n * n * (100 - n)) / 50);
      if (n < 68) return Math.floor((n * n * n * (150 - n)) / 100);
      if (n < 98) return Math.floor((n * n * n * Math.floor((1911 - 10 * n) / 3)) / 500);
      return Math.floor((n * n * n * (160 - n)) / 100);
    case 'fluctuating':
      if (n < 15) return Math.floor((n * n * n * (Math.floor((n + 1) / 3) + 24)) / 50);
      if (n < 36) return Math.floor((n * n * n * (n + 14)) / 50);
      return Math.floor((n * n * n * (Math.floor(n / 2) + 32)) / 50);
    default:
      return n * n * n;
  }
}

/**
 * Computes current level (1..100) from cumulative EXP and growth rate.
 */
export function levelFromExp(exp: number, growthRate: string = 'medium'): number {
  const safeExp = Math.max(0, Math.floor(exp));
  let lo = 1;
  let hi = 100;
  while (lo < hi) {
    const mid = Math.ceil((lo + hi) / 2);
    if (expForLevel(mid, growthRate) <= safeExp) {
      lo = mid;
    } else {
      hi = mid - 1;
    }
  }
  return lo;
}

export interface ActiveOutfitSetBonus {
  setId: string;
  type: PokemonType;
  piecesEquipped: number;
  bonusGear: number;
  has2Pc: boolean;
  has4Pc: boolean;
  biomeImmunity: string | null;
  haBonus: number;
  extraRareRoll: number;
}

export interface OutfitPvEBonuses {
  pvpFirewallBlocked: boolean;
  activeSets: ActiveOutfitSetBonus[];
  /** Catch bonus multiplier keyed by PokemonType (1.15 Normal, 1.18 16 types, 1.20 Bug). */
  bonusGearByType: Partial<Record<PokemonType, number>>;
  /** Effective catch Bonus_gear (matched to targetTypes if supplied, else highest active 2pc set, or 1.0). */
  bonusGear: number;
  /** Primary 4-piece biome immunity string, or null when inactive / in PvP. */
  biomeImmunity: string | null;
  /** All active 4-piece biome immunities (empty when inactive / in PvP). */
  biomeImmunities: string[];
  /** Hidden Ability encounter bonus (+0.25 with matching 4pc set, 0 in PvP). */
  haBonus: number;
  /** Extra Shiny/Alpha roll count (+1 with matching 4pc set, 0 in PvP). */
  extraRareRoll: number;
  /** Elemental types with an active 4-piece full set. */
  fullSetTypes: PokemonType[];
}

/**
 * SSOT-2 Elemental Outfit Set Bonus calculator with Zero-P2W PvP Firewall:
 * - Set 2pc: bonus_gear = 1.15 (Normal), 1.18 (16 types), 1.20 (Bug)
 * - Set 4pc: biomeImmunity, haBonus = 0.25, extraRareRoll = 1 (bonus_gear stays <= 1.20)
 * - When isPvP = true: strictly returns 0 bonus (bonusGear = 1.0, haBonus = 0, extraRareRoll = 0, biomeImmunity = null).
 */
export function computeOutfitPvEBonuses(
  wardrobe: WardrobeState | null | undefined,
  isPvP: boolean = false,
  targetTypes?: readonly PokemonType[],
): OutfitPvEBonuses {
  if (isPvP || !wardrobe) {
    return {
      pvpFirewallBlocked: isPvP,
      activeSets: [],
      bonusGearByType: {},
      bonusGear: 1.0,
      biomeImmunity: null,
      biomeImmunities: [],
      haBonus: 0,
      extraRareRoll: 0,
      fullSetTypes: [],
    };
  }

  const pieceCountsBySet = new Map<string, number>();
  for (const slot of OUTFIT_SLOTS) {
    const pieceId = wardrobe.equipped[slot];
    if (!pieceId) continue;
    const piece = OUTFIT_PIECES_BY_ID[pieceId];
    if (!piece) continue;
    pieceCountsBySet.set(piece.set_id, (pieceCountsBySet.get(piece.set_id) ?? 0) + 1);
  }

  const activeSets: ActiveOutfitSetBonus[] = [];
  const bonusGearByType: Partial<Record<PokemonType, number>> = {};
  const biomeImmunities: string[] = [];
  const fullSetTypes: PokemonType[] = [];

  for (const [setId, count] of pieceCountsBySet.entries()) {
    const setDef = OUTFIT_SETS_BY_ID[setId];
    if (!setDef || count < 2) continue;

    const has4Pc = count >= 4;
    const cappedGear = Math.min(1.2, setDef.bonus_gear_2pc);
    bonusGearByType[setDef.type] = cappedGear;

    if (has4Pc) {
      biomeImmunities.push(setDef.biome_immunity);
      fullSetTypes.push(setDef.type);
    }

    activeSets.push({
      setId: setDef.id,
      type: setDef.type,
      piecesEquipped: count,
      bonusGear: cappedGear,
      has2Pc: true,
      has4Pc,
      biomeImmunity: has4Pc ? setDef.biome_immunity : null,
      haBonus: has4Pc ? 0.25 : 0,
      extraRareRoll: has4Pc ? 1 : 0,
    });
  }

  let bonusGear = 1.0;
  let haBonus = 0;
  let extraRareRoll = 0;
  let biomeImmunity: string | null = biomeImmunities[0] ?? null;

  if (targetTypes && targetTypes.length > 0) {
    for (const t of targetTypes) {
      const typeBonus = bonusGearByType[t];
      if (typeBonus && typeBonus > bonusGear) {
        bonusGear = typeBonus;
      }
      const matching4Pc = activeSets.find((s) => s.has4Pc && s.type === t);
      if (matching4Pc) {
        haBonus = Math.max(haBonus, matching4Pc.haBonus);
        extraRareRoll = Math.max(extraRareRoll, matching4Pc.extraRareRoll);
        biomeImmunity = matching4Pc.biomeImmunity;
      }
    }
  } else {
    for (const s of activeSets) {
      if (s.bonusGear > bonusGear) bonusGear = s.bonusGear;
      if (s.has4Pc) {
        haBonus = Math.max(haBonus, s.haBonus);
        extraRareRoll = Math.max(extraRareRoll, s.extraRareRoll);
      }
    }
  }

  return {
    pvpFirewallBlocked: false,
    activeSets,
    bonusGearByType,
    bonusGear: Math.min(1.2, bonusGear),
    biomeImmunity,
    biomeImmunities,
    haBonus,
    extraRareRoll,
    fullSetTypes,
  };
}

export interface CreatePokemonOptions {
  speciesId: number;
  level: number;
  rng?: SeededRng;
  uid?: string;
  nickname?: string;
  ivs?: Partial<StatBlock>;
  evs?: Partial<StatBlock>;
  nature?: NatureName;
  ability?: string;
  isHiddenAbility?: boolean;
  isShiny?: boolean;
  isAlpha?: boolean;
  shinyChance?: number;
  alphaChance?: number;
  hiddenAbilityChance?: number;
  extraRareRolls?: number;
  haBonus?: number;
  wardrobe?: WardrobeState | null;
  weather?: WeatherType;
  isPvP?: boolean;
  moves?: string[];
  heldItemId?: string | null;
  cosmeticId?: string | null;
  pokeballId?: string;
  caughtZone?: string;
  caughtAt?: string;
  otName?: string;
  friendship?: number;
  teraType?: PokemonType;
  gender?: 'male' | 'female' | 'genderless';
  formId?: string | null;
  gmaxFactor?: boolean;
  catchComboCount?: number;
  isShakingPatch?: boolean;
}

/**
 * Selects up to 4 latest/strongest legal level-up moves for a species at a given level.
 */
export function selectInitialMoves(speciesId: number, level: number): MoveSlotState[] {
  const species = POKEMON_BY_ID[speciesId];
  if (!species) {
    throw new Error(`Unknown speciesId in selectInitialMoves: ${speciesId}`);
  }

  const eligible = species.level_up_moves.filter((m) => m.level <= level && MOVES_BY_NAME[m.move]);
  const pool =
    eligible.length > 0
      ? eligible
      : species.level_up_moves.filter((m) => MOVES_BY_NAME[m.move]).slice(0, 4);

  // Deduplicate keeping highest learn level
  const bestByMove = new Map<string, number>();
  for (const entry of pool) {
    const prev = bestByMove.get(entry.move);
    if (prev === undefined || entry.level > prev) {
      bestByMove.set(entry.move, entry.level);
    }
  }

  const ranked = [...bestByMove.entries()]
    .map(([moveName, learnedLevel]) => {
      const def = MOVES_BY_NAME[moveName]!;
      return {
        moveName,
        learnedLevel,
        power: def.power ?? 0,
        isDamaging: def.category !== 'status' ? 1 : 0,
        pp: def.pp,
      };
    })
    .sort((a, b) => {
      // Prefer latest level-up moves; break ties by damaging & higher base power
      if (b.learnedLevel !== a.learnedLevel) return b.learnedLevel - a.learnedLevel;
      if (b.power !== a.power) return b.power - a.power;
      if (b.isDamaging !== a.isDamaging) return b.isDamaging - a.isDamaging;
      return a.moveName.localeCompare(b.moveName);
    });

  const chosen = ranked.slice(0, 4);
  if (chosen.length === 0) {
    const tackle = MOVES_BY_NAME['tackle'];
    const pp = tackle?.pp ?? 35;
    return [{ move_name: 'tackle', pp, max_pp: pp }];
  }

  return chosen.map((m) => ({
    move_name: m.moveName,
    pp: m.pp,
    max_pp: m.pp,
  }));
}

/**
 * Generates a complete, SSOT-compliant PokemonInstance with deterministic rolls
 * for IVs, Nature, Shiny/Alpha (supporting 4pc Outfit +1 roll), Hidden Ability
 * (supporting 4pc Outfit +25% HA & Heavy Fog +15% HA), latest/strongest moves,
 * Gen IX stats, and next_level_exp.
 */
export function createPokemonInstance(opts: CreatePokemonOptions): PokemonInstance {
  const species = POKEMON_BY_ID[opts.speciesId];
  if (!species) {
    throw new Error(`Unknown speciesId in createPokemonInstance: ${opts.speciesId}`);
  }

  const level = clamp(opts.level, 1, 100);
  const rng = opts.rng ?? new SeededRng((Date.now() ^ Math.imul(opts.speciesId, 2654435761)) >>> 0);
  const isPvP = opts.isPvP ?? false;

  const outfitBonus = computeOutfitPvEBonuses(opts.wardrobe, isPvP, species.types);
  const comboCount = isPvP ? 0 : Math.max(0, opts.catchComboCount ?? 0);
  const isShakingPatch = !isPvP && Boolean(opts.isShakingPatch);
  const totalExtraRareRolls = Math.max(
    0,
    (opts.extraRareRolls ?? 0) + (isPvP ? 0 : outfitBonus.extraRareRoll) + (isShakingPatch ? 1 : 0),
  );
  const heavyFogHaBonus = !isPvP && opts.weather === 'heavy_fog' ? 0.15 : 0;
  const comboHaBonus = comboCount >= 25 ? 0.25 : comboCount >= 10 ? 0.1 : 0;
  const totalHaBonus = Math.max(
    0,
    (opts.haBonus ?? 0) + (isPvP ? 0 : outfitBonus.haBonus) + heavyFogHaBonus + comboHaBonus,
  );

  // Shiny roll (PokéRadar Catch Combo + Shaking Grass boost up to 8×/16×)
  const baseShinyRate = opts.shinyChance ?? 1 / 4096;
  const comboShinyMult =
    comboCount >= 31 ? 8 : comboCount >= 20 ? 4 : comboCount >= 10 ? 2 : 1;
  const shinyRate = Math.min(0.25, baseShinyRate * comboShinyMult * (isShakingPatch ? 2 : 1));
  let isShiny = opts.isShiny ?? false;
  if (opts.isShiny === undefined) {
    for (let i = 0; i < 1 + totalExtraRareRolls; i++) {
      if (rng.chance(shinyRate)) {
        isShiny = true;
        break;
      }
    }
  }

  // Alpha roll (PokéRadar + Shaking Grass boosts Alpha chance)
  const baseAlphaRate = opts.alphaChance ?? 0.02;
  const comboAlphaFloor = comboCount >= 31 ? 0.12 : comboCount >= 15 ? 0.06 : 0.02;
  const alphaRate = Math.min(0.35, Math.max(baseAlphaRate, comboAlphaFloor) + (isShakingPatch ? 0.04 : 0));
  let isAlpha = opts.isAlpha ?? false;
  if (opts.isAlpha === undefined) {
    for (let i = 0; i < 1 + totalExtraRareRolls; i++) {
      if (rng.chance(alphaRate)) {
        isAlpha = true;
        break;
      }
    }
  }

  // IVs (Alpha guaranteed >= 3 IVs = 31; PokéRadar Combo guarantees up to 4 IVs = 31)
  let ivs: StatBlock = {
    hp: opts.ivs?.hp !== undefined ? clamp(opts.ivs.hp, 0, 31) : rng.int(0, 31),
    atk: opts.ivs?.atk !== undefined ? clamp(opts.ivs.atk, 0, 31) : rng.int(0, 31),
    def: opts.ivs?.def !== undefined ? clamp(opts.ivs.def, 0, 31) : rng.int(0, 31),
    spa: opts.ivs?.spa !== undefined ? clamp(opts.ivs.spa, 0, 31) : rng.int(0, 31),
    spd: opts.ivs?.spd !== undefined ? clamp(opts.ivs.spd, 0, 31) : rng.int(0, 31),
    spe: opts.ivs?.spe !== undefined ? clamp(opts.ivs.spe, 0, 31) : rng.int(0, 31),
  };
  const comboGuaranteedIvs = Math.min(4, Math.floor(comboCount / 5) + (isShakingPatch ? 1 : 0));
  const minPerfectIvs = Math.max(isAlpha ? 3 : 0, comboGuaranteedIvs);
  if (minPerfectIvs > 0 && !opts.ivs) {
    ivs = ensurePerfectIvs(ivs, minPerfectIvs, rng);
  } else if (isAlpha) {
    ivs = normalizeAlphaIvs(ivs, rng);
  }

  const evs: StatBlock = {
    hp: clamp(opts.evs?.hp ?? 0, 0, 252),
    atk: clamp(opts.evs?.atk ?? 0, 0, 252),
    def: clamp(opts.evs?.def ?? 0, 0, 252),
    spa: clamp(opts.evs?.spa ?? 0, 0, 252),
    spd: clamp(opts.evs?.spd ?? 0, 0, 252),
    spe: clamp(opts.evs?.spe ?? 0, 0, 252),
  };

  const nature: NatureName = opts.nature ?? rng.pick(NATURE_NAMES);

  // Ability resolution
  const normalAbilities = species.abilities.filter((a) => !a.is_hidden);
  const hiddenAbilities = species.abilities.filter((a) => a.is_hidden);

  let ability: string;
  let isHiddenAbility: boolean;

  if (opts.ability) {
    ability = opts.ability;
    const slot = species.abilities.find((a) => a.name === opts.ability);
    isHiddenAbility = opts.isHiddenAbility ?? slot?.is_hidden ?? false;
  } else if (opts.isHiddenAbility === true && hiddenAbilities.length > 0) {
    ability = rng.pick(hiddenAbilities).name;
    isHiddenAbility = true;
  } else if (
    opts.isHiddenAbility !== false &&
    hiddenAbilities.length > 0 &&
    rng.chance(Math.min(1, (opts.hiddenAbilityChance ?? 0.05) + totalHaBonus))
  ) {
    ability = rng.pick(hiddenAbilities).name;
    isHiddenAbility = true;
  } else if (normalAbilities.length > 0) {
    ability = rng.pick(normalAbilities).name;
    isHiddenAbility = false;
  } else {
    const fallback = species.abilities[0];
    ability = fallback?.name ?? 'pressure';
    isHiddenAbility = fallback?.is_hidden ?? false;
  }

  // Moves
  let moves: MoveSlotState[];
  if (opts.moves && opts.moves.length > 0) {
    moves = opts.moves.slice(0, 4).map((moveName) => {
      const def = MOVES_BY_NAME[moveName];
      const pp = def?.pp ?? 20;
      return { move_name: moveName, pp, max_pp: pp };
    });
  } else {
    moves = selectInitialMoves(species.id, level);
  }

  const stats = calculateStats(species.id, level, ivs, evs, nature, isAlpha);
  const exp = expForLevel(level, species.growth_rate);
  const nextLevelExp = level >= 100 ? exp : expForLevel(level + 1, species.growth_rate);

  const uid =
    opts.uid ??
    `pkmn_${species.id}_${rng.int(100000, 999999)}_${rng.int(1000, 9999)}`;

  return {
    uid,
    species_id: species.id,
    ...(opts.formId ? { form_id: opts.formId } : {}),
    ...(opts.nickname ? { nickname: opts.nickname } : {}),
    level,
    exp,
    next_level_exp: nextLevelExp,
    current_hp: stats.hp,
    max_hp: stats.hp,
    stats,
    ivs,
    evs,
    nature,
    ability,
    is_hidden_ability: isHiddenAbility,
    is_shiny: isShiny,
    is_alpha: isAlpha,
    tera_type: opts.teraType ?? species.types[0] ?? 'normal',
    ...(opts.gmaxFactor !== undefined ? { gmax_factor: opts.gmaxFactor } : {}),
    ...(opts.gender ? { gender: opts.gender } : {}),
    friendship: clamp(opts.friendship ?? species.base_happiness, 0, 255),
    status: 'none',
    moves,
    held_item_id: opts.heldItemId ?? null,
    cosmetic_id: opts.cosmeticId ?? null,
    pokeball_id: opts.pokeballId ?? 'poke-ball',
    caught_zone: opts.caughtZone ?? 'route-1',
    caught_at: opts.caughtAt ?? new Date(0).toISOString(),
    ot_name: opts.otName ?? 'Trainer',
    evolution_pity: 0,
    learned_move_pool: moves.map((m) => m.move_name),
  };
}
