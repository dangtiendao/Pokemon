import type {
  BFSId,
  OutfitSlot,
  OutfitTier,
  PokemonType,
  PrimaryStatus,
  RegionId,
  TerrainType,
  TimePeriod,
  WeatherType,
} from '@pokemon/game-data';

export type NatureName =
  | 'Hardy' | 'Lonely' | 'Brave' | 'Adamant' | 'Naughty'
  | 'Bold' | 'Docile' | 'Relaxed' | 'Impish' | 'Lax'
  | 'Timid' | 'Hasty' | 'Serious' | 'Jolly' | 'Naive'
  | 'Modest' | 'Mild' | 'Quiet' | 'Bashful' | 'Rash'
  | 'Calm' | 'Gentle' | 'Sassy' | 'Careful' | 'Quirky';

export interface StatBlock {
  hp: number;
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
}

export interface MoveSlotState {
  move_name: string;
  pp: number;
  max_pp: number;
}

export interface PokemonInstance {
  uid: string;
  species_id: number;
  form_id?: string | null;
  nickname?: string;
  level: number;
  exp: number;
  next_level_exp: number;
  current_hp: number;
  max_hp: number;
  stats: StatBlock;
  ivs: StatBlock;
  evs: StatBlock;
  nature: NatureName;
  ability: string;
  is_hidden_ability: boolean;
  is_shiny: boolean;
  is_alpha: boolean;
  tera_type?: PokemonType;
  gmax_factor?: boolean;
  gender?: 'male' | 'female' | 'genderless';
  friendship: number;
  status: PrimaryStatus;
  moves: MoveSlotState[];
  held_item_id: string | null; // RLC-* (Group A) or HeldItem (Group B)
  cosmetic_id: string | null;  // COS-* (0% battle stats)
  pokeball_id: string;
  caught_zone: string;
  caught_at: string;
  ot_name: string;
  /** Number of failed evolution attempts on this individual (+4% pity per fail). */
  evolution_pity?: number;
  /** Historical pool of moves learned by this individual (supports Move Relearner). */
  learned_move_pool?: string[];
}

export interface WardrobeState {
  equipped: Record<OutfitSlot, string | null>; // outfit piece IDs for PvE bonus
  transmog: Record<OutfitSlot, string | null>; // visual override (can include 6 Special Outfits)
  unlocked_sets: Record<string, OutfitTier>;   // outfit_set_id -> Tier 1..4
  unlocked_special: string[];                  // special_outfit_ids
  unlocked_cosmetics: string[];                // COS-* IDs
}

export interface QuestProgressState {
  quest_id: string;
  status: 'AVAILABLE' | 'ACTIVE' | 'READY_TO_CLAIM' | 'CLAIMED';
  progress: Record<string, number>;
  reward_claim_token?: string;
}

export type DailyMissionKind = 'catch' | 'battle_win' | 'heal' | 'raid' | 'hatch' | 'chest';

export interface DailyMissionProgress {
  id: string;
  title: string;
  kind: DailyMissionKind;
  target: number;
  progress: number;
  claimed: boolean;
  reward_pokedollars: number;
  reward_item_id?: string;
  reward_item_qty?: number;
}

export interface CatchComboState {
  species_id: number;
  count: number;
  best_count: number;
}

export interface DailyState {
  last_login_date: string;
  streak_day: number;
  claimed_login_today: boolean;
  missions_date: string;
  missions: DailyMissionProgress[];
}

export interface ProfileStatsCounters {
  battles_won: number;
  raids_won: number;
  eggs_hatched: number;
  shiny_caught: number;
}

