import crypto from 'node:crypto';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { DatabaseSync as DatabaseSyncType } from 'node:sqlite';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');
import type { PokemonType } from '@pokemon/game-data';
import type {
  GuildInfo,
  MarketListing,
  PlayerProfile,
  PokemonInstance,
} from '@pokemon/shared';
import { badRequest, conflict, unauthorized } from './errors';

export interface AccountRecord {
  id: string;
  username: string;
  display_name: string;
  token: string;
  profile: PlayerProfile;
}

export interface LeaderboardEntry {
  id: string;
  display_name: string;
  pvp_elo: number;
  pvp_wins: number;
  pvp_losses: number;
  battle_tower_streak: number;
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, keyHex] = storedHash.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function generateToken(): string {
  return `pkm_${crypto.randomBytes(24).toString('hex')}`;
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
  };
}

export class GameDatabase {
  private readonly db: DatabaseSyncType;
  private readonly dbPath: string;
  private txDepth: number = 0;

  constructor(dbPath: string = ':memory:') {
    this.dbPath = dbPath;
    if (dbPath !== ':memory:') {
      const dir = path.dirname(path.resolve(dbPath));
      fs.mkdirSync(dir, { recursive: true });
    }
    this.db = new DatabaseSync(dbPath);
    this.initSchema();
  }

