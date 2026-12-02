import {
  HELD_ITEMS_BY_ID,
  MEGA_EVOS_BY_SPECIES,
  MOVES_BY_NAME,
  POKEMON_BY_ID,
  POKEMON_FORMS_BY_SPECIES,
  RELICS_BY_ID,
  SHOP_ITEMS_BY_ID,
  type BattleRelicDef,
  type MapZoneDef,
  type MegaEvolutionDef,
  type MoveDef,
  type PokemonType,
  type PrimaryStatus,
  type TerrainType,
  type WeatherType,
} from '@pokemon/game-data';
import { calculateCatchAttempt } from './catchEngine';
import { canSpeciesEvolve } from './evolution';
import type {
  BattleAction,
  BattleCombatantView,
  BattleLogEntry,
  BattleMode,
  BattleSideHazards,
  BattleSnapshot,
  MoveSlotState,
  PokemonInstance,
  StatBlock,
  StatStages,
  WardrobeState,
  WorldClockState,
} from './protocol';
import { SeededRng } from './rng';
import { calculateStats } from './stats';
import { getStabMultiplier, getTypeEffectiveness } from './typeChart';

// ==================== CONSTANTS & TABLES ====================

const PVP_FIREWALL_MODES = new Set<BattleMode>(['PVP_RANKED', 'PVP_DRAFT']);

const CONTACT_NON_PHYSICAL = new Set(['grass-knot', 'draining-kiss', 'petal-dance', 'trump-card', 'wring-out', 'infestation']);
const NON_CONTACT_PHYSICAL = new Set([
  'earthquake', 'rock-slide', 'stone-edge', 'rock-blast', 'rock-tomb', 'bulldoze',
  'icicle-spear', 'bullet-seed', 'pin-missile', 'scale-shot', 'gunk-shot', 'seed-bomb',
  'razor-leaf', 'bone-club', 'bonemerang', 'bone-rush', 'sand-tomb', 'sacred-fire',
  'precipice-blades', 'diamond-storm', 'pyro-ball', 'self-destruct', 'explosion',
  'fissure', 'horn-drill', 'present', 'barrage', 'spike-cannon', 'egg-bomb',
  'poison-sting', 'twineedle', 'sky-attack', 'razor-shell',
]);

const POWDER_MOVES = new Set([
  'spore', 'sleep-powder', 'poison-powder', 'stun-spore', 'rage-powder', 'cotton-spore', 'powder',
]);

const TRAPPING_MOVES = new Set([
  'wrap', 'fire-spin', 'clamp', 'whirlpool', 'sand-tomb', 'infestation', 'bind',
]);

const MULTI_HIT_2 = new Set([
  'double-hit', 'dual-wingbeat', 'double-kick', 'bonemerang', 'twineedle', 'dragon-darts', 'gear-grind',
]);

const MULTI_HIT_2_5 = new Set([
  'bullet-seed', 'icicle-spear', 'rock-blast', 'scale-shot', 'water-shuriken',
  'pin-missile', 'fury-swipes', 'fury-attack', 'double-slap', 'comet-punch',
  'barrage', 'spike-cannon', 'bone-rush', 'arm-thrust', 'tail-slap',
]);

const RECOIL_FRACTION: Readonly<Record<string, number>> = {
  'flare-blitz': 1 / 3,
  'brave-bird': 1 / 3,
  'double-edge': 1 / 3,
  'volt-tackle': 1 / 3,
  'wood-hammer': 1 / 3,
  'wave-crash': 1 / 3,
  'take-down': 1 / 4,
  'submission': 1 / 4,
  'wild-charge': 1 / 4,
  'head-charge': 1 / 4,
  'head-smash': 1 / 2,
};

const DRAIN_FRACTION: Readonly<Record<string, number>> = {
  'giga-drain': 0.5,
  'mega-drain': 0.5,
  'absorb': 0.5,
  'drain-punch': 0.5,
  'leech-life': 0.5,
  'horn-leech': 0.5,
  'parabolic-charge': 0.5,
  'dream-eater': 0.5,
  'draining-kiss': 0.75,
  'oblivion-wing': 0.75,
};

const HIGH_CRIT_MOVES = new Set([
  'stone-edge', 'slash', 'night-slash', 'psycho-cut', 'leaf-blade', 'cross-chop',
  'crabhammer', 'karate-chop', 'razor-leaf', 'shadow-claw', 'cross-poison',
  'air-cutter', 'blaze-kick', 'drill-run', 'spacial-rend', 'attack-order',
  'aqua-cutter', 'stone-axe',
]);

const PULSE_AURA_MOVES = new Set([
  'water-pulse', 'dark-pulse', 'dragon-pulse', 'aura-sphere', 'origin-pulse', 'terrain-pulse',
]);

const IRON_FIST_MOVES = new Set([
  'fire-punch', 'ice-punch', 'thunder-punch', 'drain-punch', 'mach-punch',
  'bullet-punch', 'dynamic-punch', 'focus-punch', 'hammer-arm', 'mega-punch',
  'meteor-mash', 'shadow-punch', 'sky-uppercut', 'comet-punch', 'dizzy-punch',
  'power-up-punch', 'rage-fist', 'ice-hammer', 'plasma-fists',
]);

const SHARPNESS_MOVES = new Set([
  'air-cutter', 'air-slash', 'aqua-cutter', 'cross-poison', 'cut', 'fury-cutter',
  'leaf-blade', 'night-slash', 'psycho-cut', 'razor-leaf', 'razor-shell',
  'sacred-sword', 'slash', 'solar-blade', 'stone-axe', 'x-scissor',
]);

const THAW_MOVES = new Set([
  'flare-blitz', 'sacred-fire', 'scald', 'steam-eruption', 'flame-wheel', 'burn-up', 'pyro-ball', 'scorching-sands',
]);

const OHKO_MOVES = new Set(['fissure', 'sheer-cold', 'guillotine', 'horn-drill']);

const INTIMIDATE_IMMUNE_ABILITIES = new Set([
  'inner-focus', 'oblivious', 'own-tempo', 'scrappy', 'clear-body', 'hyper-cutter', 'white-smoke',
]);

const DEFENSIVE_RELIC_COUNTER_TYPES: Readonly<Record<string, readonly PokemonType[]>> = {
  'RLC-NOR-02': ['fighting'],
  'RLC-FIR-02': ['water', 'rock'],
  'RLC-WAT-02': ['electric', 'grass'],
  'RLC-GRA-02': ['fire', 'ice'],
  'RLC-ELE-02': ['ground'],
  'RLC-ICE-02': ['fire', 'fighting', 'rock', 'steel'],
  'RLC-FIG-02': ['fairy', 'psychic', 'flying'],
  'RLC-POI-02': ['ground', 'psychic'],
  'RLC-GRO-02': ['ice', 'water', 'grass'],
  'RLC-PSY-02': ['dark', 'ghost', 'bug'],
  'RLC-BUG-02': ['fire', 'rock', 'flying'],
  'RLC-ROC-02': ['fighting', 'ground', 'steel', 'water', 'grass'],
  'RLC-GHO-02': ['ghost', 'dark'],
  'RLC-DRA-02': ['ice', 'fairy', 'dragon'],
  'RLC-DAR-02': ['fighting', 'fairy', 'bug'],
  'RLC-STE-02': ['fire', 'ground', 'fighting'],
  'RLC-FAI-02': ['steel', 'poison'],
};

const GROUP_B_TYPE_ITEMS: Readonly<Record<string, PokemonType>> = {
  'silk-scarf': 'normal',
  'charcoal': 'fire',
  'mystic-water': 'water',
  'miracle-seed': 'grass',
  'magnet': 'electric',
  'never-melt-ice': 'ice',
  'black-belt': 'fighting',
  'poison-barb': 'poison',
  'soft-sand': 'ground',
  'sharp-beak': 'flying',
  'twisted-spoon': 'psychic',
  'silver-powder': 'bug',
  'hard-stone': 'rock',
  'spell-tag': 'ghost',
  'dragon-fang': 'dragon',
  'black-glasses': 'dark',
  'metal-coat': 'steel',
  'pixie-plate': 'fairy',
  'fairy-feather': 'fairy',
};

interface StatEffectSpec {
  target: 'self' | 'opponent';
  chance: number;
  stages: Partial<StatStages>;
}

const MOVE_STAT_EFFECTS: Readonly<Record<string, readonly StatEffectSpec[]>> = {
  'swords-dance': [{ target: 'self', chance: 100, stages: { atk: 2 } }],
  'dragon-dance': [{ target: 'self', chance: 100, stages: { atk: 1, spe: 1 } }],
  'calm-mind': [{ target: 'self', chance: 100, stages: { spa: 1, spd: 1 } }],
  'nasty-plot': [{ target: 'self', chance: 100, stages: { spa: 2 } }],
  'quiver-dance': [{ target: 'self', chance: 100, stages: { spa: 1, spd: 1, spe: 1 } }],
  'shell-smash': [{ target: 'self', chance: 100, stages: { atk: 2, spa: 2, spe: 2, def: -1, spd: -1 } }],
  'bulk-up': [{ target: 'self', chance: 100, stages: { atk: 1, def: 1 } }],
  'agility': [{ target: 'self', chance: 100, stages: { spe: 2 } }],
  'rock-polish': [{ target: 'self', chance: 100, stages: { spe: 2 } }],
  'iron-defense': [{ target: 'self', chance: 100, stages: { def: 2 } }],
  'acid-armor': [{ target: 'self', chance: 100, stages: { def: 2 } }],
  'barrier': [{ target: 'self', chance: 100, stages: { def: 2 } }],
  'amnesia': [{ target: 'self', chance: 100, stages: { spd: 2 } }],
  'coil': [{ target: 'self', chance: 100, stages: { atk: 1, def: 1, acc: 1 } }],
  'work-up': [{ target: 'self', chance: 100, stages: { atk: 1, spa: 1 } }],
  'growth': [{ target: 'self', chance: 100, stages: { atk: 1, spa: 1 } }],
  'harden': [{ target: 'self', chance: 100, stages: { def: 1 } }],
  'withdraw': [{ target: 'self', chance: 100, stages: { def: 1 } }],
  'defense-curl': [{ target: 'self', chance: 100, stages: { def: 1 } }],
  'meditate': [{ target: 'self', chance: 100, stages: { atk: 1 } }],
  'sharpen': [{ target: 'self', chance: 100, stages: { atk: 1 } }],
  'howl': [{ target: 'self', chance: 100, stages: { atk: 1 } }],
  'double-team': [{ target: 'self', chance: 100, stages: { eva: 1 } }],
  'minimize': [{ target: 'self', chance: 100, stages: { eva: 2 } }],
  'growl': [{ target: 'opponent', chance: 100, stages: { atk: -1 } }],
  'baby-doll-eyes': [{ target: 'opponent', chance: 100, stages: { atk: -1 } }],
  'charm': [{ target: 'opponent', chance: 100, stages: { atk: -2 } }],
  'feather-dance': [{ target: 'opponent', chance: 100, stages: { atk: -2 } }],
  'leer': [{ target: 'opponent', chance: 100, stages: { def: -1 } }],
  'tail-whip': [{ target: 'opponent', chance: 100, stages: { def: -1 } }],
  'screech': [{ target: 'opponent', chance: 100, stages: { def: -2 } }],
  'string-shot': [{ target: 'opponent', chance: 100, stages: { spe: -2 } }],
  'scary-face': [{ target: 'opponent', chance: 100, stages: { spe: -2 } }],
  'sand-attack': [{ target: 'opponent', chance: 100, stages: { acc: -1 } }],
  'smokescreen': [{ target: 'opponent', chance: 100, stages: { acc: -1 } }],
  'flash': [{ target: 'opponent', chance: 100, stages: { acc: -1 } }],
  'fake-tears': [{ target: 'opponent', chance: 100, stages: { spd: -2 } }],
  'metal-sound': [{ target: 'opponent', chance: 100, stages: { spd: -2 } }],
  'captivate': [{ target: 'opponent', chance: 100, stages: { spa: -2 } }],
  'close-combat': [{ target: 'self', chance: 100, stages: { def: -1, spd: -1 } }],
  'superpower': [{ target: 'self', chance: 100, stages: { atk: -1, def: -1 } }],
  'draco-meteor': [{ target: 'self', chance: 100, stages: { spa: -2 } }],
  'leaf-storm': [{ target: 'self', chance: 100, stages: { spa: -2 } }],
  'overheat': [{ target: 'self', chance: 100, stages: { spa: -2 } }],
  'hammer-arm': [{ target: 'self', chance: 100, stages: { spe: -1 } }],
  'scale-shot': [{ target: 'self', chance: 100, stages: { spe: 1, def: -1 } }],
  'flame-charge': [{ target: 'self', chance: 100, stages: { spe: 1 } }],
  'trailblaze': [{ target: 'self', chance: 100, stages: { spe: 1 } }],
  'power-up-punch': [{ target: 'self', chance: 100, stages: { atk: 1 } }],
  'ancient-power': [{ target: 'self', chance: 10, stages: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 } }],
  'silver-wind': [{ target: 'self', chance: 10, stages: { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 } }],
  'meteor-mash': [{ target: 'self', chance: 20, stages: { atk: 1 } }],
  'shadow-ball': [{ target: 'opponent', chance: 20, stages: { spd: -1 } }],
  'psychic': [{ target: 'opponent', chance: 10, stages: { spd: -1 } }],
  'energy-ball': [{ target: 'opponent', chance: 10, stages: { spd: -1 } }],
  'earth-power': [{ target: 'opponent', chance: 10, stages: { spd: -1 } }],
  'flash-cannon': [{ target: 'opponent', chance: 10, stages: { spd: -1 } }],
  'bug-buzz': [{ target: 'opponent', chance: 10, stages: { spd: -1 } }],
  'moonblast': [{ target: 'opponent', chance: 30, stages: { spa: -1 } }],
  'crunch': [{ target: 'opponent', chance: 20, stages: { def: -1 } }],
  'liquidation': [{ target: 'opponent', chance: 20, stages: { def: -1 } }],
  'iron-tail': [{ target: 'opponent', chance: 30, stages: { def: -1 } }],
  'rock-tomb': [{ target: 'opponent', chance: 100, stages: { spe: -1 } }],
  'icy-wind': [{ target: 'opponent', chance: 100, stages: { spe: -1 } }],
  'bulldoze': [{ target: 'opponent', chance: 100, stages: { spe: -1 } }],
  'snarl': [{ target: 'opponent', chance: 100, stages: { spa: -1 } }],
};

// ==================== PURE HELPER FUNCTIONS ====================

const SELF_TARGET_MOVE_TARGETS = new Set([
  'user',
  'user-or-ally',
  'user-and-allies',
  'users-field',
  'ally',
  'entire-field',
]);

const WEATHER_VFX_TYPE: Readonly<Record<WeatherType, PokemonType>> = {
  sun: 'fire',
  rain: 'water',
  sandstorm: 'rock',
  snow: 'ice',
  heavy_fog: 'ghost',
  clear: 'normal',
};

const TERRAIN_VFX_TYPE: Readonly<Record<Exclude<TerrainType, 'none'>, PokemonType>> = {
  electric: 'electric',
  grassy: 'grass',
  psychic: 'psychic',
  misty: 'fairy',
};

const STATUS_VFX_TYPE: Readonly<Record<Exclude<PrimaryStatus, 'none'>, PokemonType>> = {
  burn: 'fire',
  paralysis: 'electric',
  poison: 'poison',
  bad_poison: 'poison',
  sleep: 'psychic',
  freeze: 'ice',
};

function toCanonicalMoveCategory(category: MoveDef['category']): 'Physical' | 'Special' | 'Status' {
  if (category === 'physical') return 'Physical';
  if (category === 'special') return 'Special';
  return 'Status';
}

function getCanonicalMoveName(move: MoveDef): string {
  return move.display_name || move.name;
}

function getMoveTargetSide(
  move: MoveDef,
  attackerTypes: readonly PokemonType[],
  actorSide: 'player' | 'opponent',
  foeSide: 'player' | 'opponent',
): 'player' | 'opponent' {
  if (move.name === 'curse') {
    return attackerTypes.includes('ghost') ? foeSide : actorSide;
  }
  if (SELF_TARGET_MOVE_TARGETS.has(move.target)) {
    return actorSide;
  }
  return foeSide;
}

export function createEmptyStages(): StatStages {
  return { atk: 0, def: 0, spa: 0, spd: 0, spe: 0, acc: 0, eva: 0 };
}

export function createEmptyHazards(): BattleSideHazards {
  return {
    stealth_rock: false,
    spikes: 0,
    toxic_spikes: 0,
    sticky_web: false,
    reflect_turns: 0,
    light_screen_turns: 0,
    aurora_veil_turns: 0,
    tailwind_turns: 0,
  };
}

/** Stat stage multiplier for ATK/DEF/SpA/SpD/SPE (-6..+6 => 2/8..8/2). */
export function getStatStageMultiplier(stage: number): number {
  const s = Math.max(-6, Math.min(6, Math.trunc(stage)));
  return s >= 0 ? (2 + s) / 2 : 2 / (2 - s);
}

/** Accuracy stage multiplier (-6..+6 => 3/9..9/3). */
export function getAccuracyStageMultiplier(stage: number): number {
  const s = Math.max(-6, Math.min(6, Math.trunc(stage)));
  return s >= 0 ? (3 + s) / 3 : 3 / (3 - s);
}

/** Returns true if the battle mode enforces the Zero-P2W PvP Firewall (Lv.50, 0 Outfit stats, Group A Relics only). */
export function isPvPFirewallMode(mode: BattleMode): boolean {
  return PVP_FIREWALL_MODES.has(mode);
}

/** Returns true if the item is an official Group A Battle Relic (`RLC-*`). */
export function isGroupARelic(heldItemId: string | null | undefined): boolean {
  return Boolean(heldItemId && RELICS_BY_ID[heldItemId]);
}

/** Returns true if the item is a Group B Competitive Held Item (disallowed in Ranked PvP / GvG). */
export function isGroupBHeldItem(heldItemId: string | null | undefined): boolean {
  if (!heldItemId) return false;
  if (RELICS_BY_ID[heldItemId]) return false;
  return Boolean(
    HELD_ITEMS_BY_ID[heldItemId] ||
      GROUP_B_TYPE_ITEMS[heldItemId] ||
      ['muscle-band', 'wise-glasses', 'heavy-duty-boots', 'black-sludge', 'heat-rock', 'damp-rock', 'smooth-rock', 'icy-rock', 'loaded-dice', 'safety-goggles', 'air-balloon', 'power-herb', 'white-herb', 'mental-herb', 'throat-spray'].includes(
        heldItemId,
      ),
  );
}

export function isContactMove(move: MoveDef): boolean {
  if (move.category === 'status') return false;
  if (move.category === 'physical') return !NON_CONTACT_PHYSICAL.has(move.name);
  return CONTACT_NON_PHYSICAL.has(move.name);
}

export function isGrounded(
  types: readonly PokemonType[],
  ability: string,
  heldItemId: string | null,
  moldBreaker: boolean = false,
): boolean {
  if (types.includes('flying')) return false;
  if (!moldBreaker && ability === 'levitate') return false;
  if (heldItemId === 'air-balloon') return false;
  return true;
}

// ==================== PURE GEN IX DAMAGE PIPELINE ====================

export interface DamageCombatantState {
  species_id: number;
  level: number;
  types: readonly PokemonType[];
  baseTypes?: readonly PokemonType[];
  isTerastallized?: boolean;
  teraType?: PokemonType | null;
  stats: StatBlock;
  stages: StatStages;
  current_hp: number;
  max_hp: number;
  status: PrimaryStatus;
  ability: string;
  held_item_id: string | null;
  flashFireActive?: boolean;
  defenderRelicUsed?: boolean;
  shieldBars?: number;
  faintedAllies?: number;
}

export interface DamageCalcContext {
  attacker: DamageCombatantState;
  defender: DamageCombatantState;
  move: MoveDef;
  weather: WeatherType;
  terrain: TerrainType;
  defenderHazards?: BattleSideHazards;
  isCritical: boolean;
  /** Random roll integer R in [85, 100] (default 100 for deterministic inspection). */
  randomRoll: number;
  /** Number of targets hit (1 for singles, >=2 applies 0.75x spread modifier). */
  targets?: number;
  /** True when PvP Firewall is active (blocks Group B held items, allows Group A RLC-*). */
  pvpFirewallActive?: boolean;
  /** True if Weather is suppressed by Cloud Nine on the field. */
  weatherSuppressed?: boolean;
  /** True if Sheer Force applies to this move. */
  sheerForceBoost?: boolean;
  /** Override base power (e.g. Facade doubled, Knock Off boosted, Z-Move / Max Move power). */
  powerOverride?: number;
  /** Override move effective type (e.g. Tera Blast). */
  typeOverride?: PokemonType;
}

export interface DamageCalcResult {
  damage: number;
  baseDamage: number;
  effectiveType: PokemonType;
  effectiveness: number;
  stabMultiplier: number;
  isCritical: boolean;
  attackerRelicApplied: string | null;
  defenderRelicTriggered: string | null;
  shieldMitigated: boolean;
}

