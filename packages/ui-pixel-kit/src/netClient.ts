import type {
  OutfitSlot,
  OutfitTier,
  PokemonType,
  RaidBossDef,
} from '@pokemon/game-data';
import type {
  BattleAction,
  BattleSnapshot,
  ClientWsMessage,
  GuildInfo,
  MarketListing,
  PlayerProfile,
  PokemonInstance,
  RaidLobbyInfo,
  ServerWsMessage,
  WorldClockState,
} from '@pokemon/shared';

export interface HealthResponse {
  ok: boolean;
  players_online: number;
  zones_count: number;
  world_clock: WorldClockState;
}

export interface AuthResponse {
  token: string;
  profile: PlayerProfile;
  world_clock: WorldClockState;
}

export interface ProfileResponse {
  profile: PlayerProfile;
  world_clock: WorldClockState;
}

export interface PvpLeaderboardEntry {
  id: string;
  display_name: string;
  pvp_elo: number;
  pvp_wins: number;
  pvp_losses: number;
  battle_tower_streak: number;
}

export interface NpcDialoguePayload {
  npc_id: string;
  npc_name: string;
  text: string;
  action?: 'BATTLE' | 'HEAL' | 'SHOP' | 'QUEST';
}

export interface NpcInteractResponse {
  dialogue: NpcDialoguePayload;
  battle?: BattleSnapshot;
  profile: PlayerProfile;
}

export class ApiError extends Error {
  public readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

export interface GameNetClientOptions {
  apiUrl?: string;
  wsUrl?: string;
  token?: string | null;
}

function resolveDefaultApiUrl(): string {
  const globalOverride = (globalThis as { __POKEMON_API_URL__?: string }).__POKEMON_API_URL__;
  if (globalOverride && typeof globalOverride === 'string') {
    return globalOverride.replace(/\/+$/, '');
  }

  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    if (metaEnv?.VITE_API_URL) {
      return metaEnv.VITE_API_URL.replace(/\/+$/, '');
    }
  } catch {
    // Non-Vite runtime
  }

  if (typeof window !== 'undefined' && window.location?.hostname) {
    const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
    return `${protocol}//${window.location.hostname}:3001`;
  }

  return 'http://localhost:3001';
}

function deriveWsUrl(apiUrl: string): string {
  const clean = apiUrl.replace(/\/+$/, '');
  if (clean.startsWith('https://')) {
    return `${clean.replace(/^https:\/\//, 'wss://')}/ws`;
  }
  if (clean.startsWith('http://')) {
    return `${clean.replace(/^http:\/\//, 'ws://')}/ws`;
  }
  return `ws://${clean}/ws`;
}

export interface EvolvePokemonResponse {
  profile: PlayerProfile;
  success: boolean;
  evolved_from: number;
  evolved_to: number;
  chance: number;
  pity_count: number;
}

