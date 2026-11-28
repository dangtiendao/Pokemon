import {
  createPokemonInstance,
  SeededRng,
  type BattleSnapshot,
  type ClientWsMessage,
  type GuildInfo,
  type MarketListing,
  type PlayerProfile,
  type PokemonInstance,
  type ServerWsMessage,
  type WorldClockState,
} from '@pokemon/shared';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import { createAppServer, type AppServerHandle, type ServerAddressInfo } from './index';

async function apiJson<T>(
  baseUrl: string,
  method: 'GET' | 'POST',
  path: string,
  token?: string,
  body?: unknown,
): Promise<{ status: number; data: T }> {
  const headers: Record<string, string> = {};
  if (token) headers['authorization'] = `Bearer ${token}`;
  if (body !== undefined) headers['content-type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json()) as T;
  return { status: res.status, data };
}

class WsTestClient {
  readonly ws: WebSocket;
  readonly inbox: ServerWsMessage[] = [];
  private waiters: Array<{
    predicate: (msg: ServerWsMessage) => boolean;
    resolve: (msg: ServerWsMessage) => void;
    reject: (err: Error) => void;
    timer: NodeJS.Timeout;
  }> = [];

  private constructor(ws: WebSocket) {
    this.ws = ws;
    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString()) as ServerWsMessage;
      for (let i = 0; i < this.waiters.length; i++) {
        const w = this.waiters[i]!;
        if (w.predicate(msg)) {
          clearTimeout(w.timer);
          this.waiters.splice(i, 1);
          w.resolve(msg);
          return;
        }
      }
      this.inbox.push(msg);
    });
  }

  static connect(wsUrl: string): Promise<WsTestClient> {
    return new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl);
      ws.once('open', () => resolve(new WsTestClient(ws)));
      ws.once('error', (err) => reject(err));
    });
  }

  send(msg: ClientWsMessage): void {
    this.ws.send(JSON.stringify(msg));
  }

  waitFor<T extends ServerWsMessage>(
    predicate: (msg: ServerWsMessage) => msg is T,
    timeoutMs?: number,
  ): Promise<T>;
  waitFor(
    predicate: (msg: ServerWsMessage) => boolean,
    timeoutMs?: number,
  ): Promise<ServerWsMessage>;
  waitFor(
    predicate: (msg: ServerWsMessage) => boolean,
    timeoutMs: number = 4000,
  ): Promise<ServerWsMessage> {
    const existingIdx = this.inbox.findIndex(predicate);
    if (existingIdx >= 0) {
      return Promise.resolve(this.inbox.splice(existingIdx, 1)[0]!);
    }
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => {
        const idx = this.waiters.findIndex((w) => w.resolve === resolve);
        if (idx >= 0) this.waiters.splice(idx, 1);
        reject(new Error(`Timed out waiting for WS message after ${timeoutMs}ms`));
      }, timeoutMs);
      this.waiters.push({ predicate, resolve, reject, timer });
    });
  }

  close(): Promise<void> {
    return new Promise((resolve) => {
      if (this.ws.readyState === WebSocket.CLOSED) {
        resolve();
        return;
      }
      this.ws.once('close', () => resolve());
      this.ws.close();
    });
  }
}