function getAttackerRelicMultiplier(
  relic: BattleRelicDef,
  move: MoveDef,
  effectiveType: PokemonType,
  weather: WeatherType,
  defender: DamageCombatantState,
): number {
  if (relic.role !== 'offense' || relic.type !== effectiveType) return 1.0;
  let mult = relic.boost_multiplier ?? 1.0;

  if (relic.id === 'RLC-NOR-01' && (move.power ?? 0) <= 60) mult = Math.min(1.2, mult + 0.02);
  if (relic.id === 'RLC-ICE-01' && weather === 'snow') mult = Math.min(1.2, mult + 0.02);
  if (relic.id === 'RLC-GHO-01' && defender.status !== 'none') mult = Math.min(1.2, mult + 0.04);
  if (relic.id === 'RLC-DAR-01') {
    const hasBuff =
      defender.stages.atk > 0 ||
      defender.stages.def > 0 ||
      defender.stages.spa > 0 ||
      defender.stages.spd > 0 ||
      defender.stages.spe > 0;
    if (hasBuff) mult = Math.min(1.2, mult + 0.04);
  }

  return Math.min(1.2, mult);
}

/**
 * Exact SSOT v1.2 Gen IX 12-Step Damage Pipeline (Doc 03 Section 3.2):
 * Guaranteed 100% reproducible integer floor ordering, including strict Step 12 order:
 *   Attacker Relic/Item (<=1.20x for Group A) -> floor -> Defender Relic (0.65x SE once/battle) -> floor.
 */
export function calculateDamage(ctx: DamageCalcContext): DamageCalcResult {
  const { attacker, defender, move } = ctx;
  const pvpFirewall = ctx.pvpFirewallActive ?? false;
  const moldBreaker = attacker.ability === 'mold-breaker';
  const defAbility = moldBreaker ? '' : defender.ability;
  const weather: WeatherType = ctx.weatherSuppressed ? 'clear' : ctx.weather;

  // Pixilate converts Normal damaging moves into Fairy (+1.2x power in Step 2); typeOverride handles Tera Blast
  const pixilateActive =
    !ctx.typeOverride &&
    attacker.ability === 'pixilate' &&
    move.type === 'normal' &&
    move.category !== 'status';
  const effectiveType: PokemonType = ctx.typeOverride ?? (pixilateActive ? 'fairy' : move.type);

  const effectiveness = getTypeEffectiveness(effectiveType, defender.types, {
    moveName: move.name,
    attackerAbility: attacker.ability,
    defenderAbility: defAbility || undefined,
  });

  if (move.category === 'status' || effectiveness === 0) {
    return {
      damage: 0,
      baseDamage: 0,
      effectiveType,
      effectiveness,
      stabMultiplier: 1,
      isCritical: false,
      attackerRelicApplied: null,
      defenderRelicTriggered: null,
      shieldMitigated: false,
    };
  }

  // Supreme Overlord (+10% per fainted ally, up to 5)
  const supremeMult =
    attacker.ability === 'supreme-overlord' && (attacker.faintedAllies ?? 0) > 0
      ? 1 + Math.min(5, attacker.faintedAllies ?? 0) * 0.1
      : 1.0;

  // Well-Baked Body / Earth Eater immunities
  if (
    (defAbility === 'well-baked-body' && effectiveType === 'fire') ||
    (defAbility === 'earth-eater' && effectiveType === 'ground')
  ) {
    return {
      damage: 0,
      baseDamage: 0,
      effectiveType,
      effectiveness: 0,
      stabMultiplier: 1,
      isCritical: false,
      attackerRelicApplied: null,
      defenderRelicTriggered: null,
      shieldMitigated: false,
    };
  }

  const atkItem = pvpFirewall && isGroupBHeldItem(attacker.held_item_id) ? null : attacker.held_item_id;
  const defItem = pvpFirewall && isGroupBHeldItem(defender.held_item_id) ? null : defender.held_item_id;

  const attackerGrounded = isGrounded(attacker.types, attacker.ability, atkItem, false);
  const defenderGrounded = isGrounded(defender.types, defender.ability, defItem, moldBreaker);

  // ---- Step 2: Effective Power ----
  let effectivePower = ctx.powerOverride ?? move.power ?? 0;
  if (effectivePower <= 0) {
    return {
      damage: 0,
      baseDamage: 0,
      effectiveType,
      effectiveness,
      stabMultiplier: 1,
      isCritical: false,
      attackerRelicApplied: null,
      defenderRelicTriggered: null,
      shieldMitigated: false,
    };
  }

  // Special move base power rules
  if (move.name === 'facade' && attacker.status !== 'none' && attacker.status !== 'sleep' && attacker.status !== 'freeze') {
    effectivePower *= 2;
  }
  if (move.name === 'knock-off' && defItem) {
    effectivePower = Math.floor(effectivePower * 1.5);
  }
  if (move.name === 'hex' && defender.status !== 'none') {
    effectivePower *= 2;
  }
  if (move.name === 'rising-voltage' && ctx.terrain === 'electric' && defenderGrounded) {
    effectivePower *= 2;
  }
  if (move.name === 'expanding-force' && ctx.terrain === 'psychic' && attackerGrounded) {
    effectivePower = Math.floor(effectivePower * 1.5);
  }

  // Terrain power modifiers (1.3x Electric/Grassy/Psychic for grounded attacker; 0.5x Earthquake/Bulldoze on Grassy)
  if (attackerGrounded) {
    if (ctx.terrain === 'electric' && effectiveType === 'electric') {
      effectivePower = Math.floor(effectivePower * 1.3);
    } else if (ctx.terrain === 'grassy' && effectiveType === 'grass') {
      effectivePower = Math.floor(effectivePower * 1.3);
    } else if (ctx.terrain === 'psychic' && effectiveType === 'psychic') {
      effectivePower = Math.floor(effectivePower * 1.3);
    }
  }
  if (
    ctx.terrain === 'grassy' &&
    defenderGrounded &&
    (move.name === 'earthquake' || move.name === 'bulldoze') &&
    !(atkItem === 'RLC-GRO-01' && weather === 'sandstorm')
  ) {
    effectivePower = Math.floor(effectivePower * 0.5);
  }

  // Solar Beam nerfed in Rain/Sandstorm/Snow
  if (move.name === 'solar-beam' && (weather === 'rain' || weather === 'sandstorm' || weather === 'snow')) {
    effectivePower = Math.floor(effectivePower * 0.5);
  }

  // Offensive Power Abilities
  if (attacker.ability === 'technician' && (move.power ?? 0) <= 60) {
    effectivePower = Math.floor(effectivePower * 1.5);
  }
  if (ctx.sheerForceBoost) {
    effectivePower = Math.floor(effectivePower * 1.3);
  }
  if (pixilateActive) {
    effectivePower = Math.floor(effectivePower * 1.2);
  }
  if (attacker.ability === 'tough-claws' && isContactMove(move)) {
    effectivePower = Math.floor(effectivePower * 1.3);
  }
  if (attacker.ability === 'mega-launcher' && PULSE_AURA_MOVES.has(move.name)) {
    effectivePower = Math.floor(effectivePower * 1.5);
  }
  if (attacker.ability === 'iron-fist' && IRON_FIST_MOVES.has(move.name)) {
    effectivePower = Math.floor(effectivePower * 1.2);
  }
  if (attacker.ability === 'sharpness' && SHARPNESS_MOVES.has(move.name)) {
    effectivePower = Math.floor(effectivePower * 1.5);
  }
  if (attacker.ability === 'reckless' && RECOIL_FRACTION[move.name]) {
    effectivePower = Math.floor(effectivePower * 1.2);
  }
  if (
    attacker.ability === 'sand-force' &&
    weather === 'sandstorm' &&
    (effectiveType === 'rock' || effectiveType === 'ground' || effectiveType === 'steel')
  ) {
    effectivePower = Math.floor(effectivePower * 1.3);
  }

  // Pinch abilities (Overgrow / Blaze / Torrent / Swarm: 1.5x at <= 1/3 Max HP)
  const inPinch = attacker.current_hp <= Math.floor(attacker.max_hp / 3);
  if (
    inPinch &&
    ((attacker.ability === 'overgrow' && effectiveType === 'grass') ||
      (attacker.ability === 'blaze' && effectiveType === 'fire') ||
      (attacker.ability === 'torrent' && effectiveType === 'water') ||
      (attacker.ability === 'swarm' && effectiveType === 'bug'))
  ) {
    effectivePower = Math.floor(effectivePower * 1.5);
  }

  // Flash Fire boost
  if (attacker.flashFireActive && effectiveType === 'fire') {
    effectivePower = Math.floor(effectivePower * 1.5);
  }

  // Thick Fat (halves Fire/Ice incoming attack power)
  if (defAbility === 'thick-fat' && (effectiveType === 'fire' || effectiveType === 'ice')) {
    effectivePower = Math.floor(effectivePower * 0.5);
  }

  // Group B Power Items (Muscle Band / Wise Glasses)
  if (!pvpFirewall) {
    if (atkItem === 'muscle-band' && move.category === 'physical') {
      effectivePower = Math.floor(effectivePower * 1.1);
    } else if (atkItem === 'wise-glasses' && move.category === 'special') {
      effectivePower = Math.floor(effectivePower * 1.1);
    }
  }

  effectivePower = Math.max(1, effectivePower);

  // ---- Step 3: A / D (Physical vs Special, Stat Stages, Weather Stat Boosts, Abilities, Group B Stat Items) ----
  const usesPhysicalDef =
    move.category === 'physical' ||
    move.name === 'psyshock' ||
    move.name === 'psystrike' ||
    move.name === 'body-press';

  const isSpecialAttack = move.category === 'special';

  let atkStatBase: number;
  let atkStageRaw: number;
  if (move.name === 'body-press') {
    atkStatBase = attacker.stats.def;
    atkStageRaw = attacker.stages.def;
  } else if (move.name === 'foul-play') {
    atkStatBase = defender.stats.atk;
    atkStageRaw = defender.stages.atk;
  } else if (isSpecialAttack) {
    atkStatBase = attacker.stats.spa;
    atkStageRaw = attacker.stages.spa;
  } else {
    atkStatBase = attacker.stats.atk;
    atkStageRaw = attacker.stages.atk;
  }

  const defStatBase = usesPhysicalDef ? defender.stats.def : defender.stats.spd;
  let defStageRaw = usesPhysicalDef ? defender.stages.def : defender.stages.spd;

  // Unaware ignores opposing stat stages
  if (defAbility === 'unaware') atkStageRaw = 0;
  if (attacker.ability === 'unaware') defStageRaw = 0;

  // Critical hits ignore attacker negative stages and defender positive stages
  if (ctx.isCritical) {
    if (atkStageRaw < 0) atkStageRaw = 0;
    if (defStageRaw > 0) defStageRaw = 0;
  }

  let A = Math.max(1, Math.floor(atkStatBase * getStatStageMultiplier(atkStageRaw)));
  let D = Math.max(1, Math.floor(defStatBase * getStatStageMultiplier(defStageRaw)));

  // Attack-modifying abilities
  if (!isSpecialAttack && attacker.ability === 'huge-power') {
    A = Math.floor(A * 2.0);
  }
  if (!isSpecialAttack && attacker.ability === 'guts' && attacker.status !== 'none') {
    A = Math.floor(A * 1.5);
  }
  if (isSpecialAttack && attacker.ability === 'solar-power' && weather === 'sun') {
    A = Math.floor(A * 1.5);
  }

  // Weather defense boosts (Sandstorm: Rock SpD 1.5x; Snow: Ice DEF 1.5x)
  if (!usesPhysicalDef && weather === 'sandstorm' && defender.types.includes('rock')) {
    D = Math.floor(D * 1.5);
  }
  if (usesPhysicalDef && weather === 'snow' && defender.types.includes('ice')) {
    D = Math.floor(D * 1.5);
  }

  // Group B Stat-Boosting Held Items (PvE / Raid / Battle Tower / Sandbox only)
  if (!pvpFirewall) {
    if (!isSpecialAttack && atkItem === 'choice-band') A = Math.floor(A * 1.5);
    if (isSpecialAttack && atkItem === 'choice-specs') A = Math.floor(A * 1.5);
    if (!isSpecialAttack && atkItem === 'thick-club' && (attacker.species_id === 104 || attacker.species_id === 105)) {
      A = Math.floor(A * 2.0);
    }
    if (atkItem === 'light-ball' && attacker.species_id === 25) {
      A = Math.floor(A * 2.0);
    }

    if (!usesPhysicalDef && defItem === 'assault-vest') D = Math.floor(D * 1.5);
    if (defItem === 'eviolite' && canSpeciesEvolve(defender.species_id)) {
      D = Math.floor(D * 1.5);
    }
  }

  A = Math.max(1, A);
  D = Math.max(1, D);

  // Paradox / Ruin Aura Attack Modifiers (Gen IX)
  if (!isSpecialAttack && attacker.ability === 'orichalcum-pulse' && weather === 'sun') {
    A = Math.floor(A * 1.3333);
  }
  if (isSpecialAttack && attacker.ability === 'hadron-engine' && ctx.terrain === 'electric') {
    A = Math.floor(A * 1.3333);
  }

  // ---- Step 1: BaseDamage ----
  const levelTerm = Math.floor((2 * attacker.level) / 5) + 2;
  const baseDamage = Math.floor(Math.floor((levelTerm * effectivePower * A) / D) / 50) + 2;
  let dmg = baseDamage;

  // ---- Step 4: Targets ----
  if ((ctx.targets ?? 1) >= 2) {
    dmg = Math.floor(dmg * 0.75);
  }

  // ---- Step 5: Weather Damage Modifier ----
  if (weather === 'sun') {
    if (effectiveType === 'fire') dmg = Math.floor(dmg * 1.5);
    else if (effectiveType === 'water') dmg = Math.floor(dmg * 0.5);
  } else if (weather === 'rain') {
    if (effectiveType === 'water') dmg = Math.floor(dmg * 1.5);
    else if (effectiveType === 'fire') dmg = Math.floor(dmg * 0.5);
  }

  // ---- Step 6: Critical Hit (1.5x, or 2.25x with Sniper) ----
  if (ctx.isCritical) {
    const critMult = attacker.ability === 'sniper' ? 2.25 : 1.5;
    dmg = Math.floor(dmg * critMult);
  }

  // ---- Step 7: Random Factor (R in [85, 100]) + Supreme Overlord ----
  const roll = Math.max(85, Math.min(100, Math.floor(ctx.randomRoll)));
  dmg = Math.floor((dmg * roll) / 100);
  if (supremeMult > 1.0) {
    dmg = Math.floor(dmg * supremeMult);
  }

  // ---- Step 8: STAB (1.5x, 2.0x w/ Adaptability, and Gen IX Terastallize STAB) ----
  let stabMultiplier = getStabMultiplier(effectiveType, attacker.types, attacker.ability);
  if (attacker.isTerastallized && attacker.teraType) {
    const isBaseStab = (attacker.baseTypes ?? attacker.types).includes(effectiveType);
    const isTeraStab = attacker.teraType === effectiveType;
    if (isTeraStab && isBaseStab) {
      stabMultiplier = attacker.ability === 'adaptability' ? 2.25 : 2.0;
    } else if (isTeraStab || isBaseStab) {
      stabMultiplier = attacker.ability === 'adaptability' && isTeraStab ? 2.0 : 1.5;
    } else {
      stabMultiplier = 1.0;
    }
  }
  if (stabMultiplier !== 1.0) {
    dmg = Math.floor(dmg * stabMultiplier);
  }

  // ---- Step 9: Dual-Type Effectiveness ----
  dmg = Math.floor(dmg * effectiveness);

  // ---- Step 10: Burn (0.5x physical except Guts or Facade) ----
  if (
    attacker.status === 'burn' &&
    move.category === 'physical' &&
    attacker.ability !== 'guts' &&
    move.name !== 'facade'
  ) {
    dmg = Math.floor(dmg * 0.5);
  }

  // ---- Step 11: Misty Terrain / Screens / Defensive Abilities ----
  if (ctx.terrain === 'misty' && defenderGrounded && effectiveType === 'dragon') {
    dmg = Math.floor(dmg * 0.5);
  }

  // Screens (ignored by Critical Hits and Infiltrator)
  if (!ctx.isCritical && attacker.ability !== 'infiltrator' && ctx.defenderHazards) {
    const hasAurora = ctx.defenderHazards.aurora_veil_turns > 0;
    const hasPhysScreen = hasAurora || ctx.defenderHazards.reflect_turns > 0;
    const hasSpecScreen = hasAurora || ctx.defenderHazards.light_screen_turns > 0;

    if (move.category === 'physical' && hasPhysScreen) {
      dmg = Math.floor(dmg * 0.5);
    } else if (move.category === 'special' && hasSpecScreen) {
      // RLC-PSY-01 partially pierces Light Screen on Psychic Terrain (0.75x instead of 0.5x)
      const screenMult =
        atkItem === 'RLC-PSY-01' &&
        effectiveType === 'psychic' &&
        ctx.terrain === 'psychic' &&
        !hasAurora
          ? 0.75
          : 0.5;
      dmg = Math.floor(dmg * screenMult);
    }
  }

  // Multiscale / Shadow Shield / Tera Shell (0.5x at 100% HP)
  if (
    (defAbility === 'multiscale' || defAbility === 'shadow-shield' || defAbility === 'tera-shell') &&
    defender.current_hp === defender.max_hp
  ) {
    dmg = Math.floor(dmg * 0.5);
  }

  // Purifying Salt (0.5x from Ghost)
  if (defAbility === 'purifying-salt' && effectiveType === 'ghost') {
    dmg = Math.floor(dmg * 0.5);
  }

  // Filter / Solid Rock / Prism Armor (0.75x on SE hits)
  if ((defAbility === 'filter' || defAbility === 'solid-rock' || defAbility === 'prism-armor') && effectiveness >= 2) {
    dmg = Math.floor(dmg * 0.75);
  }

  // Tinted Lens (2.0x on resisted hits)
  if (attacker.ability === 'tinted-lens' && effectiveness < 1) {
    dmg = Math.floor(dmg * 2.0);
  }

  // Dry Skin takes 1.25x from Fire
  if (defAbility === 'dry-skin' && effectiveType === 'fire') {
    dmg = Math.floor(dmg * 1.25);
  }

  // ---- Step 12: STRICT ORDER — Attacker Relic/Item -> floor -> Defender Relic -> floor ----
  let attackerRelicApplied: string | null = null;
  let defenderRelicTriggered: string | null = null;

  if (atkItem) {
    const atkRelic = RELICS_BY_ID[atkItem];
    if (atkRelic && atkRelic.role === 'offense') {
      const relicMult = getAttackerRelicMultiplier(atkRelic, move, effectiveType, weather, defender);
      if (relicMult > 1.0) {
        dmg = Math.floor(dmg * relicMult);
        attackerRelicApplied = atkRelic.id;
      }
    } else if (!pvpFirewall) {
      if (atkItem === 'life-orb') {
        dmg = Math.floor(dmg * 1.3);
      } else if (atkItem === 'expert-belt' && effectiveness >= 2) {
        dmg = Math.floor(dmg * 1.2);
      } else if (GROUP_B_TYPE_ITEMS[atkItem] === effectiveType) {
        dmg = Math.floor(dmg * 1.2);
      }
    }
  }

  if (defItem && !defender.defenderRelicUsed && effectiveness >= 2) {
    const defRelic = RELICS_BY_ID[defItem];
    const counterTypes = DEFENSIVE_RELIC_COUNTER_TYPES[defItem];
    if (defRelic && defRelic.role === 'defense' && counterTypes?.includes(effectiveType)) {
      const hpOk = defRelic.id !== 'RLC-POI-02' || defender.current_hp > Math.floor(defender.max_hp * 0.75);
      if (hpOk) {
        const redMult = defRelic.super_effective_reduction ?? 0.65;
        dmg = Math.floor(dmg * redMult);
        defenderRelicTriggered = defRelic.id;
      }
    }
  }

  // Raid Boss active shield damage mitigation
  let shieldMitigated = false;
  if ((defender.shieldBars ?? 0) > 0) {
    dmg = Math.floor(dmg * 0.35);
    shieldMitigated = true;
  }

  const finalDamage = Math.max(1, dmg);

  return {
    damage: finalDamage,
    baseDamage,
    effectiveType,
    effectiveness,
    stabMultiplier,
    isCritical: ctx.isCritical,
    attackerRelicApplied,
    defenderRelicTriggered,
    shieldMitigated,
  };
}

// ==================== INTERNAL BATTLE STATE ====================

interface InternalCombatant {
  uid: string;
  species_id: number;
  form_id: string | null;
  name: string;
  level: number;
  types: PokemonType[];
  baseTypes: PokemonType[];
  current_hp: number;
  max_hp: number;
  base_max_hp: number;
  base_current_hp: number;
  stats: StatBlock;
  ivs: StatBlock;
  evs: StatBlock;
  nature: PokemonInstance['nature'];
  ability: string;
  baseAbility: string;
  is_hidden_ability: boolean;
  is_shiny: boolean;
  is_alpha: boolean;
  is_mega: boolean;
  is_dynamax: boolean;
  dynamax_turns: number;
  gmax_factor: boolean;
  is_terastallized: boolean;
  tera_type: PokemonType | null;
  held_item_id: string | null;
  original_held_item_id: string | null;
  cosmetic_id: string | null;
  status: PrimaryStatus;
  sleep_turns: number;
  toxic_counter: number;
  stages: StatStages;
  moves: MoveSlotState[];
  // Volatile statuses (cleared on switch)
  confused_turns: number;
  flinched: boolean;
  leech_seeded: boolean;
  cursed: boolean;
  trapped_turns: number;
  trapped_by_move: string | null;
  protected: boolean;
  protect_streak: number;
  // Ability / item state
  disguise_intact: boolean;
  ice_face_intact: boolean;
  protean_used: boolean;
  flash_fire_active: boolean;
  defender_relic_used: boolean;
  outrage_relic_used: boolean;
  choice_locked_move: string | null;
  turns_on_field: number;
  first_turn_on_field: boolean;
  // Raid boss state
  shield_bars?: number;
  max_shield_bars?: number;
  stunned_turns: number;
  // Original reference
  source: PokemonInstance;
}