export interface IGameClient {
  setToken(token: string | null): void;
  getToken(): string | null;
  getHealth(): Promise<HealthResponse>;
  register(payload: { username: string; password: string; display_name: string }): Promise<AuthResponse>;
  login(payload: { username: string; password: string }): Promise<AuthResponse>;
  loginGuest(payload?: { display_name?: string }): Promise<AuthResponse>;
  getProfile(): Promise<ProfileResponse>;
  chooseStarter(starter: 'bulbasaur' | 'charmander' | 'squirtle'): Promise<{ profile: PlayerProfile }>;
  reorderParty(payload: {
    party_uids: string[];
    box_uids: string[];
    partner_uid: string | null;
  }): Promise<{ profile: PlayerProfile }>;
  equipPokemon(payload: {
    pokemon_uid: string;
    held_item_id?: string | null;
    cosmetic_id?: string | null;
  }): Promise<{ profile: PlayerProfile }>;
  learnMove(payload: {
    pokemon_uid: string;
    source_type: 'tm' | 'tutor';
    code: string;
    replace_index: number;
  }): Promise<{ profile: PlayerProfile }>;
  evolvePokemon(payload: {
    pokemon_uid: string;
    item_id?: string;
  }): Promise<EvolvePokemonResponse>;
  resolvePendingMoveLearn(payload: {
    pokemon_uid: string;
    move_name: string;
    replace_index: number | null;
  }): Promise<{ profile: PlayerProfile }>;
  relearnMove(payload: {
    pokemon_uid: string;
    move_name: string;
    replace_index: number;
  }): Promise<{ profile: PlayerProfile }>;
  healPokemon(payload?: { item_id?: string; pokemon_uid?: string }): Promise<{ profile: PlayerProfile }>;
  acceptQuest(quest_id: string): Promise<{ profile: PlayerProfile }>;
  claimQuest(
    quest_id: string,
    reward_claim_token: string,
  ): Promise<{ profile: PlayerProfile; already_claimed?: boolean }>;
  equipWardrobe(payload: {
    slot: OutfitSlot;
    piece_id: string | null;
    is_transmog: boolean;
  }): Promise<{ profile: PlayerProfile }>;
  craftOutfit(set_id: string): Promise<{ profile: PlayerProfile; new_tier: OutfitTier }>;
  buyShopItem(item_id: string, qty: number): Promise<{ profile: PlayerProfile }>;
  getMarket(): Promise<{ listings: MarketListing[] }>;
  listMarket(
    pokemon_uid: string,
    price_pokedollars: number,
  ): Promise<{ profile: PlayerProfile; listing: MarketListing }>;
  buyMarket(listing_id: string): Promise<{ profile: PlayerProfile }>;
  tradeNpc(
    species_id: number,
    pokemon_uid: string,
  ): Promise<{ profile: PlayerProfile; received: PokemonInstance }>;
  getPvpLeaderboard(): Promise<{ leaderboard: PvpLeaderboardEntry[] }>;
  startPvp(payload: {
    mode: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM' | 'BATTLE_TOWER';
    rental_relics?: Record<string, string>;
  }): Promise<{ battle: BattleSnapshot }>;
  getRaids(): Promise<{ bosses: RaidBossDef[]; active_lobbies: RaidLobbyInfo[] }>;
  startRaid(event_id: string, mode: '4P' | '12P'): Promise<{ battle: BattleSnapshot }>;
  getGuilds(): Promise<{ guilds: GuildInfo[] }>;
  createGuild(payload: {
    name: string;
    tag: string;
    gym_type: PokemonType;
  }): Promise<{ profile: PlayerProfile; guild: GuildInfo }>;
  joinGuild(guild_id: string): Promise<{ profile: PlayerProfile; guild: GuildInfo }>;
  challengeGuildGym(guild_id: string): Promise<{ battle: BattleSnapshot }>;
  daycareDeposit(pokemon_uid: string): Promise<{ profile: PlayerProfile }>;
  daycareWithdraw(pokemon_uid: string): Promise<{ profile: PlayerProfile }>;
  daycareBreed(): Promise<{ profile: PlayerProfile; hatched: PokemonInstance }>;
  flyToZone(target_zone: string): Promise<{ profile: PlayerProfile }>;
  battleActionHttp(
    battle_id: string,
    action: BattleAction,
  ): Promise<{ battle: BattleSnapshot; profile: PlayerProfile }>;
  triggerWildHttp(opts?: {
    shaking?: boolean;
    target_species_id?: number;
  }): Promise<{ battle: BattleSnapshot }>;
  interactNpcHttp(npc_id: string): Promise<NpcInteractResponse>;
  getDailyState(): Promise<{ profile: PlayerProfile }>;
  claimDailyLogin(): Promise<{
    profile: PlayerProfile;
    streak_day: number;
    reward: { day: number; label: string };
  }>;
  claimDailyMission(mission_id: string): Promise<{ profile: PlayerProfile }>;
  openWorldChest(payload: {
    zone_id?: string;
    chest_id: string;
    kind: 'rare' | 'supply';
  }): Promise<{
    profile: PlayerProfile;
    already_opened: boolean;
    pokedollars_gained: number;
    items_gained: Array<{ item_id: string; qty: number }>;
  }>;
  onMessage(handler: (msg: ServerWsMessage) => void): () => void;
  onConnectionChange(handler: (connected: boolean) => void): () => void;
  isWsOpen(): boolean;
  connectWs(token: string, platform: 'pc' | 'mobile'): void;
  disconnectWs(): void;
  sendWs(msg: ClientWsMessage): boolean;
}

