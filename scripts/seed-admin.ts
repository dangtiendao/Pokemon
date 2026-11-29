import crypto from 'node:crypto';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  BFS_LIST,
  COSMETICS_LIST,
  HELD_ITEMS_LIST,
  OUTFIT_SETS_BY_ID,
  OUTFIT_SETS_LIST,
  POKEBALLS_LIST,
  POKEMON_LIST,
  POKEMON_TYPES_18,
  QUESTS_LIST,
  REGION_IDS_ALL,
  RELICS_LIST,
  SHOP_CATALOG,
  SPECIAL_OUTFITS_LIST,
  TMS_LIST,
  TUTOR_SCROLLS_LIST,
  ZONES_BY_ID,
  Z_CRYSTALS_LIST,
  type OutfitSlot,
  type OutfitTier,
  type PokemonType,
} from '@pokemon/game-data';
import {
  createDefaultProfile,
  createPokemonInstance,
  SeededRng,
  type PlayerProfile,
  type PokemonInstance,
  type QuestProgressState,
} from '@pokemon/shared';
import { GameDatabase } from '../apps/server/src/db.ts';

const require = createRequire(import.meta.url);
const { DatabaseSync } = require('node:sqlite') as typeof import('node:sqlite');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function addUnique<T>(arr: T[], value: T): void {
  if (!arr.includes(value)) arr.push(value);
}

function buildAdminParty(otName: string): { party: PokemonInstance[]; pcBox: PokemonInstance[] } {
  const now = new Date().toISOString();
  const perfectIvs = { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 };

  const partySpecs = [
    {
      speciesId: 6, // Charizard (Mega X/Y + G-Max)
      level: 100,
      nature: 'Timid' as const,
      isShiny: true,
      isAlpha: true,
      gmaxFactor: true,
      teraType: 'fire' as PokemonType,
      heldItemId: 'life-orb',
      cosmeticId: 'COS-FIR-01',
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      moves: ['flamethrower', 'air-slash', 'dragon-pulse', 'solar-beam'],
    },
    {
      speciesId: 150, // Mewtwo (Mega X/Y)
      level: 100,
      nature: 'Timid' as const,
      isShiny: true,
      isAlpha: true,
      gmaxFactor: false,
      teraType: 'psychic' as PokemonType,
      heldItemId: 'choice-specs',
      cosmeticId: 'COS-PSY-01',
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      moves: ['psystrike', 'aura-sphere', 'ice-beam', 'shadow-ball'],
    },
    {
      speciesId: 384, // Rayquaza (Mega)
      level: 100,
      nature: 'Jolly' as const,
      isShiny: true,
      isAlpha: true,
      gmaxFactor: false,
      teraType: 'dragon' as PokemonType,
      heldItemId: 'choice-band',
      cosmeticId: 'COS-DRA-01',
      evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
      moves: ['dragon-ascent', 'outrage', 'earthquake', 'extreme-speed'],
    },
    {
      speciesId: 94, // Gengar (Mega + G-Max)
      level: 100,
      nature: 'Timid' as const,
      isShiny: true,
      isAlpha: false,
      gmaxFactor: true,
      teraType: 'ghost' as PokemonType,
      heldItemId: 'focus-sash',
      cosmeticId: 'COS-GHO-01',
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      moves: ['shadow-ball', 'sludge-bomb', 'focus-blast', 'thunderbolt'],
    },
    {
      speciesId: 448, // Lucario (Mega)
      level: 100,
      nature: 'Adamant' as const,
      isShiny: false,
      isAlpha: true,
      gmaxFactor: false,
      teraType: 'fighting' as PokemonType,
      heldItemId: 'expert-belt',
      cosmeticId: 'COS-FIG-01',
      evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
      moves: ['close-combat', 'meteor-mash', 'bullet-punch', 'earthquake'],
    },
    {
      speciesId: 25, // Pikachu (G-Max)
      level: 100,
      nature: 'Timid' as const,
      isShiny: true,
      isAlpha: false,
      gmaxFactor: true,
      teraType: 'electric' as PokemonType,
      heldItemId: 'light-ball',
      cosmeticId: 'COS-ELE-01',
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
      moves: ['thunderbolt', 'surf', 'volt-switch', 'grass-knot'],
    },
  ];

  const boxSpecs = [
    {
      speciesId: 132, // Ditto (6IV Breeder)
      level: 100,
      nature: 'Hardy' as const,
      isShiny: true,
      isAlpha: false,
      gmaxFactor: false,
      teraType: 'normal' as PokemonType,
      heldItemId: 'destiny-knot',
      cosmeticId: null,
      evs: { hp: 252, atk: 0, def: 252, spa: 0, spd: 4, spe: 0 },
    },
    {
      speciesId: 133, // Eevee (G-Max / Evolution test)
      level: 50,
      nature: 'Timid' as const,
      isShiny: true,
      isAlpha: false,
      gmaxFactor: true,
      teraType: 'normal' as PokemonType,
      heldItemId: null,
      cosmeticId: null,
      evs: { hp: 0, atk: 0, def: 0, spa: 0, spd: 0, spe: 0 },
    },
    {
      speciesId: 149, // Dragonite
      level: 100,
      nature: 'Adamant' as const,
      isShiny: true,
      isAlpha: true,
      gmaxFactor: false,
      teraType: 'dragon' as PokemonType,
      heldItemId: 'leftovers',
      cosmeticId: null,
      evs: { hp: 4, atk: 252, def: 0, spa: 0, spd: 0, spe: 252 },
    },
    {
      speciesId: 493, // Arceus
      level: 100,
      nature: 'Modest' as const,
      isShiny: true,
      isAlpha: true,
      gmaxFactor: false,
      teraType: 'normal' as PokemonType,
      heldItemId: 'leftovers',
      cosmeticId: null,
      evs: { hp: 4, atk: 0, def: 0, spa: 252, spd: 0, spe: 252 },
    },
  ];

  const party = partySpecs.map((spec, idx) =>
    createPokemonInstance({
      speciesId: spec.speciesId,
      level: spec.level,
      rng: new SeededRng(1000 + idx),
      uid: `admin_party_${spec.speciesId}_${idx + 1}`,
      ivs: perfectIvs,
      evs: spec.evs,
      nature: spec.nature,
      isHiddenAbility: true,
      isShiny: spec.isShiny,
      isAlpha: spec.isAlpha,
      gmaxFactor: spec.gmaxFactor,
      teraType: spec.teraType,
      moves: spec.moves,
      heldItemId: spec.heldItemId,
      cosmeticId: spec.cosmeticId,
      pokeballId: 'master-ball',
      caughtZone: 'pallet_town',
      caughtAt: now,
      otName,
      friendship: 255,
    }),
  );

  const pcBox = boxSpecs.map((spec, idx) =>
    createPokemonInstance({
      speciesId: spec.speciesId,
      level: spec.level,
      rng: new SeededRng(2000 + idx),
      uid: `admin_box_${spec.speciesId}_${idx + 1}`,
      ivs: perfectIvs,
      evs: spec.evs,
      nature: spec.nature,
      isHiddenAbility: true,
      isShiny: spec.isShiny,
      isAlpha: spec.isAlpha,
      gmaxFactor: spec.gmaxFactor,
      teraType: spec.teraType,
      heldItemId: spec.heldItemId,
      cosmeticId: spec.cosmeticId,
      pokeballId: 'master-ball',
      caughtZone: 'pallet_town',
      caughtAt: now,
      otName,
      friendship: 255,
    }),
  );

  return { party, pcBox };
}