export interface BattleEngineConfig {
  battleId: string;
  mode: BattleMode;
  seed: number;
  playerParty: PokemonInstance[];
  opponentParty: PokemonInstance[];
  opponentName: string;
  opponentTitle?: string;
  weather?: WeatherType;
  terrain?: TerrainType;
  canMega?: boolean;
  canZMove?: boolean;
  canDynamax?: boolean;
  canTera?: boolean;
  playerWardrobe?: WardrobeState | null;
  pokedexCaught?: number[];
  hasCatchingCharm?: boolean;
  worldClock?: WorldClockState | null;
  zoneBiome?: MapZoneDef['biome'];
  encounterMethod?: 'grass' | 'water' | 'cave' | 'fish';
  /** Raid Boss shield bars for RAID_4P (defaults to 6 in RAID_4P mode). */
  raidShieldBars?: number;
  /** Optional Raid Boss HP multiplier if opponent HP is not pre-scaled. */
  raidHpMultiplier?: number;
  rewards?: BattleSnapshot['rewards_summary'];
}

export class BattleEngine {
  readonly battleId: string;
  readonly mode: BattleMode;
  readonly rng: SeededRng;
  readonly pvpFirewallActive: boolean;
  readonly normalizedLv50: boolean;
  readonly canCatch: boolean;
  readonly canRun: boolean;
  readonly canMega: boolean;
  readonly canZMove: boolean;
  readonly canDynamax: boolean;
  readonly canTera: boolean;
  readonly opponentName: string;
  readonly opponentTitle?: string;

  private turn: number = 0;
  private weather: WeatherType;
  private weatherTurns: number = 0;
  private terrain: TerrainType;
  private terrainTurns: number = 0;
  private trickRoomTurns: number = 0;
  private megaUsed: boolean = false;
  private opponentMegaUsed: boolean = false;
  private zMoveUsed: boolean = false;
  private opponentZMoveUsed: boolean = false;
  private dynamaxUsed: boolean = false;
  private opponentDynamaxUsed: boolean = false;
  private teraUsed: boolean = false;
  private opponentTeraUsed: boolean = false;
  private pendingZMoveSide: 'player' | 'opponent' | null = null;

  private playerParty: InternalCombatant[];
  private opponentParty: InternalCombatant[];
  private playerActiveIdx: number = 0;
  private opponentActiveIdx: number = 0;

  private playerHazards: BattleSideHazards = createEmptyHazards();
  private opponentHazards: BattleSideHazards = createEmptyHazards();

  private status: BattleSnapshot['status'] = 'ACTIVE';
  private logs: BattleLogEntry[] = [];
  private rewardsSummary?: BattleSnapshot['rewards_summary'];

  private readonly playerWardrobe: WardrobeState | null;
  private readonly pokedexCaught: number[];
  private readonly hasCatchingCharm: boolean;
  private readonly worldClock: WorldClockState | null;
  private readonly zoneBiome?: MapZoneDef['biome'];
  private readonly encounterMethod?: 'grass' | 'water' | 'cave' | 'fish';
  private readonly configuredRewards?: BattleSnapshot['rewards_summary'];

  constructor(config: BattleEngineConfig) {
    if (config.playerParty.length === 0 || config.opponentParty.length === 0) {
      throw new Error('BattleEngine requires at least 1 Pokemon on each side');
    }

    this.battleId = config.battleId;
    this.mode = config.mode;
    this.rng = new SeededRng(config.seed);
    this.pvpFirewallActive = isPvPFirewallMode(config.mode);
    this.normalizedLv50 = this.pvpFirewallActive || config.mode === 'BATTLE_TOWER';
    this.canCatch = config.mode === 'WILD' || config.mode === 'LEGENDARY';
    this.canRun = config.mode === 'WILD' || config.mode === 'LEGENDARY';
    const isCustom = config.mode === 'PVP_CUSTOM';
    this.canMega = config.canMega ?? isCustom;
    this.canZMove = this.pvpFirewallActive ? false : (config.canZMove ?? isCustom);
    this.canDynamax = this.pvpFirewallActive ? false : (config.canDynamax ?? isCustom);
    this.canTera = this.pvpFirewallActive ? false : (config.canTera ?? isCustom);
    this.opponentName = config.opponentName;
    this.opponentTitle = config.opponentTitle;

    // Zero-P2W PvP Firewall: Heavy Fog is disabled 100% in PvP Ranked & Draft
    const initialWeather = config.weather ?? 'clear';
    this.weather = this.pvpFirewallActive && initialWeather === 'heavy_fog' ? 'clear' : initialWeather;
    this.weatherTurns = this.weather === 'clear' ? 0 : 999; // Environmental weather lasts until overwritten
    this.terrain = config.terrain ?? 'none';
    this.terrainTurns = this.terrain === 'none' ? 0 : 5;

    // Zero-P2W PvP Firewall: Trainer Outfit PvE bonuses strictly disabled in PvP
    this.playerWardrobe = this.pvpFirewallActive ? null : (config.playerWardrobe ?? null);
    this.pokedexCaught = config.pokedexCaught ? [...config.pokedexCaught] : [];
    this.hasCatchingCharm = config.hasCatchingCharm ?? false;
    this.worldClock = config.worldClock ?? null;
    this.zoneBiome = config.zoneBiome;
    this.encounterMethod = config.encounterMethod;
    this.configuredRewards = config.rewards;

    this.playerParty = config.playerParty.map((p) => this.initCombatant(p, 'player', false));
    this.opponentParty = config.opponentParty.map((p, idx) =>
      this.initCombatant(p, 'opponent', config.mode === 'RAID_4P' && idx === 0, config.raidShieldBars, config.raidHpMultiplier),
    );

    const firstAlivePlayer = this.playerParty.findIndex((p) => p.current_hp > 0);
    const firstAliveOpp = this.opponentParty.findIndex((p) => p.current_hp > 0);
    this.playerActiveIdx = firstAlivePlayer >= 0 ? firstAlivePlayer : 0;
    this.opponentActiveIdx = firstAliveOpp >= 0 ? firstAliveOpp : 0;

    if (this.pvpFirewallActive) {
      this.addLog(
        'Tường lửa PvP Zero-P2W kích hoạt: Chuẩn hóa Lv.50, tắt 100% chỉ số Trang phục PvE, chỉ cho phép Bảo vật Hệ Nhóm A (RLC-*).',
        'system',
      );
    }

    // Trigger opening switch-in abilities (faster lead activates first)
    const pLead = this.playerActive;
    const oLead = this.opponentActive;
    if (this.getEffectiveSpeed(pLead, 'player') >= this.getEffectiveSpeed(oLead, 'opponent')) {
      this.triggerSwitchInAbilities(pLead, oLead, 'player');
      this.triggerSwitchInAbilities(oLead, pLead, 'opponent');
    } else {
      this.triggerSwitchInAbilities(oLead, pLead, 'opponent');
      this.triggerSwitchInAbilities(pLead, oLead, 'player');
    }
  }

  private initCombatant(
    pkmn: PokemonInstance,
    side: 'player' | 'opponent',
    isRaidBoss: boolean,
    raidShieldBars?: number,
    raidHpMult?: number,
  ): InternalCombatant {
    const species = POKEMON_BY_ID[pkmn.species_id];
    if (!species) {
      throw new Error(`Unknown species_id ${pkmn.species_id} in BattleEngine`);
    }

    const level = this.normalizedLv50 ? 50 : pkmn.level;
    const stats = this.normalizedLv50
      ? calculateStats(species.id, 50, pkmn.ivs, pkmn.evs, pkmn.nature, pkmn.is_alpha)
      : { ...pkmn.stats };

    let maxHp = stats.hp;
    let currentHp = this.normalizedLv50
      ? pkmn.current_hp <= 0
        ? 0
        : Math.max(1, Math.round((pkmn.current_hp / Math.max(1, pkmn.max_hp)) * maxHp))
      : Math.min(maxHp, pkmn.current_hp);

    if (isRaidBoss && raidHpMult && raidHpMult > 1) {
      maxHp = Math.floor(maxHp * raidHpMult);
      currentHp = Math.floor(currentHp * raidHpMult);
      stats.hp = maxHp;
    }

    // Zero-P2W PvP Firewall: strip Group B Held Items in Ranked / Draft PvP; allow Group A RLC-* only
    let heldItem = pkmn.held_item_id;
    if (this.pvpFirewallActive && heldItem && !isGroupARelic(heldItem)) {
      heldItem = null;
    }

    const shieldBars = isRaidBoss ? Math.max(1, raidShieldBars ?? 6) : undefined;

    const formDef = pkmn.form_id ? POKEMON_FORMS_BY_SPECIES[species.id]?.find((f) => f.id === pkmn.form_id) : undefined;
    const initialTypes = formDef ? [...formDef.types] : [...species.types];
    const effectiveAbility = pkmn.ability || formDef?.abilities[0]?.name || species.abilities[0]?.name || 'pressure';

    return {
      uid: pkmn.uid,
      species_id: species.id,
      form_id: pkmn.form_id ?? null,
      name: pkmn.nickname ?? (formDef ? formDef.display_name : species.display_name),
      level,
      types: [...initialTypes],
      baseTypes: [...initialTypes],
      current_hp: currentHp,
      max_hp: maxHp,
      base_max_hp: maxHp,
      base_current_hp: currentHp,
      stats,
      ivs: { ...pkmn.ivs },
      evs: { ...pkmn.evs },
      nature: pkmn.nature,
      ability: effectiveAbility,
      baseAbility: effectiveAbility,
      is_hidden_ability: pkmn.is_hidden_ability,
      is_shiny: pkmn.is_shiny,
      is_alpha: pkmn.is_alpha,
      is_mega: false,
      is_dynamax: false,
      dynamax_turns: 0,
      gmax_factor: pkmn.gmax_factor ?? false,
      is_terastallized: false,
      tera_type: pkmn.tera_type ?? initialTypes[0] ?? 'normal',
      held_item_id: heldItem,
      original_held_item_id: heldItem,
      cosmetic_id: pkmn.cosmetic_id,
      status: pkmn.status,
      sleep_turns: pkmn.status === 'sleep' ? this.rng.int(1, 3) : 0,
      toxic_counter: pkmn.status === 'bad_poison' ? 1 : 0,
      stages: createEmptyStages(),
      moves: pkmn.moves.map((m) => ({ ...m })),
      confused_turns: 0,
      flinched: false,
      leech_seeded: false,
      cursed: false,
      trapped_turns: 0,
      trapped_by_move: null,
      protected: false,
      protect_streak: 0,
      disguise_intact: effectiveAbility === 'disguise',
      ice_face_intact: effectiveAbility === 'ice-face',
      protean_used: false,
      flash_fire_active: false,
      defender_relic_used: false,
      outrage_relic_used: false,
      choice_locked_move: null,
      turns_on_field: 0,
      first_turn_on_field: true,
      shield_bars: shieldBars,
      max_shield_bars: shieldBars,
      stunned_turns: 0,
      source: pkmn,
    };
  }

  private get playerActive(): InternalCombatant {
    return this.playerParty[this.playerActiveIdx]!;
  }

  private get opponentActive(): InternalCombatant {
    return this.opponentParty[this.opponentActiveIdx]!;
  }

  private addLog(
    text: string,
    kind: BattleLogEntry['kind'] = 'info',
    extra?: Omit<BattleLogEntry, 'turn' | 'text' | 'kind'>,
  ): BattleLogEntry {
    const entry: BattleLogEntry = {
      turn: this.turn,
      text,
      kind,
      ...(extra?.vfx_type !== undefined ? { vfx_type: extra.vfx_type } : {}),
      ...(extra?.target_side !== undefined ? { target_side: extra.target_side } : {}),
      ...(extra?.move_name !== undefined ? { move_name: extra.move_name } : {}),
      ...(extra?.move_category !== undefined ? { move_category: extra.move_category } : {}),
      ...(extra?.actor_side !== undefined ? { actor_side: extra.actor_side } : {}),
      ...(extra?.vfx_event !== undefined ? { vfx_event: extra.vfx_event } : {}),
      ...(extra?.hit_count !== undefined ? { hit_count: extra.hit_count } : {}),
    };
    this.logs.push(entry);
    return entry;
  }

  private isWeatherSuppressed(): boolean {
    return (
      this.playerActive.ability === 'cloud-nine' ||
      this.opponentActive.ability === 'cloud-nine'
    );
  }

  private getEffectiveWeather(): WeatherType {
    return this.isWeatherSuppressed() ? 'clear' : this.weather;
  }

  private getSideHazards(side: 'player' | 'opponent'): BattleSideHazards {
    return side === 'player' ? this.playerHazards : this.opponentHazards;
  }

  private getEffectiveSpeed(c: InternalCombatant, side: 'player' | 'opponent'): number {
    const weather = this.getEffectiveWeather();
    let spe = Math.floor(c.stats.spe * getStatStageMultiplier(c.stages.spe));

    // Weather Speed Abilities (2.0x)
    if (
      (c.ability === 'chlorophyll' && weather === 'sun') ||
      (c.ability === 'swift-swim' && weather === 'rain') ||
      (c.ability === 'sand-rush' && weather === 'sandstorm')
    ) {
      spe = Math.floor(spe * 2.0);
    }

    // Quick Feet (1.5x when statused, ignores Paralysis penalty)
    if (c.ability === 'quick-feet' && c.status !== 'none') {
      spe = Math.floor(spe * 1.5);
    }

    // Choice Scarf (Group B only)
    if (!this.pvpFirewallActive && c.held_item_id === 'choice-scarf') {
      spe = Math.floor(spe * 1.5);
    }

    // Tailwind (2.0x)
    if (this.getSideHazards(side).tailwind_turns > 0) {
      spe = Math.floor(spe * 2.0);
    }

    // Paralysis (0.5x unless Quick Feet)
    if (c.status === 'paralysis' && c.ability !== 'quick-feet') {
      spe = Math.floor(spe * 0.5);
    }

    return Math.max(1, spe);
  }

  private getMovePriority(user: InternalCombatant, move: MoveDef): number {
    let prio = move.priority;
    if (user.ability === 'prankster' && move.category === 'status') {
      prio += 1;
    }
    return prio;
  }

  private isTrapped(c: InternalCombatant, foe: InternalCombatant): boolean {
    // Ghost types are completely immune to all Trapped effects (Doc 03 Section 1.2)
    if (c.types.includes('ghost')) return false;
    if (c.trapped_turns > 0) return true;
    if (foe.current_hp > 0) {
      if (foe.ability === 'shadow-tag' && c.ability !== 'shadow-tag') return true;
      if (foe.ability === 'arena-trap' && isGrounded(c.types, c.ability, c.held_item_id)) return true;
      if (foe.ability === 'magnet-pull' && c.types.includes('steel')) return true;
    }
    return false;
  }

  private modifyStages(
    target: InternalCombatant,
    changes: Partial<StatStages>,
    source: 'self' | 'opponent',
    attackerAbility?: string,
    targetSide?: 'player' | 'opponent',
  ): boolean {
    const moldBreaker = source === 'opponent' && attackerAbility === 'mold-breaker';
    const actorSide: 'player' | 'opponent' | undefined =
      targetSide !== undefined
        ? source === 'self'
          ? targetSide
          : targetSide === 'player'
            ? 'opponent'
            : 'player'
        : undefined;
    let anyChanged = false;
    let emittedStatUp = false;
    let emittedStatDown = false;

    for (const [statKey, rawDelta] of Object.entries(changes) as Array<[keyof StatStages, number]>) {
      if (!rawDelta) continue;
      const delta = rawDelta;

      // Clear Body blocks opponent stat drops
      if (source === 'opponent' && delta < 0 && !moldBreaker && target.ability === 'clear-body') {
        this.addLog(`${target.name} miễn nhiễm giảm chỉ số nhờ Clear Body!`, 'info', { target_side: targetSide });
        continue;
      }

      const prev = target.stages[statKey];
      const next = Math.max(-6, Math.min(6, prev + delta));
      if (next !== prev) {
        target.stages[statKey] = next;
        anyChanged = true;
        const dir = delta > 0 ? 'tăng' : 'giảm';
        let statEvent: 'stat_up' | 'stat_down' | undefined;
        if (delta > 0 && !emittedStatUp) {
          statEvent = 'stat_up';
          emittedStatUp = true;
        } else if (delta < 0 && !emittedStatDown) {
          statEvent = 'stat_down';
          emittedStatDown = true;
        }
        this.addLog(
          `${target.name} ${dir} ${Math.abs(delta)} bậc ${statKey.toUpperCase()}!`,
          'status',
          {
            actor_side: actorSide,
            target_side: targetSide,
            ...(statEvent ? { vfx_event: statEvent } : {}),
          },
        );

        // Defiant / Competitive on opponent-caused drop
        if (source === 'opponent' && delta < 0) {
          if (target.ability === 'defiant') {
            target.stages.atk = Math.min(6, target.stages.atk + 2);
            this.addLog(`${target.name} kích hoạt Defiant (+2 ATK)!`, 'status', {
              actor_side: targetSide,
              target_side: targetSide,
              vfx_event: 'stat_up',
            });
          } else if (target.ability === 'competitive') {
            target.stages.spa = Math.min(6, target.stages.spa + 2);
            this.addLog(`${target.name} kích hoạt Competitive (+2 SpA)!`, 'status', {
              actor_side: targetSide,
              target_side: targetSide,
              vfx_event: 'stat_up',
            });
          }
        }
      }
    }

    return anyChanged;
  }

  private setWeather(
    newWeather: WeatherType,
    setter: InternalCombatant | null,
    actorSide?: 'player' | 'opponent',
  ): void {
    if (this.pvpFirewallActive && newWeather === 'heavy_fog') return;
    this.weather = newWeather;
    let turns = 5;
    if (setter && !this.pvpFirewallActive) {
      if (newWeather === 'sun' && setter.held_item_id === 'heat-rock') turns = 8;
      if (newWeather === 'rain' && setter.held_item_id === 'damp-rock') turns = 8;
      if (newWeather === 'sandstorm' && setter.held_item_id === 'smooth-rock') turns = 8;
      if (newWeather === 'snow' && setter.held_item_id === 'icy-rock') turns = 8;
    }
    this.weatherTurns = newWeather === 'clear' ? 0 : turns;
    this.addLog(`Thời tiết đổi sang ${newWeather} (${turns} lượt)!`, 'system', {
      ...(actorSide ? { actor_side: actorSide, target_side: actorSide } : {}),
      ...(newWeather !== 'clear'
        ? { vfx_type: WEATHER_VFX_TYPE[newWeather], vfx_event: 'weather' as const }
        : {}),
    });
  }

  private setTerrain(newTerrain: TerrainType, actorSide?: 'player' | 'opponent'): void {
    this.terrain = newTerrain;
    this.terrainTurns = newTerrain === 'none' ? 0 : 5;
    this.addLog(`Địa hình đổi sang ${newTerrain} (${this.terrainTurns} lượt)!`, 'system', {
      ...(actorSide ? { actor_side: actorSide, target_side: actorSide } : {}),
      ...(newTerrain !== 'none'
        ? { vfx_type: TERRAIN_VFX_TYPE[newTerrain], vfx_event: 'terrain' as const }
        : {}),
    });
  }

  private tryInflictPrimaryStatus(
    target: InternalCombatant,
    status: Exclude<PrimaryStatus, 'none'>,
    targetSide: 'player' | 'opponent',
    inflicter?: InternalCombatant,
    inflicterSide?: 'player' | 'opponent',
    fromMove?: MoveDef,
  ): boolean {
    if (target.current_hp <= 0 || target.status !== 'none') return false;

    const moldBreaker = inflicter?.ability === 'mold-breaker';
    const targetAbility = moldBreaker ? '' : target.ability;

    // Misty Terrain protects grounded targets from all primary statuses
    if (
      this.terrain === 'misty' &&
      isGrounded(target.types, target.ability, target.held_item_id, moldBreaker)
    ) {
      return false;
    }

    // Electric Terrain protects grounded targets from Sleep
    if (
      status === 'sleep' &&
      this.terrain === 'electric' &&
      isGrounded(target.types, target.ability, target.held_item_id, moldBreaker)
    ) {
      return false;
    }

    // Type-inherent & Ability immunities (Doc 03 Section 1.2 & 3.3A)
    if (status === 'burn') {
      if (target.types.includes('fire') || targetAbility === 'water-veil') return false;
    } else if (status === 'paralysis') {
      if (target.types.includes('electric') || targetAbility === 'limber') return false;
      if (fromMove?.name === 'thunder-wave' && target.types.includes('ground')) return false;
    } else if (status === 'poison' || status === 'bad_poison') {
      if (target.types.includes('poison') || target.types.includes('steel') || targetAbility === 'immunity') {
        return false;
      }
    } else if (status === 'sleep') {
      if (targetAbility === 'insomnia' || targetAbility === 'vital-spirit') return false;
    } else if (status === 'freeze') {
      if (target.types.includes('ice') || this.getEffectiveWeather() === 'sun') return false;
    }

    target.status = status;
    if (status === 'sleep') {
      target.sleep_turns = this.rng.int(1, 3);
    } else if (status === 'bad_poison') {
      target.toxic_counter = 1;
    }

    this.addLog(`${target.name} bị trạng thái ${status}!`, 'status', {
      ...(inflicterSide ? { actor_side: inflicterSide } : {}),
      target_side: targetSide,
      vfx_type: STATUS_VFX_TYPE[status],
      vfx_event: 'status_inflict',
    });

    // Lum Berry immediately cures status (Group B, once per battle)
    this.checkLumBerry(target, targetSide);

    // Synchronize mirrors burn / paralysis / poison back to inflicter
    if (
      target.ability === 'synchronize' &&
      inflicter &&
      inflicter !== target &&
      inflicterSide &&
      (status === 'burn' || status === 'paralysis' || status === 'poison' || status === 'bad_poison')
    ) {
      this.tryInflictPrimaryStatus(
        inflicter,
        status === 'bad_poison' ? 'poison' : status,
        inflicterSide,
      );
    }

    return true;
  }