export interface PlayerProfile {
  id: string;
  username: string;
  display_name: string;
  starter_choice: 'bulbasaur' | 'charmander' | 'squirtle' | null;
  zone_id: string;
  channel: number;
  x: number;
  y: number;
  facing: 'up' | 'down' | 'left' | 'right';
  pokedollars: number;
  bp: number;
  raid_emblems: number;
  pity_raid_counter: number;
  badges: string[];
  unlocked_bfs: BFSId[];
  unlocked_tms: string[];
  unlocked_tutors: string[];
  key_items: string[];
  has_mega_ring: boolean;
  has_z_ring?: boolean;
  has_dynamax_band?: boolean;
  has_tera_orb?: boolean;
  unlocked_regions?: RegionId[];
  tera_shards?: Partial<Record<PokemonType, number>>;
  party: PokemonInstance[];
  pc_box: PokemonInstance[];
  partner_uid: string | null;
  inventory: Record<string, number>;
  wardrobe: WardrobeState;
  pokedex_seen: number[];
  pokedex_caught: number[];
  quests: Record<string, QuestProgressState>;
  pvp_elo: number;
  pvp_wins: number;
  pvp_losses: number;
  battle_tower_streak: number;
  guild_id: string | null;
  daycare_uids: string[];
  /** Pending level-up moves queued when a Pokémon already had 4 moves. */
  pending_move_learns?: Array<{ pokemon_uid: string; move_name: string }>;
  /** Guided onboarding progression step (0..4) and dismiss state. */
  onboarding_step?: number;
  onboarding_dismissed?: boolean;
  /** PokéRadar strict Catch Combo chain tracking. */
  catch_combo?: CatchComboState | null;
  /** Opened 1-time world Rare Chest IDs (`zoneId:chestId`). */
  collected_chest_ids?: string[];
  /** Daily respawning Supply Chests claimed (`{ [chestKey]: 'YYYY-MM-DD' }`). */
  daily_supply_claims?: Record<string, string>;
  /** Daily Missions & 7-Day Login Streak state. */
  daily_state?: DailyState;
  /** Unlocked Achievement badge IDs for Trainer Card. */
  achievements?: string[];
  /** Cumulative milestone counters for achievements & Trainer Card. */
  stats_counters?: ProfileStatsCounters;
  /** Saved exterior return coordinates while inside an enterable building interior. */
  interior_return_pos?: { zone_id: string; x: number; y: number } | null;
}

export interface OverworldPlayerState {
  player_id: string;
  display_name: string;
  zone_id: string;
  channel: number;
  x: number;
  y: number;
  facing: 'up' | 'down' | 'left' | 'right';
  platform: 'pc' | 'mobile';
  outfit_visual: Record<OutfitSlot, string | null>;
  outfit_tier: OutfitTier;
  partner_species_id: number | null;
  partner_form_id?: string | null;
  partner_is_shiny: boolean;
  partner_is_alpha: boolean;
  partner_cosmetic_id: string | null;
  in_battle: boolean;
}

/**
 * Resolve the active lead battle Pokémon (first alive in party, falling back to slot 0).
 * Keeps Overworld follower Pokémon 100% synced with the Pokémon that leads every battle.
 */
export function resolveActiveLeadPokemon(
  party: readonly PokemonInstance[] | null | undefined,
): PokemonInstance | null {
  if (!party || party.length === 0) return null;
  return party.find((p) => p.current_hp > 0) ?? party[0] ?? null;
}

export type BattleMode =
  | 'WILD'
  | 'TRAINER'
  | 'GYM'
  | 'ELITE_FOUR'
  | 'LEGENDARY'
  | 'PVP_RANKED'
  | 'PVP_DRAFT'
  | 'PVP_CUSTOM'
  | 'RAID_4P'
  | 'BATTLE_TOWER';

export interface StatStages {
  atk: number;
  def: number;
  spa: number;
  spd: number;
  spe: number;
  acc: number;
  eva: number;
}

export interface BattleCombatantView {
  uid: string;
  species_id: number;
  form_id?: string | null;
  name: string;
  level: number;
  types: PokemonType[];
  current_hp: number;
  max_hp: number;
  status: PrimaryStatus;
  ability: string;
  is_shiny: boolean;
  is_alpha: boolean;
  is_mega: boolean;
  is_dynamax?: boolean;
  dynamax_turns?: number;
  is_terastallized?: boolean;
  tera_type?: PokemonType;
  held_item_id: string | null;
  cosmetic_id: string | null;
  stages: StatStages;
  moves?: MoveSlotState[];
  shield_bars?: number;
  max_shield_bars?: number;
}

export interface BattleSideHazards {
  stealth_rock: boolean;
  spikes: number; // 0..3
  toxic_spikes: number; // 0..2
  sticky_web: boolean;
  reflect_turns: number;
  light_screen_turns: number;
  aurora_veil_turns: number;
  tailwind_turns: number;
}

export type BattleLogVfxEvent =
  | 'move'
  | 'stat_up'
  | 'stat_down'
  | 'heal'
  | 'status_inflict'
  | 'status_tick'
  | 'weather'
  | 'terrain'
  | 'hazard'
  | 'mega'
  | 'z_move'
  | 'dynamax'
  | 'tera'
  | 'recoil';

export interface BattleLogEntry {
  turn: number;
  text: string;
  kind: 'info' | 'damage' | 'super' | 'resist' | 'immune' | 'status' | 'catch' | 'heal' | 'system';
  vfx_type?: PokemonType;
  target_side?: 'player' | 'opponent';
  move_name?: string;
  move_category?: 'Physical' | 'Special' | 'Status';
  actor_side?: 'player' | 'opponent';
  vfx_event?: BattleLogVfxEvent;
  hit_count?: number;
}

