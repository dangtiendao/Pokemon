import {
  BFS_BY_ID,
  ZONES_BY_ID,
  type OutfitSlot,
  type OutfitTier,
  type PokemonType,
  type RaidBossDef,
} from '@pokemon/game-data';
import {
  BattleService,
  EXIT_INTERIOR_TARGET,
  EconomyService,
  INTERIOR_ZONES_BY_ID,
  QuestService,
  claimDailyLogin as claimDailyLoginSvc,
  claimDailyMission as claimDailyMissionSvc,
  ensureDailyState,
  getWorldClock,
  isInteriorZoneId,
  openWorldChest as openWorldChestSvc,
  resolveZoneOrInteriorDef,
  type BattleAction,
  type BattleSnapshot,
  type ChatMessage,
  type ClientWsMessage,
  type GuildInfo,
  type MarketListing,
  type PlayerProfile,
  type PokemonInstance,
  type RaidLobbyInfo,
  type ServerWsMessage,
  type WorldClockState,
} from '@pokemon/shared';
import type {
  AuthResponse,
  EvolvePokemonResponse,
  HealthResponse,
  IGameClient,
  NpcInteractResponse,
  ProfileResponse,
  PvpLeaderboardEntry,
} from './netClient';
import { OFFLINE_PLAYER_ID, OfflineGameDatabase } from './offlineDb';

const OFFLINE_TOKEN = 'offline_local_token';

const AI_LEADERBOARD: PvpLeaderboardEntry[] = [
  { id: 'ai_red', display_name: 'Red (AI)', pvp_elo: 1850, pvp_wins: 48, pvp_losses: 6, battle_tower_streak: 42 },
  { id: 'ai_blue', display_name: 'Blue (AI)', pvp_elo: 1720, pvp_wins: 39, pvp_losses: 11, battle_tower_streak: 31 },
  { id: 'ai_lance', display_name: 'Lance (AI)', pvp_elo: 1640, pvp_wins: 33, pvp_losses: 14, battle_tower_streak: 25 },
  { id: 'ai_sabrina', display_name: 'Sabrina (AI)', pvp_elo: 1490, pvp_wins: 24, pvp_losses: 16, battle_tower_streak: 18 },
];

export class OfflineGameClient implements IGameClient {
  public readonly db: OfflineGameDatabase;
  private readonly questService: QuestService;
  private readonly battleService: BattleService;
  private readonly economyService: EconomyService;

  private token: string | null = OFFLINE_TOKEN;
  private platform: 'pc' | 'mobile' = 'pc';
  private connected = false;
  private clockTimer: ReturnType<typeof setInterval> | null = null;

  private readonly messageHandlers = new Set<(msg: ServerWsMessage) => void>();
  private readonly connectionHandlers = new Set<(connected: boolean) => void>();

  constructor(db?: OfflineGameDatabase) {
    this.db = db ?? new OfflineGameDatabase();
    this.questService = new QuestService(this.db);
    this.battleService = new BattleService(this.db, this.questService);
    this.economyService = new EconomyService(this.db, this.questService, this.battleService);
  }

  public async init(): Promise<{ restoredFromMirror: boolean }> {
    return this.db.init();
  }

  private getProfileOrThrow(): PlayerProfile {
    const profile = this.db.getProfileById(OFFLINE_PLAYER_ID);
    if (!profile) {
      throw new Error('Không tìm thấy dữ liệu lưu Offline.');
    }
    return profile;
  }

  private emitMessage(msg: ServerWsMessage): void {
    for (const handler of this.messageHandlers) {
      handler(msg);
    }
  }

  private emitConnection(connected: boolean): void {
    this.connected = connected;
    for (const handler of this.connectionHandlers) {
      handler(connected);
    }
  }

  public setToken(token: string | null): void {
    this.token = token;
  }

  public getToken(): string | null {
    return this.token;
  }

  public async exportSaveBytes(): Promise<Uint8Array> {
    return this.db.exportEncryptedSave();
  }

  public async importSaveBytes(bytes: Uint8Array): Promise<PlayerProfile> {
    const profile = await this.db.importEncryptedSave(bytes);
    this.emitMessage({ type: 'PROFILE_SYNC', profile });
    return profile;
  }

  public async getHealth(): Promise<HealthResponse> {
    return {
      ok: true,
      players_online: 1,
      zones_count: Object.keys(ZONES_BY_ID).length,
      world_clock: getWorldClock(),
    };
  }