  private checkLumBerry(c: InternalCombatant, side: 'player' | 'opponent'): void {
    if (this.pvpFirewallActive || c.held_item_id !== 'lum-berry') return;
    if (c.status !== 'none' || c.confused_turns > 0) {
      c.status = 'none';
      c.sleep_turns = 0;
      c.toxic_counter = 0;
      c.confused_turns = 0;
      c.held_item_id = null;
      this.addLog(`${c.name} ăn Lum Berry và giải sạch trạng thái bất lợi!`, 'heal', {
        actor_side: side,
        target_side: side,
        vfx_event: 'heal',
      });
    }
  }

  private checkSitrusBerry(c: InternalCombatant, side: 'player' | 'opponent'): void {
    if (this.pvpFirewallActive || c.held_item_id !== 'sitrus-berry') return;
    if (c.current_hp > 0 && c.current_hp <= Math.floor(c.max_hp / 2)) {
      const heal = Math.max(1, Math.floor(c.max_hp / 4));
      c.current_hp = Math.min(c.max_hp, c.current_hp + heal);
      c.held_item_id = null;
      this.addLog(`${c.name} ăn Sitrus Berry hồi ${heal} HP!`, 'heal', {
        actor_side: side,
        target_side: side,
        vfx_event: 'heal',
      });
    }
  }

  private triggerSwitchInAbilities(
    entering: InternalCombatant,
    foe: InternalCombatant,
    side: 'player' | 'opponent',
  ): void {
    if (entering.current_hp <= 0) return;
    const foeSide: 'player' | 'opponent' = side === 'player' ? 'opponent' : 'player';

    switch (entering.ability) {
      case 'intimidate': {
        if (foe.current_hp > 0) {
          if (INTIMIDATE_IMMUNE_ABILITIES.has(foe.ability)) {
            this.addLog(
              `${foe.name} kháng Intimidate nhờ ${foe.ability}!`,
              'info',
              { actor_side: side, target_side: foeSide },
            );
          } else {
            this.addLog(`${entering.name} kích hoạt Intimidate!`, 'status', {
              actor_side: side,
              target_side: foeSide,
            });
            this.modifyStages(foe, { atk: -1 }, 'opponent', entering.ability, foeSide);
          }
        }
        break;
      }
      case 'drought':
        this.setWeather('sun', entering, side);
        break;
      case 'drizzle':
        this.setWeather('rain', entering, side);
        break;
      case 'sand-stream':
        this.setWeather('sandstorm', entering, side);
        break;
      case 'snow-warning':
        this.setWeather('snow', entering, side);
        break;
      case 'electric-surge':
      case 'hadron-engine':
        this.setTerrain('electric', side);
        break;
      case 'grassy-surge':
        this.setTerrain('grassy', side);
        break;
      case 'psychic-surge':
        this.setTerrain('psychic', side);
        break;
      case 'misty-surge':
        this.setTerrain('misty', side);
        break;
      case 'orichalcum-pulse':
        this.setWeather('sun', entering, side);
        break;
      case 'intrepid-sword':
        if (entering.first_turn_on_field) {
          this.modifyStages(entering, { atk: 1 }, 'self', undefined, side);
        }
        break;
      case 'dauntless-shield':
        if (entering.first_turn_on_field) {
          this.modifyStages(entering, { def: 1 }, 'self', undefined, side);
        }
        break;
    }
  }

  private applyEntryHazards(entering: InternalCombatant, side: 'player' | 'opponent'): void {
    if (entering.current_hp <= 0) return;
    const hazards = this.getSideHazards(side);
    const hasHazardBoots =
      entering.held_item_id === 'RLC-FLY-02' ||
      (!this.pvpFirewallActive && entering.held_item_id === 'heavy-duty-boots');
    if (hasHazardBoots) return;

    const grounded = isGrounded(entering.types, entering.ability, entering.held_item_id);

    // 1. Stealth Rock (hits all types including Flying/Levitate, blocked by Magic Guard)
    if (hazards.stealth_rock && entering.ability !== 'magic-guard') {
      const rockEff = getTypeEffectiveness('rock', entering.types);
      const dmg = Math.max(1, Math.floor((entering.max_hp * rockEff) / 8));
      entering.current_hp = Math.max(0, entering.current_hp - dmg);
      this.addLog(
        `${entering.name} chịu ${dmg} sát thương từ Stealth Rock!`,
        'damage',
        { vfx_type: 'rock', target_side: side, vfx_event: 'hazard' },
      );
      if (entering.current_hp <= 0) {
        this.addLog(`${entering.name} đã ngất vì Stealth Rock!`, 'info', { target_side: side });
        return;
      }
    }

    // 2. Spikes (grounded only, 1/8, 1/6, 1/4)
    if (hazards.spikes > 0 && grounded && entering.ability !== 'magic-guard') {
      const fracs = [0, 1 / 8, 1 / 6, 1 / 4];
      const dmg = Math.max(1, Math.floor(entering.max_hp * fracs[Math.min(3, hazards.spikes)]!));
      entering.current_hp = Math.max(0, entering.current_hp - dmg);
      this.addLog(
        `${entering.name} chịu ${dmg} sát thương từ Spikes (${hazards.spikes} tầng)!`,
        'damage',
        { vfx_type: 'ground', target_side: side, vfx_event: 'hazard' },
      );
      if (entering.current_hp <= 0) {
        this.addLog(`${entering.name} đã ngất vì Spikes!`, 'info', { target_side: side });
        return;
      }
    }

    // 3. Toxic Spikes (grounded Poison absorbs & clears; others poisoned/badly poisoned)
    if (hazards.toxic_spikes > 0 && grounded) {
      if (entering.types.includes('poison')) {
        hazards.toxic_spikes = 0;
        this.addLog(`${entering.name} hấp thụ sạch Toxic Spikes trên sân!`, 'info', { target_side: side });
      } else {
        const status = hazards.toxic_spikes >= 2 ? 'bad_poison' : 'poison';
        this.tryInflictPrimaryStatus(entering, status, side);
      }
    }

    // 4. Sticky Web (grounded only: -1 SPE)
    if (hazards.sticky_web && grounded) {
      this.addLog(`${entering.name} dính Sticky Web!`, 'status', {
        vfx_type: 'bug',
        target_side: side,
        vfx_event: 'hazard',
      });
      this.modifyStages(entering, { spe: -1 }, 'opponent', undefined, side);
    }

    this.checkSitrusBerry(entering, side);
  }

  private performSwitch(side: 'player' | 'opponent', targetIdx: number): void {
    const party = side === 'player' ? this.playerParty : this.opponentParty;
    const oldIdx = side === 'player' ? this.playerActiveIdx : this.opponentActiveIdx;
    const outgoing = party[oldIdx]!;
    const incoming = party[targetIdx]!;

    // Switch-out abilities (Regenerator, Natural Cure) & reset volatile state
    if (outgoing.current_hp > 0) {
      if (outgoing.ability === 'regenerator') {
        const heal = Math.max(1, Math.floor(outgoing.max_hp / 3));
        outgoing.current_hp = Math.min(outgoing.max_hp, outgoing.current_hp + heal);
        this.addLog(`${outgoing.name} hồi ${heal} HP nhờ Regenerator!`, 'heal', {
          actor_side: side,
          target_side: side,
          vfx_event: 'heal',
        });
      }
      if (outgoing.ability === 'natural-cure' && outgoing.status !== 'none') {
        outgoing.status = 'none';
        outgoing.sleep_turns = 0;
        outgoing.toxic_counter = 0;
        this.addLog(`${outgoing.name} giải trạng thái nhờ Natural Cure!`, 'heal', {
          actor_side: side,
          target_side: side,
          vfx_event: 'heal',
        });
      }
    }

    if (outgoing.is_dynamax) {
      this.revertDynamax(outgoing, side);
    }

    // Reset volatile statuses, stat stages, Protean, choice lock, toxic counter
    outgoing.stages = createEmptyStages();
    outgoing.confused_turns = 0;
    outgoing.flinched = false;
    outgoing.leech_seeded = false;
    outgoing.cursed = false;
    outgoing.trapped_turns = 0;
    outgoing.trapped_by_move = null;
    outgoing.protected = false;
    outgoing.protect_streak = 0;
    outgoing.protean_used = false;
    outgoing.choice_locked_move = null;
    outgoing.turns_on_field = 0;
    outgoing.first_turn_on_field = true;
    if (outgoing.status === 'bad_poison') outgoing.toxic_counter = 1;
    if (!outgoing.is_mega && !outgoing.is_terastallized) {
      outgoing.types = [...outgoing.baseTypes];
    }

    if (side === 'player') {
      this.playerActiveIdx = targetIdx;
    } else {
      this.opponentActiveIdx = targetIdx;
    }

    incoming.turns_on_field = 0;
    incoming.first_turn_on_field = true;
    incoming.protean_used = false;
    incoming.choice_locked_move = null;

    this.addLog(`${side === 'player' ? 'Bạn' : this.opponentName} tung ${incoming.name} ra sân!`, 'info', {
      target_side: side,
    });

    this.applyEntryHazards(incoming, side);
    if (incoming.current_hp > 0) {
      const foe = side === 'player' ? this.opponentActive : this.playerActive;
      this.triggerSwitchInAbilities(incoming, foe, side);
    }
  }

  private tryMegaEvolve(side: 'player' | 'opponent', preferredMegaId?: string): boolean {
    if (side === 'player') {
      if (!this.canMega || this.megaUsed) return false;
    } else {
      if (this.opponentMegaUsed) return false;
    }

    const combatant = side === 'player' ? this.playerActive : this.opponentActive;
    if (combatant.is_mega || combatant.is_dynamax || combatant.current_hp <= 0) return false;

    const megas = MEGA_EVOS_BY_SPECIES[combatant.species_id];
    if (!megas || megas.length === 0) return false;

    const mega: MegaEvolutionDef =
      (preferredMegaId ? megas.find((m) => m.id === preferredMegaId) : undefined) ?? megas[0]!;

    const newStats = calculateStats(
      combatant.species_id,
      combatant.level,
      combatant.ivs,
      combatant.evs,
      combatant.nature,
      combatant.is_alpha,
      mega.base_stats,
    );

    combatant.is_mega = true;
    combatant.form_id = mega.id;
    combatant.types = [...mega.types];
    combatant.ability = mega.ability;
    // Mega Evolution preserves current_hp / max_hp (Base HP never changes on Mega)
    combatant.stats = {
      ...newStats,
      hp: combatant.max_hp,
    };

    if (side === 'player') {
      this.megaUsed = true;
    } else {
      this.opponentMegaUsed = true;
    }

    this.addLog(
      `${combatant.name} tiến hóa Mega thành ${mega.name} (${mega.types.join('/').toUpperCase()}, ${mega.ability})!`,
      'system',
      {
        actor_side: side,
        target_side: side,
        vfx_type: mega.types[0],
        vfx_event: 'mega',
      },
    );

    const foe = side === 'player' ? this.opponentActive : this.playerActive;
    this.triggerSwitchInAbilities(combatant, foe, side);
    return true;
  }

  private tryDynamax(side: 'player' | 'opponent'): boolean {
    if (side === 'player') {
      if (!this.canDynamax || this.dynamaxUsed) return false;
    } else {
      if (this.opponentDynamaxUsed) return false;
    }

    const c = side === 'player' ? this.playerActive : this.opponentActive;
    if (c.is_mega || c.is_dynamax || c.current_hp <= 0) return false;

    c.base_max_hp = c.max_hp;
    c.base_current_hp = c.current_hp;
    c.max_hp = c.base_max_hp * 2;
    c.current_hp = Math.min(c.max_hp, c.base_current_hp * 2);
    c.stats.hp = c.max_hp;
    c.is_dynamax = true;
    c.dynamax_turns = 3;

    const gmaxForm = c.gmax_factor
      ? POKEMON_FORMS_BY_SPECIES[c.species_id]?.find((f) => f.form_kind === 'gmax')
      : undefined;
    if (gmaxForm) {
      c.form_id = gmaxForm.id;
    }

    if (side === 'player') {
      this.dynamaxUsed = true;
    } else {
      this.opponentDynamaxUsed = true;
    }

    const label = gmaxForm ? `Gigantamax (${gmaxForm.display_name})` : 'Dynamax';
    this.addLog(`${c.name} hóa khổng lồ ${label} (×2 HP trong 3 lượt)!`, 'system', {
      actor_side: side,
      target_side: side,
      vfx_type: c.types[0],
      vfx_event: 'dynamax',
    });
    return true;
  }

  private revertDynamax(c: InternalCombatant, side: 'player' | 'opponent'): void {
    if (!c.is_dynamax) return;
    const ratio = c.max_hp > 0 ? c.current_hp / c.max_hp : 0;
    c.is_dynamax = false;
    c.dynamax_turns = 0;
    c.max_hp = c.base_max_hp;
    c.current_hp = c.current_hp <= 0 ? 0 : Math.max(1, Math.min(c.base_max_hp, Math.ceil(ratio * c.base_max_hp)));
    c.stats.hp = c.max_hp;
    c.form_id = c.source.form_id ?? null;
    this.addLog(`${c.name} kết thúc trạng thái Dynamax trở về kích thước thường!`, 'system', {
      actor_side: side,
      target_side: side,
    });
  }

  private tryTerastallize(side: 'player' | 'opponent'): boolean {
    if (side === 'player') {
      if (!this.canTera || this.teraUsed) return false;
    } else {
      if (this.opponentTeraUsed) return false;
    }

    const c = side === 'player' ? this.playerActive : this.opponentActive;
    if (c.is_terastallized || c.current_hp <= 0) return false;

    const teraType = c.tera_type ?? c.baseTypes[0] ?? 'normal';
    c.is_terastallized = true;
    c.tera_type = teraType;
    c.types = [teraType];

    if (side === 'player') {
      this.teraUsed = true;
    } else {
      this.opponentTeraUsed = true;
    }

    this.addLog(
      `${c.name} kích hoạt Terastallize (Tera hệ ${teraType.toUpperCase()})!`,
      'system',
      {
        actor_side: side,
        target_side: side,
        vfx_type: teraType,
        vfx_event: 'tera',
      },
    );
    return true;
  }

  // ==================== ACCURACY & MOVE EXECUTION ====================

  private checkMoveHits(
    attacker: InternalCombatant,
    defender: InternalCombatant,
    move: MoveDef,
  ): boolean {
    const weather = this.getEffectiveWeather();

    // Guaranteed-hit rules (Doc 03 Section 3.1)
    if (move.accuracy === null) return true;
    if (attacker.ability === 'no-guard' || defender.ability === 'no-guard') return true;
    if (move.name === 'toxic' && attacker.types.includes('poison')) return true;
    if ((move.name === 'thunder' || move.name === 'hurricane') && weather === 'rain') return true;
    if (move.name === 'blizzard' && weather === 'snow') return true;

    // OHKO moves bypass stat stages
    if (OHKO_MOVES.has(move.name)) {
      if (attacker.level < defender.level) return false;
      if (defender.ability === 'sturdy' && attacker.ability !== 'mold-breaker') return false;
      const chance = Math.min(100, 30 + attacker.level - defender.level);
      return this.rng.int(1, 100) <= chance;
    }

    let baseAcc = move.accuracy;
    if ((move.name === 'thunder' || move.name === 'hurricane') && weather === 'sun') {
      baseAcc = 50;
    }

    // Group A offensive accuracy Relics
    if (attacker.held_item_id === 'RLC-ELE-01' && move.type === 'electric' && baseAcc < 100) {
      baseAcc = Math.min(100, baseAcc + 5);
    } else if (attacker.held_item_id === 'RLC-FLY-01' && move.type === 'flying' && baseAcc < 100) {
      baseAcc = Math.min(100, baseAcc + 5);
    } else if (attacker.held_item_id === 'RLC-ROC-01' && move.type === 'rock' && baseAcc < 100) {
      baseAcc = Math.min(100, baseAcc + 8);
    }

    // Keen Eye / Illuminate ignore target positive evasion stages
    const ignoreEva = attacker.ability === 'keen-eye' || attacker.ability === 'illuminate';
    const defEva = ignoreEva && defender.stages.eva > 0 ? 0 : defender.stages.eva;
    const netStage = Math.max(-6, Math.min(6, attacker.stages.acc - defEva));

    let accMod = 1.0;
    if (attacker.ability === 'compound-eyes') accMod *= 1.3;
    if (attacker.ability === 'hustle' && move.category === 'physical') accMod *= 0.8;
    const moldBreaker = attacker.ability === 'mold-breaker';
    if (!moldBreaker) {
      if (defender.ability === 'sand-veil' && weather === 'sandstorm') accMod *= 0.8;
      if (defender.ability === 'snow-cloak' && weather === 'snow') accMod *= 0.8;
      // Tangled Feet: 0.5x incoming accuracy while confused (Doc 03 Section 3.1)
      if (defender.ability === 'tangled-feet' && defender.confused_turns > 0) accMod *= 0.5;
    }
    // IMPORTANT SSOT-5 LOCK: Heavy Fog NEVER applies a 0.6x Accuracy penalty (always 1.0x!)

    const hitChance = Math.max(
      0,
      Math.min(100, Math.floor(baseAcc * getAccuracyStageMultiplier(netStage) * accMod)),
    );
    return this.rng.int(1, 100) <= hitChance;
  }

  private rollCriticalHit(
    attacker: InternalCombatant,
    defender: InternalCombatant,
    move: MoveDef,
  ): boolean {
    const moldBreaker = attacker.ability === 'mold-breaker';
    if (!moldBreaker && (defender.ability === 'battle-armor' || defender.ability === 'shell-armor')) {
      return false;
    }

    let critStage = move.crit_rate ?? 0;
    if (critStage === 0 && HIGH_CRIT_MOVES.has(move.name)) critStage += 1;
    if (attacker.ability === 'super-luck') critStage += 1;
    if (!this.pvpFirewallActive && attacker.held_item_id === 'scope-lens') critStage += 1;

    // Gen IX crit table: 0 -> 1/24, 1 -> 1/8, 2 -> 1/2, >=3 -> 1/1
    if (critStage >= 3) return true;
    const denom = critStage === 2 ? 2 : critStage === 1 ? 8 : 24;
    return this.rng.int(1, denom) === 1;
  }

  private hasSheerForceEligibleEffect(move: MoveDef): boolean {
    if (move.category === 'status') return false;
    if (move.ailment && move.ailment !== 'none' && move.ailment_chance > 0) return true;
    if (move.effect_chance !== null && move.effect_chance > 0) {
      const specs = MOVE_STAT_EFFECTS[move.name];
      if (specs && specs.some((s) => s.target === 'opponent' || Object.values(s.stages).some((v) => (v ?? 0) > 0))) {
        return true;
      }
      if (/flinch|burn|paralyz|poison|freez|confus|lower/i.test(move.effect_en)) {
        return true;
      }
    }
    return false;
  }