function buildAdminProfile(id: string, username: string, displayName: string): {
  profile: PlayerProfile;
  claimedQuests: Array<{ questId: string; claimToken: string }>;
} {
  const profile = createDefaultProfile(id, username, displayName);
  const startZone = ZONES_BY_ID['pallet_town'];

  profile.starter_choice = 'charmander';
  profile.zone_id = startZone?.id ?? 'pallet_town';
  profile.channel = 1;
  profile.x = startZone?.spawn_x ?? 10;
  profile.y = startZone?.spawn_y ?? 10;
  profile.facing = 'down';

  profile.pokedollars = 99_999_999;
  profile.bp = 999_999;
  profile.raid_emblems = 99_999;
  profile.pity_raid_counter = 0;

  // All 8 Buddy Field Skills (Cut, Flash, Rock Smash, Fly, Surf, Strength, Waterfall, Dive)
  profile.unlocked_bfs = BFS_LIST.map((b) => b.id);

  // All 100 TMs + 50 Move Tutor Scrolls
  profile.unlocked_tms = TMS_LIST.map((t) => t.code);
  profile.unlocked_tutors = TUTOR_SCROLLS_LIST.map((t) => t.code);

  // All 11 regions / 9 mainline regions
  profile.unlocked_regions = [...REGION_IDS_ALL];

  // All 4 Battle Gimmicks unlocked
  profile.has_mega_ring = true;
  profile.has_z_ring = true;
  profile.has_dynamax_band = true;
  profile.has_tera_orb = true;

  // Tera Shards (999 of each of the 18 types)
  const teraShards: Partial<Record<PokemonType, number>> = {};
  for (const t of POKEMON_TYPES_18) {
    teraShards[t] = 999;
  }
  profile.tera_shards = teraShards;

  // All Badges & Key Items (including all 18 Z-Crystals)
  const badges: string[] = [];
  const keyItems: string[] = [
    'pokedex',
    'running-shoes',
    'oaks-parcel',
    'gold-teeth',
    'catching-charm',
    'mega-ring',
    'z-ring',
    'dynamax-band',
    'tera-orb',
  ];
  for (const z of Z_CRYSTALS_LIST) {
    addUnique(keyItems, z.id);
  }

  const quests: Record<string, QuestProgressState> = {};
  const claimedQuests: Array<{ questId: string; claimToken: string }> = [];

  for (const q of QUESTS_LIST) {
    if (q.rewards.badge) addUnique(badges, q.rewards.badge);
    if (q.rewards.key_item) addUnique(keyItems, q.rewards.key_item);
    if (q.rewards.z_crystal) addUnique(keyItems, q.rewards.z_crystal);

    const progress: Record<string, number> = {};
    for (const obj of q.objectives) {
      progress[obj.id] = obj.count;
    }

    if (q.category === 'WORLD_EVENT') {
      quests[q.id] = {
        quest_id: q.id,
        status: 'AVAILABLE',
        progress: {},
      };
    } else {
      const claimToken = `admin_seed_${q.id}`;
      quests[q.id] = {
        quest_id: q.id,
        status: 'CLAIMED',
        progress,
        reward_claim_token: claimToken,
      };
      claimedQuests.push({ questId: q.id, claimToken });
    }
  }

  profile.badges = badges;
  profile.key_items = keyItems;
  profile.quests = quests;

  // Wardrobe: All 18 Outfit Sets at Tier IV, all 6 Special Outfits, all 18 Cosmetics
  const unlockedSets: Record<string, OutfitTier> = {};
  for (const setDef of OUTFIT_SETS_LIST) {
    unlockedSets[setDef.id] = 4;
  }
  const dragonSet = OUTFIT_SETS_BY_ID['outfit-dragon'] ?? OUTFIT_SETS_LIST[0];
  const equipped: Record<OutfitSlot, string | null> = {
    HEAD: null,
    BODY: null,
    LEGS_BOOTS: null,
    ACCESSORY_CLOAK: null,
  };
  if (dragonSet) {
    for (const piece of dragonSet.pieces) {
      equipped[piece.slot] = piece.id;
    }
  }

  profile.wardrobe = {
    equipped,
    transmog: {
      HEAD: null,
      BODY: null,
      LEGS_BOOTS: null,
      ACCESSORY_CLOAK: null,
    },
    unlocked_sets: unlockedSets,
    unlocked_special: SPECIAL_OUTFITS_LIST.map((s) => s.id),
    unlocked_cosmetics: COSMETICS_LIST.map((c) => c.id),
  };

  // Inventory: all Pokeballs, Shop items (medicine, stones, materials), Relics, Held items
  const inventory: Record<string, number> = {};
  for (const ball of POKEBALLS_LIST) {
    inventory[ball.id] = 999;
  }
  for (const item of SHOP_CATALOG) {
    if (item.category === 'tm' || item.category === 'cosmetic') continue;
    inventory[item.item_id] = Math.max(inventory[item.item_id] ?? 0, 99);
  }
  for (const relic of RELICS_LIST) {
    inventory[relic.id] = Math.max(inventory[relic.id] ?? 0, 5);
  }
  for (const held of HELD_ITEMS_LIST) {
    inventory[held.id] = Math.max(inventory[held.id] ?? 0, 10);
  }
  inventory['pity-voucher'] = 99;
  inventory['destiny-knot'] = 5;
  inventory['oval-stone'] = 10;
  inventory['linking-cord'] = 99;
  profile.inventory = inventory;

  // Full 1,025 National Pokedex Seen & Caught
  const allSpeciesIds = POKEMON_LIST.map((p) => p.id);
  profile.pokedex_seen = [...allSpeciesIds];
  profile.pokedex_caught = [...allSpeciesIds];

  // Endgame Lv.100 Party & Utility PC Box
  const { party, pcBox } = buildAdminParty(displayName);
  profile.party = party;
  profile.pc_box = pcBox;
  profile.partner_uid = party[0]?.uid ?? null;

  profile.pvp_elo = 2000;
  profile.battle_tower_streak = 50;

  return { profile, claimedQuests };
}

