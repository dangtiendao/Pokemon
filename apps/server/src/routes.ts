import { ZONES_LIST, type OutfitSlot, type PokemonType } from '@pokemon/game-data';
import {
  claimDailyLogin,
  claimDailyMission,
  ensureDailyState,
  getWorldClock,
  openWorldChest,
  type BattleAction,
  type PlayerProfile,
} from '@pokemon/shared';
import type { FastifyInstance, FastifyRequest } from 'fastify';
import { ZodError, z } from 'zod';
import type { BattleService } from './battleService';
import type { GameDatabase } from './db';
import type { EconomyService } from './economyService';
import { HttpError, notFound, unauthorized } from './errors';
import type { QuestService } from './questService';
import type { WorldServer } from './worldServer';

export interface RouteDeps {
  db: GameDatabase;
  questService: QuestService;
  battleService: BattleService;
  economyService: EconomyService;
  worldServer: WorldServer;
}

const registerSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
  display_name: z.string().min(1),
});

const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

const guestSchema = z
  .object({
    display_name: z.string().optional(),
  })
  .optional()
  .default({});

const starterSchema = z.object({
  starter: z.enum(['bulbasaur', 'charmander', 'squirtle']),
});

const partyReorderSchema = z.object({
  party_uids: z.array(z.string()),
  box_uids: z.array(z.string()),
  partner_uid: z.string().nullable(),
});

const equipPokemonSchema = z.object({
  pokemon_uid: z.string().min(1),
  held_item_id: z.string().nullable().optional(),
  cosmetic_id: z.string().nullable().optional(),
});

const learnMoveSchema = z.object({
  pokemon_uid: z.string().min(1),
  source_type: z.enum(['tm', 'tutor']),
  code: z.string().min(1),
  replace_index: z.number().int().min(0).max(3),
});

const evolveSchema = z.object({
  pokemon_uid: z.string().min(1),
  item_id: z.string().min(1).optional(),
  roll_override: z.number().min(0).max(1).optional(),
});

const resolvePendingMoveSchema = z.object({
  pokemon_uid: z.string().min(1),
  move_name: z.string().min(1),
  replace_index: z.number().int().min(0).max(3).nullable(),
});

const relearnMoveSchema = z.object({
  pokemon_uid: z.string().min(1),
  move_name: z.string().min(1),
  replace_index: z.number().int().min(0).max(3),
});

const healSchema = z
  .object({
    item_id: z.string().min(1).optional(),
    pokemon_uid: z.string().min(1).optional(),
  })
  .optional()
  .default({});

const questAcceptSchema = z.object({
  quest_id: z.string().min(1),
});

const questClaimSchema = z.object({
  quest_id: z.string().min(1),
  reward_claim_token: z.string().min(1),
});

const wardrobeEquipSchema = z.object({
  slot: z.enum(['HEAD', 'BODY', 'LEGS_BOOTS', 'ACCESSORY_CLOAK']),
  piece_id: z.string().nullable(),
  is_transmog: z.boolean(),
});

const wardrobeCraftSchema = z.object({
  set_id: z.string().min(1),
});

const shopBuySchema = z.object({
  item_id: z.string().min(1),
  qty: z.number().int().min(1).max(99),
});

const marketListSchema = z.object({
  pokemon_uid: z.string().min(1),
  price_pokedollars: z.number().int().min(1),
});

const marketBuySchema = z.object({
  listing_id: z.string().min(1),
});

const npcTradeSchema = z.object({
  species_id: z.number().int().min(1),
  pokemon_uid: z.string().min(1),
});

const pvpStartSchema = z.object({
  mode: z.enum(['PVP_RANKED', 'PVP_DRAFT', 'PVP_CUSTOM', 'BATTLE_TOWER']),
  rental_relics: z.record(z.string()).optional(),
});

const raidStartSchema = z.object({
  event_id: z.string().min(1),
  mode: z.enum(['4P', '12P']),
});

