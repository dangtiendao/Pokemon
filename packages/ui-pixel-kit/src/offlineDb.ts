import {
  createDefaultProfile,
  createPokemonInstance,
  type GuildInfo,
  type IGameDatabase,
  type MarketListing,
  type PlayerProfile,
  type PokemonInstance,
} from '@pokemon/shared';
import type { PokemonType } from '@pokemon/game-data';
import { getExternalSaveMirror } from './offlinePersistence';
import {
  decryptSaveBundle,
  encryptSaveBundle,
  type OfflineSaveBundle,
} from './offlineSaveCrypto';

export const OFFLINE_PLAYER_ID = 'offline_primary';
const IDB_NAME = 'pokemon_offline_db';
const IDB_VERSION = 1;
const IDB_STORE = 'saves';
const IDB_KEY = 'primary_v1';

function cloneJson<T>(val: T): T {
  return JSON.parse(JSON.stringify(val)) as T;
}

function seedAiMarketListings(): Array<MarketListing & { active: boolean }> {
  const samples: Array<{ seller: string; speciesId: number; level: number; price: number; shiny?: boolean }> = [
    { seller: 'Bot_Brock', speciesId: 95, level: 18, price: 4500 },
    { seller: 'Bot_Misty', speciesId: 121, level: 24, price: 7800 },
    { seller: 'Bot_Erika', speciesId: 45, level: 28, price: 8200 },
    { seller: 'Bot_Sabrina', speciesId: 65, level: 36, price: 14500 },
    { seller: 'Bot_Lance', speciesId: 149, level: 55, price: 32000, shiny: true },
  ];
  const now = new Date().toISOString();
  return samples.map((s, idx) => {
    const mon = createPokemonInstance({
      speciesId: s.speciesId,
      level: s.level,
      isShiny: Boolean(s.shiny),
      caughtZone: 'offline_gts_ai',
      otName: s.seller,
      uid: `ai_gts_${idx + 1}`,
    });
    return {
      id: `ai_listing_${idx + 1}`,
      seller_id: `ai_seller_${idx + 1}`,
      seller_name: s.seller,
      pokemon: mon,
      price_pokedollars: s.price,
      created_at: now,
      active: true,
    };
  });
}

function seedAiGuilds(): GuildInfo[] {
  return [
    {
      id: 'ai_guild_kanto',
      name: 'Kanto Champions',
      tag: 'KNT',
      leader_id: 'npc_lance',
      gym_type: 'dragon',
      members: [
        { id: 'npc_lance', display_name: 'Lance (AI)', role: 'LEADER' },
        { id: 'npc_lorelei', display_name: 'Lorelei (AI)', role: 'OFFICER' },
      ],
      points: 2400,
      controls_gym: true,
    },
    {
      id: 'ai_guild_crimson',
      name: 'Hỏa Long Hội',
      tag: 'FIRE',
      leader_id: 'npc_blaine',
      gym_type: 'fire',
      members: [{ id: 'npc_blaine', display_name: 'Blaine (AI)', role: 'LEADER' }],
      points: 1650,
      controls_gym: false,
    },
    {
      id: 'ai_guild_azure',
      name: 'Thủy Triều Xanh',
      tag: 'H2O',
      leader_id: 'npc_misty',
      gym_type: 'water',
      members: [{ id: 'npc_misty', display_name: 'Misty (AI)', role: 'LEADER' }],
      points: 1420,
      controls_gym: false,
    },
  ];
}