/**
 * Full REST (35 endpoints) + WebSocket (`/ws`) client strictly aligned with
 * the Shared Server/UI-Kit API Contract.
 */
export class GameNetClient implements IGameClient {
  public readonly apiUrl: string;
  public readonly wsUrl: string;

  private token: string | null = null;
  private ws: WebSocket | null = null;
  private wsPlatform: 'pc' | 'mobile' = 'pc';
  private shouldReconnect = false;
  private reconnectAttempts = 0;
  private reconnectTimer: ReturnType<typeof setTimeout> | null = null;
  private pingTimer: ReturnType<typeof setInterval> | null = null;

  private messageHandlers = new Set<(msg: ServerWsMessage) => void>();
  private connectionHandlers = new Set<(connected: boolean) => void>();

  constructor(options: GameNetClientOptions = {}) {
    this.apiUrl = (options.apiUrl ?? resolveDefaultApiUrl()).replace(/\/+$/, '');
    this.wsUrl = options.wsUrl ?? deriveWsUrl(this.apiUrl);
    this.token = options.token ?? null;
  }

  public setToken(token: string | null): void {
    this.token = token;
  }

  public getToken(): string | null {
    return this.token;
  }

  private async request<T>(method: 'GET' | 'POST', path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = {
      Accept: 'application/json',
    };
    if (body !== undefined) {
      headers['Content-Type'] = 'application/json';
    }
    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
    }