  public async register(payload: {
    username: string;
    password: string;
    display_name: string;
  }): Promise<AuthResponse> {
    await this.init();
    const profile = this.getProfileOrThrow();
    const cleanName = payload.display_name.trim() || profile.display_name;
    profile.display_name = cleanName;
    if (payload.username.trim()) {
      profile.username = payload.username.trim();
    }
    this.db.saveProfile(profile);
    this.token = OFFLINE_TOKEN;
    return { token: OFFLINE_TOKEN, profile, world_clock: getWorldClock() };
  }

  public async login(_payload: { username: string; password: string }): Promise<AuthResponse> {
    return this.loginGuest();
  }

  public async loginGuest(payload: { display_name?: string } = {}): Promise<AuthResponse> {
    await this.init();
    const profile = this.getProfileOrThrow();
    if (payload.display_name && payload.display_name.trim()) {
      profile.display_name = payload.display_name.trim();
      this.db.saveProfile(profile);
    }
    this.token = OFFLINE_TOKEN;
    return { token: OFFLINE_TOKEN, profile, world_clock: getWorldClock() };
  }

  public async getProfile(): Promise<ProfileResponse> {
    await this.init();
    return {
      profile: this.getProfileOrThrow(),
      world_clock: getWorldClock(),
    };
  }