const guildCreateSchema = z.object({
  name: z.string().min(1),
  tag: z.string().min(1),
  gym_type: z.string().min(1),
});

const guildIdSchema = z.object({
  guild_id: z.string().min(1),
});

const daycareUidSchema = z.object({
  pokemon_uid: z.string().min(1),
});

const worldFlySchema = z.object({
  target_zone: z.string().min(1),
});

const battleActionSchema = z.object({
  battle_id: z.string().min(1),
  action: z.discriminatedUnion('type', [
    z.object({
      type: z.literal('MOVE'),
      move_index: z.number().int().min(0).max(3),
      mega_evolve: z.boolean().optional(),
      z_move: z.boolean().optional(),
      dynamax: z.boolean().optional(),
      terastallize: z.boolean().optional(),
    }),
    z.object({
      type: z.literal('SWITCH'),
      pokemon_uid: z.string().min(1),
    }),
    z.object({
      type: z.literal('BALL'),
      ball_id: z.string().min(1),
    }),
    z.object({
      type: z.literal('ITEM'),
      item_id: z.string().min(1),
      target_uid: z.string().optional(),
    }),
    z.object({
      type: z.literal('RUN'),
    }),
  ]),
});

const npcInteractSchema = z.object({
  npc_id: z.string().min(1),
});

const dailyMissionClaimSchema = z.object({
  mission_id: z.string().min(1),
});

const worldChestSchema = z.object({
  zone_id: z.string().min(1).optional(),
  chest_id: z.string().min(1),
  kind: z.enum(['rare', 'supply']),
});

const wildEncounterSchema = z
  .object({
    shaking: z.boolean().optional(),
    target_species_id: z.number().int().positive().optional(),
  })
  .optional()
  .default({});

function extractBearerToken(req: FastifyRequest): string | null {
  const header = req.headers.authorization;
  if (!header) return null;
  const match = /^Bearer\s+(.+)$/i.exec(header.trim());
  return match ? match[1]!.trim() : null;
}