describe('Authoritative Pokemon MMO Server Integration Suite', () => {
  let server: AppServerHandle;
  let addr: ServerAddressInfo;

  beforeAll(async () => {
    server = createAppServer({
      port: 0,
      host: '127.0.0.1',
      dbPath: ':memory:',
      clockIntervalMs: 60_000,
    });
    addr = await server.start();
  });

  afterAll(async () => {
    await server.stop();
  });

  it('1. Health check, Register, Login, Guest & Cross-Save reload', async () => {
    const health = await apiJson<{
      ok: boolean;
      players_online: number;
      zones_count: number;
      world_clock: WorldClockState;
    }>(addr.httpUrl, 'GET', '/health');
    expect(health.status).toBe(200);
    expect(health.data.ok).toBe(true);
    expect(health.data.zones_count).toBeGreaterThanOrEqual(25);
    expect(health.data.world_clock.period).toBeDefined();

    // Unauthenticated /api/profile returns 401
    const unauth = await apiJson<{ error: string }>(addr.httpUrl, 'GET', '/api/profile');
    expect(unauth.status).toBe(401);
    expect(unauth.data.error).toBeTruthy();

    // Register
    const reg = await apiJson<{
      token: string;
      profile: PlayerProfile;
      world_clock: WorldClockState;
    }>(addr.httpUrl, 'POST', '/api/auth/register', undefined, {
      username: 'ash_ketchum',
      password: 'pikachu_password',
      display_name: 'Ash',
    });
    expect(reg.status).toBe(200);
    expect(reg.data.token).toBeTruthy();
    expect(reg.data.profile.zone_id).toBe('pallet_town');
    expect(reg.data.profile.pokedollars).toBe(3000);
    expect(reg.data.profile.bp).toBe(80);
    expect(reg.data.profile.inventory['poke-ball']).toBe(10);
    expect(reg.data.profile.inventory['potion']).toBe(5);
    expect(reg.data.profile.inventory['linking-cord']).toBe(2);
    expect(reg.data.profile.quests['MQ-01']?.status).toBe('ACTIVE');
    expect(reg.data.profile.quests['SQ-01']?.status).toBe('AVAILABLE');
    expect(reg.data.profile.quests['RQ-01']?.status).toBe('AVAILABLE');

    // Duplicate registration returns 409
    const dup = await apiJson<{ error: string }>(addr.httpUrl, 'POST', '/api/auth/register', undefined, {
      username: 'ash_ketchum',
      password: 'other_password',
      display_name: 'Ash2',
    });
    expect(dup.status).toBe(409);

    // Login rotates token and reloads saved state (Cross-Save)
    const login = await apiJson<{
      token: string;
      profile: PlayerProfile;
      world_clock: WorldClockState;
    }>(addr.httpUrl, 'POST', '/api/auth/login', undefined, {
      username: 'ash_ketchum',
      password: 'pikachu_password',
    });
    expect(login.status).toBe(200);
    expect(login.data.profile.id).toBe(reg.data.profile.id);

    const profileRes = await apiJson<{ profile: PlayerProfile; world_clock: WorldClockState }>(
      addr.httpUrl,
      'GET',
      '/api/profile',
      login.data.token,
    );
    expect(profileRes.status).toBe(200);
    expect(profileRes.data.profile.display_name).toBe('Ash');

    // Guest login
    const guest = await apiJson<{
      token: string;
      profile: PlayerProfile;
      world_clock: WorldClockState;
    }>(addr.httpUrl, 'POST', '/api/auth/guest', undefined, { display_name: 'MobileGuest' });
    expect(guest.status).toBe(200);
    expect(guest.data.profile.display_name).toBe('MobileGuest');
  });

  it('2. Starter, Party/Box reorder, Equip, TM/Tutor Move Learning, Heal & Linking Cord Evolution', async () => {
    const acc = await apiJson<{ token: string; profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/auth/guest',
      undefined,
      { display_name: 'RedTrainer' },
    );
    const token = acc.data.token;

    // Choose Charmander starter
    const starterRes = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/starter/choose',
      token,
      { starter: 'charmander' },
    );
    expect(starterRes.status).toBe(200);
    expect(starterRes.data.profile.starter_choice).toBe('charmander');
    expect(starterRes.data.profile.party).toHaveLength(1);
    const charmander = starterRes.data.profile.party[0]!;
    expect(charmander.species_id).toBe(4);
    expect(starterRes.data.profile.partner_uid).toBe(charmander.uid);

    // Second starter attempt blocked (409)
    const secondStarter = await apiJson<{ error: string }>(
      addr.httpUrl,
      'POST',
      '/api/starter/choose',
      token,
      { starter: 'squirtle' },
    );
    expect(secondStarter.status).toBe(409);

    // Shop buy a Group A Relic (40 BP) & reject free Master Ball exploit
    const masterBallExploit = await apiJson<{ error: string }>(
      addr.httpUrl,
      'POST',
      '/api/shop/buy',
      token,
      { item_id: 'master-ball', qty: 1 },
    );
    expect(masterBallExploit.status).toBe(400);

    const buyRelic = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/shop/buy',
      token,
      { item_id: 'RLC-FIR-01', qty: 1 },
    );
    expect(buyRelic.status).toBe(200);
    expect(buyRelic.data.profile.bp).toBe(40);
    expect(buyRelic.data.profile.inventory['RLC-FIR-01']).toBe(1);

    // Equip Relic on Charmander
    const equipRes = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/pokemon/equip',
      token,
      { pokemon_uid: charmander.uid, held_item_id: 'RLC-FIR-01' },
    );
    expect(equipRes.status).toBe(200);
    expect(equipRes.data.profile.party[0]!.held_item_id).toBe('RLC-FIR-01');

    // Give player a Haunter (#93) & TM07 + test party reorder, TM & Tutor learning, and Linking Cord evolution!
    const stored = server.db.getProfileById(acc.data.profile.id)!;
    const haunter = createPokemonInstance({
      speciesId: 93,
      level: 30,
      rng: new SeededRng(42),
      otName: stored.display_name,
    });
    stored.party.push(haunter);
    stored.unlocked_tms.push('TM07'); // Flamethrower
    stored.bp += 80; // for TUTOR-01 Fire Blast (40 BP)
    stored.party[0]!.current_hp = 5;
    server.db.saveProfile(stored);

    // Reorder party: move Haunter to slot 0 and Charmander to PC box
    const reorderRes = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/party/reorder',
      token,
      {
        party_uids: [haunter.uid],
        box_uids: [charmander.uid],
        partner_uid: haunter.uid,
      },
    );
    expect(reorderRes.status).toBe(200);
    expect(reorderRes.data.profile.party[0]!.uid).toBe(haunter.uid);
    expect(reorderRes.data.profile.pc_box[0]!.uid).toBe(charmander.uid);

    // Move Charmander back to party and heal with Potion + Full Heal
    await apiJson(addr.httpUrl, 'POST', '/api/party/reorder', token, {
      party_uids: [charmander.uid, haunter.uid],
      box_uids: [],
      partner_uid: charmander.uid,
    });
    const healItem = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/pokemon/heal',
      token,
      { item_id: 'potion', pokemon_uid: charmander.uid },
    );
    expect(healItem.status).toBe(200);
    expect(healItem.data.profile.party[0]!.current_hp).toBeGreaterThan(5);

    const healFull = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/pokemon/heal',
      token,
      {},
    );
    expect(healFull.status).toBe(200);
    expect(healFull.data.profile.party[0]!.current_hp).toBe(healFull.data.profile.party[0]!.max_hp);

    // Teach TM07 (flamethrower) and Tutor TUTOR-01 (fire-blast)
    const tmRes = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/pokemon/learn-move',
      token,
      { pokemon_uid: charmander.uid, source_type: 'tm', code: 'TM07', replace_index: 0 },
    );
    expect(tmRes.status).toBe(200);
    expect(tmRes.data.profile.party[0]!.moves[0]!.move_name).toBe('flamethrower');

    const tutorRes = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/pokemon/learn-move',
      token,
      { pokemon_uid: charmander.uid, source_type: 'tutor', code: 'TUTOR-01', replace_index: 1 },
    );
    expect(tutorRes.status).toBe(200);
    expect(tutorRes.data.profile.party[0]!.moves[1]!.move_name).toBe('fire-blast');
    expect(tutorRes.data.profile.unlocked_tutors).toContain('TUTOR-01');

    // Evolve Haunter (#93) -> Gengar (#94) using Linking Cord!
    const evoRes = await apiJson<{
      profile: PlayerProfile;
      evolved_from: number;
      evolved_to: number;
    }>(addr.httpUrl, 'POST', '/api/pokemon/evolve', token, {
      pokemon_uid: haunter.uid,
      item_id: 'linking-cord',
    });
    expect(evoRes.status).toBe(200);
    expect(evoRes.data.evolved_from).toBe(93);
    expect(evoRes.data.evolved_to).toBe(94);
    expect(evoRes.data.profile.party[1]!.species_id).toBe(94);
    expect(evoRes.data.profile.inventory['linking-cord']).toBe(1);
    expect(evoRes.data.profile.pokedex_caught).toContain(94);
  });

  it('3. Real-time Cross-Play WebSocket (PC + Mobile in pallet_town): MOVE, CHAT, PORTAL BFS gate & Channel switch', async () => {
    const pcAcc = await apiJson<{ token: string; profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/auth/guest',
      undefined,
      { display_name: 'PC_Hero' },
    );
    const mobAcc = await apiJson<{ token: string; profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/auth/guest',
      undefined,
      { display_name: 'Mobile_Hero' },
    );

    const pcWs = await WsTestClient.connect(addr.wsUrl);
    const mobWs = await WsTestClient.connect(addr.wsUrl);

    try {
      pcWs.send({ type: 'AUTH', token: pcAcc.data.token, platform: 'pc' });
      const pcWelcome = await pcWs.waitFor(
        (m): m is Extract<ServerWsMessage, { type: 'WELCOME' }> => m.type === 'WELCOME',
      );
      expect(pcWelcome.profile.zone_id).toBe('pallet_town');

      mobWs.send({ type: 'AUTH', token: mobAcc.data.token, platform: 'mobile' });
      const mobWelcome = await mobWs.waitFor(
        (m): m is Extract<ServerWsMessage, { type: 'WELCOME' }> => m.type === 'WELCOME',
      );
      expect(mobWelcome.zone_players.some((p) => p.player_id === pcAcc.data.profile.id && p.platform === 'pc')).toBe(
        true,
      );

      // PC client sends MOVE -> Mobile client receives PLAYER_MOVED with PC coordinates
      pcWs.send({ type: 'MOVE', x: 14, y: 11, facing: 'right' });
      const movedOnMob = await mobWs.waitFor(
        (m): m is Extract<ServerWsMessage, { type: 'PLAYER_MOVED' }> =>
          m.type === 'PLAYER_MOVED' && m.player.player_id === pcAcc.data.profile.id && m.player.x === 14,
      );
      expect(movedOnMob.player.y).toBe(11);
      expect(movedOnMob.player.facing).toBe('right');
      expect(movedOnMob.player.platform).toBe('pc');

      // Mobile client sends zone CHAT -> PC client receives CHAT_MSG
      mobWs.send({ type: 'CHAT', channel: 'zone', text: 'Hello from Mobile!' });
      const chatOnPc = await pcWs.waitFor(
        (m): m is Extract<ServerWsMessage, { type: 'CHAT_MSG' }> =>
          m.type === 'CHAT_MSG' && m.message.text === 'Hello from Mobile!',
      );
      expect(chatOnPc.message.sender_name).toBe('Mobile_Hero');

      // PING -> PONG
      pcWs.send({ type: 'PING', ts: 123456 });
      const pong = await pcWs.waitFor(
        (m): m is Extract<ServerWsMessage, { type: 'PONG' }> => m.type === 'PONG',
      );
      expect(pong.ts).toBe(123456);

      // Attempt BFS-05 Surf portal without unlocking BFS-05 -> blocked with TOAST warning
      pcWs.send({ type: 'PORTAL', target_zone: 'cinnabar_island', target_x: 15, target_y: 0 });
      const bfsWarn = await pcWs.waitFor(
        (m): m is Extract<ServerWsMessage, { type: 'TOAST' }> =>
          m.type === 'TOAST' && m.level === 'warning',
      );
      expect(bfsWarn.text).toContain('BFS-05');

      // Valid portal Pallet Town -> Route 1 works and notifies Mobile client with PLAYER_LEFT
      pcWs.send({ type: 'PORTAL', target_zone: 'route_1', target_x: 15, target_y: 23 });
      const pcZoneState = await pcWs.waitFor(
        (m): m is Extract<ServerWsMessage, { type: 'ZONE_STATE' }> =>
          m.type === 'ZONE_STATE' && m.zone_id === 'route_1',
      );
      expect(pcZoneState.zone_id).toBe('route_1');

      const leftOnMob = await mobWs.waitFor(
        (m): m is Extract<ServerWsMessage, { type: 'PLAYER_LEFT' }> =>
          m.type === 'PLAYER_LEFT' && m.player_id === pcAcc.data.profile.id,
      );
      expect(leftOnMob.player_id).toBe(pcAcc.data.profile.id);

      // Channel switching Ch.1 -> Ch.7
      mobWs.send({ type: 'SWITCH_CHANNEL', channel: 7 });
      const chState = await mobWs.waitFor(
        (m): m is Extract<ServerWsMessage, { type: 'ZONE_STATE' }> =>
          m.type === 'ZONE_STATE' && m.channel === 7,
      );
      expect(chState.channel).toBe(7);

      // Verify /health shows 2 online players
      const health = await apiJson<{ players_online: number }>(addr.httpUrl, 'GET', '/health');
      expect(health.data.players_online).toBe(2);
    } finally {
      await pcWs.close();
      await mobWs.close();
    }
  });

  it('4. Wild Encounter, Battle Action, Master Ball Catch, Quest Accept/Claim & Anti-Dupe Double Claim', async () => {
    const acc = await apiJson<{ token: string; profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/auth/guest',
      undefined,
      { display_name: 'CatchMaster' },
    );
    const token = acc.data.token;

    await apiJson(addr.httpUrl, 'POST', '/api/starter/choose', token, { starter: 'squirtle' });

    // Accept SQ-01 ("Catch 3 wild Pokemon any" -> rewards TM27 False Swipe + 1500 Pokedollars + balls)
    const acceptSq = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/quests/accept',
      token,
      { quest_id: 'SQ-01' },
    );
    expect(acceptSq.status).toBe(200);
    expect(acceptSq.data.profile.quests['SQ-01']?.status).toBe('ACTIVE');

    // Grant 3 Master Balls directly in DB to guarantee deterministic 100% catches for test speed
    const stored = server.db.getProfileById(acc.data.profile.id)!;
    stored.inventory['master-ball'] = 3;
    server.db.saveProfile(stored);

    let lastProfile = acceptSq.data.profile;
    for (let i = 0; i < 3; i++) {
      const wild = await apiJson<{ battle: BattleSnapshot }>(
        addr.httpUrl,
        'POST',
        '/api/battle/wild',
        token,
        {},
      );
      expect(wild.status).toBe(200);
      expect(wild.data.battle.mode).toBe('WILD');
      expect(wild.data.battle.can_catch).toBe(true);

      // On first wild battle, execute a MOVE turn first, then catch with Master Ball
      if (i === 0) {
        const moveTurn = await apiJson<{ battle: BattleSnapshot; profile: PlayerProfile }>(
          addr.httpUrl,
          'POST',
          '/api/battle/action',
          token,
          { battle_id: wild.data.battle.battle_id, action: { type: 'MOVE', move_index: 0 } },
        );
        expect(moveTurn.status).toBe(200);
        if (moveTurn.data.battle.status !== 'ACTIVE') {
          // If one-shotted, start another wild encounter to catch
          const retryWild = await apiJson<{ battle: BattleSnapshot }>(
            addr.httpUrl,
            'POST',
            '/api/battle/wild',
            token,
            {},
          );
          const catchRes = await apiJson<{ battle: BattleSnapshot; profile: PlayerProfile }>(
            addr.httpUrl,
            'POST',
            '/api/battle/action',
            token,
            {
              battle_id: retryWild.data.battle.battle_id,
              action: { type: 'BALL', ball_id: 'master-ball' },
            },
          );
          expect(catchRes.data.battle.status).toBe('CAUGHT');
          lastProfile = catchRes.data.profile;
          continue;
        }
      }

      const catchRes = await apiJson<{ battle: BattleSnapshot; profile: PlayerProfile }>(
        addr.httpUrl,
        'POST',
        '/api/battle/action',
        token,
        { battle_id: wild.data.battle.battle_id, action: { type: 'BALL', ball_id: 'master-ball' } },
      );
      expect(catchRes.status).toBe(200);
      expect(catchRes.data.battle.status).toBe('CAUGHT');
      lastProfile = catchRes.data.profile;
    }

    // 1 Starter + 3 Caught = 4 Pokémon in party, SQ-01 should be READY_TO_CLAIM with token!
    expect(lastProfile.party.length).toBe(4);
    const sq01 = lastProfile.quests['SQ-01']!;
    expect(sq01.status).toBe('READY_TO_CLAIM');
    expect(sq01.reward_claim_token).toBeTruthy();

    const moneyBeforeClaim = lastProfile.pokedollars;
    const claim1 = await apiJson<{ profile: PlayerProfile; already_claimed?: boolean }>(
      addr.httpUrl,
      'POST',
      '/api/quests/claim',
      token,
      { quest_id: 'SQ-01', reward_claim_token: sq01.reward_claim_token! },
    );
    expect(claim1.status).toBe(200);
    expect(claim1.data.already_claimed).toBeUndefined();
    expect(claim1.data.profile.pokedollars).toBe(moneyBeforeClaim + 1500);
    expect(claim1.data.profile.unlocked_tms).toContain('TM27');
    expect(claim1.data.profile.quests['SQ-01']?.status).toBe('CLAIMED');

    // ANTI-DUPE DOUBLE CLAIM CHECK: re-submitting same token returns already_claimed: true & ZERO duplicate rewards!
    const claim2 = await apiJson<{ profile: PlayerProfile; already_claimed?: boolean }>(
      addr.httpUrl,
      'POST',
      '/api/quests/claim',
      token,
      { quest_id: 'SQ-01', reward_claim_token: sq01.reward_claim_token! },
    );
    expect(claim2.status).toBe(200);
    expect(claim2.data.already_claimed).toBe(true);
    expect(claim2.data.profile.pokedollars).toBe(moneyBeforeClaim + 1500);

    // SSOT-5c Check: Claiming MQ-24 Hall of Fame automatically unlocks has_mega_ring = true!
    const pMega = server.db.getProfileById(acc.data.profile.id)!;
    pMega.quests['MQ-24'] = {
      quest_id: 'MQ-24',
      status: 'READY_TO_CLAIM',
      progress: { mq24_1: 1 },
      reward_claim_token: 'tok-mq24-hof',
    };
    server.db.saveProfile(pMega);
    const claimMq24 = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/quests/claim',
      token,
      { quest_id: 'MQ-24', reward_claim_token: 'tok-mq24-hof' },
    );
    expect(claimMq24.status).toBe(200);
    expect(claimMq24.data.profile.has_mega_ring).toBe(true);
    expect(claimMq24.data.profile.wardrobe.unlocked_special).toContain('special-red-leaf');
  });

  it('5. World Fly, Gym 1 Brock Battle & Victory (Boulder Badge + TM01)', async () => {
    const acc = await apiJson<{ token: string; profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/auth/guest',
      undefined,
      { display_name: 'GymChallenger' },
    );
    const token = acc.data.token;

    await apiJson(addr.httpUrl, 'POST', '/api/starter/choose', token, { starter: 'squirtle' });

    // Fly to Pewter City (town hub) works; flying to Cerulean Cave without BFS-04 is blocked
    const flyBlocked = await apiJson<{ error: string }>(
      addr.httpUrl,
      'POST',
      '/api/world/fly',
      token,
      { target_zone: 'cerulean_cave' },
    );
    expect(flyBlocked.status).toBe(400);

    const flyPewter = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/world/fly',
      token,
      { target_zone: 'pewter_city' },
    );
    expect(flyPewter.status).toBe(200);
    expect(flyPewter.data.profile.zone_id).toBe('pewter_city');

    // Give challenger a Lv.25 Blastoise with Surf so Brock battle resolves cleanly in a few turns
    const stored = server.db.getProfileById(acc.data.profile.id)!;
    const blastoise = createPokemonInstance({
      speciesId: 9,
      level: 25,
      moves: ['surf', 'hydro-pump', 'water-pulse', 'bite'],
      rng: new SeededRng(777),
      otName: stored.display_name,
    });
    stored.party = [blastoise];
    stored.partner_uid = blastoise.uid;
    server.db.saveProfile(stored);

    const interact = await apiJson<{
      dialogue: { npc_id: string; npc_name: string; text: string; action?: string };
      battle?: BattleSnapshot;
      profile: PlayerProfile;
    }>(addr.httpUrl, 'POST', '/api/npc/interact', token, { npc_id: 'gym_brock' });
    expect(interact.status).toBe(200);
    expect(interact.data.dialogue.action).toBe('BATTLE');
    expect(interact.data.battle?.mode).toBe('GYM');

    let snap = interact.data.battle!;
    let finalProfile = interact.data.profile;
    for (let turn = 0; turn < 15 && snap.status === 'ACTIVE'; turn++) {
      const step = await apiJson<{ battle: BattleSnapshot; profile: PlayerProfile }>(
        addr.httpUrl,
        'POST',
        '/api/battle/action',
        token,
        { battle_id: snap.battle_id, action: { type: 'MOVE', move_index: 0 } },
      );
      expect(step.status).toBe(200);
      snap = step.data.battle;
      finalProfile = step.data.profile;
    }

    expect(snap.status).toBe('VICTORY');
    expect(finalProfile.badges).toContain('Boulder Badge');
    expect(finalProfile.unlocked_tms).toContain('TM01');
  });

  it('6. Wardrobe Craft Tier I -> II (Pity Voucher) & Functional + Transmog Equip', async () => {
    const acc = await apiJson<{ token: string; profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/auth/guest',
      undefined,
      { display_name: 'FashionMaster' },
    );
    const token = acc.data.token;

    // Seed sufficient Pokedollars + 1 Pity Voucher (earned after 5 Raids) + Special Outfit
    const stored = server.db.getProfileById(acc.data.profile.id)!;
    stored.pokedollars = 30000;
    stored.inventory['pity-voucher'] = 1;
    stored.wardrobe.unlocked_special.push('special-red-leaf');
    server.db.saveProfile(stored);

    // Craft Tier I outfit-water (5000 pokedollars)
    const craft1 = await apiJson<{ profile: PlayerProfile; new_tier: number }>(
      addr.httpUrl,
      'POST',
      '/api/wardrobe/craft',
      token,
      { set_id: 'outfit-water' },
    );
    expect(craft1.status).toBe(200);
    expect(craft1.data.new_tier).toBe(1);
    expect(craft1.data.profile.wardrobe.unlocked_sets['outfit-water']).toBe(1);
    expect(craft1.data.profile.pokedollars).toBe(25000);

    // Upgrade to Tier II using Pity Voucher (waives 100 Raid Emblems!)
    const craft2 = await apiJson<{ profile: PlayerProfile; new_tier: number }>(
      addr.httpUrl,
      'POST',
      '/api/wardrobe/craft',
      token,
      { set_id: 'outfit-water' },
    );
    expect(craft2.status).toBe(200);
    expect(craft2.data.new_tier).toBe(2);
    expect(craft2.data.profile.inventory['pity-voucher']).toBeUndefined();

    // Equip functional HEAD slot + Transmog special-red-leaf on BODY slot
    const eqFunc = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/wardrobe/equip',
      token,
      { slot: 'HEAD', piece_id: 'outfit-water-head', is_transmog: false },
    );
    expect(eqFunc.status).toBe(200);
    expect(eqFunc.data.profile.wardrobe.equipped.HEAD).toBe('outfit-water-head');

    const eqTransmog = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/wardrobe/equip',
      token,
      { slot: 'BODY', piece_id: 'special-red-leaf', is_transmog: true },
    );
    expect(eqTransmog.status).toBe(200);
    expect(eqTransmog.data.profile.wardrobe.transmog.BODY).toBe('special-red-leaf');
  });

  it('7. PvP Ranked Zero-P2W Firewall + Rental Box, Draft, Battle Tower, Raid WE-01, Market, NPC Trade, Guild & Daycare Breeding', async () => {
    const p1Acc = await apiJson<{ token: string; profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/auth/guest',
      undefined,
      { display_name: 'AceOne' },
    );
    const p2Acc = await apiJson<{ token: string; profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/auth/guest',
      undefined,
      { display_name: 'AceTwo' },
    );
    const t1 = p1Acc.data.token;
    const t2 = p2Acc.data.token;

    await apiJson(addr.httpUrl, 'POST', '/api/starter/choose', t1, { starter: 'bulbasaur' });
    await apiJson(addr.httpUrl, 'POST', '/api/starter/choose', t2, { starter: 'charmander' });

    // Add extra Pokémon to P1 for PvP, Market, Trade, and Daycare Breeding
    const s1 = server.db.getProfileById(p1Acc.data.profile.id)!;
    const dragonite = createPokemonInstance({
      speciesId: 149,
      level: 70,
      moves: ['outrage', 'earthquake', 'extreme-speed', 'fire-punch'],
      heldItemId: 'choice-band', // Group B item — MUST be stripped by Zero-P2W Firewall in Ranked PvP!
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      rng: new SeededRng(101),
      otName: s1.display_name,
    });
    const pikachu = createPokemonInstance({
      speciesId: 25,
      level: 20,
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      rng: new SeededRng(202),
      otName: s1.display_name,
    });
    const ditto = createPokemonInstance({
      speciesId: 132,
      level: 20,
      ivs: { hp: 31, atk: 31, def: 31, spa: 31, spd: 31, spe: 31 },
      rng: new SeededRng(303),
      otName: s1.display_name,
    });
    const marketMon = createPokemonInstance({
      speciesId: 131, // Lapras
      level: 30,
      rng: new SeededRng(404),
      otName: s1.display_name,
    });
    const tradeMon = createPokemonInstance({
      speciesId: 19, // Rattata
      level: 10,
      rng: new SeededRng(505),
      otName: s1.display_name,
    });
    s1.party = [dragonite, pikachu, ditto];
    s1.pc_box = [marketMon, tradeMon];
    s1.partner_uid = dragonite.uid;
    server.db.saveProfile(s1);

    // A. PvP Ranked Zero-P2W Firewall:
    // 1) Reject Group B item in rental_relics
    const badRental = await apiJson<{ error: string }>(addr.httpUrl, 'POST', '/api/pvp/start', t1, {
      mode: 'PVP_RANKED',
      rental_relics: { [dragonite.uid]: 'choice-band' },
    });
    expect(badRental.status).toBe(400);

    // 2) Reject duplicate RLC-* (Relic Clause violation)
    const dupRelic = await apiJson<{ error: string }>(addr.httpUrl, 'POST', '/api/pvp/start', t1, {
      mode: 'PVP_RANKED',
      rental_relics: { [dragonite.uid]: 'RLC-DRA-01', [pikachu.uid]: 'RLC-DRA-01' },
    });
    expect(dupRelic.status).toBe(400);

    // 3) Valid Ranked PvP with free Competitive Rental Box RLC-DRA-01 -> Lv.50 & Firewall Active
    const pvpRanked = await apiJson<{ battle: BattleSnapshot }>(
      addr.httpUrl,
      'POST',
      '/api/pvp/start',
      t1,
      {
        mode: 'PVP_RANKED',
        rental_relics: { [dragonite.uid]: 'RLC-DRA-01' },
      },
    );
    expect(pvpRanked.status).toBe(200);
    expect(pvpRanked.data.battle.pvp_firewall_active).toBe(true);
    expect(pvpRanked.data.battle.normalized_lv50).toBe(true);
    expect(pvpRanked.data.battle.player_active.level).toBe(50);
    expect(pvpRanked.data.battle.player_active.held_item_id).toBe('RLC-DRA-01');

    // 4) PvP Random Draft generates 3 Lv.50 Pokémon
    const pvpDraft = await apiJson<{ battle: BattleSnapshot }>(
      addr.httpUrl,
      'POST',
      '/api/pvp/start',
      t1,
      { mode: 'PVP_DRAFT' },
    );
    expect(pvpDraft.status).toBe(200);
    expect(pvpDraft.data.battle.player_party_summary).toHaveLength(3);
    expect(pvpDraft.data.battle.pvp_firewall_active).toBe(true);

    // 5) Battle Tower + Leaderboard
    const tower = await apiJson<{ battle: BattleSnapshot }>(
      addr.httpUrl,
      'POST',
      '/api/pvp/start',
      t1,
      { mode: 'BATTLE_TOWER' },
    );
    expect(tower.status).toBe(200);
    expect(tower.data.battle.mode).toBe('BATTLE_TOWER');
    expect(tower.data.battle.normalized_lv50).toBe(true);

    const lb = await apiJson<{ leaderboard: Array<{ id: string; pvp_elo: number }> }>(
      addr.httpUrl,
      'GET',
      '/api/pvp/leaderboard',
    );
    expect(lb.status).toBe(200);
    expect(lb.data.leaderboard.length).toBeGreaterThanOrEqual(2);

    // B. Raid Boss WE-01 (4P HP x12 & 12P HP x36)
    const raidsList = await apiJson<{ bosses: Array<{ event_id: string }>; active_lobbies: unknown[] }>(
      addr.httpUrl,
      'GET',
      '/api/raids',
    );
    expect(raidsList.status).toBe(200);
    expect(raidsList.data.bosses.map((b) => b.event_id)).toContain('WE-01');

    const raid4p = await apiJson<{ battle: BattleSnapshot }>(
      addr.httpUrl,
      'POST',
      '/api/raids/start',
      t1,
      { event_id: 'WE-01', mode: '4P' },
    );
    expect(raid4p.status).toBe(200);
    expect(raid4p.data.battle.opponent_active.species_id).toBe(150);
    expect(raid4p.data.battle.opponent_active.shield_bars).toBe(4);

    const raid12p = await apiJson<{ battle: BattleSnapshot }>(
      addr.httpUrl,
      'POST',
      '/api/raids/start',
      t1,
      { event_id: 'WE-01', mode: '12P' },
    );
    expect(raid12p.status).toBe(200);
    expect(raid12p.data.battle.opponent_active.max_hp).toBeGreaterThan(
      raid4p.data.battle.opponent_active.max_hp * 2,
    );

    // C. Global Market (GTS) Atomic List & Buy
    const listRes = await apiJson<{ profile: PlayerProfile; listing: MarketListing }>(
      addr.httpUrl,
      'POST',
      '/api/market/list',
      t1,
      { pokemon_uid: marketMon.uid, price_pokedollars: 1500 },
    );
    expect(listRes.status).toBe(200);
    const listingId = listRes.data.listing.id;

    const marketGet = await apiJson<{ listings: MarketListing[] }>(addr.httpUrl, 'GET', '/api/market');
    expect(marketGet.status).toBe(200);
    expect(marketGet.data.listings.some((l) => l.id === listingId)).toBe(true);

    const sellerMoneyBefore = server.db.getProfileById(p1Acc.data.profile.id)!.pokedollars;
    const buyRes = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/market/buy',
      t2,
      { listing_id: listingId },
    );
    expect(buyRes.status).toBe(200);
    expect(buyRes.data.profile.pokedollars).toBe(1500); // 3000 - 1500
    expect(buyRes.data.profile.party.some((p) => p.uid === marketMon.uid)).toBe(true);
    expect(server.db.getProfileById(p1Acc.data.profile.id)!.pokedollars).toBe(
      sellerMoneyBefore + 1500,
    );

    // Buying same listing again fails (404)
    const doubleBuy = await apiJson<{ error: string }>(addr.httpUrl, 'POST', '/api/market/buy', t2, {
      listing_id: listingId,
    });
    expect(doubleBuy.status).toBe(404);

    // D. NPC Trade
    const npcTradeRes = await apiJson<{ profile: PlayerProfile; received: PokemonInstance }>(
      addr.httpUrl,
      'POST',
      '/api/trade/npc',
      t1,
      { species_id: 83, pokemon_uid: tradeMon.uid }, // Farfetch'd
    );
    expect(npcTradeRes.status).toBe(200);
    expect(npcTradeRes.data.received.species_id).toBe(83);
    expect(npcTradeRes.data.profile.pokedex_caught).toContain(83);

    // E. Guild Create, List, Join & Gym Challenge
    const createGuild = await apiJson<{ profile: PlayerProfile; guild: GuildInfo }>(
      addr.httpUrl,
      'POST',
      '/api/guilds/create',
      t1,
      { name: 'Indigo Dragons', tag: 'DRGN', gym_type: 'dragon' },
    );
    expect(createGuild.status).toBe(200);
    const guildId = createGuild.data.guild.id;
    expect(createGuild.data.profile.guild_id).toBe(guildId);

    const guildsGet = await apiJson<{ guilds: GuildInfo[] }>(addr.httpUrl, 'GET', '/api/guilds');
    expect(guildsGet.status).toBe(200);
    expect(guildsGet.data.guilds.some((g) => g.id === guildId)).toBe(true);

    const joinGuild = await apiJson<{ profile: PlayerProfile; guild: GuildInfo }>(
      addr.httpUrl,
      'POST',
      '/api/guilds/join',
      t2,
      { guild_id: guildId },
    );
    expect(joinGuild.status).toBe(200);
    expect(joinGuild.data.guild.members).toHaveLength(2);

    const gymChallenge = await apiJson<{ battle: BattleSnapshot }>(
      addr.httpUrl,
      'POST',
      '/api/guilds/gym-challenge',
      t2,
      { guild_id: guildId },
    );
    expect(gymChallenge.status).toBe(200);
    expect(gymChallenge.data.battle.pvp_firewall_active).toBe(true);
    expect(gymChallenge.data.battle.normalized_lv50).toBe(true);

    // F. Daycare Deposit, Breed (inherits IVs -> Lv.1), Withdraw
    const dep1 = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/daycare/deposit',
      t1,
      { pokemon_uid: pikachu.uid },
    );
    expect(dep1.status).toBe(200);

    const dep2 = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/daycare/deposit',
      t1,
      { pokemon_uid: ditto.uid },
    );
    expect(dep2.status).toBe(200);
    expect(dep2.data.profile.daycare_uids).toHaveLength(2);

    const breedRes = await apiJson<{ profile: PlayerProfile; hatched: PokemonInstance }>(
      addr.httpUrl,
      'POST',
      '/api/daycare/breed',
      t1,
      {},
    );
    expect(breedRes.status).toBe(200);
    expect(breedRes.data.hatched.level).toBe(1);
    expect(breedRes.data.hatched.species_id).toBe(172); // Pichu baby root of Pikachu (#25) in 1025 National Dex
    // Both parents had 6x31 IVs -> at least 3 inherited IVs MUST be 31
    const perfectIvs = Object.values(breedRes.data.hatched.ivs).filter((v) => v === 31).length;
    expect(perfectIvs).toBeGreaterThanOrEqual(3);

    const withdraw1 = await apiJson<{ profile: PlayerProfile }>(
      addr.httpUrl,
      'POST',
      '/api/daycare/withdraw',
      t1,
      { pokemon_uid: pikachu.uid },
    );
    expect(withdraw1.status).toBe(200);
    expect(withdraw1.data.profile.daycare_uids).toHaveLength(1);
  });
});
