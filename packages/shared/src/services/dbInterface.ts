import type { PokemonType } from '@pokemon/game-data';
import type {
  GuildInfo,
  MarketListing,
  PlayerProfile,
  PokemonInstance,
} from '../protocol';

export interface IGameDatabase {
  runInTransaction<T>(fn: () => T): T;
  getProfileById(playerId: string): PlayerProfile | null;
  saveProfile(profile: PlayerProfile): void;
  hasClaimedReward(playerId: string, questId: string, rewardClaimToken: string): boolean;
  recordClaimedReward(playerId: string, questId: string, rewardClaimToken: string): boolean;
  listActiveMarketListings(): MarketListing[];
  getMarketListingById(listingId: string): (MarketListing & { active: boolean }) | null;
  createMarketListing(
    sellerId: string,
    sellerName: string,
    pokemon: PokemonInstance,
    pricePokedollars: number,
  ): MarketListing;
  markMarketListingSold(listingId: string): boolean;
  listGuilds(): GuildInfo[];
  getGuildById(guildId: string): GuildInfo | null;
  getGuildByName(name: string): GuildInfo | null;
  createGuild(
    name: string,
    tag: string,
    leaderId: string,
    leaderDisplayName: string,
    gymType: PokemonType,
  ): GuildInfo;
  updateGuild(guild: GuildInfo): void;
  logAudit(playerId: string | null, action: string, payload: Record<string, unknown>): void;
}

export function createDefaultProfile(
  id: string,
  username: string,
  displayName: string,
): PlayerProfile {
  return {
    id,
    username,
    display_name: displayName,
    starter_choice: null,
    zone_id: 'pallet_town',
    channel: 1,
    x: 10,
    y: 10,
    facing: 'down',
    pokedollars: 3000,
    bp: 80,
    raid_emblems: 0,
    pity_raid_counter: 0,
    badges: [],
    unlocked_bfs: [],
    unlocked_tms: [],
    unlocked_tutors: [],
    key_items: [],
    has_mega_ring: false,
    has_z_ring: false,
    has_dynamax_band: false,
    has_tera_orb: false,
    unlocked_regions: ['kanto'],
    tera_shards: {},
    party: [],
    pc_box: [],
    partner_uid: null,
    inventory: {
      'poke-ball': 10,
      potion: 5,
      'linking-cord': 2,
      'evolution-catalyst': 2,
    },
    wardrobe: {
      equipped: {
        HEAD: null,
        BODY: null,
        LEGS_BOOTS: null,
        ACCESSORY_CLOAK: null,
      },
      transmog: {
        HEAD: null,
        BODY: null,
        LEGS_BOOTS: null,
        ACCESSORY_CLOAK: null,
      },
      unlocked_sets: {},
      unlocked_special: [],
      unlocked_cosmetics: [],
    },
    pokedex_seen: [],
    pokedex_caught: [],
    quests: {
      'MQ-01': {
        quest_id: 'MQ-01',
        status: 'ACTIVE',
        progress: {},
      },
      'SQ-01': {
        quest_id: 'SQ-01',
        status: 'AVAILABLE',
        progress: {},
      },
      'RQ-01': {
        quest_id: 'RQ-01',
        status: 'AVAILABLE',
        progress: {},
      },
    },
    pvp_elo: 1000,
    pvp_wins: 0,
    pvp_losses: 0,
    battle_tower_streak: 0,
    guild_id: null,
    daycare_uids: [],
    pending_move_learns: [],
    onboarding_step: 0,
    onboarding_dismissed: false,
    catch_combo: null,
    collected_chest_ids: [],
    daily_supply_claims: {},
    achievements: [],
    stats_counters: {
      battles_won: 0,
      raids_won: 0,
      eggs_hatched: 0,
      shiny_caught: 0,
    },
  };
}