export function registerRoutes(app: FastifyInstance, deps: RouteDeps): void {
  const { db, questService, battleService, economyService, worldServer } = deps;

  // Global error handler — all REST errors return { error: string } with 400/401/404/409
  app.setErrorHandler((err, _req, reply) => {
    if (err instanceof HttpError) {
      return reply.status(err.statusCode).send({ error: err.message });
    }
    if (err instanceof ZodError) {
      const msg = err.issues.map((i) => `${i.path.join('.') || 'body'}: ${i.message}`).join('; ');
      return reply.status(400).send({ error: msg });
    }
    const status = (err as { statusCode?: number }).statusCode;
    const message = err instanceof Error ? err.message : String(err);
    if (status && status >= 400 && status < 500) {
      return reply.status(status).send({ error: message });
    }
    return reply.status(500).send({ error: message || 'Internal Server Error' });
  });

  function requireAuth(req: FastifyRequest): PlayerProfile {
    const token = extractBearerToken(req);
    if (!token) {
      throw unauthorized('Missing or malformed Authorization: Bearer <token> header.');
    }
    const account = db.getAccountByToken(token);
    if (!account) {
      throw unauthorized('Invalid or expired authentication token.');
    }
    return account.profile;
  }

  // 1. GET /health
  app.get('/health', async () => ({
    ok: true,
    players_online: worldServer.getOnlineCount(),
    zones_count: ZONES_LIST.length,
    world_clock: getWorldClock(),
  }));

  // 2. POST /api/auth/register
  app.post('/api/auth/register', async (req) => {
    const body = registerSchema.parse(req.body);
    const acc = db.register(body.username, body.password, body.display_name);
    return {
      token: acc.token,
      profile: acc.profile,
      world_clock: getWorldClock(),
    };
  });

  // 3. POST /api/auth/login
  app.post('/api/auth/login', async (req) => {
    const body = loginSchema.parse(req.body);
    const acc = db.login(body.username, body.password);
    return {
      token: acc.token,
      profile: acc.profile,
      world_clock: getWorldClock(),
    };
  });

  // 4. POST /api/auth/guest
  app.post('/api/auth/guest', async (req) => {
    const body = guestSchema.parse(req.body);
    const acc = db.createGuest(body.display_name);
    return {
      token: acc.token,
      profile: acc.profile,
      world_clock: getWorldClock(),
    };
  });

  // 5. GET /api/profile
  app.get('/api/profile', async (req) => {
    const profile = requireAuth(req);
    questService.syncAvailableQuests(profile, false);
    return {
      profile,
      world_clock: getWorldClock(),
    };
  });

  // 6. POST /api/starter/choose
  app.post('/api/starter/choose', async (req) => {
    const profile = requireAuth(req);
    const body = starterSchema.parse(req.body);
    const updated = economyService.chooseStarter(profile, body.starter);
    return { profile: updated };
  });

  // 7. POST /api/party/reorder
  app.post('/api/party/reorder', async (req) => {
    const profile = requireAuth(req);
    const body = partyReorderSchema.parse(req.body);
    const updated = economyService.reorderParty(
      profile,
      body.party_uids,
      body.box_uids,
      body.partner_uid,
    );
    return { profile: updated };
  });

  // 8. POST /api/pokemon/equip
  app.post('/api/pokemon/equip', async (req) => {
    const profile = requireAuth(req);
    const body = equipPokemonSchema.parse(req.body);
    const updated = economyService.equipPokemon(
      profile,
      body.pokemon_uid,
      body.held_item_id,
      body.cosmetic_id,
    );
    return { profile: updated };
  });

  // 9. POST /api/pokemon/learn-move
  app.post('/api/pokemon/learn-move', async (req) => {
    const profile = requireAuth(req);
    const body = learnMoveSchema.parse(req.body);
    const updated = economyService.learnMove(
      profile,
      body.pokemon_uid,
      body.source_type,
      body.code,
      body.replace_index,
    );
    return { profile: updated };
  });

  // 10. POST /api/pokemon/evolve
  app.post('/api/pokemon/evolve', async (req) => {
    const profile = requireAuth(req);
    const body = evolveSchema.parse(req.body);
    const rollOverride = process.env.NODE_ENV === 'test' || process.env.VITEST ? body.roll_override : undefined;
    return economyService.evolvePokemon(
      profile,
      body.pokemon_uid,
      body.item_id,
      getWorldClock(),
      rollOverride,
    );
  });

  // 10B. POST /api/pokemon/resolve-move
  app.post('/api/pokemon/resolve-move', async (req) => {
    const profile = requireAuth(req);
    const body = resolvePendingMoveSchema.parse(req.body);
    const updated = economyService.resolvePendingMoveLearn(
      profile,
      body.pokemon_uid,
      body.move_name,
      body.replace_index,
    );
    return { profile: updated };
  });

  // 10C. POST /api/pokemon/relearn-move
  app.post('/api/pokemon/relearn-move', async (req) => {
    const profile = requireAuth(req);
    const body = relearnMoveSchema.parse(req.body);
    const updated = economyService.relearnMove(
      profile,
      body.pokemon_uid,
      body.move_name,
      body.replace_index,
    );
    return { profile: updated };
  });

  // 11. POST /api/pokemon/heal
  app.post('/api/pokemon/heal', async (req) => {
    const profile = requireAuth(req);
    const body = healSchema.parse(req.body);
    const updated = economyService.healPokemon(profile, body.item_id, body.pokemon_uid);
    return { profile: updated };
  });

  // 12. POST /api/quests/accept
  app.post('/api/quests/accept', async (req) => {
    const profile = requireAuth(req);
    const body = questAcceptSchema.parse(req.body);
    const updated = questService.acceptQuest(profile, body.quest_id);
    return { profile: updated };
  });

  // 13. POST /api/quests/claim
  app.post('/api/quests/claim', async (req) => {
    const profile = requireAuth(req);
    const body = questClaimSchema.parse(req.body);
    const res = questService.claimQuestReward(profile, body.quest_id, body.reward_claim_token);
    return res.already_claimed
      ? { profile: res.profile, already_claimed: true }
      : { profile: res.profile };
  });

  // 14. POST /api/wardrobe/equip
  app.post('/api/wardrobe/equip', async (req) => {
    const profile = requireAuth(req);
    const body = wardrobeEquipSchema.parse(req.body);
    const updated = economyService.equipWardrobe(
      profile,
      body.slot as OutfitSlot,
      body.piece_id,
      body.is_transmog,
    );
    worldServer.notifyPlayerAppearanceChanged(updated);
    return { profile: updated };
  });

  // 15. POST /api/wardrobe/craft
  app.post('/api/wardrobe/craft', async (req) => {
    const profile = requireAuth(req);
    const body = wardrobeCraftSchema.parse(req.body);
    const res = economyService.craftWardrobe(profile, body.set_id);
    worldServer.notifyPlayerAppearanceChanged(res.profile);
    return res;
  });

  // 16. POST /api/shop/buy
  app.post('/api/shop/buy', async (req) => {
    const profile = requireAuth(req);
    const body = shopBuySchema.parse(req.body);
    const updated = economyService.buyShopItem(profile, body.item_id, body.qty);
    return { profile: updated };
  });

  // 17. GET /api/market
  app.get('/api/market', async () => ({
    listings: economyService.listMarket(),
  }));

  // 18. POST /api/market/list
  app.post('/api/market/list', async (req) => {
    const profile = requireAuth(req);
    const body = marketListSchema.parse(req.body);
    return economyService.createMarketListing(profile, body.pokemon_uid, body.price_pokedollars);
  });

  // 19. POST /api/market/buy
  app.post('/api/market/buy', async (req) => {
    const profile = requireAuth(req);
    const body = marketBuySchema.parse(req.body);
    const updated = economyService.buyMarketListing(profile, body.listing_id);
    return { profile: updated };
  });

  // 20. POST /api/trade/npc
  app.post('/api/trade/npc', async (req) => {
    const profile = requireAuth(req);
    const body = npcTradeSchema.parse(req.body);
    return economyService.npcTrade(profile, body.species_id, body.pokemon_uid);
  });

  // 21. GET /api/pvp/leaderboard
  app.get('/api/pvp/leaderboard', async () => ({
    leaderboard: db.getLeaderboard(50),
  }));

  // 22. POST /api/pvp/start
  app.post('/api/pvp/start', async (req) => {
    const profile = requireAuth(req);
    const body = pvpStartSchema.parse(req.body);
    const battle = battleService.startPvpBattle(
      profile,
      body.mode,
      body.rental_relics,
      getWorldClock(),
    );
    return { battle };
  });

  // 23. GET /api/raids
  app.get('/api/raids', async () => ({
    bosses: battleService.getRaidBosses(),
    active_lobbies: battleService.getActiveRaidLobbies(),
  }));

  // 24. POST /api/raids/start
  app.post('/api/raids/start', async (req) => {
    const profile = requireAuth(req);
    const body = raidStartSchema.parse(req.body);
    const battle = battleService.startRaidBattle(profile, body.event_id, body.mode, getWorldClock());
    return { battle };
  });

  // 25. GET /api/guilds
  app.get('/api/guilds', async () => ({
    guilds: economyService.listGuilds(),
  }));

  // 26. POST /api/guilds/create
  app.post('/api/guilds/create', async (req) => {
    const profile = requireAuth(req);
    const body = guildCreateSchema.parse(req.body);
    return economyService.createGuild(profile, body.name, body.tag, body.gym_type as PokemonType);
  });

  // 27. POST /api/guilds/join
  app.post('/api/guilds/join', async (req) => {
    const profile = requireAuth(req);
    const body = guildIdSchema.parse(req.body);
    return economyService.joinGuild(profile, body.guild_id);
  });

  // 28. POST /api/guilds/gym-challenge
  app.post('/api/guilds/gym-challenge', async (req) => {
    const profile = requireAuth(req);
    const body = guildIdSchema.parse(req.body);
    const guild = db.getGuildById(body.guild_id);
    if (!guild) {
      throw notFound(`Guild "${body.guild_id}" not found.`);
    }
    const battle = battleService.startGuildGymChallenge(profile, guild, getWorldClock());
    return { battle };
  });

  // 29. POST /api/daycare/deposit
  app.post('/api/daycare/deposit', async (req) => {
    const profile = requireAuth(req);
    const body = daycareUidSchema.parse(req.body);
    const updated = economyService.depositDaycare(profile, body.pokemon_uid);
    return { profile: updated };
  });

  // 30. POST /api/daycare/withdraw
  app.post('/api/daycare/withdraw', async (req) => {
    const profile = requireAuth(req);
    const body = daycareUidSchema.parse(req.body);
    const updated = economyService.withdrawDaycare(profile, body.pokemon_uid);
    return { profile: updated };
  });

  // 31. POST /api/daycare/breed
  app.post('/api/daycare/breed', async (req) => {
    const profile = requireAuth(req);
    return economyService.breedDaycare(profile);
  });

  // 32. POST /api/world/fly
  app.post('/api/world/fly', async (req) => {
    const profile = requireAuth(req);
    const body = worldFlySchema.parse(req.body);
    const oldChannel = profile.channel;
    const { profile: updated, oldZoneId } = economyService.flyToZone(profile, body.target_zone);
    worldServer.notifyPlayerZoneChanged(updated, oldZoneId, oldChannel);
    return { profile: updated };
  });

  // 33. POST /api/battle/action (HTTP fallback parallel to WS BATTLE_ACTION)
  app.post('/api/battle/action', async (req) => {
    const profile = requireAuth(req);
    const body = battleActionSchema.parse(req.body);
    return battleService.submitAction(
      profile,
      body.battle_id,
      body.action as BattleAction,
      getWorldClock(),
    );
  });

  // 34. POST /api/battle/wild (HTTP fallback parallel to WS TRIGGER_ENCOUNTER)
  app.post('/api/battle/wild', async (req) => {
    const profile = requireAuth(req);
    const body = wildEncounterSchema.parse(req.body ?? {});
    const battle = battleService.startWildBattle(profile, getWorldClock(), {
      shaking: body.shaking,
      targetSpeciesId: body.target_species_id,
    });
    return { battle };
  });

  // 35. POST /api/npc/interact
  app.post('/api/npc/interact', async (req) => {
    const profile = requireAuth(req);
    const body = npcInteractSchema.parse(req.body);
    return economyService.interactWithNpc(profile, body.npc_id, getWorldClock());
  });

  // 36. GET /api/daily — refresh daily missions & streak status
  app.get('/api/daily', async (req) => {
    const profile = requireAuth(req);
    ensureDailyState(profile);
    db.saveProfile(profile);
    return { profile };
  });

  // 37. POST /api/daily/login — claim 7-day login streak reward
  app.post('/api/daily/login', async (req) => {
    const profile = requireAuth(req);
    return claimDailyLogin(db, profile);
  });

  // 38. POST /api/daily/mission-claim — claim completed daily mission reward
  app.post('/api/daily/mission-claim', async (req) => {
    const profile = requireAuth(req);
    const body = dailyMissionClaimSchema.parse(req.body);
    return claimDailyMission(db, profile, body.mission_id);
  });

  // 39. POST /api/world/chest — open 1-time Rare Chest or daily respawning Supply Chest
  app.post('/api/world/chest', async (req) => {
    const profile = requireAuth(req);
    const body = worldChestSchema.parse(req.body);
    return openWorldChest(
      db,
      profile,
      body.zone_id ?? profile.zone_id,
      body.chest_id,
      body.kind,
    );
  });
}
