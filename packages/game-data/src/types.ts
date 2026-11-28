export type PokemonType =
  | 'normal'
  | 'fire'
  | 'water'
  | 'grass'
  | 'electric'
  | 'ice'
  | 'fighting'
  | 'poison'
  | 'ground'
  | 'flying'
  | 'psychic'
  | 'bug'
  | 'rock'
  | 'ghost'
  | 'dragon'
  | 'dark'
  | 'steel'
  | 'fairy';

export const POKEMON_TYPES_18: readonly PokemonType[] = [
  'normal',
  'fire',
  'water',
  'grass',
  'electric',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
] as const;

export type RegionId =
  | 'kanto'
  | 'sevii'
  | 'johto'
  | 'hoenn'
  | 'sinnoh'
  | 'unova'
  | 'kalos'
  | 'alola'
  | 'galar'
  | 'hisui'
  | 'paldea';

export const REGION_IDS_ALL: readonly RegionId[] = [
  'kanto',
  'sevii',
  'johto',
  'hoenn',
  'sinnoh',
  'unova',
  'kalos',
  'alola',
  'galar',
  'hisui',
  'paldea',
] as const;

export type RarityTier =
  | 'common'
  | 'uncommon'
  | 'rare'
  | 'pseudo_legendary'
  | 'legendary'
  | 'mythical';

export type MoveCategory = 'physical' | 'special' | 'status';

export type PrimaryStatus = 'none' | 'burn' | 'paralysis' | 'poison' | 'bad_poison' | 'sleep' | 'freeze';

export type WeatherType = 'clear' | 'sun' | 'rain' | 'sandstorm' | 'snow' | 'heavy_fog';

export type TerrainType = 'none' | 'electric' | 'grassy' | 'psychic' | 'misty';

export type TimePeriod = 'MORNING_06_10' | 'DAY_10_18' | 'DUSK_18_20' | 'NIGHT_20_06';

export type OutfitSlot = 'HEAD' | 'BODY' | 'LEGS_BOOTS' | 'ACCESSORY_CLOAK';

export type OutfitTier = 1 | 2 | 3 | 4;

export type BFSId =
  | 'BFS-01'
  | 'BFS-02'
  | 'BFS-03'
  | 'BFS-04'
  | 'BFS-05'
  | 'BFS-06'
  | 'BFS-07'
  | 'BFS-08';

export interface BaseStats {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
  bst: number;
}

export interface AbilitySlot {
  name: string;
  is_hidden: boolean;
}

export interface LevelUpMove {
  level: number;
  move: string;
}

export interface PokemonSpecies {
  id: number;
  name: string;
  display_name: string;
  is_kanto: boolean;
  generation?: number;
  region_id?: RegionId;
  rarity: RarityTier;
  types: PokemonType[];
  base_stats: BaseStats;
  abilities: AbilitySlot[];
  capture_rate: number;
  base_happiness: number;
  growth_rate: string;
  habitat: string;
  is_legendary: boolean;
  is_mythical: boolean;
  genus_en: string;
  flavor_en: string;
  category_vi?: string;
  flavor_vi?: string;
  region_vi?: string;
  height_m?: number;
  weight_kg?: number;
  pokemondb_slug?: string;
  sprite_normal?: string;
  sprite_shiny?: string;
  evolution_chain: string[];
  level_up_moves: LevelUpMove[];
}

export type PokemonFormKind =
  | 'mega'
  | 'gmax'
  | 'regional_alola'
  | 'regional_galar'
  | 'regional_hisui'
  | 'regional_paldea'
  | 'battle_or_variant';

export interface PokemonFormDef {
  id: string;
  species_id: number;
  pokeapi_id: number;
  display_name: string;
  form_kind: PokemonFormKind;
  types: PokemonType[];
  base_stats: BaseStats;
  abilities: AbilitySlot[];
  level_up_moves: LevelUpMove[];
  sprite_normal: string;
  sprite_shiny: string;
}

export interface NationalPokemonAbilityVi {
  ability_id: string;
  name_vi: string;
  description_vi: string;
}

export interface NationalPokemonWeakness {
  type_id: PokemonType;
  type_name_vi: string;
  is_4x: boolean;
}

export interface NationalPokemonEvolution {
  slug: string;
  name: string;
  stage: number;
}

export interface NationalPokemonFormStats {
  form_name: string;
  icon_stem: string;
  types: PokemonType[];
  base_stats: BaseStats;
}