  private executeMove(
    side: 'player' | 'opponent',
    moveIndex: number,
  ): void {
    const attacker = side === 'player' ? this.playerActive : this.opponentActive;
    const defender = side === 'player' ? this.opponentActive : this.playerActive;
    const targetSide: 'player' | 'opponent' = side === 'player' ? 'opponent' : 'player';

    if (attacker.current_hp <= 0 || defender.current_hp <= 0) return;

    // Raid Boss shield-break stun
    if (attacker.stunned_turns > 0) {
      attacker.stunned_turns--;
      this.addLog(`${attacker.name} đang bị choáng do vỡ khiên và mất lượt!`, 'status', {
        target_side: side,
      });
      return;
    }

    // Flinch check
    if (attacker.flinched) {
      attacker.flinched = false;
      this.addLog(`${attacker.name} bị giật mình (Flinch) không thể ra đòn!`, 'status', {
        target_side: side,
      });
      return;
    }

    // Sleep check
    if (attacker.status === 'sleep') {
      if (attacker.sleep_turns <= 0) {
        attacker.status = 'none';
        this.addLog(`${attacker.name} đã tỉnh giấc!`, 'status', { target_side: side });
      } else {
        attacker.sleep_turns--;
        if (attacker.sleep_turns === 0) {
          attacker.status = 'none';
          this.addLog(`${attacker.name} đã tỉnh giấc!`, 'status', { target_side: side });
        } else {
          this.addLog(`${attacker.name} đang ngủ say...`, 'status', {
            target_side: side,
            vfx_type: 'psychic',
            vfx_event: 'status_tick',
          });
          return;
        }
      }
    }

    // Resolve chosen move slot
    const slot = attacker.moves[moveIndex] ?? attacker.moves.find((m) => m.pp > 0);
    if (!slot) {
      this.addLog(`${attacker.name} không còn chiêu để dùng!`, 'info', { target_side: side });
      return;
    }
    const move = MOVES_BY_NAME[slot.move_name];
    if (!move) return;

    // Freeze check (20% thaw each turn, or instant thaw with thaw moves)
    if (attacker.status === 'freeze') {
      if (THAW_MOVES.has(move.name) || this.rng.chance(0.2)) {
        attacker.status = 'none';
        this.addLog(`${attacker.name} đã tan băng!`, 'status', { target_side: side });
      } else {
        this.addLog(`${attacker.name} bị đóng băng cứng không thể hành động!`, 'status', {
          target_side: side,
          vfx_type: 'ice',
          vfx_event: 'status_tick',
        });
        return;
      }
    }

    // Paralysis check (25% full paralysis)
    if (attacker.status === 'paralysis' && this.rng.chance(0.25)) {
      this.addLog(`${attacker.name} bị tê liệt hoàn toàn và mất lượt!`, 'status', {
        target_side: side,
        vfx_type: 'electric',
        vfx_event: 'status_tick',
      });
      return;
    }

    // Confusion check (33% self-hit Power 40 physical typeless)
    if (attacker.confused_turns > 0) {
      attacker.confused_turns--;
      if (attacker.confused_turns === 0) {
        this.addLog(`${attacker.name} đã thoát khỏi trạng thái Hỗn loạn!`, 'status', {
          target_side: side,
        });
      } else if (this.rng.chance(1 / 3)) {
        const A = Math.max(1, Math.floor(attacker.stats.atk * getStatStageMultiplier(attacker.stages.atk)));
        const D = Math.max(1, Math.floor(attacker.stats.def * getStatStageMultiplier(attacker.stages.def)));
        const levelTerm = Math.floor((2 * attacker.level) / 5) + 2;
        const selfDmg = Math.max(1, Math.floor(Math.floor((levelTerm * 40 * A) / D) / 50) + 2);
        attacker.current_hp = Math.max(0, attacker.current_hp - selfDmg);
        this.addLog(`${attacker.name} tự đánh mình trong hỗn loạn (-${selfDmg} HP)!`, 'damage', {
          actor_side: side,
          target_side: side,
          vfx_type: 'psychic',
          vfx_event: 'status_tick',
        });
        return;
      }
    }

    // Assault Vest blocks status moves (Group B only)
    if (!this.pvpFirewallActive && attacker.held_item_id === 'assault-vest' && move.category === 'status') {
      this.addLog(`${attacker.name} không thể dùng chiêu Trạng thái khi mang Assault Vest!`, 'info', {
        target_side: side,
      });
      return;
    }

    // Deduct PP & track Choice lock
    if (slot.pp > 0) slot.pp -= 1;
    if (
      !this.pvpFirewallActive &&
      (attacker.held_item_id === 'choice-band' ||
        attacker.held_item_id === 'choice-specs' ||
        attacker.held_item_id === 'choice-scarf')
    ) {
      attacker.choice_locked_move = move.name;
    }

    // Fake Out only works on first turn on field
    if (move.name === 'fake-out' && !attacker.first_turn_on_field) {
      this.addLog(`${attacker.name} dùng Fake Out nhưng thất bại!`, 'info', { target_side: side });
      return;
    }

    // Protean (Gen IX: changes type ONCE per switch-in!)
    if (attacker.ability === 'protean' && !attacker.protean_used) {
      const newType: PokemonType =
        move.type === 'normal' && move.category !== 'status' ? move.type : move.type;
      attacker.types = [newType];
      attacker.protean_used = true;
      this.addLog(`${attacker.name} kích hoạt Protean, đổi sang hệ ${newType.toUpperCase()}!`, 'status', {
        actor_side: side,
        target_side: side,
        vfx_type: newType,
      });
    }

    const useZMove = this.pendingZMoveSide === side;
    if (useZMove) {
      if (side === 'player') this.zMoveUsed = true;
      else this.opponentZMoveUsed = true;
    }
    const isDynamaxAttack = attacker.is_dynamax && move.category !== 'status';
    const isTeraBlast = move.name === 'tera-blast' && attacker.is_terastallized && attacker.tera_type !== null;

    const canonicalMoveName = getCanonicalMoveName(move);
    const canonicalMoveCategory = toCanonicalMoveCategory(
      isTeraBlast && attacker.stats.atk > attacker.stats.spa ? 'physical' : move.category,
    );
    const effectiveType: PokemonType = isTeraBlast && attacker.tera_type
      ? attacker.tera_type
      : attacker.ability === 'pixilate' && move.type === 'normal' && move.category !== 'status'
        ? 'fairy'
        : move.type;
    const moveTargetSide = getMoveTargetSide(move, attacker.types, side, targetSide);

    if (useZMove) {
      this.addLog(`${attacker.name} giải phóng Tuyệt Kỹ Z-Move (${effectiveType.toUpperCase()}) từ ${move.name_vi ?? move.display_name}!`, 'system', {
        actor_side: side,
        target_side: moveTargetSide,
        vfx_type: effectiveType,
        vfx_event: 'z_move',
      });
    } else if (isDynamaxAttack) {
      this.addLog(`${attacker.name} tung Đòn Khổng Lồ Max-${effectiveType.toUpperCase()}!`, 'system', {
        actor_side: side,
        target_side: moveTargetSide,
        vfx_type: effectiveType,
        vfx_event: 'dynamax',
      });
    }

    const moveLog = this.addLog(`${attacker.name} sử dụng ${move.name_vi ?? move.display_name}!`, 'info', {
      move_name: canonicalMoveName,
      move_category: canonicalMoveCategory,
      actor_side: side,
      target_side: moveTargetSide,
      vfx_type: effectiveType,
      vfx_event: 'move',
    });

    // Z-Status Move boosts all stats (+1) cleanly before executing base status move
    if (useZMove && move.category === 'status') {
      this.modifyStages(attacker, { atk: 1, def: 1, spa: 1, spd: 1, spe: 1 }, 'self', undefined, side);
    }

    // Protect / Detect (Max Guard if Dynamax uses Protect)
    if (move.name === 'protect' || move.name === 'detect' || move.name === 'max-guard') {
      const successChance = 1 / Math.pow(3, attacker.protect_streak);
      if (this.rng.chance(successChance)) {
        attacker.protected = true;
        attacker.protect_streak += 1;
        this.addLog(`${attacker.name} dựng màn chắn bảo vệ bản thân!`, 'status', {
          actor_side: side,
          target_side: side,
        });
      } else {
        attacker.protect_streak = 0;
        this.addLog('Nhưng chiêu thức thất bại!', 'info', { target_side: side });
      }
      return;
    } else {
      attacker.protect_streak = 0;
    }

    // Self-targeted / Field / Healing / Hazard / Screen moves (never blocked by opponent Protect)
    if (this.handleFieldOrSelfStatusMove(attacker, defender, move, side, targetSide)) {
      return;
    }

    // Prankster status moves fail against Dark-type targets (Doc 03 Section 1.2)
    if (attacker.ability === 'prankster' && move.category === 'status' && defender.types.includes('dark')) {
      this.addLog(`${defender.name} hệ Dark miễn nhiễm chiêu Prankster!`, 'immune', {
        target_side: targetSide,
      });
      return;
    }

    const moldBreaker = attacker.ability === 'mold-breaker';
    const defAbilityPre = moldBreaker ? '' : defender.ability;

    // Good as Gold blocks opponent Status moves
    if (move.category === 'status' && defAbilityPre === 'good-as-gold') {
      this.addLog(`${defender.name} miễn nhiễm chiêu Trạng thái nhờ Good as Gold!`, 'immune', {
        target_side: targetSide,
      });
      return;
    }

    // Psychic Terrain / Dazzling / Queenly Majesty / Armor Tail block positive priority moves against target
    const effPriority = this.getMovePriority(attacker, move);
    if (
      effPriority > 0 &&
      (defAbilityPre === 'dazzling' || defAbilityPre === 'queenly-majesty' || defAbilityPre === 'armor-tail')
    ) {
      this.addLog(`${defender.name} chặn đứng chiêu ưu tiên nhờ ${defAbilityPre}!`, 'immune', {
        target_side: targetSide,
      });
      return;
    }
    if (
      this.terrain === 'psychic' &&
      effPriority > 0 &&
      isGrounded(defender.types, defender.ability, defender.held_item_id, moldBreaker)
    ) {
      this.addLog(`Psychic Terrain chặn đứng chiêu ưu tiên nhắm vào ${defender.name}!`, 'immune', {
        target_side: targetSide,
      });
      return;
    }

    // Opponent Protect check (Z-Moves & Max Moves pierce Protect for 25% damage!)
    let protectBypassMult = 1.0;
    if (defender.protected && move.name !== 'feint' && move.name !== 'curse') {
      if ((useZMove || isDynamaxAttack) && move.category !== 'status') {
        protectBypassMult = 0.25;
        this.addLog(`Đòn ${useZMove ? 'Z-Move' : 'Max Move'} xuyên qua màn chắn (25% sát thương)!`, 'info', {
          target_side: targetSide,
        });
      } else {
        this.addLog(`${defender.name} đã tự vệ trước đòn đánh!`, 'info', { target_side: targetSide });
        return;
      }
    }

    // Powder immunity for Grass / Overcoat / Safety Goggles
    if (
      POWDER_MOVES.has(move.name) &&
      (defender.types.includes('grass') ||
        (!moldBreaker && defender.ability === 'overcoat') ||
        (!this.pvpFirewallActive && defender.held_item_id === 'safety-goggles'))
    ) {
      this.addLog(`${defender.name} miễn nhiễm chiêu dạng bột bào tử!`, 'immune', {
        target_side: targetSide,
      });
      return;
    }

    // Accuracy Check (Z-Moves & Max Moves never miss!)
    if (!useZMove && !isDynamaxAttack && !this.checkMoveHits(attacker, defender, move)) {
      this.addLog(`Đòn đánh của ${attacker.name} bị trượt!`, 'info', { target_side: targetSide });
      return;
    }

    // Pure opponent-targeted Status moves
    if (move.category === 'status') {
      this.handleTargetStatusMove(attacker, defender, move, side, targetSide);
      return;
    }

    // ---- DAMAGING MOVE EXECUTION ----
    const defAbility = moldBreaker ? '' : defender.ability;

    // Absorb / Flash Fire / Immunity Ability triggers before damage
    if ((defAbility === 'water-absorb' || defAbility === 'dry-skin') && effectiveType === 'water') {
      const heal = Math.max(1, Math.floor(defender.max_hp / 4));
      defender.current_hp = Math.min(defender.max_hp, defender.current_hp + heal);
      this.addLog(`${defender.name} hấp thụ chiêu Nước bằng ${defAbility} (+${heal} HP)!`, 'heal', {
        actor_side: side,
        target_side: targetSide,
        vfx_type: 'water',
        vfx_event: 'heal',
      });
      return;
    }
    if (defAbility === 'volt-absorb' && effectiveType === 'electric') {
      const heal = Math.max(1, Math.floor(defender.max_hp / 4));
      defender.current_hp = Math.min(defender.max_hp, defender.current_hp + heal);
      this.addLog(`${defender.name} hấp thụ chiêu Điện bằng Volt Absorb (+${heal} HP)!`, 'heal', {
        actor_side: side,
        target_side: targetSide,
        vfx_type: 'electric',
        vfx_event: 'heal',
      });
      return;
    }
    if (defAbility === 'lightning-rod' && effectiveType === 'electric') {
      this.addLog(`${defender.name} hấp thụ chiêu Điện bằng Lightning Rod!`, 'immune', {
        actor_side: side,
        target_side: targetSide,
      });
      this.modifyStages(defender, { spa: 1 }, 'self', undefined, targetSide);
      return;
    }
    if (defAbility === 'motor-drive' && effectiveType === 'electric') {
      this.addLog(`${defender.name} hấp thụ chiêu Điện bằng Motor Drive!`, 'immune', {
        actor_side: side,
        target_side: targetSide,
      });
      this.modifyStages(defender, { spe: 1 }, 'self', undefined, targetSide);
      return;
    }
    if (defAbility === 'flash-fire' && effectiveType === 'fire') {
      defender.flash_fire_active = true;
      this.addLog(`${defender.name} kích hoạt Flash Fire — miễn nhiễm và tăng 1.5× chiêu Lửa!`, 'immune', {
        actor_side: side,
        target_side: targetSide,
        vfx_type: 'fire',
        vfx_event: 'stat_up',
      });
      return;
    }

    // Check type effectiveness (including Levitate & Scrappy & Freeze-Dry)
    const preEff = getTypeEffectiveness(effectiveType, defender.types, {
      moveName: move.name,
      attackerAbility: attacker.ability,
      defenderAbility: defAbility || undefined,
    });
    if (preEff === 0) {
      this.addLog(`Không có tác dụng lên ${defender.name}! (0×)`, 'immune', {
        actor_side: side,
        target_side: targetSide,
        move_name: canonicalMoveName,
        move_category: canonicalMoveCategory,
      });
      return;
    }

    // Brick Break / Psychic Fangs shatter opponent screens before damage
    if (move.name === 'brick-break' || move.name === 'psychic-fangs') {
      const oppHaz = this.getSideHazards(targetSide);
      if (oppHaz.reflect_turns > 0 || oppHaz.light_screen_turns > 0 || oppHaz.aurora_veil_turns > 0) {
        oppHaz.reflect_turns = 0;
        oppHaz.light_screen_turns = 0;
        oppHaz.aurora_veil_turns = 0;
        this.addLog(`${attacker.name} phá tan màn chắn sân đối thủ!`, 'system', { target_side: targetSide });
      }
    }

    // Determine multi-hit count (supports canonical Gen 1-9 MoveDef min_hits/max_hits!)
    let hitCount = 1;
    if (useZMove || isDynamaxAttack) {
      hitCount = 1;
    } else if (move.min_hits && move.max_hits && move.max_hits >= move.min_hits) {
      if (move.min_hits === move.max_hits) {
        hitCount = move.min_hits;
      } else if (attacker.ability === 'skill-link') {
        hitCount = move.max_hits;
      } else if (!this.pvpFirewallActive && attacker.held_item_id === 'loaded-dice') {
        hitCount = Math.max(move.min_hits, move.max_hits - 1);
      } else {
        hitCount = this.rng.int(move.min_hits, move.max_hits);
      }
    } else if (MULTI_HIT_2.has(move.name)) {
      hitCount = 2;
    } else if (MULTI_HIT_2_5.has(move.name)) {
      if (attacker.ability === 'skill-link') {
        hitCount = 5;
      } else if (!this.pvpFirewallActive && attacker.held_item_id === 'loaded-dice') {
        hitCount = this.rng.pick([4, 5]);
      } else {
        hitCount = this.rng.pick([2, 2, 2, 3, 3, 3, 4, 5]);
      }
    }

    const basePow = move.power ?? 0;
    const powerOverride = useZMove
      ? basePow >= 140 ? 200 : basePow >= 120 ? 190 : basePow >= 100 ? 180 : basePow >= 80 ? 160 : basePow >= 60 ? 120 : 100
      : isDynamaxAttack
        ? Math.max(100, Math.min(150, Math.floor((basePow || 70) * 1.4)))
        : undefined;

    const atkParty = side === 'player' ? this.playerParty : this.opponentParty;
    const faintedAllies = atkParty.filter((p) => p.uid !== attacker.uid && p.current_hp <= 0).length;

    const sheerForceTriggered =
      !useZMove && !isDynamaxAttack && attacker.ability === 'sheer-force' && this.hasSheerForceEligibleEffect(move);

    let totalDamage = 0;
    let hitsLanded = 0;
    let lastEffectiveness = preEff;
    let immuneBurnFromRelic = false;

    for (let h = 0; h < hitCount; h++) {
      if (defender.current_hp <= 0) break;

      // Disguise absorbs first hit completely (1/8 Max HP chip per Gen VIII/IX)
      if (!moldBreaker && defender.ability === 'disguise' && defender.disguise_intact) {
        defender.disguise_intact = false;
        const bustChip = Math.max(1, Math.floor(defender.max_hp / 8));
        defender.current_hp = Math.max(0, defender.current_hp - bustChip);
        hitsLanded++;
        this.addLog(
          `Lớp cải trang Disguise của ${defender.name} vỡ tan (-${bustChip} HP)!`,
          'info',
          { target_side: targetSide },
        );
        continue;
      }

      // Ice Face blocks first physical hit
      if (!moldBreaker && defender.ability === 'ice-face' && defender.ice_face_intact && move.category === 'physical') {
        defender.ice_face_intact = false;
        hitsLanded++;
        this.addLog(`Lớp băng Ice Face của ${defender.name} chặn đòn Vật lý!`, 'info', {
          target_side: targetSide,
        });
        continue;
      }

      const isCrit = this.rollCriticalHit(attacker, defender, move);
      const randomRoll = this.rng.int(85, 100);

      let dmgResult: DamageCalcResult;
      if (OHKO_MOVES.has(move.name)) {
        dmgResult = {
          damage: defender.current_hp,
          baseDamage: defender.current_hp,
          effectiveType,
          effectiveness: preEff,
          stabMultiplier: 1,
          isCritical: false,
          attackerRelicApplied: null,
          defenderRelicTriggered: null,
          shieldMitigated: false,
        };
      } else if (move.name === 'seismic-toss' || move.name === 'night-shade') {
        dmgResult = {
          damage: attacker.level,
          baseDamage: attacker.level,
          effectiveType,
          effectiveness: preEff,
          stabMultiplier: 1,
          isCritical: false,
          attackerRelicApplied: null,
          defenderRelicTriggered: null,
          shieldMitigated: false,
        };
      } else {
        const teraCalcMove =
          isTeraBlast && attacker.stats.atk > attacker.stats.spa
            ? { ...move, category: 'physical' as const }
            : move;
        dmgResult = calculateDamage({
          attacker: {
            species_id: attacker.species_id,
            level: attacker.level,
            types: attacker.types,
            baseTypes: attacker.baseTypes,
            isTerastallized: attacker.is_terastallized,
            teraType: attacker.tera_type,
            stats: attacker.stats,
            stages: attacker.stages,
            current_hp: attacker.current_hp,
            max_hp: attacker.max_hp,
            status: attacker.status,
            ability: attacker.ability,
            held_item_id: attacker.held_item_id,
            flashFireActive: attacker.flash_fire_active,
            faintedAllies,
          },
          defender: {
            species_id: defender.species_id,
            level: defender.level,
            types: defender.types,
            baseTypes: defender.baseTypes,
            isTerastallized: defender.is_terastallized,
            teraType: defender.tera_type,
            stats: defender.stats,
            stages: defender.stages,
            current_hp: defender.current_hp,
            max_hp: defender.max_hp,
            status: defender.status,
            ability: defender.ability,
            held_item_id: defender.held_item_id,
            defenderRelicUsed: defender.defender_relic_used,
            shieldBars: defender.shield_bars,
          },
          move: teraCalcMove,
          weather: this.getEffectiveWeather(),
          terrain: this.terrain,
          defenderHazards: this.getSideHazards(targetSide),
          isCritical: isCrit,
          randomRoll,
          pvpFirewallActive: this.pvpFirewallActive,
          weatherSuppressed: this.isWeatherSuppressed(),
          sheerForceBoost: sheerForceTriggered,
          ...(powerOverride !== undefined ? { powerOverride } : {}),
          ...(isTeraBlast && attacker.tera_type ? { typeOverride: attacker.tera_type } : {}),
        });
      }

      lastEffectiveness = dmgResult.effectiveness;
      let dealt = protectBypassMult < 1 ? Math.max(1, Math.floor(dmgResult.damage * protectBypassMult)) : dmgResult.damage;

      // Consume one-time Defender Relic & apply its secondary perk
      if (dmgResult.defenderRelicTriggered) {
        defender.defender_relic_used = true;
        const relicId = dmgResult.defenderRelicTriggered;
        this.addLog(`${defender.name} kích hoạt Bảo vật ${relicId} giảm sát thương siêu khắc!`, 'system', {
          target_side: targetSide,
        });
        if (relicId === 'RLC-STE-02') immuneBurnFromRelic = true;
        if (relicId === 'RLC-NOR-02') this.modifyStages(defender, { def: 1 }, 'self', undefined, targetSide);
        if (relicId === 'RLC-ELE-02') this.modifyStages(defender, { spe: 1 }, 'self', undefined, targetSide);
        if (relicId === 'RLC-WAT-02' && defender.stages.spe < 0) defender.stages.spe = 0;
        if (relicId === 'RLC-GRA-02' && this.terrain === 'grassy') {
          this.modifyStages(defender, { spd: 1 }, 'self', undefined, targetSide);
        }
        if (relicId === 'RLC-ROC-02' && this.getEffectiveWeather() === 'sandstorm') {
          this.modifyStages(defender, { def: 1 }, 'self', undefined, targetSide);
        }
        if (relicId === 'RLC-ICE-02' && isContactMove(move)) {
          this.modifyStages(attacker, { spe: -1 }, 'opponent', defender.ability, side);
        }
        if (relicId === 'RLC-GHO-02' && isContactMove(move)) {
          const dropStat = move.category === 'physical' ? { atk: -1 } : { spa: -1 };
          this.modifyStages(attacker, dropStat, 'opponent', defender.ability, side);
        }
        if (relicId === 'RLC-FIR-02' && this.getEffectiveWeather() === 'sun') {
          const heal = Math.max(1, Math.floor(defender.max_hp * 0.1));
          defender.current_hp = Math.min(defender.max_hp, defender.current_hp + heal);
        }
        if (relicId === 'RLC-FAI-02' && defender.status !== 'none') {
          defender.status = 'none';
        }
      }

      // False Swipe leaves target at 1 HP
      if (move.name === 'false-swipe' && dealt >= defender.current_hp) {
        dealt = Math.max(0, defender.current_hp - 1);
      }

      // Sturdy / Focus Sash survive lethal blow from 100% HP with 1 HP
      if (dealt >= defender.current_hp && defender.current_hp === defender.max_hp) {
        if (!moldBreaker && defender.ability === 'sturdy') {
          dealt = defender.current_hp - 1;
          this.addLog(`${defender.name} trụ lại với 1 HP nhờ Sturdy!`, 'info', {
            target_side: targetSide,
          });
        } else if (!this.pvpFirewallActive && defender.held_item_id === 'focus-sash') {
          dealt = defender.current_hp - 1;
          defender.held_item_id = null;
          this.addLog(`${defender.name} trụ lại với 1 HP nhờ Focus Sash!`, 'info', {
            target_side: targetSide,
          });
        }
      }

      defender.current_hp = Math.max(0, defender.current_hp - dealt);
      totalDamage += dealt;
      hitsLanded++;

      // Thaw frozen defender when hit by Fire/Scald
      if (defender.status === 'freeze' && (effectiveType === 'fire' || THAW_MOVES.has(move.name))) {
        defender.status = 'none';
        this.addLog(`${defender.name} tan băng vì đòn nóng!`, 'status', { target_side: targetSide });
      }

      const logKind: BattleLogEntry['kind'] =
        dmgResult.effectiveness >= 2
          ? 'super'
          : dmgResult.effectiveness < 1
            ? 'resist'
            : 'damage';
      const critTag = dmgResult.isCritical ? ' [Chí mạng!]' : '';
      const effTag =
        dmgResult.effectiveness >= 4
          ? ' (4× Siêu khắc kép!)'
          : dmgResult.effectiveness >= 2
            ? ' (2× Siêu khắc!)'
            : dmgResult.effectiveness <= 0.25
              ? ' (0.25× Kháng kép)'
              : dmgResult.effectiveness < 1
                ? ' (0.5× Kháng)'
                : '';

      this.addLog(
        `${defender.name} chịu ${dealt} sát thương${critTag}${effTag}`,
        logKind,
        {
          actor_side: side,
          target_side: targetSide,
          move_name: canonicalMoveName,
          move_category: canonicalMoveCategory,
        },
      );

      // Raid Boss Shield Break mechanic (RAID_4P: SE breaks 2 bars, normal breaks 1 bar, 1-turn stun on break!)
      if (defender.shield_bars !== undefined && defender.shield_bars > 0 && defender.current_hp > 0) {
        const barsBroken = dmgResult.effectiveness >= 2 ? 2 : 1;
        defender.shield_bars = Math.max(0, defender.shield_bars - barsBroken);
        this.addLog(
          `Khiên Raid Boss giảm ${barsBroken} thanh (còn ${defender.shield_bars}/${defender.max_shield_bars})!`,
          'system',
          { target_side: targetSide },
        );
        if (defender.shield_bars === 0) {
          defender.stunned_turns = 1;
          this.addLog(
            `PHÁ KHIÊN THÀNH CÔNG! ${defender.name} bị choáng 1 lượt!`,
            'super',
            { target_side: targetSide },
          );
        }
      }

      // Weakness Policy (Group B, once per battle when surviving SE hit)
      if (
        !this.pvpFirewallActive &&
        defender.held_item_id === 'weakness-policy' &&
        defender.current_hp > 0 &&
        dmgResult.effectiveness >= 2
      ) {
        defender.held_item_id = null;
        this.addLog(`${defender.name} kích hoạt Weakness Policy!`, 'status', {
          target_side: targetSide,
        });
        this.modifyStages(defender, { atk: 2, spa: 2 }, 'self', undefined, targetSide);
      }

      // Contact retaliation (Rough Skin, Iron Barbs, Rocky Helmet, Static, Flame Body, Poison Point)
      if (isContactMove(move) && attacker.current_hp > 0) {
        this.handleContactRetaliation(attacker, defender, side, targetSide);
      }

      this.checkSitrusBerry(defender, targetSide);
    }

    if (hitCount > 1 && hitsLanded > 0) {
      moveLog.hit_count = hitsLanded;
      this.addLog(`Đánh trúng tổng cộng ${hitsLanded} phát!`, 'info', {
        actor_side: side,
        target_side: targetSide,
        move_name: canonicalMoveName,
        move_category: canonicalMoveCategory,
        hit_count: hitsLanded,
      });
    }

    // ---- POST-HIT EFFECTS (Drain, Recoil, Hazard Clear, Knock Off, Secondary Status/Stat/Trap) ----

    // Drain moves (data-driven move.drain > 0 OR canonical table)
    const drainFrac = DRAIN_FRACTION[move.name] ?? ((move.drain ?? 0) > 0 ? move.drain! / 100 : undefined);
    if (drainFrac && totalDamage > 0 && attacker.current_hp > 0) {
      let heal = Math.max(1, Math.floor(totalDamage * drainFrac));
      if (attacker.held_item_id === 'RLC-GRA-01' && effectiveType === 'grass') {
        heal = Math.floor(heal * 1.15);
      }
      if (attacker.held_item_id === 'RLC-FAI-01' && move.name === 'draining-kiss') {
        heal = Math.floor(heal * 1.1);
      }
      attacker.current_hp = Math.min(attacker.max_hp, attacker.current_hp + heal);
      this.addLog(`${attacker.name} hút hồi ${heal} HP!`, 'heal', {
        actor_side: side,
        target_side: side,
        move_name: canonicalMoveName,
        move_category: canonicalMoveCategory,
        vfx_type: effectiveType,
        vfx_event: 'heal',
      });
    }

    // RLC-WAT-01 heals 5% Max HP on Water hit in Rain
    if (
      attacker.held_item_id === 'RLC-WAT-01' &&
      effectiveType === 'water' &&
      this.getEffectiveWeather() === 'rain' &&
      totalDamage > 0 &&
      attacker.current_hp > 0
    ) {
      const heal = Math.max(1, Math.floor(attacker.max_hp * 0.05));
      attacker.current_hp = Math.min(attacker.max_hp, attacker.current_hp + heal);
    }

    // Recoil moves (data-driven move.drain < 0 OR canonical table)
    const recoilFrac = RECOIL_FRACTION[move.name] ?? ((move.drain ?? 0) < 0 ? Math.abs(move.drain!) / 100 : undefined);
    if (
      recoilFrac &&
      totalDamage > 0 &&
      attacker.current_hp > 0 &&
      attacker.ability !== 'magic-guard' &&
      attacker.ability !== 'rock-head'
    ) {
      let recoil = Math.max(1, Math.floor(totalDamage * recoilFrac));
      if (attacker.held_item_id === 'RLC-FIG-01' && effectiveType === 'fighting') {
        recoil = Math.max(1, Math.floor(recoil * 0.75));
      }
      attacker.current_hp = Math.max(0, attacker.current_hp - recoil);
      this.addLog(`${attacker.name} chịu ${recoil} sát thương phản lực!`, 'damage', {
        actor_side: side,
        target_side: side,
        move_name: canonicalMoveName,
        move_category: canonicalMoveCategory,
        vfx_event: 'recoil',
      });
    }

    // Life Orb recoil (10% Max HP unless Magic Guard or Sheer Force triggered)
    if (
      !this.pvpFirewallActive &&
      attacker.held_item_id === 'life-orb' &&
      totalDamage > 0 &&
      attacker.current_hp > 0 &&
      attacker.ability !== 'magic-guard' &&
      !sheerForceTriggered
    ) {
      const orbRecoil = Math.max(1, Math.floor(attacker.max_hp / 10));
      attacker.current_hp = Math.max(0, attacker.current_hp - orbRecoil);
      this.addLog(`${attacker.name} mất ${orbRecoil} HP từ Life Orb!`, 'damage', {
        actor_side: side,
        target_side: side,
        vfx_event: 'recoil',
      });
    }

    // Rapid Spin / Mortal Spin clear hazards & trapping on user's side
    if ((move.name === 'rapid-spin' || move.name === 'mortal-spin') && hitsLanded > 0) {
      const userHaz = this.getSideHazards(side);
      userHaz.stealth_rock = false;
      userHaz.spikes = 0;
      userHaz.toxic_spikes = 0;
      userHaz.sticky_web = false;
      attacker.leech_seeded = false;
      attacker.trapped_turns = 0;
      attacker.trapped_by_move = null;
      this.addLog(`${attacker.name} dọn sạch bẫy sân bên mình!`, 'system', {
        actor_side: side,
        target_side: side,
        vfx_event: 'hazard',
      });
      if (move.name === 'rapid-spin' && attacker.current_hp > 0) {
        this.modifyStages(attacker, { spe: 1 }, 'self', undefined, side);
      } else if (move.name === 'mortal-spin' && defender.current_hp > 0) {
        this.tryInflictPrimaryStatus(defender, 'poison', targetSide, attacker, side, move);
      }
    }

    // Knock Off drops defender's item
    if (move.name === 'knock-off' && defender.current_hp > 0 && defender.held_item_id) {
      const dropped = defender.held_item_id;
      defender.held_item_id = null;
      this.addLog(`${attacker.name} đánh rơi vật phẩm ${dropped} của ${defender.name}!`, 'info', {
        actor_side: side,
        target_side: targetSide,
      });
    }

    // Secondary effects (suppressed if Sheer Force boosted or defender has Shield Dust)
    if (!sheerForceTriggered && defender.current_hp > 0 && hitsLanded > 0) {
      const shieldDust = !moldBreaker && defender.ability === 'shield-dust';

      // Trapping moves (4-5 turns, 1/8 Max HP EoT; Ghost immune)
      if (TRAPPING_MOVES.has(move.name) && !defender.types.includes('ghost') && defender.trapped_turns === 0) {
        defender.trapped_turns = this.rng.int(4, 5);
        defender.trapped_by_move = move.name;
        this.addLog(
          `${defender.name} bị giam giữ bởi ${move.display_name} (${defender.trapped_turns} lượt)!`,
          'status',
          {
            actor_side: side,
            target_side: targetSide,
            vfx_type: effectiveType,
            vfx_event: 'status_inflict',
          },
        );
      }

      // Secondary ailment (burn, paralysis, poison, freeze, confusion)
      if (!shieldDust && move.ailment && move.ailment !== 'none' && move.ailment !== 'trap') {
        let chance = move.ailment_chance > 0 ? move.ailment_chance : (move.effect_chance ?? 0);
        if (move.ailment === 'burn' && attacker.held_item_id === 'RLC-FIR-01' && chance > 0) {
          chance = Math.min(100, chance + 5);
        }
        if (move.ailment === 'poison' && attacker.held_item_id === 'RLC-POI-01' && chance > 0) {
          chance = Math.min(100, chance + 10);
        }
        if (attacker.held_item_id === 'RLC-STE-01' && effectiveType === 'steel' && chance > 0) {
          chance = Math.min(100, chance + 5);
        }

        if (chance > 0 && this.rng.int(1, 100) <= chance) {
          if (move.ailment === 'burn' && !immuneBurnFromRelic) {
            this.tryInflictPrimaryStatus(defender, 'burn', targetSide, attacker, side, move);
          } else if (move.ailment === 'paralysis') {
            this.tryInflictPrimaryStatus(defender, 'paralysis', targetSide, attacker, side, move);
          } else if (move.ailment === 'poison') {
            this.tryInflictPrimaryStatus(defender, 'poison', targetSide, attacker, side, move);
          } else if (move.ailment === 'freeze') {
            this.tryInflictPrimaryStatus(defender, 'freeze', targetSide, attacker, side, move);
          } else if (move.ailment === 'confusion') {
            this.tryConfuse(defender, targetSide, moldBreaker);
          }
        }
      }

      // Flinch secondary (data-driven move.flinch_chance + Dynamax/Inner Focus immunity)
      if (!shieldDust && !defender.is_dynamax) {
        const baseFlinch =
          move.name === 'fake-out'
            ? 100
            : (move.flinch_chance ?? 0) > 0
              ? move.flinch_chance!
              : /flinch/i.test(move.effect_en)
                ? (move.effect_chance ?? 30)
                : 0;
        const flinchChance =
          baseFlinch > 0
            ? Math.min(100, baseFlinch + (attacker.held_item_id === 'RLC-STE-01' && effectiveType === 'steel' ? 5 : 0))
            : 0;
        if (
          flinchChance > 0 &&
          defender.ability !== 'inner-focus' &&
          this.rng.int(1, 100) <= flinchChance
        ) {
          defender.flinched = true;
        }
      }

      // Secondary stat stage changes (hardcoded table OR data-driven move.stat_changes)
      const statSpecs = MOVE_STAT_EFFECTS[move.name];
      if (statSpecs) {
        for (const spec of statSpecs) {
          if (spec.target === 'opponent' && shieldDust && spec.chance < 100) continue;
          let effChance = spec.chance;
          if (attacker.held_item_id === 'RLC-STE-01' && effectiveType === 'steel' && effChance < 100) {
            effChance = Math.min(100, effChance + 5);
          }
          if (this.rng.int(1, 100) <= effChance) {
            if (spec.target === 'self' && attacker.current_hp > 0) {
              this.modifyStages(attacker, spec.stages, 'self', undefined, side);
            } else if (spec.target === 'opponent' && defender.current_hp > 0) {
              this.modifyStages(defender, spec.stages, 'opponent', attacker.ability, targetSide);
            }
          }
        }
      } else if (move.stat_changes && move.stat_changes.length > 0) {
        const effChance = move.effect_chance ?? 100;
        const isSelfTarget = move.stat_changes.every((sc) => sc.change > 0 && (move.effect_en.toLowerCase().includes('user') || move.target === 'user'));
        if ((isSelfTarget || !shieldDust || effChance === 100) && this.rng.int(1, 100) <= effChance) {
          const stagesObj: Partial<StatStages> = {};
          for (const sc of move.stat_changes) {
            if (sc.stat in attacker.stages) {
              (stagesObj as Record<string, number>)[sc.stat] = sc.change;
            }
          }
          if (isSelfTarget && attacker.current_hp > 0) {
            this.modifyStages(attacker, stagesObj, 'self', undefined, side);
          } else if (!isSelfTarget && defender.current_hp > 0) {
            this.modifyStages(defender, stagesObj, 'opponent', attacker.ability, targetSide);
          }
        }
      }
    } else if (sheerForceTriggered) {
      // Self-drop moves like Close Combat still apply self drops, whereas Sheer Force suppresses beneficial/opponent secondaries
      const statSpecs = MOVE_STAT_EFFECTS[move.name];
      if (statSpecs) {
        for (const spec of statSpecs) {
          if (spec.target === 'self' && Object.values(spec.stages).every((v) => (v ?? 0) < 0)) {
            this.modifyStages(attacker, spec.stages, 'self', undefined, side);
          }
        }
      }
    }

    if (defender.current_hp <= 0) {
      this.addLog(`${defender.name} đã ngất!`, 'info', { target_side: targetSide });
    }
    if (attacker.current_hp <= 0) {
      this.addLog(`${attacker.name} đã ngất!`, 'info', { target_side: side });
    }

    // Keep lastEffectiveness referenced for clarity
    void lastEffectiveness;
  }

