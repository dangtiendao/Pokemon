import { z } from 'zod';
import { POKEMON_TYPES_18 } from './types';

export const PokemonTypeSchema = z.enum([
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
]);

export const RegionIdSchema = z.enum([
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
]);

export const RarityTierSchema = z.enum([
  'common',
  'uncommon',
  'rare',
  'pseudo_legendary',
  'legendary',
  'mythical',
]);

export const MoveCategorySchema = z.enum(['physical', 'special', 'status']);

export const PrimaryStatusSchema = z.enum([
  'none',
  'burn',
  'paralysis',
  'poison',
  'bad_poison',
  'sleep',
  'freeze',
]);

export const WeatherTypeSchema = z.enum([
  'clear',
  'sun',
  'rain',
  'sandstorm',
  'snow',
  'heavy_fog',
]);

export const TerrainTypeSchema = z.enum(['none', 'electric', 'grassy', 'psychic', 'misty']);

export const TimePeriodSchema = z.enum([
  'MORNING_06_10',
  'DAY_10_18',
  'DUSK_18_20',
  'NIGHT_20_06',
]);

export const OutfitSlotSchema = z.enum(['HEAD', 'BODY', 'LEGS_BOOTS', 'ACCESSORY_CLOAK']);

export const OutfitTierSchema = z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]);

export const BFSIdSchema = z.enum([
  'BFS-01',
  'BFS-02',
  'BFS-03',
  'BFS-04',
  'BFS-05',
  'BFS-06',
  'BFS-07',
  'BFS-08',
]);

export const BaseStatsSchema = z.object({
  hp: z.number().int().positive(),
  atk: z.number().int().positive(),
  def: z.number().int().positive(),
  spa: z.number().int().positive(),
  spd: z.number().int().positive(),
  spe: z.number().int().positive(),
  bst: z.number().int().positive(),
});

export const AbilitySlotSchema = z.object({
  name: z.string().min(1),
  is_hidden: z.boolean(),
});

export const LevelUpMoveSchema = z.object({
  level: z.number().int().min(0),
  move: z.string().min(1),
});

export const PokemonSpeciesSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  display_name: z.string().min(1),
  is_kanto: z.boolean(),
  generation: z.number().int().min(1).max(9).optional(),
  region_id: RegionIdSchema.optional(),
  rarity: RarityTierSchema,
  types: z.array(PokemonTypeSchema).min(1).max(2),
  base_stats: BaseStatsSchema,
  abilities: z.array(AbilitySlotSchema).min(1),
  capture_rate: z.number().int().min(1).max(255),
  base_happiness: z.number().int().min(0).max(255),
  growth_rate: z.string().min(1),
  habitat: z.string().min(1),
  is_legendary: z.boolean(),
  is_mythical: z.boolean(),
  genus_en: z.string().min(1),
  flavor_en: z.string().min(1),
  category_vi: z.string().optional(),
  flavor_vi: z.string().optional(),
  region_vi: z.string().optional(),
  height_m: z.number().nonnegative().optional(),
  weight_kg: z.number().nonnegative().optional(),
  pokemondb_slug: z.string().optional(),
  sprite_normal: z.string().optional(),
  sprite_shiny: z.string().optional(),
  evolution_chain: z.array(z.string().min(1)).min(1),
  level_up_moves: z.array(LevelUpMoveSchema).min(1),
});

export const PokemonFormDefSchema = z.object({
  id: z.string().min(1),
  species_id: z.number().int().min(1).max(1025),
  pokeapi_id: z.number().int().positive(),
  display_name: z.string().min(1),
  form_kind: z.enum([
    'mega',
    'gmax',
    'regional_alola',
    'regional_galar',
    'regional_hisui',
    'regional_paldea',
    'battle_or_variant',
  ]),
  types: z.array(PokemonTypeSchema).min(1).max(2),
  base_stats: BaseStatsSchema,
  abilities: z.array(AbilitySlotSchema).min(1),
  level_up_moves: z.array(LevelUpMoveSchema),
  sprite_normal: z.string().min(1),
  sprite_shiny: z.string().min(1),
});