export interface NationalPokemonEntry {
  id: number;
  zukan_id: string;
  slug: string;
  display_name: string;
  generation: number;
  region_id: string;
  region_vi: string;
  category_vi: string;
  types: PokemonType[];
  types_vi: string[];
  base_stats: BaseStats;
  height_m: number | null;
  weight_kg: number | null;
  gender_label: string;
  abilities_vi: NationalPokemonAbilityVi[];
  weaknesses: NationalPokemonWeakness[];
  flavor_vi: string;
  descriptions_vi: string[];
  evolutions: NationalPokemonEvolution[];
  forms_count: number;
  pokemondb_forms: NationalPokemonFormStats[];
  playable_in_kanto: boolean;
  sprite_normal: string;
  sprite_shiny: string;
}

export interface MoveStatChange {
  stat: string;
  change: number;
}

export interface MoveDef {
  id: number;
  name: string;
  display_name: string;
  name_vi?: string;
  type: PokemonType;
  category: MoveCategory;
  power: number | null;
  accuracy: number | null;
  pp: number;
  priority: number;
  target: string;
  ailment: string;
  ailment_chance: number;
  effect_chance: number | null;
  effect_en: string;
  stat_changes?: MoveStatChange[];
  drain?: number;
  healing?: number;
  flinch_chance?: number;
  min_hits?: number | null;
  max_hits?: number | null;
  crit_rate?: number;
  stat_chance?: number;
}

export interface ZCrystalDef {
  id: string;
  type: PokemonType;
  name: string;
  name_vi: string;
  z_move_name: string;
  z_move_name_vi: string;
  bp_cost: number;
}

export interface AbilityDef {
  id: number;
  name: string;
  display_name: string;
  name_vi?: string;
  effect_en: string;
}

export interface TypeChartData {
  types: Record<
    PokemonType,
    {
      name: PokemonType;
      name_vi: string;
      color: string;
      double_damage_to: PokemonType[];
      half_damage_to: PokemonType[];
      no_damage_to: PokemonType[];
      double_damage_from: PokemonType[];
      half_damage_from: PokemonType[];
      no_damage_from: PokemonType[];
    }
  >;
  matrix_18x18: Record<PokemonType, Record<PokemonType, number>>;
}

export interface TMDef {
  code: string; // TM01..TM120
  move_name: string;
  type: PokemonType;
  source_group: 'gym' | 'celadon' | 'quest' | 'bfs_chest' | 'raid_endgame' | 'regional';
  source_label: string;
  price?: number;
}

export interface TutorScrollDef {
  id: number; // 1..35
  code: string; // TUTOR-01..TUTOR-35
  move_name: string;
  type: PokemonType;
  source_label: string;
  bp_cost: number;
}

export interface BFSDef {
  id: BFSId;
  name: string;
  name_vi: string;
  unlock_quest: string;
  eligible_types: PokemonType[];
  description: string;
}

export interface OutfitPieceDef {
  id: string;
  slot: OutfitSlot;
  name_vi: string;
}

export interface OutfitSetDef {
  id: string;
  type: PokemonType;
  name_vi: string;
  bonus_gear_2pc: number; // 1.15 Normal, 1.18 16 types, 1.20 Bug
  set_2pc_desc: string;
  set_4pc_desc: string;
  biome_immunity: string;
  pieces: OutfitPieceDef[];
  source_hint: string;
}

export interface SpecialOutfitDef {
  id: string;
  name_vi: string;
  unlock_source: string;
  pve_perk: string;
}

export interface BattleRelicDef {
  id: string; // RLC-NOR-01 .. RLC-FAI-02
  type: PokemonType;
  role: 'offense' | 'defense';
  name: string;
  name_vi: string;
  bp_cost: number;
  effect_desc: string;
  boost_multiplier?: number; // <= 1.20
  super_effective_reduction?: number; // 0.65 (35% reduction once per battle)
}

export interface HeldItemDef {
  id: string;
  name: string;
  name_vi: string;
  group: 'B';
  pvp_ranked_allowed: false;
  pve_raid_allowed: true;
  bp_cost: number;
  effect_desc: string;
}

export interface CosmeticDef {
  id: string; // COS-NOR-01 .. COS-FAI-01
  type: PokemonType;
  anchor: 'head' | 'neck' | 'aura';
  name_vi: string;
  color: string;
}

export interface PokeBallDef {
  id: string;
  name: string;
  name_vi: string;
  price: number;
  base_multiplier: number;
  condition_desc: string;
  color: string;
}

export interface MegaEvolutionDef {
  id: string;
  species_id: number;
  name: string;
  stone_name: string;
  types: PokemonType[];
  ability: string;
  base_stats: BaseStats;
}

export type QuestCategory = 'MAIN' | 'SIDE' | 'RESEARCH' | 'WORLD_EVENT';