  public async chooseStarter(
    starter: 'bulbasaur' | 'charmander' | 'squirtle',
  ): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.chooseStarter(this.getProfileOrThrow(), starter);
    return { profile };
  }

  public async reorderParty(payload: {
    party_uids: string[];
    box_uids: string[];
    partner_uid: string | null;
  }): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.reorderParty(
      this.getProfileOrThrow(),
      payload.party_uids,
      payload.box_uids,
      payload.partner_uid,
    );
    return { profile };
  }

  public async equipPokemon(payload: {
    pokemon_uid: string;
    held_item_id?: string | null;
    cosmetic_id?: string | null;
  }): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.equipPokemon(
      this.getProfileOrThrow(),
      payload.pokemon_uid,
      payload.held_item_id,
      payload.cosmetic_id,
    );
    return { profile };
  }

  public async learnMove(payload: {
    pokemon_uid: string;
    source_type: 'tm' | 'tutor';
    code: string;
    replace_index: number;
  }): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.learnMove(
      this.getProfileOrThrow(),
      payload.pokemon_uid,
      payload.source_type,
      payload.code,
      payload.replace_index,
    );
    return { profile };
  }

  public async evolvePokemon(payload: {
    pokemon_uid: string;
    item_id?: string;
  }): Promise<EvolvePokemonResponse> {
    return this.economyService.evolvePokemon(
      this.getProfileOrThrow(),
      payload.pokemon_uid,
      payload.item_id,
      getWorldClock(),
    );
  }

  public async resolvePendingMoveLearn(payload: {
    pokemon_uid: string;
    move_name: string;
    replace_index: number | null;
  }): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.resolvePendingMoveLearn(
      this.getProfileOrThrow(),
      payload.pokemon_uid,
      payload.move_name,
      payload.replace_index,
    );
    return { profile };
  }

  public async relearnMove(payload: {
    pokemon_uid: string;
    move_name: string;
    replace_index: number;
  }): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.relearnMove(
      this.getProfileOrThrow(),
      payload.pokemon_uid,
      payload.move_name,
      payload.replace_index,
    );
    return { profile };
  }

  public async healPokemon(
    payload: { item_id?: string; pokemon_uid?: string } = {},
  ): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.healPokemon(
      this.getProfileOrThrow(),
      payload.item_id,
      payload.pokemon_uid,
    );
    return { profile };
  }

  public async acceptQuest(quest_id: string): Promise<{ profile: PlayerProfile }> {
    const profile = this.questService.acceptQuest(this.getProfileOrThrow(), quest_id);
    return { profile };
  }

  public async claimQuest(
    quest_id: string,
    reward_claim_token: string,
  ): Promise<{ profile: PlayerProfile; already_claimed?: boolean }> {
    const res = this.questService.claimQuestReward(this.getProfileOrThrow(), quest_id, reward_claim_token);
    return res.already_claimed
      ? { profile: res.profile, already_claimed: true }
      : { profile: res.profile };
  }

  public async equipWardrobe(payload: {
    slot: OutfitSlot;
    piece_id: string | null;
    is_transmog: boolean;
  }): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.equipWardrobe(
      this.getProfileOrThrow(),
      payload.slot,
      payload.piece_id,
      payload.is_transmog,
    );
    return { profile };
  }

  public async craftOutfit(set_id: string): Promise<{ profile: PlayerProfile; new_tier: OutfitTier }> {
    return this.economyService.craftWardrobe(this.getProfileOrThrow(), set_id);
  }

  public async buyShopItem(item_id: string, qty: number): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.buyShopItem(this.getProfileOrThrow(), item_id, qty);
    return { profile };
  }

  public async getMarket(): Promise<{ listings: MarketListing[] }> {
    return { listings: this.economyService.listMarket() };
  }

  public async listMarket(
    pokemon_uid: string,
    price_pokedollars: number,
  ): Promise<{ profile: PlayerProfile; listing: MarketListing }> {
    return this.economyService.createMarketListing(
      this.getProfileOrThrow(),
      pokemon_uid,
      price_pokedollars,
    );
  }

  public async buyMarket(listing_id: string): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.buyMarketListing(this.getProfileOrThrow(), listing_id);
    return { profile };
  }

  public async tradeNpc(
    species_id: number,
    pokemon_uid: string,
  ): Promise<{ profile: PlayerProfile; received: PokemonInstance }> {
    return this.economyService.npcTrade(this.getProfileOrThrow(), species_id, pokemon_uid);
  }

  public async getPvpLeaderboard(): Promise<{ leaderboard: PvpLeaderboardEntry[] }> {
    const p = this.getProfileOrThrow();
    const selfEntry: PvpLeaderboardEntry = {
      id: p.id,
      display_name: `${p.display_name} (Bạn)`,
      pvp_elo: p.pvp_elo,
      pvp_wins: p.pvp_wins,
      pvp_losses: p.pvp_losses,
      battle_tower_streak: p.battle_tower_streak,
    };
    const combined = [...AI_LEADERBOARD, selfEntry].sort((a, b) => b.pvp_elo - a.pvp_elo);
    return { leaderboard: combined };
  }

  public async startPvp(payload: {
    mode: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM' | 'BATTLE_TOWER';
    rental_relics?: Record<string, string>;
  }): Promise<{ battle: BattleSnapshot }> {
    const battle = this.battleService.startPvpBattle(
      this.getProfileOrThrow(),
      payload.mode,
      payload.rental_relics,
      getWorldClock(),
    );
    return { battle };
  }

  public async getRaids(): Promise<{ bosses: RaidBossDef[]; active_lobbies: RaidLobbyInfo[] }> {
    return {
      bosses: [...this.battleService.getRaidBosses()],
      active_lobbies: this.battleService.getActiveRaidLobbies(),
    };
  }

  public async startRaid(event_id: string, mode: '4P' | '12P'): Promise<{ battle: BattleSnapshot }> {
    const battle = this.battleService.startRaidBattle(
      this.getProfileOrThrow(),
      event_id,
      mode,
      getWorldClock(),
    );
    return { battle };
  }

  public async getGuilds(): Promise<{ guilds: GuildInfo[] }> {
    return { guilds: this.economyService.listGuilds() };
  }

  public async createGuild(payload: {
    name: string;
    tag: string;
    gym_type: PokemonType;
  }): Promise<{ profile: PlayerProfile; guild: GuildInfo }> {
    return this.economyService.createGuild(
      this.getProfileOrThrow(),
      payload.name,
      payload.tag,
      payload.gym_type,
    );
  }

  public async joinGuild(guild_id: string): Promise<{ profile: PlayerProfile; guild: GuildInfo }> {
    return this.economyService.joinGuild(this.getProfileOrThrow(), guild_id);
  }

  public async challengeGuildGym(guild_id: string): Promise<{ battle: BattleSnapshot }> {
    const guild = this.db.getGuildById(guild_id);
    if (!guild) {
      throw new Error(`Không tìm thấy Bang hội "${guild_id}".`);
    }
    const battle = this.battleService.startGuildGymChallenge(
      this.getProfileOrThrow(),
      guild,
      getWorldClock(),
    );
    return { battle };
  }

  public async daycareDeposit(pokemon_uid: string): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.depositDaycare(this.getProfileOrThrow(), pokemon_uid);
    return { profile };
  }

  public async daycareWithdraw(pokemon_uid: string): Promise<{ profile: PlayerProfile }> {
    const profile = this.economyService.withdrawDaycare(this.getProfileOrThrow(), pokemon_uid);
    return { profile };
  }

  public async daycareBreed(): Promise<{ profile: PlayerProfile; hatched: PokemonInstance }> {
    return this.economyService.breedDaycare(this.getProfileOrThrow());
  }

  public async flyToZone(target_zone: string): Promise<{ profile: PlayerProfile }> {
    const { profile } = this.economyService.flyToZone(this.getProfileOrThrow(), target_zone);
    this.emitMessage({ type: 'PROFILE_SYNC', profile });
    this.emitMessage({
      type: 'ZONE_STATE',
      zone_id: profile.zone_id,
      channel: profile.channel,
      players: [],
    });
    return { profile };
  }

  public async battleActionHttp(
    battle_id: string,
    action: BattleAction,
  ): Promise<{ battle: BattleSnapshot; profile: PlayerProfile }> {
    return this.battleService.submitAction(
      this.getProfileOrThrow(),
      battle_id,
      action,
      getWorldClock(),
    );
  }

  public async triggerWildHttp(opts?: {
    shaking?: boolean;
    target_species_id?: number;
  }): Promise<{ battle: BattleSnapshot }> {
    const battle = this.battleService.startWildBattle(
      this.getProfileOrThrow(),
      getWorldClock(),
      opts ? { shaking: opts.shaking, targetSpeciesId: opts.target_species_id } : undefined,
    );
    return { battle };
  }

  public async interactNpcHttp(npc_id: string): Promise<NpcInteractResponse> {
    return this.economyService.interactWithNpc(this.getProfileOrThrow(), npc_id, getWorldClock());
  }

  public async getDailyState(): Promise<{ profile: PlayerProfile }> {
    const profile = this.getProfileOrThrow();
    ensureDailyState(profile);
    this.db.saveProfile(profile);
    return { profile };
  }

  public async claimDailyLogin(): Promise<{
    profile: PlayerProfile;
    streak_day: number;
    reward: { day: number; label: string };
  }> {
    return claimDailyLoginSvc(this.db, this.getProfileOrThrow());
  }

  public async claimDailyMission(mission_id: string): Promise<{ profile: PlayerProfile }> {
    const res = claimDailyMissionSvc(this.db, this.getProfileOrThrow(), mission_id);
    return { profile: res.profile };
  }

  public async openWorldChest(payload: {
    zone_id?: string;
    chest_id: string;
    kind: 'rare' | 'supply';
  }): Promise<{
    profile: PlayerProfile;
    already_opened: boolean;
    pokedollars_gained: number;
    items_gained: Array<{ item_id: string; qty: number }>;
  }> {
    const profile = this.getProfileOrThrow();
    return openWorldChestSvc(
      this.db,
      profile,
      payload.zone_id ?? profile.zone_id,
      payload.chest_id,
      payload.kind,
    );
  }

  // ==================== IN-MEMORY WS SIMULATION ====================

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
    return this.connected;
  }

  public connectWs(token: string, platform: 'pc' | 'mobile'): void {
    this.token = token || OFFLINE_TOKEN;
    this.platform = platform;
    this.emitConnection(true);

    const profile = this.getProfileOrThrow();
    this.emitMessage({
      type: 'WELCOME',
      profile,
      world_clock: getWorldClock(),
      zone_players: [],
    });

    if (this.clockTimer) clearInterval(this.clockTimer);
    this.clockTimer = setInterval(() => {
      this.emitMessage({ type: 'WORLD_CLOCK', clock: getWorldClock() });
    }, 15_000);
  }

  public disconnectWs(): void {
    if (this.clockTimer) {
      clearInterval(this.clockTimer);
      this.clockTimer = null;
    }
    this.emitConnection(false);
  }

  public sendWs(msg: ClientWsMessage): boolean {
    if (!this.connected) return false;
    try {
      const profile = this.getProfileOrThrow();
      const clock = getWorldClock();

      switch (msg.type) {
        case 'PING':
          this.emitMessage({ type: 'PONG', ts: msg.ts });
          break;
        case 'MOVE': {
          const zone = resolveZoneOrInteriorDef(profile.zone_id);
          const maxX = zone ? zone.width - 1 : 29;
          const maxY = zone ? zone.height - 1 : 23;
          profile.x = Math.max(0, Math.min(maxX, Math.round(msg.x)));
          profile.y = Math.max(0, Math.min(maxY, Math.round(msg.y)));
          if (msg.facing === 'up' || msg.facing === 'down' || msg.facing === 'left' || msg.facing === 'right') {
            profile.facing = msg.facing;
          }
          this.db.saveProfile(profile);
          break;
        }
        case 'PORTAL': {
          if (msg.target_zone === EXIT_INTERIOR_TARGET) {
            const ret = profile.interior_return_pos ?? { zone_id: 'pallet_town', x: 16, y: 13 };
            const outerZone = resolveZoneOrInteriorDef(ret.zone_id) ?? ZONES_BY_ID['pallet_town']!;
            profile.zone_id = outerZone.id;
            profile.x = Math.max(0, Math.min(outerZone.width - 1, Math.round(ret.x)));
            profile.y = Math.max(0, Math.min(outerZone.height - 1, Math.round(ret.y)));
            profile.facing = 'down';
            profile.interior_return_pos = null;
            this.db.saveProfile(profile);
            this.emitMessage({ type: 'PROFILE_SYNC', profile });
            this.emitMessage({
              type: 'ZONE_STATE',
              zone_id: profile.zone_id,
              channel: profile.channel,
              players: [],
            });
            break;
          }
          const currentZone = resolveZoneOrInteriorDef(profile.zone_id);
          const targetZone = ZONES_BY_ID[msg.target_zone];
          if (!targetZone) {
            this.emitMessage({ type: 'TOAST', level: 'error', text: `Unknown zone "${msg.target_zone}".` });
            return true;
          }
          const portal = currentZone?.portals.find((p) => p.target_zone === msg.target_zone);
          if (portal?.required_bfs && !profile.unlocked_bfs.includes(portal.required_bfs)) {
            const bfsDef = BFS_BY_ID[portal.required_bfs];
            this.emitMessage({
              type: 'TOAST',
              level: 'warning',
              text: `Cần kỹ năng đồng hành ${portal.required_bfs} (${bfsDef?.name_vi ?? portal.required_bfs}) để đi qua lối này!`,
            });
            return true;
          }
          if (portal?.required_quest && profile.quests[portal.required_quest]?.status !== 'CLAIMED') {
            this.emitMessage({
              type: 'TOAST',
              level: 'warning',
              text: `Cần hoàn thành nhiệm vụ ${portal.required_quest} để mở khóa khu vực này!`,
            });
            return true;
          }
          profile.zone_id = targetZone.id;
          profile.interior_return_pos = null;
          profile.x = Math.max(0, Math.min(targetZone.width - 1, Math.round(msg.target_x)));
          profile.y = Math.max(0, Math.min(targetZone.height - 1, Math.round(msg.target_y)));
          this.questService.recordEvent(profile, { type: 'VISIT_ZONE', zoneId: targetZone.id });
          this.db.saveProfile(profile);
          this.emitMessage({ type: 'PROFILE_SYNC', profile });
          this.emitMessage({
            type: 'ZONE_STATE',
            zone_id: profile.zone_id,
            channel: profile.channel,
            players: [],
          });
          break;
        }
        case 'ENTER_INTERIOR': {
          const interior = INTERIOR_ZONES_BY_ID[msg.interior_id];
          if (!interior) return true;
          const outerZone = resolveZoneOrInteriorDef(profile.zone_id);
          if (!isInteriorZoneId(profile.zone_id)) {
            profile.interior_return_pos = {
              zone_id: profile.zone_id,
              x: Math.max(0, Math.min((outerZone?.width ?? 32) - 1, Math.round(msg.return_x))),
              y: Math.max(0, Math.min((outerZone?.height ?? 26) - 1, Math.round(msg.return_y))),
            };
          }
          profile.zone_id = interior.id;
          profile.x = interior.spawn_x;
          profile.y = interior.spawn_y;
          profile.facing = 'up';
          this.db.saveProfile(profile);
          this.emitMessage({ type: 'PROFILE_SYNC', profile });
          this.emitMessage({
            type: 'ZONE_STATE',
            zone_id: profile.zone_id,
            channel: profile.channel,
            players: [],
          });
          break;
        }
        case 'EXIT_INTERIOR': {
          const ret = profile.interior_return_pos ?? { zone_id: 'pallet_town', x: 16, y: 13 };
          const outerZone = resolveZoneOrInteriorDef(ret.zone_id) ?? ZONES_BY_ID['pallet_town']!;
          profile.zone_id = outerZone.id;
          profile.x = Math.max(0, Math.min(outerZone.width - 1, Math.round(ret.x)));
          profile.y = Math.max(0, Math.min(outerZone.height - 1, Math.round(ret.y)));
          profile.facing = 'down';
          profile.interior_return_pos = null;
          this.db.saveProfile(profile);
          this.emitMessage({ type: 'PROFILE_SYNC', profile });
          this.emitMessage({
            type: 'ZONE_STATE',
            zone_id: profile.zone_id,
            channel: profile.channel,
            players: [],
          });
          break;
        }
        case 'SWITCH_CHANNEL': {
          profile.channel = Math.max(1, Math.min(20, Math.round(msg.channel)));
          this.db.saveProfile(profile);
          this.emitMessage({ type: 'PROFILE_SYNC', profile });
          this.emitMessage({
            type: 'ZONE_STATE',
            zone_id: profile.zone_id,
            channel: profile.channel,
            players: [],
          });
          break;
        }
        case 'INTERACT_NPC': {
          const res = this.economyService.interactWithNpc(profile, msg.npc_id, clock);
          this.emitMessage({
            type: 'NPC_DIALOGUE',
            npc_id: res.dialogue.npc_id,
            npc_name: res.dialogue.npc_name,
            text: res.dialogue.text,
            ...(res.dialogue.action ? { action: res.dialogue.action } : {}),
          });
          if (res.battle) {
            this.emitMessage({ type: 'BATTLE_UPDATE', battle: res.battle });
          }
          this.emitMessage({ type: 'PROFILE_SYNC', profile: res.profile });
          break;
        }
        case 'TRIGGER_BFS': {
          const bfsDef = BFS_BY_ID[msg.bfs_id];
          if (!bfsDef) return true;
          if (!profile.unlocked_bfs.includes(msg.bfs_id)) {
            this.emitMessage({
              type: 'TOAST',
              level: 'warning',
              text: `Chưa mở khóa ${bfsDef.id} ${bfsDef.name_vi} (mở qua ${bfsDef.unlock_quest}).`,
            });
            return true;
          }
          if (msg.bfs_id === 'BFS-04' && msg.target_zone) {
            const { profile: updated } = this.economyService.flyToZone(profile, msg.target_zone);
            this.emitMessage({ type: 'PROFILE_SYNC', profile: updated });
            this.emitMessage({
              type: 'ZONE_STATE',
              zone_id: updated.zone_id,
              channel: updated.channel,
              players: [],
            });
            this.emitMessage({
              type: 'TOAST',
              level: 'success',
              text: `Đã bay tới ${ZONES_BY_ID[msg.target_zone]?.name_vi ?? msg.target_zone}!`,
            });
            return true;
          }
          this.emitMessage({
            type: 'TOAST',
            level: 'success',
            text: `Kích hoạt kỹ năng đồng hành ${bfsDef.id} (${bfsDef.name_vi})!`,
          });
          this.emitMessage({ type: 'PROFILE_SYNC', profile });
          break;
        }
        case 'TRIGGER_ENCOUNTER': {
          const battle = this.battleService.startWildBattle(profile, clock, {
            shaking: msg.shaking,
            targetSpeciesId: msg.target_species_id,
          });
          this.emitMessage({ type: 'BATTLE_UPDATE', battle });
          this.emitMessage({ type: 'PROFILE_SYNC', profile });
          break;
        }
        case 'BATTLE_ACTION': {
          const { battle, profile: updated } = this.battleService.submitAction(
            profile,
            msg.battle_id,
            msg.action,
            clock,
          );
          this.emitMessage({ type: 'BATTLE_UPDATE', battle });
          this.emitMessage({ type: 'PROFILE_SYNC', profile: updated });
          break;
        }
        case 'HEAL_PARTY': {
          const updated = this.economyService.healPokemon(profile);
          this.emitMessage({ type: 'PROFILE_SYNC', profile: updated });
          this.emitMessage({
            type: 'TOAST',
            level: 'success',
            text: 'Toàn bộ đội hình Pokémon đã hồi phục 100% HP & PP!',
          });
          break;
        }
        case 'CHAT': {
          const text = (msg.text ?? '').trim().slice(0, 300);
          if (!text) return true;
          const chatMsg: ChatMessage = {
            id: globalThis.crypto.randomUUID(),
            channel: msg.channel,
            sender_id: profile.id,
            sender_name: `${profile.display_name} (${this.platform.toUpperCase()})`,
            text,
            timestamp: Date.now(),
          };
          this.emitMessage({ type: 'CHAT_MSG', message: chatMsg });
          break;
        }
      }
    } catch (err) {
      const text = err instanceof Error ? err.message : 'Lỗi xử lý Offline.';
      this.emitMessage({ type: 'TOAST', level: 'error', text });
    }
    return true;
  }
}
