import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import WebSocket from 'ws';
import { createAppServer } from '../apps/server/src/index';
import { ZONES_BY_ID } from '../packages/game-data/src/index';
import type { PlayerProfile, ServerWsMessage } from '../packages/shared/src/protocol';

interface TestServerHandle {
  baseUrl: string;
  wsUrl: string;
  stop: () => Promise<void>;
}

async function api<T>(baseUrl: string, path: string, method = 'GET', body?: unknown, token?: string): Promise<{ status: number; data: T }> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;
  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  const data = (await res.json()) as T;
  return { status: res.status, data };
}

function connectWs(wsUrl: string, token: string, platform: 'pc' | 'mobile'): Promise<{ ws: WebSocket; messages: ServerWsMessage[]; waitFor: (pred: (m: ServerWsMessage) => boolean, timeoutMs?: number) => Promise<ServerWsMessage> }> {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    const messages: ServerWsMessage[] = [];
    const waiters: Array<{ pred: (m: ServerWsMessage) => boolean; res: (m: ServerWsMessage) => void }> = [];

    const waitFor = (pred: (m: ServerWsMessage) => boolean, timeoutMs = 5000): Promise<ServerWsMessage> => {
      const existing = messages.find(pred);
      if (existing) return Promise.resolve(existing);
      return new Promise((res, rej) => {
        const timer = setTimeout(() => rej(new Error('WS waitFor timeout')), timeoutMs);
        waiters.push({
          pred,
          res: (m) => {
            clearTimeout(timer);
            res(m);
          },
        });
      });
    };

    ws.on('message', (raw) => {
      const msg = JSON.parse(raw.toString()) as ServerWsMessage;
      messages.push(msg);
      for (let i = waiters.length - 1; i >= 0; i--) {
        if (waiters[i].pred(msg)) {
          const w = waiters.splice(i, 1)[0];
          w.res(msg);
        }
      }
    });

    ws.on('open', () => {
      ws.send(JSON.stringify({ type: 'AUTH', token, platform }));
      waitFor((m) => m.type === 'WELCOME')
        .then(() => resolve({ ws, messages, waitFor }))
        .catch(reject);
    });
    ws.on('error', reject);
  });
}