function main(): void {
  const username = (process.env.ADMIN_USER ?? process.argv[2] ?? 'admin').trim().toLowerCase();
  const password = process.env.ADMIN_PASS ?? process.argv[3] ?? 'admin123';
  const displayName = (process.env.ADMIN_DISPLAY ?? process.argv[4] ?? 'Admin GM').trim();
  const dbPath = path.resolve(
    process.env.DB_PATH ?? path.join(ROOT_DIR, 'apps/server/data/pokemon_mmo.sqlite'),
  );

  // Ensure schema is initialized via GameDatabase
  const initDb = new GameDatabase(dbPath);
  initDb.close();

  const rawDb = new DatabaseSync(dbPath);
  rawDb.exec('PRAGMA journal_mode = WAL;');
  rawDb.exec('PRAGMA foreign_keys = ON;');

  const now = new Date().toISOString();
  const existing = rawDb
    .prepare('SELECT id FROM accounts WHERE username = ?')
    .get(username) as { id: string } | undefined;

  const accountId = existing?.id ?? crypto.randomUUID();
  const token = `pkm_${crypto.randomBytes(24).toString('hex')}`;
  const passwordHash = hashPassword(password);
  const { profile, claimedQuests } = buildAdminProfile(accountId, username, displayName);

  rawDb.exec('BEGIN IMMEDIATE');
  try {
    if (existing) {
      rawDb
        .prepare(
          `UPDATE accounts
           SET password_hash = ?, display_name = ?, token = ?, profile_json = ?, updated_at = ?
           WHERE id = ?`,
        )
        .run(passwordHash, displayName, token, JSON.stringify(profile), now, accountId);
    } else {
      rawDb
        .prepare(
          `INSERT INTO accounts (id, username, password_hash, display_name, token, profile_json, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          accountId,
          username,
          passwordHash,
          displayName,
          token,
          JSON.stringify(profile),
          now,
          now,
        );
    }

    const insertClaimed = rawDb.prepare(
      `INSERT OR IGNORE INTO claimed_rewards (player_id, quest_id, reward_claim_token, claimed_at)
       VALUES (?, ?, ?, ?)`,
    );
    for (const cq of claimedQuests) {
      insertClaimed.run(accountId, cq.questId, cq.claimToken, now);
    }

    rawDb
      .prepare(
        `INSERT INTO audit_logs (player_id, action, payload_json, created_at)
         VALUES (?, ?, ?, ?)`,
      )
      .run(
        accountId,
        'ADMIN_SEED',
        JSON.stringify({
          username,
          zones_total: Object.keys(ZONES_BY_ID).length,
          badges_count: profile.badges.length,
          bfs_count: profile.unlocked_bfs.length,
          tms_count: profile.unlocked_tms.length,
          tutors_count: profile.unlocked_tutors.length,
          pokedex_count: profile.pokedex_caught.length,
        }),
        now,
      );

    rawDb.exec('COMMIT');
  } catch (err) {
    rawDb.exec('ROLLBACK');
    throw err;
  } finally {
    rawDb.close();
  }

  console.log('Seeded Admin account successfully:');
  console.log(`  DB:           ${dbPath}`);
  console.log(`  Username:     ${username}`);
  console.log(`  Password:     ${password}`);
  console.log(`  Display Name: ${displayName}`);
  console.log(`  Regions:      ${profile.unlocked_regions?.length ?? 0} (${Object.keys(ZONES_BY_ID).length} zones flyable)`);
  console.log(`  BFS:          ${profile.unlocked_bfs.length}/8`);
  console.log(`  Badges:       ${profile.badges.length}`);
  console.log(`  TMs / Tutors: ${profile.unlocked_tms.length} TMs / ${profile.unlocked_tutors.length} Tutors`);
  console.log(`  Gimmicks:     Mega=${profile.has_mega_ring}, Z=${profile.has_z_ring}, DMax=${profile.has_dynamax_band}, Tera=${profile.has_tera_orb}`);
  console.log(`  Outfits:      ${Object.keys(profile.wardrobe.unlocked_sets).length} Sets (Tier IV), ${profile.wardrobe.unlocked_special.length} Special, ${profile.wardrobe.unlocked_cosmetics.length} Cosmetics`);
  console.log(`  Pokedex:      ${profile.pokedex_caught.length} caught`);
}

main();