export const NationalPokemonEntrySchema = z.object({
  id: z.number().int().min(1).max(1025),
  zukan_id: z.string().regex(/^\d{4}$/),
  slug: z.string().min(1),
  display_name: z.string().min(1),
  generation: z.number().int().min(1).max(9),
  region_id: z.string().min(1),
  region_vi: z.string().min(1),
  category_vi: z.string(),
  types: z.array(PokemonTypeSchema).min(1).max(2),
  types_vi: z.array(z.string()),
  base_stats: BaseStatsSchema,
  height_m: z.number().nullable(),
  weight_kg: z.number().nullable(),
  gender_label: z.string(),
  abilities_vi: z.array(
    z.object({
      ability_id: z.string(),
      name_vi: z.string(),
      description_vi: z.string(),
    }),
  ),
  weaknesses: z.array(
    z.object({
      type_id: PokemonTypeSchema,
      type_name_vi: z.string(),
      is_4x: z.boolean(),
    }),
  ),
  flavor_vi: z.string(),
  descriptions_vi: z.array(z.string()),
  evolutions: z.array(
    z.object({
      slug: z.string(),
      name: z.string(),
      stage: z.number().int().positive(),
    }),
  ),
  forms_count: z.number().int().nonnegative(),
  pokemondb_forms: z.array(
    z.object({
      form_name: z.string(),
      icon_stem: z.string(),
      types: z.array(PokemonTypeSchema).min(1).max(2),
      base_stats: BaseStatsSchema,
    }),
  ),
  playable_in_kanto: z.boolean(),
  sprite_normal: z.string().min(1),
  sprite_shiny: z.string().min(1),
});

export const MoveDefSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  display_name: z.string().min(1),
  name_vi: z.string().min(1).optional(),
  type: PokemonTypeSchema,
  category: MoveCategorySchema,
  power: z.number().int().nonnegative().nullable(),
  accuracy: z.number().int().min(1).max(100).nullable(),
  pp: z.number().int().positive(),
  priority: z.number().int().min(-7).max(6),
  target: z.string().min(1),
  ailment: z.string().min(1),
  ailment_chance: z.number().int().min(0).max(100),
  effect_chance: z.number().int().min(0).max(100).nullable(),
  effect_en: z.string(),
  stat_changes: z.array(z.object({ stat: z.string().min(1), change: z.number().int() })).optional(),
  drain: z.number().int().optional(),
  healing: z.number().int().optional(),
  flinch_chance: z.number().int().min(0).max(100).optional(),
  min_hits: z.number().int().nullable().optional(),
  max_hits: z.number().int().nullable().optional(),
  crit_rate: z.number().int().optional(),
  stat_chance: z.number().int().min(0).max(100).optional(),
});

export const AbilityDefSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(1),
  display_name: z.string().min(1),
  name_vi: z.string().min(1).optional(),
  effect_en: z.string().min(1),
});

const TypeEntrySchema = z.object({
  name: PokemonTypeSchema,
  name_vi: z.string().min(1),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  double_damage_to: z.array(PokemonTypeSchema),
  half_damage_to: z.array(PokemonTypeSchema),
  no_damage_to: z.array(PokemonTypeSchema),
  double_damage_from: z.array(PokemonTypeSchema),
  half_damage_from: z.array(PokemonTypeSchema),
  no_damage_from: z.array(PokemonTypeSchema),
});

export const TypeChartDataSchema = z.object({
  types: z.record(PokemonTypeSchema, TypeEntrySchema).refine(
    (obj) => POKEMON_TYPES_18.every((t) => t in obj),
    { message: 'Must contain all 18 Pokémon types' },
  ),
  matrix_18x18: z
    .record(PokemonTypeSchema, z.record(PokemonTypeSchema, z.number()))
    .refine(
      (mat) =>
        POKEMON_TYPES_18.every(
          (atk) => atk in mat && POKEMON_TYPES_18.every((def) => typeof mat[atk]?.[def] === 'number'),
        ),
      { message: 'matrix_18x18 must cover all 324 type pairs' },
    ),
});