export interface BattleSnapshot {
  battle_id: string;
  mode: BattleMode;
  turn: number;
  weather: WeatherType;
  weather_turns: number;
  terrain: TerrainType;
  terrain_turns: number;
  pvp_firewall_active: boolean;
  normalized_lv50: boolean;
  can_catch: boolean;
  can_run: boolean;
  can_mega: boolean;
  mega_used: boolean;
  can_z_move?: boolean;
  z_move_used?: boolean;
  can_dynamax?: boolean;
  dynamax_used?: boolean;
  can_tera?: boolean;
  tera_used?: boolean;
  opponent_name: string;
  opponent_title?: string;
  player_active: BattleCombatantView;
  opponent_active: BattleCombatantView;
  player_party_summary: Array<{ uid: string; species_id: number; name: string; hp: number; max_hp: number; status: PrimaryStatus; fainted: boolean }>;
  opponent_party_remaining: number;
  player_hazards: BattleSideHazards;
  opponent_hazards: BattleSideHazards;
  status: 'ACTIVE' | 'VICTORY' | 'DEFEAT' | 'CAUGHT' | 'ESCAPED';
  /** Active PokéRadar combo chain for this wild encounter, if any. */
  combo_count?: number;
  /** Whether wild encounter came from a Shaking Grass patch. */
  is_shaking_patch?: boolean;
  /** Server-enforced epoch ms turn deadline for Live PvP & 20s Co-op Raid. */
  turn_deadline_ms?: number;
  /** True while waiting for opponent / raid allies to lock in their turn move. */
  waiting_for_opponent?: boolean;
  /** Co-op Raid participants sharing boss HP/Shield. */
  coop_participants?: string[];
  logs: BattleLogEntry[];
  rewards_summary?: {
    pokedollars?: number;
    bp?: number;
    raid_emblems?: number;
    exp_gained?: number;
    caught_species_id?: number;
    badge?: string;
    tm_unlocked?: string;
    evolved_to?: number[];
    pending_moves?: Array<{ pokemon_uid: string; move_name: string }>;
    ready_to_evolve?: Array<{ pokemon_uid: string; species_id: number; target_species_id: number }>;
  };
}

export type BattleAction =
  | {
      type: 'MOVE';
      move_index: number;
      mega_evolve?: boolean;
      z_move?: boolean;
      dynamax?: boolean;
      terastallize?: boolean;
    }
  | { type: 'SWITCH'; pokemon_uid: string }
  | { type: 'BALL'; ball_id: string }
  | { type: 'ITEM'; item_id: string; target_uid?: string }
  | { type: 'RUN' };

export interface WorldClockState {
  game_hour: number;
  game_minute: number;
  period: TimePeriod;
  weather: WeatherType;
  active_world_event: string | null;
  server_time_ms: number;
}

export interface ChatMessage {
  id: string;
  channel: 'zone' | 'global' | 'guild' | 'raid' | 'system';
  sender_id: string;
  sender_name: string;
  text: string;
  timestamp: number;
}

export interface MarketListing {
  id: string;
  seller_id: string;
  seller_name: string;
  pokemon: PokemonInstance;
  price_pokedollars: number;
  created_at: string;
}

export interface GuildInfo {
  id: string;
  name: string;
  tag: string;
  leader_id: string;
  gym_type: PokemonType;
  members: Array<{ id: string; display_name: string; role: 'LEADER' | 'OFFICER' | 'MEMBER' }>;
  points: number;
  controls_gym: boolean;
}

export interface RaidLobbyInfo {
  lobby_id: string;
  event_id: string;
  boss_name: string;
  species_id: number;
  mode: '4P' | '12P';
  members: Array<{ id: string; display_name: string; ready: boolean }>;
  status: 'OPEN' | 'IN_BATTLE' | 'CLEARED';
  host_id?: string;
  countdown_ends_at?: number;
}

export interface P2pTradePartySlot {
  player_id: string;
  display_name: string;
  offer_pokemon: PokemonInstance | null;
  locked: boolean;
  confirmed: boolean;
}

export interface P2pTradeSessionView {
  trade_id: string;
  zone_id: string;
  channel: number;
  left: P2pTradePartySlot;
  right: P2pTradePartySlot;
  status: 'OPEN' | 'LOCKED' | 'COMPLETED' | 'CANCELLED';
  trade_evolutions?: Array<{ player_id: string; from_species_id: number; to_species_id: number }>;
}