  private tryConfuse(
    target: InternalCombatant,
    targetSide: 'player' | 'opponent',
    moldBreaker: boolean,
  ): boolean {
    if (target.confused_turns > 0) return false;
    if (!moldBreaker && target.ability === 'own-tempo') return false;
    if (
      this.terrain === 'misty' &&
      isGrounded(target.types, target.ability, target.held_item_id, moldBreaker)
    ) {
      return false;
    }
    target.confused_turns = this.rng.int(2, 5);
    this.addLog(`${target.name} rơi vào trạng thái Hỗn loạn!`, 'status', {
      target_side: targetSide,
      vfx_type: 'psychic',
      vfx_event: 'status_inflict',
    });
    this.checkLumBerry(target, targetSide);
    return true;
  }

  private handleContactRetaliation(
    attacker: InternalCombatant,
    defender: InternalCombatant,
    attackerSide: 'player' | 'opponent',
    defenderSide: 'player' | 'opponent',
  ): void {
    // Rough Skin / Iron Barbs (1/8 attacker Max HP)
    if (
      (defender.ability === 'rough-skin' || defender.ability === 'iron-barbs') &&
      attacker.ability !== 'magic-guard'
    ) {
      const chip = Math.max(1, Math.floor(attacker.max_hp / 8));
      attacker.current_hp = Math.max(0, attacker.current_hp - chip);
      this.addLog(
        `${attacker.name} chịu ${chip} sát thương từ ${defender.ability} của ${defender.name}!`,
        'damage',
        { actor_side: defenderSide, target_side: attackerSide, vfx_event: 'recoil' },
      );
    }

    // Rocky Helmet (1/6 attacker Max HP, Group B only)
    if (
      !this.pvpFirewallActive &&
      defender.held_item_id === 'rocky-helmet' &&
      attacker.current_hp > 0 &&
      attacker.ability !== 'magic-guard'
    ) {
      const chip = Math.max(1, Math.floor(attacker.max_hp / 6));
      attacker.current_hp = Math.max(0, attacker.current_hp - chip);
      this.addLog(`${attacker.name} chịu ${chip} sát thương từ Rocky Helmet!`, 'damage', {
        actor_side: defenderSide,
        target_side: attackerSide,
        vfx_event: 'recoil',
      });
    }

    if (attacker.current_hp <= 0) return;

    // Static / Flame Body / Poison Point (30% on contact)
    if (defender.ability === 'static' && this.rng.chance(0.3)) {
      this.tryInflictPrimaryStatus(attacker, 'paralysis', attackerSide, defender, defenderSide);
    } else if (defender.ability === 'flame-body' && this.rng.chance(0.3)) {
      this.tryInflictPrimaryStatus(attacker, 'burn', attackerSide, defender, defenderSide);
    } else if (defender.ability === 'poison-point' && this.rng.chance(0.3)) {
      this.tryInflictPrimaryStatus(attacker, 'poison', attackerSide, defender, defenderSide);
    }
  }