export const TMDefSchema = z.object({
  code: z.string().regex(/^TM\d{2,3}$/),
  move_name: z.string().min(1),
  type: PokemonTypeSchema,
  source_group: z.enum(['gym', 'celadon', 'quest', 'bfs_chest', 'raid_endgame', 'regional']),
  source_label: z.string().min(1),
  price: z.number().int().positive().optional(),
});

export const TutorScrollDefSchema = z.object({
  id: z.number().int().min(1),
  code: z.string().regex(/^TUTOR-\d{2,3}$/),
  move_name: z.string().min(1),
  type: PokemonTypeSchema,
  source_label: z.string().min(1),
  bp_cost: z.number().int().positive(),
});

export const BFSDefSchema = z.object({
  id: BFSIdSchema,
  name: z.string().min(1),
  name_vi: z.string().min(1),
  unlock_quest: z.string().min(1),
  eligible_types: z.array(PokemonTypeSchema).min(1),
  description: z.string().min(1),
});

export const TmsTutorsBfsBundleSchema = z.object({
  tms: z.array(TMDefSchema).min(60),
  tutors: z.array(TutorScrollDefSchema).min(35),
  bfs: z.array(BFSDefSchema).length(8),
});

export const OutfitPieceDefSchema = z.object({
  id: z.string().min(1),
  slot: OutfitSlotSchema,
  name_vi: z.string().min(1),
});

export const OutfitSetDefSchema = z.object({
  id: z.string().min(1),
  type: PokemonTypeSchema,
  name_vi: z.string().min(1),
  bonus_gear_2pc: z.number().min(1.15).max(1.2),
  set_2pc_desc: z.string().min(1),
  set_4pc_desc: z.string().min(1),
  biome_immunity: z.string().min(1),
  pieces: z.array(OutfitPieceDefSchema).length(4),
  source_hint: z.string().min(1),
});

export const SpecialOutfitDefSchema = z.object({
  id: z.string().min(1),
  name_vi: z.string().min(1),
  unlock_source: z.string().min(1),
  pve_perk: z.string().min(1),
});

export const BattleRelicDefSchema = z.object({
  id: z.string().regex(/^RLC-[A-Z]{3}-0[12]$/),
  type: PokemonTypeSchema,
  role: z.enum(['offense', 'defense']),
  name: z.string().min(1),
  name_vi: z.string().min(1),
  bp_cost: z.literal(40),
  effect_desc: z.string().min(1),
  boost_multiplier: z.number().min(1.1).max(1.2).optional(),
  super_effective_reduction: z.number().min(0.65).max(0.8).optional(),
});

export const HeldItemDefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  name_vi: z.string().min(1),
  group: z.literal('B'),
  pvp_ranked_allowed: z.literal(false),
  pve_raid_allowed: z.literal(true),
  bp_cost: z.number().int().positive(),
  effect_desc: z.string().min(1),
});