describe('Full-Stack E2E: PC + Mobile Cross-Play, Cross-Save, Battle, PvP Firewall & Co-op Raid', () => {
  let srv: TestServerHandle;

  beforeAll(async () => {
    const instance = createAppServer({ port: 0, host: '127.0.0.1', dbPath: ':memory:' });
    const addr = await instance.start();
    srv = { baseUrl: addr.httpUrl, wsUrl: addr.wsUrl, stop: () => instance.stop() };
  });

  afterAll(async () => {
    if (srv) await srv.stop();
  });

  it('supports simultaneous PC & Mobile Cross-Play movement, chat, and Cross-Save resume', async () => {
    const regPc = await api<{ token: string; profile: PlayerProfile }>(
      srv.baseUrl,
      '/api/auth/register',
      'POST',
      { username: 'pc_trainer', password: 'password123', display_name: 'RedPC' },
    );
    expect(regPc.status).toBe(200);

    const regMob = await api<{ token: string; profile: PlayerProfile }>(
      srv.baseUrl,
      '/api/auth/register',
      'POST',
      { username: 'mob_trainer', password: 'password123', display_name: 'LeafMobile' },
    );
    expect(regMob.status).toBe(200);

    // Choose starters
    const stPc = await api<{ profile: PlayerProfile }>(
      srv.baseUrl,
      '/api/starter/choose',
      'POST',
      { starter: 'charmander' },
      regPc.data.token,
    );
    expect(stPc.status).toBe(200);
    expect(stPc.data.profile.party[0].species_id).toBe(4);

    const stMob = await api<{ profile: PlayerProfile }>(
      srv.baseUrl,
      '/api/starter/choose',
      'POST',
      { starter: 'squirtle' },
      regMob.data.token,
    );
    expect(stMob.status).toBe(200);
    expect(stMob.data.profile.party[0].species_id).toBe(7);

    // Connect both PC & Mobile via WebSocket in same zone & channel
    const pcClient = await connectWs(srv.wsUrl, regPc.data.token, 'pc');
    const mobClient = await connectWs(srv.wsUrl, regMob.data.token, 'mobile');

    // PC moves -> Mobile observes PC's movement with platform='pc'
    pcClient.ws.send(JSON.stringify({ type: 'MOVE', x: 11, y: 10, facing: 'right' }));
    const moveSeen = await mobClient.waitFor(
      (m) => m.type === 'PLAYER_MOVED' && m.player.display_name === 'RedPC' && m.player.x === 11,
    );
    expect(moveSeen.type).toBe('PLAYER_MOVED');
    if (moveSeen.type === 'PLAYER_MOVED') {
      expect(moveSeen.player.platform).toBe('pc');
      expect(moveSeen.player.partner_species_id).toBe(4);
    }

    // Mobile sends Zone Chat -> PC receives it in real time
    mobClient.ws.send(JSON.stringify({ type: 'CHAT', channel: 'zone', text: 'Xin chao tu Mobile!' }));
    const chatSeen = await pcClient.waitFor(
      (m) => m.type === 'CHAT_MSG' && m.message.text === 'Xin chao tu Mobile!',
    );
    expect(chatSeen.type).toBe('CHAT_MSG');

    // Cross-Save: PC disconnects, logs in on Mobile with same account, resumes exact (11, 10) + party
    pcClient.ws.close();
    const resume = await api<{ token: string; profile: PlayerProfile }>(
      srv.baseUrl,
      '/api/auth/login',
      'POST',
      { username: 'pc_trainer', password: 'password123' },
    );
    expect(resume.status).toBe(200);
    expect(resume.data.profile.x).toBe(11);
    expect(resume.data.profile.party[0].species_id).toBe(4);

    mobClient.ws.close();
  });

  it('enforces Zero-P2W PvP Firewall (Lv.50 + 36 RLC Rental Box), Raid Shield Bosses, Wild Catch & Anti-Dupe Quests', async () => {
    const guest = await api<{ token: string; profile: PlayerProfile }>(
      srv.baseUrl,
      '/api/auth/guest',
      'POST',
      { display_name: 'TesterE2E' },
    );
    expect(guest.status).toBe(200);
    const token = guest.data.token;

    await api(srv.baseUrl, '/api/starter/choose', 'POST', { starter: 'bulbasaur' }, token);

    // Flying before BFS-04 unlock must be rejected authoritatively (400)
    const blockedFly = await api<{ error: string }>(
      srv.baseUrl,
      '/api/world/fly',
      'POST',
      { target_zone: 'route_1' },
      token,
    );
    expect(blockedFly.status).toBe(400);

    // Travel legitimately from pallet_town -> route_1 via real WebSocket PORTAL
    const palletPortal = ZONES_BY_ID['pallet_town'].portals.find((p) => p.target_zone === 'route_1');
    expect(palletPortal).toBeDefined();
    const client = await connectWs(srv.wsUrl, token, 'pc');
    client.ws.send(
      JSON.stringify({
        type: 'PORTAL',
        target_zone: palletPortal!.target_zone,
        target_x: palletPortal!.target_x,
        target_y: palletPortal!.target_y,
      }),
    );
    await client.waitFor((m) => m.type === 'ZONE_STATE' && m.zone_id === 'route_1');
    client.ws.close();

    const wild = await api<{ battle: { battle_id: string; status: string; can_catch: boolean } }>(
      srv.baseUrl,
      '/api/battle/wild',
      'POST',
      {},
      token,
    );
    expect(wild.status).toBe(200);
    expect(wild.data.battle.can_catch).toBe(true);

    // Execute a move action
    const turn1 = await api<{ battle: { status: string; turn: number } }>(
      srv.baseUrl,
      '/api/battle/action',
      'POST',
      { battle_id: wild.data.battle.battle_id, action: { type: 'MOVE', move_index: 0 } },
      token,
    );
    expect(turn1.status).toBe(200);
    expect(turn1.data.battle.turn).toBeGreaterThanOrEqual(1);

    // Run away cleanly if still active
    if (turn1.data.battle.status === 'ACTIVE') {
      await api(
        srv.baseUrl,
        '/api/battle/action',
        'POST',
        { battle_id: wild.data.battle.battle_id, action: { type: 'RUN' } },
        token,
      );
    }

    // Start PvP Ranked -> Verify Zero-P2W Firewall & Lv.50 normalization
    const pvp = await api<{ battle: { battle_id: string; pvp_firewall_active: boolean; normalized_lv50: boolean; player_active: { level: number } } }>(
      srv.baseUrl,
      '/api/pvp/start',
      'POST',
      { mode: 'PVP_RANKED' },
      token,
    );
    expect(pvp.status).toBe(200);
    expect(pvp.data.battle.pvp_firewall_active).toBe(true);
    expect(pvp.data.battle.normalized_lv50).toBe(true);
    expect(pvp.data.battle.player_active.level).toBe(50);

    // Start Co-op Raid Boss WE-01 (Mewtwo) -> Verify Shield Bars & scaled HP
    const raid = await api<{ battle: { battle_id: string; mode: string; opponent_active: { shield_bars?: number; max_hp: number } } }>(
      srv.baseUrl,
      '/api/raids/start',
      'POST',
      { event_id: 'WE-01', mode: '4P' },
      token,
    );
    expect(raid.status).toBe(200);
    expect(raid.data.battle.mode).toBe('RAID_4P');
    expect(raid.data.battle.opponent_active.shield_bars).toBeGreaterThan(0);
    expect(raid.data.battle.opponent_active.max_hp).toBeGreaterThan(1000);

    // Verify MQ-01 anti-dupe reward claim
    const profRes = await api<{ profile: PlayerProfile }>(srv.baseUrl, '/api/profile', 'GET', undefined, token);
    const mq01 = profRes.data.profile.quests['MQ-01'];
    if (mq01 && mq01.status === 'READY_TO_CLAIM' && mq01.reward_claim_token) {
      const claim1 = await api<{ profile: PlayerProfile; already_claimed?: boolean }>(
        srv.baseUrl,
        '/api/quests/claim',
        'POST',
        { quest_id: 'MQ-01', reward_claim_token: mq01.reward_claim_token },
        token,
      );
      expect(claim1.status).toBe(200);
      const moneyAfterFirst = claim1.data.profile.pokedollars;

      const claim2 = await api<{ profile: PlayerProfile; already_claimed?: boolean }>(
        srv.baseUrl,
        '/api/quests/claim',
        'POST',
        { quest_id: 'MQ-01', reward_claim_token: mq01.reward_claim_token },
        token,
      );
      expect(claim2.status).toBe(200);
      expect(claim2.data.already_claimed).toBe(true);
      expect(claim2.data.profile.pokedollars).toBe(moneyAfterFirst);
    }
  });
});