  /** Handles field/weather/terrain/hazard/screen/healing/self-buff moves. Returns true if fully handled. */
  private handleFieldOrSelfStatusMove(
    attacker: InternalCombatant,
    defender: InternalCombatant,
    move: MoveDef,
    side: 'player' | 'opponent',
    targetSide: 'player' | 'opponent',
  ): boolean {
    if (move.category !== 'status') return false;
    const ownHazards = this.getSideHazards(side);
    const oppHazards = this.getSideHazards(targetSide);

    // Weather-setting moves
    if (move.name === 'sunny-day') {
      this.setWeather('sun', attacker, side);
      return true;
    }
    if (move.name === 'rain-dance') {
      this.setWeather('rain', attacker, side);
      return true;
    }
    if (move.name === 'sandstorm') {
      this.setWeather('sandstorm', attacker, side);
      return true;
    }
    if (move.name === 'snowscape' || move.name === 'hail') {
      this.setWeather('snow', attacker, side);
      return true;
    }

    // Terrain-setting moves
    if (move.name === 'electric-terrain') {
      this.setTerrain('electric', side);
      return true;
    }
    if (move.name === 'grassy-terrain') {
      this.setTerrain('grassy', side);
      return true;
    }
    if (move.name === 'psychic-terrain') {
      this.setTerrain('psychic', side);
      return true;
    }
    if (move.name === 'misty-terrain') {
      this.setTerrain('misty', side);
      return true;
    }

    // Trick Room
    if (move.name === 'trick-room') {
      this.trickRoomTurns = this.trickRoomTurns > 0 ? 0 : 5;
      this.addLog(
        this.trickRoomTurns > 0 ? 'Không gian bị bẻ cong bởi Trick Room (5 lượt)!' : 'Trick Room kết thúc!',
        'system',
        { actor_side: side, target_side: side },
      );
      return true;
    }

    // 4 Entry Hazards
    if (move.name === 'stealth-rock') {
      if (!oppHazards.stealth_rock) {
        oppHazards.stealth_rock = true;
        this.addLog('Bẫy đá Stealth Rock đã được rải phía sân đối thủ!', 'system', {
          actor_side: side,
          target_side: targetSide,
          vfx_type: 'rock',
          vfx_event: 'hazard',
        });
      }
      return true;
    }
    if (move.name === 'spikes') {
      if (oppHazards.spikes < 3) {
        oppHazards.spikes += 1;
        this.addLog(`Rải Spikes tầng ${oppHazards.spikes} phía sân đối thủ!`, 'system', {
          actor_side: side,
          target_side: targetSide,
          vfx_type: 'ground',
          vfx_event: 'hazard',
        });
      }
      return true;
    }
    if (move.name === 'toxic-spikes') {
      if (oppHazards.toxic_spikes < 2) {
        oppHazards.toxic_spikes += 1;
        this.addLog(`Rải Toxic Spikes tầng ${oppHazards.toxic_spikes} phía sân đối thủ!`, 'system', {
          actor_side: side,
          target_side: targetSide,
          vfx_type: 'poison',
          vfx_event: 'hazard',
        });
      }
      return true;
    }
    if (move.name === 'sticky-web') {
      if (!oppHazards.sticky_web) {
        oppHazards.sticky_web = true;
        this.addLog('Giăng Sticky Web phía sân đối thủ!', 'system', {
          actor_side: side,
          target_side: targetSide,
          vfx_type: 'bug',
          vfx_event: 'hazard',
        });
      }
      return true;
    }

    // Screens & Tailwind
    const screenDuration = !this.pvpFirewallActive && attacker.held_item_id === 'light-clay' ? 8 : 5;
    if (move.name === 'reflect') {
      ownHazards.reflect_turns = screenDuration;
      this.addLog(`Dựng khiên Reflect (${screenDuration} lượt)!`, 'system', {
        actor_side: side,
        target_side: side,
      });
      return true;
    }
    if (move.name === 'light-screen') {
      ownHazards.light_screen_turns = screenDuration;
      this.addLog(`Dựng khiên Light Screen (${screenDuration} lượt)!`, 'system', {
        actor_side: side,
        target_side: side,
      });
      return true;
    }
    if (move.name === 'aurora-veil') {
      if (this.getEffectiveWeather() === 'snow') {
        ownHazards.aurora_veil_turns = screenDuration;
        this.addLog(`Dựng khiên kép Aurora Veil (${screenDuration} lượt)!`, 'system', {
          actor_side: side,
          target_side: side,
        });
      } else {
        this.addLog('Aurora Veil thất bại vì trời không có Bão Tuyết (Snow)!', 'info', { target_side: side });
      }
      return true;
    }
    if (move.name === 'tailwind') {
      ownHazards.tailwind_turns = 4;
      this.addLog('Gió thuận Tailwind tăng gấp đôi tốc độ đội hình (4 lượt)!', 'system', {
        actor_side: side,
        target_side: side,
      });
      return true;
    }

    // Defog clears hazards on BOTH sides, opponent screens, and Heavy Fog
    if (move.name === 'defog') {
      this.playerHazards.stealth_rock = false;
      this.playerHazards.spikes = 0;
      this.playerHazards.toxic_spikes = 0;
      this.playerHazards.sticky_web = false;
      this.opponentHazards.stealth_rock = false;
      this.opponentHazards.spikes = 0;
      this.opponentHazards.toxic_spikes = 0;
      this.opponentHazards.sticky_web = false;
      oppHazards.reflect_turns = 0;
      oppHazards.light_screen_turns = 0;
      oppHazards.aurora_veil_turns = 0;
      if (this.weather === 'heavy_fog') {
        this.weather = 'clear';
        this.weatherTurns = 0;
      }
      this.modifyStages(defender, { eva: -1 }, 'opponent', attacker.ability, targetSide);
      this.addLog('Defog thổi bay toàn bộ bẫy sân, màn chắn và sương mù!', 'system', {
        actor_side: side,
        target_side: targetSide,
        vfx_event: 'hazard',
      });
      return true;
    }

    // Healing moves
    if (
      move.name === 'recover' ||
      move.name === 'roost' ||
      move.name === 'soft-boiled' ||
      move.name === 'milk-drink' ||
      move.name === 'slack-off' ||
      move.name === 'shore-up'
    ) {
      const heal = Math.max(1, Math.floor(attacker.max_hp / 2));
      attacker.current_hp = Math.min(attacker.max_hp, attacker.current_hp + heal);
      this.addLog(`${attacker.name} hồi phục ${heal} HP!`, 'heal', {
        actor_side: side,
        target_side: side,
        move_name: getCanonicalMoveName(move),
        move_category: 'Status',
        vfx_type: move.type,
        vfx_event: 'heal',
      });
      return true;
    }

    // Weather-dependent healing (Synthesis / Moonlight / Morning Sun: 2/3 Sun, 1/2 Clear, 1/4 Rain/Sand/Snow/Heavy Fog!)
    if (move.name === 'synthesis' || move.name === 'moonlight' || move.name === 'morning-sun') {
      const w = this.getEffectiveWeather();
      const frac = w === 'sun' ? 2 / 3 : w === 'clear' ? 0.5 : 0.25;
      let heal = Math.max(1, Math.floor(attacker.max_hp * frac));
      if (move.name === 'moonlight' && attacker.held_item_id === 'RLC-FAI-01') {
        heal = Math.floor(heal * 1.1);
      }
      attacker.current_hp = Math.min(attacker.max_hp, attacker.current_hp + heal);
      this.addLog(`${attacker.name} hồi phục ${heal} HP (${w})!`, 'heal', {
        actor_side: side,
        target_side: side,
        move_name: getCanonicalMoveName(move),
        move_category: 'Status',
        vfx_type: move.type,
        vfx_event: 'heal',
      });
      return true;
    }

    // Rest (full HP + cure status + 2 turns sleep)
    if (move.name === 'rest') {
      attacker.current_hp = attacker.max_hp;
      attacker.status = 'sleep';
      attacker.sleep_turns = 2;
      attacker.toxic_counter = 0;
      this.addLog(`${attacker.name} ngủ say để hồi phục 100% HP!`, 'heal', {
        actor_side: side,
        target_side: side,
        move_name: getCanonicalMoveName(move),
        move_category: 'Status',
        vfx_type: move.type,
        vfx_event: 'heal',
      });
      return true;
    }

    // Curse (Ghost sacrifices 50% HP -> curses foe; non-Ghost +1 Atk, +1 Def, -1 Spe)
    if (move.name === 'curse') {
      if (attacker.types.includes('ghost')) {
        const sac = Math.max(1, Math.floor(attacker.max_hp / 2));
        attacker.current_hp = Math.max(0, attacker.current_hp - sac);
        defender.cursed = true;
        this.addLog(`${attacker.name} hiến tế ${sac} HP để nguyền rủa ${defender.name}!`, 'status', {
          actor_side: side,
          target_side: targetSide,
          vfx_type: 'ghost',
          vfx_event: 'status_inflict',
        });
      } else {
        this.modifyStages(attacker, { atk: 1, def: 1, spe: -1 }, 'self', undefined, side);
      }
      return true;
    }

    // Self-only stat buff moves (hardcoded table OR data-driven move.stat_changes)
    const specs = MOVE_STAT_EFFECTS[move.name];
    if (specs && specs.every((s) => s.target === 'self')) {
      for (const s of specs) {
        this.modifyStages(attacker, s.stages, 'self', undefined, side);
      }
      return true;
    }

    if ((move.healing ?? 0) > 0) {
      const heal = Math.max(1, Math.floor((attacker.max_hp * move.healing!) / 100));
      attacker.current_hp = Math.min(attacker.max_hp, attacker.current_hp + heal);
      this.addLog(`${attacker.name} hồi phục ${heal} HP!`, 'heal', {
        actor_side: side,
        target_side: side,
        move_name: getCanonicalMoveName(move),
        move_category: 'Status',
        vfx_type: move.type,
        vfx_event: 'heal',
      });
      if (!move.stat_changes || move.stat_changes.length === 0) return true;
    }

    if (
      move.stat_changes &&
      move.stat_changes.length > 0 &&
      (move.target === 'user' || move.stat_changes.every((sc) => sc.change > 0))
    ) {
      const stagesObj: Partial<StatStages> = {};
      for (const sc of move.stat_changes) {
        if (sc.stat in attacker.stages) {
          (stagesObj as Record<string, number>)[sc.stat] = sc.change;
        }
      }
      this.modifyStages(attacker, stagesObj, 'self', undefined, side);
      return true;
    }

    return false;
  }

  private handleTargetStatusMove(
    attacker: InternalCombatant,
    defender: InternalCombatant,
    move: MoveDef,
    side: 'player' | 'opponent',
    targetSide: 'player' | 'opponent',
  ): void {
    const moldBreaker = attacker.ability === 'mold-breaker';

    if (move.name === 'leech-seed') {
      if (defender.types.includes('grass')) {
        this.addLog(`${defender.name} hệ Grass miễn nhiễm Leech Seed!`, 'immune', {
          target_side: targetSide,
        });
      } else if (!defender.leech_seeded) {
        defender.leech_seeded = true;
        this.addLog(`${defender.name} bị gieo Hạt Ký Sinh (Leech Seed)!`, 'status', {
          actor_side: side,
          target_side: targetSide,
          vfx_type: 'grass',
          vfx_event: 'status_inflict',
        });
      }
      return;
    }

    if (move.name === 'toxic') {
      this.tryInflictPrimaryStatus(defender, 'bad_poison', targetSide, attacker, side, move);
      return;
    }

    if (move.ailment === 'burn') {
      this.tryInflictPrimaryStatus(defender, 'burn', targetSide, attacker, side, move);
      return;
    }
    if (move.ailment === 'paralysis') {
      this.tryInflictPrimaryStatus(defender, 'paralysis', targetSide, attacker, side, move);
      return;
    }
    if (move.ailment === 'poison') {
      this.tryInflictPrimaryStatus(defender, 'poison', targetSide, attacker, side, move);
      return;
    }
    if (move.ailment === 'sleep') {
      this.tryInflictPrimaryStatus(defender, 'sleep', targetSide, attacker, side, move);
      return;
    }
    if (move.ailment === 'confusion') {
      this.tryConfuse(defender, targetSide, moldBreaker);
      if (move.name === 'swagger') {
        this.modifyStages(defender, { atk: 2 }, 'opponent', attacker.ability, targetSide);
      }
      return;
    }

    const specs = MOVE_STAT_EFFECTS[move.name];
    if (specs) {
      for (const spec of specs) {
        if (spec.target === 'opponent') {
          this.modifyStages(defender, spec.stages, 'opponent', attacker.ability, targetSide);
        }
      }
    } else if (move.stat_changes && move.stat_changes.length > 0) {
      const stagesObj: Partial<StatStages> = {};
      for (const sc of move.stat_changes) {
        if (sc.stat in defender.stages) {
          (stagesObj as Record<string, number>)[sc.stat] = sc.change;
        }
      }
      this.modifyStages(defender, stagesObj, 'opponent', attacker.ability, targetSide);
    }
  }

  // ==================== END-OF-TURN PROCESSING ====================

  private runEndOfTurn(): void {
    const weather = this.getEffectiveWeather();

    // Decrement weather / terrain / trick room / screens / tailwind timers
    if (this.weather !== 'clear' && this.weatherTurns > 0 && this.weatherTurns < 900) {
      this.weatherTurns--;
      if (this.weatherTurns === 0) {
        this.weather = 'clear';
        this.addLog('Thời tiết đã trở lại quang đãng.', 'system');
      }
    }
    if (this.terrain !== 'none' && this.terrainTurns > 0) {
      this.terrainTurns--;
      if (this.terrainTurns === 0) {
        this.terrain = 'none';
        this.addLog('Địa hình chiến trường đã tan biến.', 'system');
      }
    }
    if (this.trickRoomTurns > 0) {
      this.trickRoomTurns--;
      if (this.trickRoomTurns === 0) {
        this.addLog('Hiệu ứng Trick Room đã kết thúc.', 'system');
      }
    }

    for (const haz of [this.playerHazards, this.opponentHazards]) {
      if (haz.reflect_turns > 0) haz.reflect_turns--;
      if (haz.light_screen_turns > 0) haz.light_screen_turns--;
      if (haz.aurora_veil_turns > 0) haz.aurora_veil_turns--;
      if (haz.tailwind_turns > 0) haz.tailwind_turns--;
    }

    const order: Array<{ c: InternalCombatant; foe: InternalCombatant; side: 'player' | 'opponent'; foeSide: 'player' | 'opponent' }> =
      this.getEffectiveSpeed(this.playerActive, 'player') >=
      this.getEffectiveSpeed(this.opponentActive, 'opponent')
        ? [
            { c: this.playerActive, foe: this.opponentActive, side: 'player', foeSide: 'opponent' },
            { c: this.opponentActive, foe: this.playerActive, side: 'opponent', foeSide: 'player' },
          ]
        : [
            { c: this.opponentActive, foe: this.playerActive, side: 'opponent', foeSide: 'player' },
            { c: this.playerActive, foe: this.opponentActive, side: 'player', foeSide: 'opponent' },
          ];

    for (const { c, foe, side, foeSide } of order) {
      c.flinched = false;
      c.protected = false;
      c.first_turn_on_field = false;
      if (c.current_hp <= 0) continue;

      const magicGuard = c.ability === 'magic-guard';

      // Sandstorm chip (1/16 Max HP for non-Rock/Ground/Steel)
      if (
        weather === 'sandstorm' &&
        !magicGuard &&
        c.ability !== 'overcoat' &&
        c.ability !== 'sand-veil' &&
        c.ability !== 'sand-force' &&
        c.ability !== 'sand-rush' &&
        !c.types.includes('rock') &&
        !c.types.includes('ground') &&
        !c.types.includes('steel') &&
        !(!this.pvpFirewallActive && c.held_item_id === 'safety-goggles')
      ) {
        const dmg = Math.max(1, Math.floor(c.max_hp / 16));
        c.current_hp = Math.max(0, c.current_hp - dmg);
        this.addLog(`${c.name} chịu ${dmg} sát thương từ Bão Cát!`, 'damage', {
          vfx_type: 'rock',
          target_side: side,
          vfx_event: 'weather',
        });
        if (c.current_hp <= 0) {
          this.addLog(`${c.name} đã ngất!`, 'info', { target_side: side });
          continue;
        }
      }

      // Grassy Terrain healing (1/16 Max HP for grounded)
      if (
        this.terrain === 'grassy' &&
        isGrounded(c.types, c.ability, c.held_item_id) &&
        c.current_hp < c.max_hp
      ) {
        const heal = Math.max(1, Math.floor(c.max_hp / 16));
        c.current_hp = Math.min(c.max_hp, c.current_hp + heal);
        this.addLog(`${c.name} hồi ${heal} HP nhờ Grassy Terrain!`, 'heal', {
          target_side: side,
          vfx_type: 'grass',
          vfx_event: 'heal',
        });
      }

      // Leftovers / RLC-POI-02 (Black Sludge equivalent)
      if (!this.pvpFirewallActive && c.held_item_id === 'leftovers' && c.current_hp < c.max_hp) {
        const heal = Math.max(1, Math.floor(c.max_hp / 16));
        c.current_hp = Math.min(c.max_hp, c.current_hp + heal);
        this.addLog(`${c.name} hồi ${heal} HP từ Leftovers!`, 'heal', {
          target_side: side,
          vfx_event: 'heal',
        });
      } else if (
        c.held_item_id === 'RLC-POI-02' ||
        (!this.pvpFirewallActive && c.held_item_id === 'black-sludge')
      ) {
        if (c.types.includes('poison')) {
          if (c.current_hp < c.max_hp) {
            const heal = Math.max(1, Math.floor(c.max_hp / 16));
            c.current_hp = Math.min(c.max_hp, c.current_hp + heal);
            this.addLog(`${c.name} hồi ${heal} HP từ ${c.held_item_id}!`, 'heal', {
              target_side: side,
              vfx_type: 'poison',
              vfx_event: 'heal',
            });
          }
        } else if (!magicGuard) {
          const dmg = Math.max(1, Math.floor(c.max_hp / 8));
          c.current_hp = Math.max(0, c.current_hp - dmg);
          this.addLog(`${c.name} mất ${dmg} HP do cầm ${c.held_item_id} không đúng hệ Poison!`, 'damage', {
            target_side: side,
            vfx_type: 'poison',
            vfx_event: 'status_tick',
          });
          if (c.current_hp <= 0) continue;
        }
      }

      // Primary Status DoT: Burn (1/16), Poison (1/8), Bad Poison (N/16)
      if (!magicGuard) {
        if (c.status === 'burn') {
          const dmg = Math.max(1, Math.floor(c.max_hp / 16));
          c.current_hp = Math.max(0, c.current_hp - dmg);
          this.addLog(`${c.name} mất ${dmg} HP vì Bỏng (Burn)!`, 'damage', {
            vfx_type: 'fire',
            target_side: side,
            vfx_event: 'status_tick',
          });
        } else if (c.status === 'poison') {
          const dmg = Math.max(1, Math.floor(c.max_hp / 8));
          c.current_hp = Math.max(0, c.current_hp - dmg);
          this.addLog(`${c.name} mất ${dmg} HP vì Trúng Độc!`, 'damage', {
            vfx_type: 'poison',
            target_side: side,
            vfx_event: 'status_tick',
          });
        } else if (c.status === 'bad_poison') {
          const mult = Math.min(15, Math.max(1, c.toxic_counter));
          const dmg = Math.max(1, Math.floor((c.max_hp * mult) / 16));
          c.toxic_counter = Math.min(15, mult + 1);
          c.current_hp = Math.max(0, c.current_hp - dmg);
          this.addLog(`${c.name} mất ${dmg} HP vì Kịch Độc (Toxic)!`, 'damage', {
            vfx_type: 'poison',
            target_side: side,
            vfx_event: 'status_tick',
          });
        }
      }
      if (c.current_hp <= 0) {
        this.addLog(`${c.name} đã ngất!`, 'info', { target_side: side });
        continue;
      }

      // Trapping DoT (1/8 Max HP per turn for 4-5 turns)
      if (c.trapped_turns > 0) {
        if (!magicGuard) {
          const dmg = Math.max(1, Math.floor(c.max_hp / 8));
          c.current_hp = Math.max(0, c.current_hp - dmg);
          this.addLog(
            `${c.name} chịu ${dmg} sát thương trói buộc từ ${c.trapped_by_move ?? 'trap'}!`,
            'damage',
            { target_side: side, vfx_event: 'status_tick' },
          );
        }
        c.trapped_turns--;
        if (c.trapped_turns === 0) {
          this.addLog(`${c.name} đã thoát khỏi chiêu trói buộc!`, 'info', { target_side: side });
          c.trapped_by_move = null;
        }
        if (c.current_hp <= 0) {
          this.addLog(`${c.name} đã ngất!`, 'info', { target_side: side });
          continue;
        }
      }

      // Leech Seed (1/8 Max HP drained to foe)
      if (c.leech_seeded && foe.current_hp > 0) {
        if (!magicGuard) {
          const dmg = Math.max(1, Math.floor(c.max_hp / 8));
          c.current_hp = Math.max(0, c.current_hp - dmg);
          if (c.ability === 'liquid-ooze') {
            foe.current_hp = Math.max(0, foe.current_hp - dmg);
          } else {
            foe.current_hp = Math.min(foe.max_hp, foe.current_hp + dmg);
          }
          this.addLog(`Leech Seed hút ${dmg} HP từ ${c.name}!`, 'heal', {
            actor_side: foeSide,
            target_side: foeSide,
            vfx_type: 'grass',
            vfx_event: 'heal',
          });
        }
        if (c.current_hp <= 0) {
          this.addLog(`${c.name} đã ngất!`, 'info', { target_side: side });
          continue;
        }
      }

      // Ghost Curse (1/4 Max HP)
      if (c.cursed && !magicGuard) {
        const dmg = Math.max(1, Math.floor(c.max_hp / 4));
        c.current_hp = Math.max(0, c.current_hp - dmg);
        this.addLog(`${c.name} chịu ${dmg} sát thương từ Lời Nguyền!`, 'damage', {
          vfx_type: 'ghost',
          target_side: side,
          vfx_event: 'status_tick',
        });
        if (c.current_hp <= 0) {
          this.addLog(`${c.name} đã ngất!`, 'info', { target_side: side });
          continue;
        }
      }

      // Flame Orb / Toxic Orb activation (Group B only)
      if (!this.pvpFirewallActive && c.status === 'none') {
        if (c.held_item_id === 'flame-orb') {
          this.tryInflictPrimaryStatus(c, 'burn', side);
        } else if (c.held_item_id === 'toxic-orb') {
          this.tryInflictPrimaryStatus(c, 'bad_poison', side);
        }
      }

      // Speed Boost (+1 SPE at end of turn)
      if (c.ability === 'speed-boost' && c.turns_on_field >= 0) {
        this.modifyStages(c, { spe: 1 }, 'self', undefined, side);
      }

      this.checkSitrusBerry(c, side);
      c.turns_on_field++;

      // Dynamax 3-turn timer countdown
      if (c.is_dynamax && c.current_hp > 0) {
        c.dynamax_turns = Math.max(0, c.dynamax_turns - 1);
        if (c.dynamax_turns === 0) {
          this.revertDynamax(c, side);
        }
      }
    }
  }

  private triggerBeastBoost(attacker: InternalCombatant, side: 'player' | 'opponent'): void {
    if (attacker.ability !== 'beast-boost' || attacker.current_hp <= 0) return;
    const keys: Array<'atk' | 'def' | 'spa' | 'spd' | 'spe'> = ['atk', 'def', 'spa', 'spd', 'spe'];
    let bestKey: 'atk' | 'def' | 'spa' | 'spd' | 'spe' = 'atk';
    let bestVal = -1;
    for (const k of keys) {
      if (attacker.stats[k] > bestVal) {
        bestVal = attacker.stats[k];
        bestKey = k;
      }
    }
    this.modifyStages(attacker, { [bestKey]: 1 }, 'self', undefined, side);
  }

  private resolveFaintsAndVictory(): void {
    // Check Opponent party
    if (this.opponentActive.current_hp <= 0) {
      this.triggerBeastBoost(this.playerActive, 'player');
      const nextOppIdx = this.chooseBestOpponentSwitch();
      if (nextOppIdx === -1) {
        this.status = 'VICTORY';
        const baseExp = this.opponentParty.reduce((sum, p) => sum + p.level * 35, 0);
        this.rewardsSummary = {
          exp_gained: baseExp,
          ...(this.mode === 'TRAINER' || this.mode === 'GYM' || this.mode === 'ELITE_FOUR'
            ? { pokedollars: this.opponentParty.reduce((sum, p) => sum + p.level * 40, 0) }
            : {}),
          ...(this.mode === 'RAID_4P' ? { raid_emblems: 200, bp: 50 } : {}),
          ...(this.mode === 'BATTLE_TOWER' || this.pvpFirewallActive ? { bp: 30 } : {}),
          ...this.configuredRewards,
        };
        this.addLog(`Chiến thắng! Bạn đã đánh bại ${this.opponentName}!`, 'system');
        return;
      }
      this.performSwitch('opponent', nextOppIdx);
    }

    // Check Player party
    if (this.playerActive.current_hp <= 0) {
      this.triggerBeastBoost(this.opponentActive, 'opponent');
      const anyPlayerAlive = this.playerParty.some((p) => p.current_hp > 0);
      if (!anyPlayerAlive) {
        this.status = 'DEFEAT';
        this.addLog('Toàn bộ đội hình của bạn đã ngất! Thất bại.', 'system');
      }
    }
  }