    const res = await fetch(`${this.apiUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    const text = await res.text();
    let parsed: unknown = null;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        parsed = null;
      }
    }

    if (!res.ok) {
      const errMsg =
        parsed && typeof parsed === 'object' && 'error' in parsed && typeof (parsed as { error: unknown }).error === 'string'
          ? (parsed as { error: string }).error
          : `Lỗi máy chủ (${res.status})`;
      throw new ApiError(res.status, errMsg);
    }

    return parsed as T;
  }

  // ==========================================================================
  // 35 REST API ENDPOINTS (100% Contract Match)
  // ==========================================================================

  /** 1. GET /health */
  public getHealth(): Promise<HealthResponse> {
    return this.request<HealthResponse>('GET', '/health');
  }

  /** 2. POST /api/auth/register */
  public register(payload: {
    username: string;
    password: string;
    display_name: string;
  }): Promise<AuthResponse> {
    return this.request<AuthResponse>('POST', '/api/auth/register', payload);
  }

  /** 3. POST /api/auth/login */
  public login(payload: { username: string; password: string }): Promise<AuthResponse> {
    return this.request<AuthResponse>('POST', '/api/auth/login', payload);
  }

  /** 4. POST /api/auth/guest */
  public loginGuest(payload: { display_name?: string } = {}): Promise<AuthResponse> {
    return this.request<AuthResponse>('POST', '/api/auth/guest', payload);
  }

  /** 5. GET /api/profile */
  public getProfile(): Promise<ProfileResponse> {
    return this.request<ProfileResponse>('GET', '/api/profile');
  }

  /** 6. POST /api/starter/choose */
  public chooseStarter(
    starter: 'bulbasaur' | 'charmander' | 'squirtle',
  ): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/starter/choose', { starter });
  }

  /** 7. POST /api/party/reorder */
  public reorderParty(payload: {
    party_uids: string[];
    box_uids: string[];
    partner_uid: string | null;
  }): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/party/reorder', payload);
  }

  /** 8. POST /api/pokemon/equip */
  public equipPokemon(payload: {
    pokemon_uid: string;
    held_item_id?: string | null;
    cosmetic_id?: string | null;
  }): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/pokemon/equip', payload);
  }

  /** 9. POST /api/pokemon/learn-move */
  public learnMove(payload: {
    pokemon_uid: string;
    source_type: 'tm' | 'tutor';
    code: string;
    replace_index: number;
  }): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/pokemon/learn-move', payload);
  }

  /** 10. POST /api/pokemon/evolve */
  public evolvePokemon(payload: {
    pokemon_uid: string;
    item_id?: string;
  }): Promise<EvolvePokemonResponse> {
    return this.request<EvolvePokemonResponse>(
      'POST',
      '/api/pokemon/evolve',
      payload,
    );
  }

  /** 10B. POST /api/pokemon/resolve-move */
  public resolvePendingMoveLearn(payload: {
    pokemon_uid: string;
    move_name: string;
    replace_index: number | null;
  }): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>(
      'POST',
      '/api/pokemon/resolve-move',
      payload,
    );
  }

  /** 10C. POST /api/pokemon/relearn-move */
  public relearnMove(payload: {
    pokemon_uid: string;
    move_name: string;
    replace_index: number;
  }): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>(
      'POST',
      '/api/pokemon/relearn-move',
      payload,
    );
  }

  /** 11. POST /api/pokemon/heal */
  public healPokemon(
    payload: { item_id?: string; pokemon_uid?: string } = {},
  ): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/pokemon/heal', payload);
  }

  /** 12. POST /api/quests/accept */
  public acceptQuest(quest_id: string): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/quests/accept', { quest_id });
  }

  /** 13. POST /api/quests/claim */
  public claimQuest(
    quest_id: string,
    reward_claim_token: string,
  ): Promise<{ profile: PlayerProfile; already_claimed?: boolean }> {
    return this.request<{ profile: PlayerProfile; already_claimed?: boolean }>(
      'POST',
      '/api/quests/claim',
      { quest_id, reward_claim_token },
    );
  }

  /** 14. POST /api/wardrobe/equip */
  public equipWardrobe(payload: {
    slot: OutfitSlot;
    piece_id: string | null;
    is_transmog: boolean;
  }): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/wardrobe/equip', payload);
  }

  /** 15. POST /api/wardrobe/craft */
  public craftOutfit(set_id: string): Promise<{ profile: PlayerProfile; new_tier: OutfitTier }> {
    return this.request<{ profile: PlayerProfile; new_tier: OutfitTier }>(
      'POST',
      '/api/wardrobe/craft',
      { set_id },
    );
  }

  /** 16. POST /api/shop/buy */
  public buyShopItem(item_id: string, qty: number): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/shop/buy', { item_id, qty });
  }

  /** 17. GET /api/market */
  public getMarket(): Promise<{ listings: MarketListing[] }> {
    return this.request<{ listings: MarketListing[] }>('GET', '/api/market');
  }

  /** 18. POST /api/market/list */
  public listMarket(
    pokemon_uid: string,
    price_pokedollars: number,
  ): Promise<{ profile: PlayerProfile; listing: MarketListing }> {
    return this.request<{ profile: PlayerProfile; listing: MarketListing }>(
      'POST',
      '/api/market/list',
      { pokemon_uid, price_pokedollars },
    );
  }

  /** 19. POST /api/market/buy */
  public buyMarket(listing_id: string): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/market/buy', { listing_id });
  }

  /** 20. POST /api/trade/npc */
  public tradeNpc(
    species_id: number,
    pokemon_uid: string,
  ): Promise<{ profile: PlayerProfile; received: PokemonInstance }> {
    return this.request<{ profile: PlayerProfile; received: PokemonInstance }>(
      'POST',
      '/api/trade/npc',
      { species_id, pokemon_uid },
    );
  }

  /** 21. GET /api/pvp/leaderboard */
  public getPvpLeaderboard(): Promise<{ leaderboard: PvpLeaderboardEntry[] }> {
    return this.request<{ leaderboard: PvpLeaderboardEntry[] }>('GET', '/api/pvp/leaderboard');
  }

  /** 22. POST /api/pvp/start */
  public startPvp(payload: {
    mode: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM' | 'BATTLE_TOWER';
    rental_relics?: Record<string, string>;
  }): Promise<{ battle: BattleSnapshot }> {
    return this.request<{ battle: BattleSnapshot }>('POST', '/api/pvp/start', payload);
  }

  /** 23. GET /api/raids */
  public getRaids(): Promise<{ bosses: RaidBossDef[]; active_lobbies: RaidLobbyInfo[] }> {
    return this.request<{ bosses: RaidBossDef[]; active_lobbies: RaidLobbyInfo[] }>(
      'GET',
      '/api/raids',
    );
  }

  /** 24. POST /api/raids/start */
  public startRaid(event_id: string, mode: '4P' | '12P'): Promise<{ battle: BattleSnapshot }> {
    return this.request<{ battle: BattleSnapshot }>('POST', '/api/raids/start', {
      event_id,
      mode,
    });
  }

  /** 25. GET /api/guilds */
  public getGuilds(): Promise<{ guilds: GuildInfo[] }> {
    return this.request<{ guilds: GuildInfo[] }>('GET', '/api/guilds');
  }

  /** 26. POST /api/guilds/create */
  public createGuild(payload: {
    name: string;
    tag: string;
    gym_type: PokemonType;
  }): Promise<{ profile: PlayerProfile; guild: GuildInfo }> {
    return this.request<{ profile: PlayerProfile; guild: GuildInfo }>(
      'POST',
      '/api/guilds/create',
      payload,
    );
  }

  /** 27. POST /api/guilds/join */
  public joinGuild(guild_id: string): Promise<{ profile: PlayerProfile; guild: GuildInfo }> {
    return this.request<{ profile: PlayerProfile; guild: GuildInfo }>('POST', '/api/guilds/join', {
      guild_id,
    });
  }

  /** 28. POST /api/guilds/gym-challenge */
  public challengeGuildGym(guild_id: string): Promise<{ battle: BattleSnapshot }> {
    return this.request<{ battle: BattleSnapshot }>('POST', '/api/guilds/gym-challenge', {
      guild_id,
    });
  }

  /** 29. POST /api/daycare/deposit */
  public daycareDeposit(pokemon_uid: string): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/daycare/deposit', {
      pokemon_uid,
    });
  }

  /** 30. POST /api/daycare/withdraw */
  public daycareWithdraw(pokemon_uid: string): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/daycare/withdraw', {
      pokemon_uid,
    });
  }

  /** 31. POST /api/daycare/breed */
  public daycareBreed(): Promise<{ profile: PlayerProfile; hatched: PokemonInstance }> {
    return this.request<{ profile: PlayerProfile; hatched: PokemonInstance }>(
      'POST',
      '/api/daycare/breed',
      {},
    );
  }

  /** 32. POST /api/world/fly */
  public flyToZone(target_zone: string): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/world/fly', { target_zone });
  }

  /** 33. POST /api/battle/action (HTTP fallback alongside WS BATTLE_ACTION) */
  public battleActionHttp(
    battle_id: string,
    action: BattleAction,
  ): Promise<{ battle: BattleSnapshot; profile: PlayerProfile }> {
    return this.request<{ battle: BattleSnapshot; profile: PlayerProfile }>(
      'POST',
      '/api/battle/action',
      { battle_id, action },
    );
  }

  /** 34. POST /api/battle/wild (HTTP fallback alongside WS TRIGGER_ENCOUNTER) */
  public triggerWildHttp(opts?: {
    shaking?: boolean;
    target_species_id?: number;
  }): Promise<{ battle: BattleSnapshot }> {
    return this.request<{ battle: BattleSnapshot }>('POST', '/api/battle/wild', opts ?? {});
  }

  /** 35. POST /api/npc/interact */
  public interactNpcHttp(npc_id: string): Promise<NpcInteractResponse> {
    return this.request<NpcInteractResponse>('POST', '/api/npc/interact', { npc_id });
  }

  /** 36. GET /api/daily */
  public getDailyState(): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('GET', '/api/daily');
  }

  /** 37. POST /api/daily/login */
  public claimDailyLogin(): Promise<{
    profile: PlayerProfile;
    streak_day: number;
    reward: { day: number; label: string };
  }> {
    return this.request('POST', '/api/daily/login', {});
  }

  /** 38. POST /api/daily/mission-claim */
  public claimDailyMission(mission_id: string): Promise<{ profile: PlayerProfile }> {
    return this.request<{ profile: PlayerProfile }>('POST', '/api/daily/mission-claim', {
      mission_id,
    });
  }

  /** 39. POST /api/world/chest */
  public openWorldChest(payload: {
    zone_id?: string;
    chest_id: string;
    kind: 'rare' | 'supply';
  }): Promise<{
    profile: PlayerProfile;
    already_opened: boolean;
    pokedollars_gained: number;
    items_gained: Array<{ item_id: string; qty: number }>;
  }> {
    return this.request('POST', '/api/world/chest', payload);
  }

  // ==========================================================================
  // WEBSOCKET (/ws) — AUTH, Exponential Backoff Reconnect & Heartbeat PING
  // ==========================================================================

  public onMessage(handler: (msg: ServerWsMessage) => void): () => void {
    this.messageHandlers.add(handler);
    return () => {
      this.messageHandlers.delete(handler);
    };
  }

  public onConnectionChange(handler: (connected: boolean) => void): () => void {
    this.connectionHandlers.add(handler);
    return () => {
      this.connectionHandlers.delete(handler);
    };
  }

  public isWsOpen(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  public connectWs(token: string, platform: 'pc' | 'mobile'): void {
    this.token = token;
    this.wsPlatform = platform;
    this.shouldReconnect = true;
    this.reconnectAttempts = 0;
    this.openSocket();
  }

  public disconnectWs(): void {
    this.shouldReconnect = false;
    this.clearTimers();
    if (this.ws) {
      try {
        this.ws.close(1000, 'Client disconnect');
      } catch {
        // Ignore close errors
      }
      this.ws = null;
    }
    this.emitConnection(false);
  }

  public sendWs(msg: ClientWsMessage): boolean {
    if (!this.isWsOpen() || !this.ws) return false;
    try {
      this.ws.send(JSON.stringify(msg));
      return true;
    } catch {
      return false;
    }
  }

  private openSocket(): void {
    if (typeof WebSocket === 'undefined') return;
    this.clearTimers();

    if (this.ws) {
      try {
        this.ws.onclose = null;
        this.ws.onerror = null;
        this.ws.onmessage = null;
        this.ws.onopen = null;
        this.ws.close();
      } catch {
        // Ignore
      }
      this.ws = null;
    }

    let socket: WebSocket;
    try {
      socket = new WebSocket(this.wsUrl);
    } catch {
      this.scheduleReconnect();
      return;
    }

    this.ws = socket;

    socket.onopen = () => {
      this.reconnectAttempts = 0;
      this.emitConnection(true);
      if (this.token) {
        this.sendWs({
          type: 'AUTH',
          token: this.token,
          platform: this.wsPlatform,
        });
      }
      this.startHeartbeat();
    };

    socket.onmessage = (event) => {
      if (typeof event.data !== 'string') return;
      try {
        const parsed = JSON.parse(event.data) as ServerWsMessage;
        for (const handler of this.messageHandlers) {
          handler(parsed);
        }
      } catch {
        // Ignore malformed payloads
      }
    };

    socket.onerror = () => {
      // onclose will handle cleanup and reconnect
    };

    socket.onclose = () => {
      this.clearHeartbeat();
      if (this.ws === socket) {
        this.ws = null;
      }
      this.emitConnection(false);
      if (this.shouldReconnect && this.token) {
        this.scheduleReconnect();
      }
    };
  }

  private startHeartbeat(): void {
    this.clearHeartbeat();
    this.pingTimer = setInterval(() => {
      if (this.isWsOpen()) {
        this.sendWs({ type: 'PING', ts: Date.now() });
      }
    }, 20_000);
  }

  private clearHeartbeat(): void {
    if (this.pingTimer !== null) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
  }

  private clearTimers(): void {
    this.clearHeartbeat();
    if (this.reconnectTimer !== null) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private scheduleReconnect(): void {
    if (!this.shouldReconnect || !this.token) return;
    if (this.reconnectTimer !== null) return;

    const delayMs = Math.min(15_000, 1000 * Math.pow(2, this.reconnectAttempts));
    this.reconnectAttempts += 1;
    this.reconnectTimer = setTimeout(() => {
      this.reconnectTimer = null;
      if (this.shouldReconnect && this.token) {
        this.openSocket();
      }
    }, delayMs);
  }

  private emitConnection(connected: boolean): void {
    for (const handler of this.connectionHandlers) {
      handler(connected);
    }
  }
}