export const CosmeticDefSchema = z.object({
  id: z.string().regex(/^COS-[A-Z]{3}-01$/),
  type: PokemonTypeSchema,
  anchor: z.enum(['head', 'neck', 'aura']),
  name_vi: z.string().min(1),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const PokeBallDefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  name_vi: z.string().min(1),
  price: z.number().int().min(0),
  base_multiplier: z.number().positive(),
  condition_desc: z.string().min(1),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const MegaEvolutionDefSchema = z.object({
  id: z.string().min(1),
  species_id: z.number().int().positive(),
  name: z.string().min(1),
  stone_name: z.string().min(1),
  types: z.array(PokemonTypeSchema).min(1).max(2),
  ability: z.string().min(1),
  base_stats: BaseStatsSchema,
});

export const ShopItemDefSchema = z.object({
  item_id: z.string().min(1),
  name_vi: z.string().min(1),
  category: z.enum(['ball', 'medicine', 'stone', 'tm', 'relic', 'cosmetic', 'material']),
  currency: z.enum(['pokedollars', 'bp', 'raid_emblems']),
  price: z.number().int().min(0),
  description: z.string().min(1),
  heal_hp: z.number().int().positive().optional(),
  cures_status: z.boolean().optional(),
  revive: z.boolean().optional(),
});

export const ZCrystalDefSchema = z.object({
  id: z.string().min(1),
  type: PokemonTypeSchema,
  name: z.string().min(1),
  name_vi: z.string().min(1),
  z_move_name: z.string().min(1),
  z_move_name_vi: z.string().min(1),
  bp_cost: z.number().int().positive(),
});

export const OutfitsRelicsBundleSchema = z.object({
  outfit_sets: z.array(OutfitSetDefSchema).length(18),
  special_outfits: z.array(SpecialOutfitDefSchema).length(6),
  relics: z.array(BattleRelicDefSchema).length(36),
  held_items: z.array(HeldItemDefSchema).length(19),
  cosmetics: z.array(CosmeticDefSchema).length(18),
  pokeballs: z.array(PokeBallDefSchema).length(16),
  mega_evolutions: z.array(MegaEvolutionDefSchema).min(15),
  z_crystals: z.array(ZCrystalDefSchema).optional(),
  shop_catalog: z.array(ShopItemDefSchema).min(100),
});

export const QuestCategorySchema = z.enum(['MAIN', 'SIDE', 'RESEARCH', 'WORLD_EVENT']);

export const QuestObjectiveSchema = z.object({
  id: z.string().min(1),
  type: z.enum([
    'TALK_NPC',
    'VISIT_ZONE',
    'CATCH_SPECIES',
    'CATCH_COUNT',
    'DEFEAT_TRAINER',
    'DEFEAT_WILD',
    'COLLECT_ITEM',
    'EVOLVE',
    'RAID_CLEAR',
  ]),
  target: z.string().min(1),
  count: z.number().int().positive(),
  description: z.string().min(1),
});

export const QuestRewardsSchema = z.object({
  pokedollars: z.number().int().nonnegative().optional(),
  bp: z.number().int().nonnegative().optional(),
  exp: z.number().int().nonnegative().optional(),
  items: z.array(z.object({ item_id: z.string().min(1), qty: z.number().int().positive() })).optional(),
  tms: z.array(z.string().min(1)).optional(),
  tutor_scrolls: z.array(z.string().min(1)).optional(),
  bfs_unlock: BFSIdSchema.optional(),
  badge: z.string().min(1).optional(),
  outfit_unlock: z.string().min(1).optional(),
  special_outfit: z.string().min(1).optional(),
  relic_unlock: z.string().min(1).optional(),
  key_item: z.string().min(1).optional(),
  region_unlock: RegionIdSchema.optional(),
  z_crystal: z.string().min(1).optional(),
  z_ring: z.boolean().optional(),
  dynamax_band: z.boolean().optional(),
  tera_orb: z.boolean().optional(),
});

export const QuestDefSchema = z.object({
  id: z.string().regex(/^([A-Z]{1,3}-)?(MQ|SQ|RQ|WE)-[A-Z]?\d{2,3}$/),
  category: QuestCategorySchema,
  chapter: z.number().int().min(0).max(100),
  title: z.string().min(1),
  zone_id: z.string().min(1),
  npc_giver: z.string().min(1),
  prereq_quests: z.array(z.string().min(1)),
  solo_phased: z.boolean().optional(),
  summary: z.string().min(1),
  objectives: z.array(QuestObjectiveSchema).min(1),
  rewards: QuestRewardsSchema,
});

export const RaidBossDefSchema = z.object({
  event_id: z.string().regex(/^([A-Z]{1,3}-)?WE-\d{2,3}$/),
  name_vi: z.string().min(1),
  species_id: z.number().int().positive(),
  level: z.number().int().min(1).max(100),
  hp_mult_4p: z.literal(12),
  hp_mult_12p: z.literal(36),
  shield_bars: z.number().int().positive(),
  moves: z.array(z.string().min(1)).min(1).max(4),
  ability: z.string().min(1),
  reward_emblems: z.number().int().positive(),
  reward_bp: z.number().int().positive(),
  featured_relics: z.array(z.string().min(1)).min(1),
  featured_tm: z.string().optional(),
});

export const QuestsBundleSchema = z.object({
  quests: z.array(QuestDefSchema).min(82),
  raid_bosses: z.array(RaidBossDefSchema).min(4),
});

export const TrainerPokemonSpecSchema = z.object({
  species_id: z.number().int().positive(),
  level: z.number().int().min(1).max(100),
  moves: z.array(z.string().min(1)).min(1).max(4),
  ability: z.string().min(1).optional(),
  held_item: z.string().min(1).optional(),
  is_shiny: z.boolean().optional(),
  is_mega: z.boolean().optional(),
});

export const NpcTrainerDefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  title: z.string().min(1),
  zone_id: z.string().min(1),
  x: z.number().int().min(0),
  y: z.number().int().min(0),
  facing: z.enum(['up', 'down', 'left', 'right']),
  role: z.enum([
    'GYM_LEADER',
    'RIVAL',
    'ROCKET',
    'ELITE_FOUR',
    'CHAMPION',
    'NPC',
    'LEGENDARY',
    'NURSE',
    'MART',
    'TUTOR',
    'TRIAL_CAPTAIN',
    'KAHUNA',
    'TITAN',
    'TEAM_STAR',
    'FACTION_BOSS',
    'NPC_QUEST',
    'BOSS',
  ]),
  badge: z.string().min(1).optional(),
  reward_pokedollars: z.number().int().min(0),
  reward_tm: z.string().min(1).optional(),
  dialogue_intro: z.string().min(1),
  dialogue_win: z.string().min(1),
  team: z.array(TrainerPokemonSpecSchema).max(6),
  starter_variant: z.string().min(1).optional(),
  outfit_type: PokemonTypeSchema.optional(),
});