export interface PlayerInspectView {
  player_id: string;
  display_name: string;
  pvp_elo: number;
  badges_count: number;
  pokedex_caught: number;
  best_combo: number;
  party_preview: Array<{ species_id: number; level: number; is_shiny: boolean }>;
}

export type ClientWsMessage =
  | { type: 'AUTH'; token: string; platform: 'pc' | 'mobile' }
  | { type: 'MOVE'; x: number; y: number; facing: 'up' | 'down' | 'left' | 'right' }
  | { type: 'PORTAL'; target_zone: string; target_x: number; target_y: number }
  | { type: 'SWITCH_CHANNEL'; channel: number }
  | { type: 'INTERACT_NPC'; npc_id: string }
  | { type: 'TRIGGER_BFS'; bfs_id: BFSId; target_zone?: string }
  | { type: 'TRIGGER_ENCOUNTER'; shaking?: boolean; target_species_id?: number }
  | { type: 'BATTLE_ACTION'; battle_id: string; action: BattleAction }
  | { type: 'HEAL_PARTY' }
  | { type: 'CHAT'; channel: 'zone' | 'global' | 'guild' | 'raid'; text: string }
  | { type: 'INSPECT_PLAYER'; target_player_id: string }
  | { type: 'PVP_QUEUE_JOIN'; mode: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM' }
  | { type: 'PVP_QUEUE_LEAVE' }
  | { type: 'PVP_CHALLENGE_SEND'; target_player_id: string; mode: 'PVP_RANKED' | 'PVP_CUSTOM' }
  | { type: 'PVP_CHALLENGE_RESPOND'; challenge_id: string; accept: boolean }
  | { type: 'RAID_LOBBY_JOIN'; event_id: string; mode: '4P' | '12P' }
  | { type: 'RAID_LOBBY_READY'; lobby_id: string }
  | { type: 'RAID_LOBBY_START'; lobby_id: string }
  | { type: 'P2P_TRADE_INVITE'; target_player_id: string }
  | { type: 'P2P_TRADE_RESPOND'; trade_id: string; accept: boolean }
  | { type: 'P2P_TRADE_OFFER'; trade_id: string; pokemon_uid: string | null }
  | { type: 'P2P_TRADE_LOCK'; trade_id: string }
  | { type: 'P2P_TRADE_CONFIRM'; trade_id: string }
  | { type: 'P2P_TRADE_CANCEL'; trade_id: string }
  | {
      type: 'ENTER_INTERIOR';
      interior_id: 'interior_pokecenter' | 'interior_pokemart' | 'interior_oaks_lab' | 'interior_gym';
      return_x: number;
      return_y: number;
    }
  | { type: 'EXIT_INTERIOR' }
  | { type: 'PING'; ts: number };

export type ServerWsMessage =
  | { type: 'WELCOME'; profile: PlayerProfile; world_clock: WorldClockState; zone_players: OverworldPlayerState[] }
  | { type: 'PROFILE_SYNC'; profile: PlayerProfile }
  | { type: 'ZONE_STATE'; zone_id: string; channel: number; players: OverworldPlayerState[] }
  | { type: 'PLAYER_MOVED'; player: OverworldPlayerState }
  | { type: 'PLAYER_LEFT'; player_id: string }
  | { type: 'WORLD_CLOCK'; clock: WorldClockState }
  | { type: 'BATTLE_UPDATE'; battle: BattleSnapshot }
  | { type: 'NPC_DIALOGUE'; npc_id: string; npc_name: string; text: string; action?: 'BATTLE' | 'HEAL' | 'SHOP' | 'QUEST' }
  | { type: 'CHAT_MSG'; message: ChatMessage }
  | { type: 'TOAST'; level: 'info' | 'success' | 'warning' | 'error'; text: string }
  | { type: 'PLAYER_PROFILE_VIEW'; view: PlayerInspectView }
  | { type: 'PVP_QUEUE_STATUS'; queued: boolean; mode?: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM'; waited_ms?: number; fallback_ai?: boolean }
  | { type: 'PVP_CHALLENGE_OFFER'; challenge_id: string; from_player_id: string; from_name: string; mode: 'PVP_RANKED' | 'PVP_CUSTOM' }
  | { type: 'RAID_LOBBY_SYNC'; lobby: RaidLobbyInfo }
  | { type: 'P2P_TRADE_SYNC'; trade: P2pTradeSessionView }
  | { type: 'P2P_TRADE_CLOSED'; trade_id: string; completed: boolean; reason?: string }
  | { type: 'PONG'; ts: number };