export interface QuestObjective {
  id: string;
  type: 'TALK_NPC' | 'VISIT_ZONE' | 'CATCH_SPECIES' | 'CATCH_COUNT' | 'DEFEAT_TRAINER' | 'DEFEAT_WILD' | 'COLLECT_ITEM' | 'EVOLVE' | 'RAID_CLEAR';
  target: string;
  count: number;
  description: string;
}

export interface QuestRewards {
  pokedollars?: number;
  bp?: number;
  exp?: number;
  items?: Array<{ item_id: string; qty: number }>;
  tms?: string[];
  tutor_scrolls?: string[];
  bfs_unlock?: BFSId;
  badge?: string;
  outfit_unlock?: string;
  special_outfit?: string;
  relic_unlock?: string;
  key_item?: string;
  region_unlock?: RegionId;
  z_crystal?: string;
  z_ring?: boolean;
  dynamax_band?: boolean;
  tera_orb?: boolean;
}

export interface QuestDef {
  id: string; // MQ-01..32, SQ-01..28, RQ-01..10, WE-01..12
  category: QuestCategory;
  chapter: number;
  title: string;
  zone_id: string;
  npc_giver: string;
  prereq_quests: string[];
  solo_phased?: boolean;
  summary: string;
  objectives: QuestObjective[];
  rewards: QuestRewards;
}

export interface TrainerPokemonSpec {
  species_id: number;
  level: number;
  moves: string[];
  ability?: string;
  held_item?: string;
  is_shiny?: boolean;
  is_mega?: boolean;
}

export interface NpcTrainerDef {
  id: string;
  name: string;
  title: string;
  zone_id: string;
  x: number;
  y: number;
  facing: 'up' | 'down' | 'left' | 'right';
  role:
    | 'GYM_LEADER'
    | 'RIVAL'
    | 'ROCKET'
    | 'ELITE_FOUR'
    | 'CHAMPION'
    | 'NPC'
    | 'LEGENDARY'
    | 'NURSE'
    | 'MART'
    | 'TUTOR'
    | 'TRIAL_CAPTAIN'
    | 'KAHUNA'
    | 'TITAN'
    | 'TEAM_STAR'
    | 'FACTION_BOSS'
    | 'NPC_QUEST'
    | 'BOSS';
  badge?: string;
  reward_pokedollars: number;
  reward_tm?: string;
  dialogue_intro: string;
  dialogue_win: string;
  team: TrainerPokemonSpec[];
  starter_variant?: string;
  outfit_type?: PokemonType;
}

export interface WildSpawnEntry {
  species_id: number;
  min_level: number;
  max_level: number;
  weight: number;
  time_periods?: TimePeriod[];
  weathers?: WeatherType[];
  method?: 'grass' | 'water' | 'cave' | 'fish';
}

export interface MapPortal {
  x: number;
  y: number;
  target_zone: string;
  target_x: number;
  target_y: number;
  required_bfs?: BFSId;
  required_quest?: string;
  label: string;
}

export interface BfsObstacle {
  x: number;
  y: number;
  bfs_id: BFSId;
  label: string;
}

export interface MapZoneDef {
  id: string;
  name: string;
  name_vi: string;
  region: RegionId;
  chapter: number;
  tier_min_level: number;
  tier_max_level: number;
  biome:
    | 'town'
    | 'route'
    | 'forest'
    | 'cave'
    | 'water'
    | 'indoor'
    | 'volcano'
    | 'ice'
    | 'island'
    | 'league'
    | 'desert'
    | 'swamp'
    | 'ruins'
    | 'city_metro'
    | 'canyon'
    | 'ultra_space'
    | 'area_zero';
  width: number;
  height: number;
  spawn_x: number;
  spawn_y: number;
  fly_unlocked_by_default?: boolean;
  has_pokecenter?: boolean;
  has_pokemart?: boolean;
  gym_id?: string;
  portals: MapPortal[];
  obstacles: BfsObstacle[];
  spawns: WildSpawnEntry[];
  npcs: string[]; // NpcTrainerDef ids
  layout_seed: number;
  accent_color: string;
}

export interface RaidBossDef {
  event_id: string; // WE-01..WE-04
  name_vi: string;
  species_id: number;
  level: number;
  hp_mult_4p: number; // 12
  hp_mult_12p: number; // 36
  shield_bars: number;
  moves: string[];
  ability: string;
  reward_emblems: number;
  reward_bp: number;
  featured_relics: string[];
  featured_tm?: string;
}

export interface ShopItemDef {
  item_id: string;
  name_vi: string;
  category: 'ball' | 'medicine' | 'stone' | 'tm' | 'relic' | 'cosmetic' | 'material';
  currency: 'pokedollars' | 'bp' | 'raid_emblems';
  price: number;
  description: string;
  heal_hp?: number;
  cures_status?: boolean;
  revive?: boolean;
}