export const WildSpawnEntrySchema = z.object({
  species_id: z.number().int().positive(),
  min_level: z.number().int().min(1).max(100),
  max_level: z.number().int().min(1).max(100),
  weight: z.number().positive(),
  time_periods: z.array(TimePeriodSchema).optional(),
  weathers: z.array(WeatherTypeSchema).optional(),
  method: z.enum(['grass', 'water', 'cave', 'fish']).optional(),
});

export const MapPortalSchema = z.object({
  x: z.number().int().min(0),
  y: z.number().int().min(0),
  target_zone: z.string().min(1),
  target_x: z.number().int().min(0),
  target_y: z.number().int().min(0),
  required_bfs: BFSIdSchema.optional(),
  required_quest: z.string().min(1).optional(),
  label: z.string().min(1),
});

export const BfsObstacleSchema = z.object({
  x: z.number().int().min(0),
  y: z.number().int().min(0),
  bfs_id: BFSIdSchema,
  label: z.string().min(1),
});

export const MapZoneDefSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  name_vi: z.string().min(1),
  region: RegionIdSchema,
  chapter: z.number().int().min(0).max(100),
  tier_min_level: z.number().int().min(1).max(100),
  tier_max_level: z.number().int().min(1).max(100),
  biome: z.enum([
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
  ]),
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  spawn_x: z.number().int().min(0),
  spawn_y: z.number().int().min(0),
  fly_unlocked_by_default: z.boolean().optional(),
  has_pokecenter: z.boolean().optional(),
  has_pokemart: z.boolean().optional(),
  gym_id: z.string().min(1).optional(),
  portals: z.array(MapPortalSchema).min(1),
  obstacles: z.array(BfsObstacleSchema),
  spawns: z.array(WildSpawnEntrySchema),
  npcs: z.array(z.string().min(1)),
  layout_seed: z.number().int(),
  accent_color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
});

export const WorldMapsBundleSchema = z.object({
  zones: z.array(MapZoneDefSchema).min(28),
  npcs: z.array(NpcTrainerDefSchema).min(45),
});