function createInitialBundle(displayName = 'Huấn Luyện Viên'): OfflineSaveBundle {
  return {
    version: 1,
    savedAt: new Date().toISOString(),
    profile: createDefaultProfile(OFFLINE_PLAYER_ID, 'offline_trainer', displayName),
    claimedRewards: [],
    marketListings: seedAiMarketListings(),
    guilds: seedAiGuilds(),
  };
}

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, IDB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function readFromIdb(): Promise<OfflineSaveBundle | null> {
  const db = await openIdb();
  if (!db) return null;
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        const val = req.result as OfflineSaveBundle | undefined;
        resolve(val && val.profile ? val : null);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

async function writeToIdb(bundle: OfflineSaveBundle): Promise<void> {
  const db = await openIdb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(bundle, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export class OfflineGameDatabase implements IGameDatabase {
  private bundle: OfflineSaveBundle;
  private initialized = false;
  private persistTimer: ReturnType<typeof setTimeout> | null = null;
  private lastWritePromise: Promise<void> = Promise.resolve();

  constructor(initialBundle?: OfflineSaveBundle) {
    this.bundle = initialBundle ? cloneJson(initialBundle) : createInitialBundle();
  }

  public async init(): Promise<{ restoredFromMirror: boolean }> {
    if (this.initialized) {
      return { restoredFromMirror: false };
    }

    let restoredFromMirror = false;
    const idbData = await readFromIdb();
    if (idbData) {
      this.bundle = idbData;
    } else {
      const mirror = getExternalSaveMirror();
      if (mirror) {
        try {
          const raw = await mirror.readSave();
          if (raw && raw.length > 0) {
            const decrypted = await decryptSaveBundle(raw);
            this.bundle = decrypted;
            await writeToIdb(this.bundle);
            restoredFromMirror = true;
          }
        } catch {
          // Ignore corrupt or missing mirror save; start fresh
        }
      }
      if (!restoredFromMirror) {
        await writeToIdb(this.bundle);
      }
    }

    this.initialized = true;
    return { restoredFromMirror };
  }

  private schedulePersist(): void {
    this.bundle.savedAt = new Date().toISOString();
    const snapshot = cloneJson(this.bundle);
    this.lastWritePromise = writeToIdb(snapshot);

    if (this.persistTimer) {
      clearTimeout(this.persistTimer);
    }
    this.persistTimer = setTimeout(() => {
      this.persistTimer = null;
      void this.flushMirror(snapshot);
    }, 250);
  }

  private async flushMirror(snapshot: OfflineSaveBundle): Promise<void> {
    const mirror = getExternalSaveMirror();
    if (!mirror) return;
    try {
      const encrypted = await encryptSaveBundle(snapshot);
      await mirror.writeSave(encrypted);
    } catch {
      // Non-fatal: IndexedDB still holds the latest save
    }
  }

  public async flushNow(): Promise<void> {
    if (this.persistTimer) {
      clearTimeout(this.persistTimer);
      this.persistTimer = null;
    }
    const snapshot = cloneJson(this.bundle);
    await Promise.all([writeToIdb(snapshot), this.flushMirror(snapshot), this.lastWritePromise]);
  }

  public async exportEncryptedSave(): Promise<Uint8Array> {
    this.bundle.savedAt = new Date().toISOString();
    return encryptSaveBundle(cloneJson(this.bundle));
  }

  public async importEncryptedSave(bytes: Uint8Array): Promise<PlayerProfile> {
    const decoded = await decryptSaveBundle(bytes);
    decoded.profile.id = OFFLINE_PLAYER_ID;
    this.bundle = decoded;
    this.initialized = true;
    await this.flushNow();
    return cloneJson(this.bundle.profile);
  }

  public async resetSave(displayName = 'Huấn Luyện Viên'): Promise<PlayerProfile> {
    this.bundle = createInitialBundle(displayName);
    this.initialized = true;
    await this.flushNow();
    return cloneJson(this.bundle.profile);
  }

  // ==================== IGameDatabase ====================

  runInTransaction<T>(fn: () => T): T {
    const backup = cloneJson(this.bundle);
    try {
      const res = fn();
      this.schedulePersist();
      return res;
    } catch (err) {
      this.bundle = backup;
      throw err;
    }
  }

  getProfileById(playerId: string): PlayerProfile | null {
    if (playerId !== this.bundle.profile.id) return null;
    return cloneJson(this.bundle.profile);
  }

  saveProfile(profile: PlayerProfile): void {
    this.bundle.profile = cloneJson(profile);
    this.schedulePersist();
  }

  hasClaimedReward(playerId: string, questId: string, rewardClaimToken: string): boolean {
    const key = `${playerId}::${questId}::${rewardClaimToken}`;
    return this.bundle.claimedRewards.includes(key);
  }

  recordClaimedReward(playerId: string, questId: string, rewardClaimToken: string): boolean {
    const key = `${playerId}::${questId}::${rewardClaimToken}`;
    if (this.bundle.claimedRewards.includes(key)) {
      return false;
    }
    this.bundle.claimedRewards.push(key);
    this.schedulePersist();
    return true;
  }

  listActiveMarketListings(): MarketListing[] {
    return this.bundle.marketListings
      .filter((l) => l.active)
      .map(({ active: _active, ...rest }) => cloneJson(rest));
  }

  getMarketListingById(listingId: string): (MarketListing & { active: boolean }) | null {
    const found = this.bundle.marketListings.find((l) => l.id === listingId);
    return found ? cloneJson(found) : null;
  }

  createMarketListing(
    sellerId: string,
    sellerName: string,
    pokemon: PokemonInstance,
    pricePokedollars: number,
  ): MarketListing {
    const entry: MarketListing & { active: boolean } = {
      id: `mkt_${globalThis.crypto.randomUUID().slice(0, 12)}`,
      seller_id: sellerId,
      seller_name: sellerName,
      pokemon: cloneJson(pokemon),
      price_pokedollars: pricePokedollars,
      created_at: new Date().toISOString(),
      active: true,
    };
    this.bundle.marketListings.unshift(entry);
    this.schedulePersist();
    const { active: _active, ...listing } = entry;
    return cloneJson(listing);
  }

  markMarketListingSold(listingId: string): boolean {
    const found = this.bundle.marketListings.find((l) => l.id === listingId && l.active);
    if (!found) return false;
    found.active = false;
    this.schedulePersist();
    return true;
  }

  listGuilds(): GuildInfo[] {
    return cloneJson(this.bundle.guilds).sort((a, b) => b.points - a.points);
  }

  getGuildById(guildId: string): GuildInfo | null {
    const found = this.bundle.guilds.find((g) => g.id === guildId);
    return found ? cloneJson(found) : null;
  }

  getGuildByName(name: string): GuildInfo | null {
    const lower = name.trim().toLowerCase();
    const found = this.bundle.guilds.find((g) => g.name.toLowerCase() === lower);
    return found ? cloneJson(found) : null;
  }

  createGuild(
    name: string,
    tag: string,
    leaderId: string,
    leaderDisplayName: string,
    gymType: PokemonType,
  ): GuildInfo {
    const guild: GuildInfo = {
      id: `gld_${globalThis.crypto.randomUUID().slice(0, 10)}`,
      name,
      tag,
      leader_id: leaderId,
      gym_type: gymType,
      members: [{ id: leaderId, display_name: leaderDisplayName, role: 'LEADER' }],
      points: 0,
      controls_gym: false,
    };
    this.bundle.guilds.push(guild);
    this.schedulePersist();
    return cloneJson(guild);
  }

  updateGuild(guild: GuildInfo): void {
    const idx = this.bundle.guilds.findIndex((g) => g.id === guild.id);
    if (idx >= 0) {
      this.bundle.guilds[idx] = cloneJson(guild);
      this.schedulePersist();
    }
  }

  logAudit(_playerId: string | null, _action: string, _payload: Record<string, unknown>): void {
    // No-op in offline mode to keep save footprint compact
  }
}