  // ==================== SMART AI ====================

  /**
   * Evaluates opponent's best move against the player's active Pokemon
   * (type-effectiveness + STAB + base power aware, ignoring 0x immunities).
   */
  public chooseAiAction(): BattleAction {
    const opp = this.opponentActive;
    const player = this.playerActive;

    const usableIndices: number[] = [];
    for (let i = 0; i < opp.moves.length; i++) {
      const m = opp.moves[i]!;
      if (m.pp <= 0) continue;
      if (opp.choice_locked_move && m.move_name !== opp.choice_locked_move) continue;
      if (!this.pvpFirewallActive && opp.held_item_id === 'assault-vest' && MOVES_BY_NAME[m.move_name]?.category === 'status') {
        continue;
      }
      usableIndices.push(i);
    }

    if (usableIndices.length === 0) {
      return { type: 'MOVE', move_index: 0 };
    }

    // Wild Pokemon have a 20% exploratory chance to pick a random legal move
    if (this.mode === 'WILD' && this.rng.chance(0.2)) {
      return { type: 'MOVE', move_index: this.rng.pick(usableIndices) };
    }

    let bestIndex = usableIndices[0]!;
    let bestScore = -1;

    for (const idx of usableIndices) {
      const move = MOVES_BY_NAME[opp.moves[idx]!.move_name];
      if (!move) continue;

      let score = 0;
      if (move.category === 'status') {
        if (move.ailment && move.ailment !== 'none' && player.status === 'none') {
          score = 45;
        } else if (MOVE_STAT_EFFECTS[move.name]?.some((s) => s.target === 'self') && opp.current_hp > opp.max_hp * 0.6) {
          score = 40;
        } else if (
          (move.name === 'recover' || move.name === 'roost' || move.name === 'synthesis' || move.name === 'moonlight') &&
          opp.current_hp < opp.max_hp * 0.45
        ) {
          score = 85;
        } else {
          score = 10;
        }
      } else {
        const effType: PokemonType =
          opp.ability === 'pixilate' && move.type === 'normal' ? 'fairy' : move.type;
        const eff = getTypeEffectiveness(effType, player.types, {
          moveName: move.name,
          attackerAbility: opp.ability,
          defenderAbility: player.ability,
        });
        const stab = getStabMultiplier(effType, opp.types, opp.ability);
        const acc = (move.accuracy ?? 100) / 100;
        const power = move.power ?? 50;
        score = power * stab * eff * acc;
      }

      if (score > bestScore) {
        bestScore = score;
        bestIndex = idx;
      }
    }

    return { type: 'MOVE', move_index: bestIndex };
  }

  private chooseBestOpponentSwitch(): number {
    const player = this.playerActive;
    let bestIdx = -1;
    let bestScore = -Infinity;

    for (let i = 0; i < this.opponentParty.length; i++) {
      const candidate = this.opponentParty[i]!;
      if (i === this.opponentActiveIdx || candidate.current_hp <= 0) continue;

      let offensive = 1;
      for (const t of candidate.types) {
        offensive = Math.max(offensive, getTypeEffectiveness(t, player.types));
      }
      let defensive = 1;
      for (const pt of player.types) {
        defensive = Math.max(defensive, getTypeEffectiveness(pt, candidate.types));
      }
      const score = offensive * 2 - defensive;
      if (score > bestScore) {
        bestScore = score;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  // ==================== PUBLIC TURN API ====================

  /**
   * Executes one player action (and optional explicit opponent action for PvP/testing;
   * defaults to smart AI in PvE/Raid/Tower) and returns a clean BattleSnapshot.
   */
  public submitAction(
    action: BattleAction,
    opponentActionOverride?: BattleAction,
  ): BattleSnapshot {
    if (this.status !== 'ACTIVE') {
      return this.getSnapshot();
    }

    // Handle forced switch cleanly when playerActive is fainted
    if (this.playerActive.current_hp <= 0) {
      if (action.type === 'SWITCH') {
        const idx = this.playerParty.findIndex((p) => p.uid === action.pokemon_uid && p.current_hp > 0);
        if (idx >= 0) {
          this.performSwitch('player', idx);
          this.resolveFaintsAndVictory();
        }
        return this.getSnapshot();
      }
      // Auto-select first alive Pokemon if non-SWITCH action submitted while fainted
      const fallbackIdx = this.playerParty.findIndex((p) => p.current_hp > 0);
      if (fallbackIdx < 0) {
        this.status = 'DEFEAT';
        return this.getSnapshot();
      }
      this.performSwitch('player', fallbackIdx);
    }

    this.turn += 1;

    // 1. RUN action (PvE Wild/Legendary only, blocked if trapped unless Ghost)
    if (action.type === 'RUN') {
      if (!this.canRun) {
        this.addLog('Không thể chạy trốn khỏi trận đấu này!', 'info');
        return this.getSnapshot();
      }
      if (this.isTrapped(this.playerActive, this.opponentActive)) {
        this.addLog(`${this.playerActive.name} đang bị giữ chân, không thể chạy trốn!`, 'status');
      } else {
        this.status = 'ESCAPED';
        this.addLog('Bạn đã rút lui an toàn khỏi trận đấu!', 'system');
        return this.getSnapshot();
      }
    }

    // 2. BALL action (Catch Engine integration with 16 Poké Balls + Outfit Bonus_gear)
    if (action.type === 'BALL') {
      if (!this.canCatch) {
        this.addLog('Không thể ném Poké Ball trong trận đấu này!', 'info');
        return this.getSnapshot();
      }
      const target = this.opponentActive;
      const catchResult = calculateCatchAttempt({
        speciesId: target.species_id,
        ballId: action.ball_id,
        currentHp: target.current_hp,
        maxHp: target.max_hp,
        targetLevel: target.level,
        status: target.status,
        turn: this.turn,
        wardrobe: this.playerWardrobe,
        isPvP: this.pvpFirewallActive,
        clock: this.worldClock,
        zoneBiome: this.zoneBiome,
        encounterMethod: this.encounterMethod,
        pokedexCaught: this.pokedexCaught,
        hasCatchingCharm: this.hasCatchingCharm,
        rng: this.rng,
      });

      if (catchResult.caught) {
        this.status = 'CAUGHT';
        this.rewardsSummary = {
          caught_species_id: target.species_id,
          exp_gained: target.level * 30,
          ...this.configuredRewards,
        };
        this.addLog(
          `${catchResult.criticalCapture ? '[Bắt Chí Mạng!] ' : ''}Đã thu phục thành công ${target.name} bằng ${action.ball_id}!`,
          'catch',
          { target_side: 'opponent' },
        );
        return this.getSnapshot();
      } else {
        this.addLog(
          `${target.name} thoát khỏi ${action.ball_id} sau ${catchResult.shakes} lần lắc!`,
          'catch',
          { target_side: 'opponent' },
        );
        // Opponent takes its turn on failed catch
        const oppAction = opponentActionOverride ?? this.chooseAiAction();
        if (oppAction.type === 'MOVE') {
          this.executeMove('opponent', oppAction.move_index);
        }
        this.runEndOfTurn();
        this.resolveFaintsAndVictory();
        return this.getSnapshot();
      }
    }

    // 3. ITEM action (PvE bag medicine only; disabled in PvP Firewall)
    if (action.type === 'ITEM') {
      if (this.pvpFirewallActive) {
        this.addLog('Không được phép dùng vật phẩm túi trong PvP Xếp hạng!', 'system');
        return this.getSnapshot();
      }
      const shopItem = SHOP_ITEMS_BY_ID[action.item_id];
      const target =
        (action.target_uid
          ? this.playerParty.find((p) => p.uid === action.target_uid)
          : undefined) ?? this.playerActive;

      if (shopItem) {
        if (shopItem.revive && target.current_hp <= 0) {
          target.current_hp =
            shopItem.item_id === 'max-revive'
              ? target.max_hp
              : Math.max(1, Math.floor(target.max_hp / 2));
          target.status = 'none';
          this.addLog(`Hồi sinh ${target.name} bằng ${shopItem.name_vi}!`, 'heal', {
            actor_side: 'player',
            target_side: 'player',
            vfx_event: 'heal',
          });
        } else if (target.current_hp > 0) {
          if (shopItem.heal_hp) {
            const heal = Math.min(target.max_hp - target.current_hp, shopItem.heal_hp);
            target.current_hp += heal;
            this.addLog(`Dùng ${shopItem.name_vi} hồi ${heal} HP cho ${target.name}!`, 'heal', {
              actor_side: 'player',
              target_side: 'player',
              vfx_event: 'heal',
            });
          }
          if (shopItem.cures_status) {
            target.status = 'none';
            target.sleep_turns = 0;
            target.toxic_counter = 0;
            target.confused_turns = 0;
            this.addLog(`Giải sạch trạng thái bất lợi cho ${target.name}!`, 'heal', {
              actor_side: 'player',
              target_side: 'player',
              vfx_event: 'heal',
            });
          }
        }
      }

      const oppAction = opponentActionOverride ?? this.chooseAiAction();
      if (oppAction.type === 'MOVE') {
        this.executeMove('opponent', oppAction.move_index);
      }
      this.runEndOfTurn();
      this.resolveFaintsAndVictory();
      return this.getSnapshot();
    }

    // 4. Determine Opponent Action
    const oppAction = opponentActionOverride ?? this.chooseAiAction();

    // 5. Tier 1: SWITCH executes before any MOVE
    let playerSwitched = false;
    let oppSwitched = false;

    if (action.type === 'SWITCH') {
      if (this.isTrapped(this.playerActive, this.opponentActive)) {
        this.addLog(`${this.playerActive.name} đang bị giữ chân không thể đổi sân!`, 'status', {
          target_side: 'player',
        });
      } else {
        const idx = this.playerParty.findIndex((p) => p.uid === action.pokemon_uid && p.current_hp > 0);
        if (idx >= 0 && idx !== this.playerActiveIdx) {
          this.performSwitch('player', idx);
          playerSwitched = true;
        }
      }
    }

    if (oppAction.type === 'SWITCH') {
      if (!this.isTrapped(this.opponentActive, this.playerActive)) {
        const idx = this.opponentParty.findIndex(
          (p) => p.uid === oppAction.pokemon_uid && p.current_hp > 0,
        );
        if (idx >= 0 && idx !== this.opponentActiveIdx) {
          this.performSwitch('opponent', idx);
          oppSwitched = true;
        }
      }
    }

    // 6. Gimmicks before moves (Mega Evolution, Terastallize, Dynamax, Z-Move readiness)
    if (action.type === 'MOVE' && action.mega_evolve) {
      this.tryMegaEvolve('player');
    }
    if (oppAction.type === 'MOVE' && oppAction.mega_evolve) {
      this.tryMegaEvolve('opponent');
    }
    if (action.type === 'MOVE' && action.terastallize) {
      this.tryTerastallize('player');
    }
    if (oppAction.type === 'MOVE' && oppAction.terastallize) {
      this.tryTerastallize('opponent');
    }
    if (action.type === 'MOVE' && action.dynamax) {
      this.tryDynamax('player');
    }
    if (oppAction.type === 'MOVE' && oppAction.dynamax) {
      this.tryDynamax('opponent');
    }

    const pUseZ = action.type === 'MOVE' && Boolean(action.z_move) && this.canZMove && !this.zMoveUsed && !this.playerActive.is_mega && !this.playerActive.is_dynamax;
    const oUseZ = oppAction.type === 'MOVE' && Boolean(oppAction.z_move) && !this.opponentZMoveUsed && !this.opponentActive.is_mega && !this.opponentActive.is_dynamax;

    // 7. Tier 2-5: Priority Bracket -> Effective Speed -> Trick Room -> 50/50 Speed Tie
    const pMoving = action.type === 'MOVE' && !playerSwitched;
    const oMoving = oppAction.type === 'MOVE' && !oppSwitched;

    if (pMoving && oMoving) {
      const pSlot = this.playerActive.moves[action.move_index];
      const oSlot = this.opponentActive.moves[oppAction.move_index];
      const pMove = pSlot ? MOVES_BY_NAME[pSlot.move_name] : undefined;
      const oMove = oSlot ? MOVES_BY_NAME[oSlot.move_name] : undefined;

      const pPrio = pMove ? this.getMovePriority(this.playerActive, pMove) : 0;
      const oPrio = oMove ? this.getMovePriority(this.opponentActive, oMove) : 0;

      let playerFirst: boolean;
      if (pPrio !== oPrio) {
        playerFirst = pPrio > oPrio;
      } else {
        const pSpe = this.getEffectiveSpeed(this.playerActive, 'player');
        const oSpe = this.getEffectiveSpeed(this.opponentActive, 'opponent');
        if (pSpe !== oSpe) {
          playerFirst = this.trickRoomTurns > 0 ? pSpe < oSpe : pSpe > oSpe;
        } else {
          playerFirst = this.rng.chance(0.5);
        }
      }

      if (playerFirst) {
        this.pendingZMoveSide = pUseZ ? 'player' : null;
        this.executeMove('player', action.move_index);
        if (this.opponentActive.current_hp > 0 && this.playerActive.current_hp > 0) {
          this.pendingZMoveSide = oUseZ ? 'opponent' : null;
          this.executeMove('opponent', oppAction.move_index);
        }
      } else {
        this.pendingZMoveSide = oUseZ ? 'opponent' : null;
        this.executeMove('opponent', oppAction.move_index);
        if (this.playerActive.current_hp > 0 && this.opponentActive.current_hp > 0) {
          this.pendingZMoveSide = pUseZ ? 'player' : null;
          this.executeMove('player', action.move_index);
        }
      }
      this.pendingZMoveSide = null;
    } else if (pMoving) {
      this.pendingZMoveSide = pUseZ ? 'player' : null;
      this.executeMove('player', action.move_index);
      this.pendingZMoveSide = null;
    } else if (oMoving) {
      this.pendingZMoveSide = oUseZ ? 'opponent' : null;
      this.executeMove('opponent', oppAction.move_index);
      this.pendingZMoveSide = null;
    }

    // 8. End-of-Turn & Faint / Victory resolution
    this.runEndOfTurn();
    this.resolveFaintsAndVictory();

    return this.getSnapshot();
  }

  private toCombatantView(c: InternalCombatant, includeMoves: boolean): BattleCombatantView {
    return {
      uid: c.uid,
      species_id: c.species_id,
      ...(c.form_id ? { form_id: c.form_id } : {}),
      name: c.name,
      level: c.level,
      types: [...c.types],
      current_hp: c.current_hp,
      max_hp: c.max_hp,
      status: c.status,
      ability: c.ability,
      is_shiny: c.is_shiny,
      is_alpha: c.is_alpha,
      is_mega: c.is_mega,
      ...(c.is_dynamax ? { is_dynamax: true, dynamax_turns: c.dynamax_turns } : {}),
      ...(c.is_terastallized ? { is_terastallized: true, tera_type: c.tera_type ?? c.baseTypes[0] } : {}),
      held_item_id: c.held_item_id,
      cosmetic_id: c.cosmetic_id,
      stages: { ...c.stages },
      ...(includeMoves ? { moves: c.moves.map((m) => ({ ...m })) } : {}),
      ...(c.shield_bars !== undefined ? { shield_bars: c.shield_bars } : {}),
      ...(c.max_shield_bars !== undefined ? { max_shield_bars: c.max_shield_bars } : {}),
    };
  }

  /**
   * Produces a clean, serializable BattleSnapshot consumed identically by
   * both PC (@pokemon/client-pc) and Mobile (@pokemon/client-mobile) clients.
   */
  public getSnapshot(): BattleSnapshot {
    return {
      battle_id: this.battleId,
      mode: this.mode,
      turn: this.turn,
      weather: this.weather,
      weather_turns: this.weatherTurns,
      terrain: this.terrain,
      terrain_turns: this.terrainTurns,
      pvp_firewall_active: this.pvpFirewallActive,
      normalized_lv50: this.normalizedLv50,
      can_catch: this.canCatch,
      can_run: this.canRun,
      can_mega: this.canMega,
      mega_used: this.megaUsed,
      can_z_move: this.canZMove,
      z_move_used: this.zMoveUsed,
      can_dynamax: this.canDynamax,
      dynamax_used: this.dynamaxUsed,
      can_tera: this.canTera,
      tera_used: this.teraUsed,
      opponent_name: this.opponentName,
      ...(this.opponentTitle ? { opponent_title: this.opponentTitle } : {}),
      player_active: this.toCombatantView(this.playerActive, true),
      opponent_active: this.toCombatantView(this.opponentActive, false),
      player_party_summary: this.playerParty.map((p) => ({
        uid: p.uid,
        species_id: p.species_id,
        name: p.name,
        hp: p.current_hp,
        max_hp: p.max_hp,
        status: p.status,
        fainted: p.current_hp <= 0,
      })),
      opponent_party_remaining: this.opponentParty.filter((p) => p.current_hp > 0).length,
      player_hazards: { ...this.playerHazards },
      opponent_hazards: { ...this.opponentHazards },
      status: this.status,
      logs: [...this.logs],
      ...(this.rewardsSummary ? { rewards_summary: { ...this.rewardsSummary } } : {}),
    };
  }

  /** Exports post-battle updated PokemonInstance copies for the player party. */
  public exportPlayerPartyState(): PokemonInstance[] {
    return this.playerParty.map((c) => ({
      ...c.source,
      current_hp: this.normalizedLv50 ? c.source.current_hp : c.current_hp,
      status: this.normalizedLv50 ? c.source.status : c.status,
      moves: this.normalizedLv50
        ? c.source.moves.map((m) => ({ ...m }))
        : c.moves.map((m) => ({ ...m })),
    }));
  }

  /** Produces a perspective-flipped BattleSnapshot for Live 1v1 PvP opponent client. */
  public getPerspectiveSnapshot(
    perspective: 'player' | 'opponent',
    overrideBattleId?: string,
    overrideOpponentName?: string,
  ): BattleSnapshot {
    if (perspective === 'player') {
      const snap = this.getSnapshot();
      return overrideBattleId ? { ...snap, battle_id: overrideBattleId } : snap;
    }

    const flippedStatus: BattleSnapshot['status'] =
      this.status === 'VICTORY' ? 'DEFEAT' : this.status === 'DEFEAT' ? 'VICTORY' : this.status;

    const flipSide = (s?: 'player' | 'opponent'): 'player' | 'opponent' | undefined =>
      s === 'player' ? 'opponent' : s === 'opponent' ? 'player' : undefined;

    return {
      battle_id: overrideBattleId ?? this.battleId,
      mode: this.mode,
      turn: this.turn,
      weather: this.weather,
      weather_turns: this.weatherTurns,
      terrain: this.terrain,
      terrain_turns: this.terrainTurns,
      pvp_firewall_active: this.pvpFirewallActive,
      normalized_lv50: this.normalizedLv50,
      can_catch: this.canCatch,
      can_run: this.canRun,
      can_mega: this.canMega,
      mega_used: this.opponentMegaUsed,
      can_z_move: this.canZMove,
      z_move_used: this.opponentZMoveUsed,
      can_dynamax: this.canDynamax,
      dynamax_used: this.opponentDynamaxUsed,
      can_tera: this.canTera,
      tera_used: this.opponentTeraUsed,
      opponent_name: overrideOpponentName ?? 'Đối Thủ PvP',
      ...(this.opponentTitle ? { opponent_title: this.opponentTitle } : {}),
      player_active: this.toCombatantView(this.opponentActive, true),
      opponent_active: this.toCombatantView(this.playerActive, false),
      player_party_summary: this.opponentParty.map((p) => ({
        uid: p.uid,
        species_id: p.species_id,
        name: p.name,
        hp: p.current_hp,
        max_hp: p.max_hp,
        status: p.status,
        fainted: p.current_hp <= 0,
      })),
      opponent_party_remaining: this.playerParty.filter((p) => p.current_hp > 0).length,
      player_hazards: { ...this.opponentHazards },
      opponent_hazards: { ...this.playerHazards },
      status: flippedStatus,
      logs: this.logs.map((entry) => ({
        ...entry,
        ...(entry.actor_side ? { actor_side: flipSide(entry.actor_side) } : {}),
        ...(entry.target_side ? { target_side: flipSide(entry.target_side) } : {}),
      })),
      ...(this.rewardsSummary ? { rewards_summary: { ...this.rewardsSummary } } : {}),
    };
  }

  /** Syncs shared Raid Boss HP & Shield Bars across co-op participants. */
  public syncSharedRaidBossState(hp: number, shieldBars: number): BattleSnapshot | null {
    const boss = this.opponentParty[0];
    if (!boss || this.status !== 'ACTIVE') return null;
    boss.current_hp = Math.max(0, Math.min(boss.max_hp, Math.floor(hp)));
    if (boss.shield_bars !== undefined) {
      boss.shield_bars = Math.max(0, Math.floor(shieldBars));
    }
    if (boss.current_hp <= 0) {
      this.status = 'VICTORY';
      this.rewardsSummary = {
        exp_gained: boss.level * 120,
        ...this.configuredRewards,
      };
      this.addLog(`${boss.name} đã bị tổ đội Co-op Raid đánh bại!`, 'system');
    }
    return this.getSnapshot();
  }
}