  private initSchema(): void {
    if (this.dbPath !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
    this.db.exec('PRAGMA foreign_keys = ON;');
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        display_name TEXT NOT NULL,
        token TEXT UNIQUE NOT NULL,
        profile_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_accounts_token ON accounts(token);

      CREATE TABLE IF NOT EXISTS claimed_rewards (
        player_id TEXT NOT NULL,
        quest_id TEXT NOT NULL,
        reward_claim_token TEXT NOT NULL,
        claimed_at TEXT NOT NULL,
        PRIMARY KEY (player_id, quest_id, reward_claim_token)
      );

      CREATE INDEX IF NOT EXISTS idx_claimed_rewards_pq ON claimed_rewards(player_id, quest_id);

      CREATE TABLE IF NOT EXISTS market_listings (
        id TEXT PRIMARY KEY,
        seller_id TEXT NOT NULL,
        seller_name TEXT NOT NULL,
        pokemon_json TEXT NOT NULL,
        price_pokedollars INTEGER NOT NULL,
        active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL
      );

      CREATE INDEX IF NOT EXISTS idx_market_active ON market_listings(active, created_at);

      CREATE TABLE IF NOT EXISTS guilds (
        id TEXT PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        tag TEXT NOT NULL,
        leader_id TEXT NOT NULL,
        gym_type TEXT NOT NULL,
        members_json TEXT NOT NULL,
        points INTEGER NOT NULL DEFAULT 0,
        controls_gym INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        player_id TEXT,
        action TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
  }

  runInTransaction<T>(fn: () => T): T {
    const isOuter = this.txDepth === 0;
    this.txDepth += 1;
    if (isOuter) {
      this.db.exec('BEGIN IMMEDIATE');
    }
    try {
      const result = fn();
      if (isOuter) {
        this.db.exec('COMMIT');
      }
      return result;
    } catch (err) {
      if (isOuter) {
        try {
          this.db.exec('ROLLBACK');
        } catch {
          // ignore rollback errors
        }
      }
      throw err;
    } finally {
      this.txDepth -= 1;
    }
  }

  // ==================== AUTH & PROFILES ====================

  register(username: string, password: string, displayName: string): AccountRecord {
    const cleanUser = username.trim().toLowerCase();
    const cleanDisplay = displayName.trim();
    if (cleanUser.length < 3 || cleanUser.length > 32) {
      throw badRequest('Username must be 3-32 characters.');
    }
    if (password.length < 4) {
      throw badRequest('Password must be at least 4 characters.');
    }
    if (cleanDisplay.length < 1 || cleanDisplay.length > 32) {
      throw badRequest('Display name must be 1-32 characters.');
    }

    const existing = this.db
      .prepare('SELECT id FROM accounts WHERE username = ?')
      .get(cleanUser);
    if (existing) {
      throw conflict(`Username "${cleanUser}" is already registered.`);
    }

    const id = crypto.randomUUID();
    const token = generateToken();
    const passwordHash = hashPassword(password);
    const now = new Date().toISOString();
    const profile = createDefaultProfile(id, cleanUser, cleanDisplay);

    this.db
      .prepare(
        `INSERT INTO accounts (id, username, password_hash, display_name, token, profile_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(id, cleanUser, passwordHash, cleanDisplay, token, JSON.stringify(profile), now, now);

    this.logAudit(id, 'REGISTER', { username: cleanUser, display_name: cleanDisplay });

    return {
      id,
      username: cleanUser,
      display_name: cleanDisplay,
      token,
      profile,
    };
  }

  login(username: string, password: string): AccountRecord {
    const cleanUser = username.trim().toLowerCase();
    const row = this.db
      .prepare(
        'SELECT id, username, password_hash, display_name, token, profile_json FROM accounts WHERE username = ?',
      )
      .get(cleanUser);

    if (!row || !verifyPassword(password, String(row.password_hash))) {
      throw unauthorized('Invalid username or password.');
    }

    const newToken = generateToken();
    const now = new Date().toISOString();
    this.db
      .prepare('UPDATE accounts SET token = ?, updated_at = ? WHERE id = ?')
      .run(newToken, now, String(row.id));

    const profile = JSON.parse(String(row.profile_json)) as PlayerProfile;
    this.logAudit(profile.id, 'LOGIN', { username: cleanUser });

    return {
      id: String(row.id),
      username: String(row.username),
      display_name: String(row.display_name),
      token: newToken,
      profile,
    };
  }

  createGuest(displayName?: string): AccountRecord {
    const suffix = crypto.randomBytes(4).toString('hex');
    const username = `guest_${suffix}`;
    const cleanDisplay =
      displayName && displayName.trim().length > 0
        ? displayName.trim().slice(0, 32)
        : `Trainer_${suffix.slice(0, 4).toUpperCase()}`;
    const id = crypto.randomUUID();
    const token = generateToken();
    const passwordHash = hashPassword(crypto.randomBytes(16).toString('hex'));
    const now = new Date().toISOString();
    const profile = createDefaultProfile(id, username, cleanDisplay);

    this.db
      .prepare(
        `INSERT INTO accounts (id, username, password_hash, display_name, token, profile_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(id, username, passwordHash, cleanDisplay, token, JSON.stringify(profile), now, now);

    this.logAudit(id, 'GUEST_LOGIN', { display_name: cleanDisplay });

    return {
      id,
      username,
      display_name: cleanDisplay,
      token,
      profile,
    };
  }

  getAccountByToken(token: string): AccountRecord | null {
    if (!token) return null;
    const row = this.db
      .prepare('SELECT id, username, display_name, token, profile_json FROM accounts WHERE token = ?')
      .get(token);
    if (!row) return null;
    return {
      id: String(row.id),
      username: String(row.username),
      display_name: String(row.display_name),
      token: String(row.token),
      profile: JSON.parse(String(row.profile_json)) as PlayerProfile,
    };
  }

  getProfileById(playerId: string): PlayerProfile | null {
    const row = this.db
      .prepare('SELECT profile_json FROM accounts WHERE id = ?')
      .get(playerId);
    if (!row) return null;
    return JSON.parse(String(row.profile_json)) as PlayerProfile;
  }

  saveProfile(profile: PlayerProfile): void {
    const now = new Date().toISOString();
    this.db
      .prepare('UPDATE accounts SET display_name = ?, profile_json = ?, updated_at = ? WHERE id = ?')
      .run(profile.display_name, JSON.stringify(profile), now, profile.id);
  }

  getLeaderboard(limit: number = 50): LeaderboardEntry[] {
    const rows = this.db.prepare('SELECT profile_json FROM accounts').all();
    const entries: LeaderboardEntry[] = rows.map((r) => {
      const p = JSON.parse(String(r.profile_json)) as PlayerProfile;
      return {
        id: p.id,
        display_name: p.display_name,
        pvp_elo: p.pvp_elo,
        pvp_wins: p.pvp_wins,
        pvp_losses: p.pvp_losses,
        battle_tower_streak: p.battle_tower_streak,
      };
    });
    entries.sort((a, b) => {
      if (b.pvp_elo !== a.pvp_elo) return b.pvp_elo - a.pvp_elo;
      if (b.pvp_wins !== a.pvp_wins) return b.pvp_wins - a.pvp_wins;
      return b.battle_tower_streak - a.battle_tower_streak;
    });
    return entries.slice(0, limit);
  }

  // ==================== ANTI-DUPE CLAIMED REWARDS ====================

  hasClaimedReward(playerId: string, questId: string, rewardClaimToken: string): boolean {
    const row = this.db
      .prepare(
        'SELECT 1 FROM claimed_rewards WHERE player_id = ? AND quest_id = ? AND reward_claim_token = ?',
      )
      .get(playerId, questId, rewardClaimToken);
    return Boolean(row);
  }

  recordClaimedReward(playerId: string, questId: string, rewardClaimToken: string): boolean {
    const now = new Date().toISOString();
    const res = this.db
      .prepare(
        `INSERT OR IGNORE INTO claimed_rewards (player_id, quest_id, reward_claim_token, claimed_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(playerId, questId, rewardClaimToken, now);
    return Number(res.changes) > 0;
  }

  // ==================== GLOBAL MARKET (GTS) ====================

  listActiveMarketListings(): MarketListing[] {
    const rows = this.db
      .prepare(
        `SELECT id, seller_id, seller_name, pokemon_json, price_pokedollars, created_at
         FROM market_listings WHERE active = 1 ORDER BY created_at DESC`,
      )
      .all();
    return rows.map((row) => ({
      id: String(row.id),
      seller_id: String(row.seller_id),
      seller_name: String(row.seller_name),
      pokemon: JSON.parse(String(row.pokemon_json)) as PokemonInstance,
      price_pokedollars: Number(row.price_pokedollars),
      created_at: String(row.created_at),
    }));
  }

  getMarketListingById(listingId: string): (MarketListing & { active: boolean }) | null {
    const row = this.db
      .prepare(
        `SELECT id, seller_id, seller_name, pokemon_json, price_pokedollars, active, created_at
         FROM market_listings WHERE id = ?`,
      )
      .get(listingId);
    if (!row) return null;
    return {
      id: String(row.id),
      seller_id: String(row.seller_id),
      seller_name: String(row.seller_name),
      pokemon: JSON.parse(String(row.pokemon_json)) as PokemonInstance,
      price_pokedollars: Number(row.price_pokedollars),
      active: Number(row.active) === 1,
      created_at: String(row.created_at),
    };
  }

  createMarketListing(
    sellerId: string,
    sellerName: string,
    pokemon: PokemonInstance,
    pricePokedollars: number,
  ): MarketListing {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO market_listings (id, seller_id, seller_name, pokemon_json, price_pokedollars, active, created_at)
         VALUES (?, ?, ?, ?, ?, 1, ?)`,
      )
      .run(id, sellerId, sellerName, JSON.stringify(pokemon), pricePokedollars, createdAt);
    return {
      id,
      seller_id: sellerId,
      seller_name: sellerName,
      pokemon,
      price_pokedollars: pricePokedollars,
      created_at: createdAt,
    };
  }

  markMarketListingSold(listingId: string): boolean {
    const res = this.db
      .prepare('UPDATE market_listings SET active = 0 WHERE id = ? AND active = 1')
      .run(listingId);
    return Number(res.changes) > 0;
  }

  // ==================== GUILDS ====================

  listGuilds(): GuildInfo[] {
    const rows = this.db
      .prepare(
        `SELECT id, name, tag, leader_id, gym_type, members_json, points, controls_gym
         FROM guilds ORDER BY points DESC, created_at ASC`,
      )
      .all();
    return rows.map((row) => ({
      id: String(row.id),
      name: String(row.name),
      tag: String(row.tag),
      leader_id: String(row.leader_id),
      gym_type: String(row.gym_type) as PokemonType,
      members: JSON.parse(String(row.members_json)) as GuildInfo['members'],
      points: Number(row.points),
      controls_gym: Number(row.controls_gym) === 1,
    }));
  }

  getGuildById(guildId: string): GuildInfo | null {
    const row = this.db
      .prepare(
        `SELECT id, name, tag, leader_id, gym_type, members_json, points, controls_gym
         FROM guilds WHERE id = ?`,
      )
      .get(guildId);
    if (!row) return null;
    return {
      id: String(row.id),
      name: String(row.name),
      tag: String(row.tag),
      leader_id: String(row.leader_id),
      gym_type: String(row.gym_type) as PokemonType,
      members: JSON.parse(String(row.members_json)) as GuildInfo['members'],
      points: Number(row.points),
      controls_gym: Number(row.controls_gym) === 1,
    };
  }

  getGuildByName(name: string): GuildInfo | null {
    const row = this.db
      .prepare(
        `SELECT id, name, tag, leader_id, gym_type, members_json, points, controls_gym
         FROM guilds WHERE LOWER(name) = LOWER(?)`,
      )
      .get(name);
    if (!row) return null;
    return {
      id: String(row.id),
      name: String(row.name),
      tag: String(row.tag),
      leader_id: String(row.leader_id),
      gym_type: String(row.gym_type) as PokemonType,
      members: JSON.parse(String(row.members_json)) as GuildInfo['members'],
      points: Number(row.points),
      controls_gym: Number(row.controls_gym) === 1,
    };
  }

  createGuild(
    name: string,
    tag: string,
    leaderId: string,
    leaderDisplayName: string,
    gymType: PokemonType,
  ): GuildInfo {
    const id = crypto.randomUUID();
    const now = new Date().toISOString();
    const members: GuildInfo['members'] = [
      { id: leaderId, display_name: leaderDisplayName, role: 'LEADER' },
    ];
    this.db
      .prepare(
        `INSERT INTO guilds (id, name, tag, leader_id, gym_type, members_json, points, controls_gym, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 0, 0, ?)`,
      )
      .run(id, name, tag, leaderId, gymType, JSON.stringify(members), now);

    return {
      id,
      name,
      tag,
      leader_id: leaderId,
      gym_type: gymType,
      members,
      points: 0,
      controls_gym: false,
    };
  }

  updateGuild(guild: GuildInfo): void {
    this.db
      .prepare(
        `UPDATE guilds SET members_json = ?, points = ?, controls_gym = ? WHERE id = ?`,
      )
      .run(JSON.stringify(guild.members), guild.points, guild.controls_gym ? 1 : 0, guild.id);
  }

  // ==================== AUDIT LOGS ====================

  logAudit(playerId: string | null, action: string, payload: Record<string, unknown>): void {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO audit_logs (player_id, action, payload_json, created_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(playerId, action, JSON.stringify(payload), now);
  }

  close(): void {
    this.db.close();
  }
}
