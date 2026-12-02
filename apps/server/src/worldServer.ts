import crypto from 'node:crypto';
import {
  BFS_BY_ID,
  OUTFIT_PIECES_BY_ID,
  ZONES_BY_ID,
  type OutfitSlot,
  type OutfitTier,
} from '@pokemon/game-data';
import {
  EXIT_INTERIOR_TARGET,
  INTERIOR_ZONES_BY_ID,
  P2pTradeService,
  getWorldClock,
  isInteriorZoneId,
  resolveActiveLeadPokemon,
  resolveZoneOrInteriorDef,
  type ChatMessage,
  type ClientWsMessage,
  type OverworldPlayerState,
  type PlayerProfile,
  type ServerWsMessage,
} from '@pokemon/shared';
import { WebSocket, type WebSocketServer } from 'ws';
import type { BattleService } from './battleService';
import type { GameDatabase } from './db';
import type { EconomyService } from './economyService';
import { HttpError } from './errors';
import type { QuestService } from './questService';

const MIN_CHANNEL = 1;
const MAX_CHANNEL = 20;
const OUTFIT_SLOTS: readonly OutfitSlot[] = ['HEAD', 'BODY', 'LEGS_BOOTS', 'ACCESSORY_CLOAK'];

interface ConnectedClient {
  ws: WebSocket;
  playerId: string | null;
  platform: 'pc' | 'mobile';
  zoneId: string;
  channel: number;
}

export class WorldServer {
  private readonly clientsBySocket = new Map<WebSocket, ConnectedClient>();
  private readonly clientByPlayerId = new Map<string, ConnectedClient>();
  private readonly pvpQueue: Array<{
    playerId: string;
    mode: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM';
    joinedAt: number;
  }> = [];
  private readonly pvpChallenges = new Map<
    string,
    {
      challengeId: string;
      fromId: string;
      toId: string;
      mode: 'PVP_RANKED' | 'PVP_CUSTOM';
      createdAt: number;
    }
  >();
  private readonly tradeService: P2pTradeService;
  private clockTimer: NodeJS.Timeout | null = null;
  private multiTickTimer: NodeJS.Timeout | null = null;

  constructor(
    private readonly wss: WebSocketServer,
    private readonly db: GameDatabase,
    private readonly questService: QuestService,
    private readonly battleService: BattleService,
    private readonly economyService: EconomyService,
  ) {
    this.tradeService = new P2pTradeService(db);
    this.wss.on('connection', (ws) => this.handleConnection(ws));
  }

  startClockTicker(intervalMs: number = 15_000): void {
    if (!this.clockTimer) {
      this.clockTimer = setInterval(() => {
        const clock = getWorldClock();
        this.broadcastAll({ type: 'WORLD_CLOCK', clock });
      }, intervalMs);
      this.clockTimer.unref();
    }
    if (!this.multiTickTimer) {
      this.multiTickTimer = setInterval(() => this.tickMultiplayerQueues(), 1_000);
      this.multiTickTimer.unref();
    }
  }

  stop(): void {
    if (this.clockTimer) {
      clearInterval(this.clockTimer);
      this.clockTimer = null;
    }
    if (this.multiTickTimer) {
      clearInterval(this.multiTickTimer);
      this.multiTickTimer = null;
    }
    for (const client of this.clientsBySocket.values()) {
      try {
        client.ws.close(1001, 'Server shutting down');
      } catch {
        // ignore close errors
      }
    }
    this.clientsBySocket.clear();
    this.clientByPlayerId.clear();
  }

  getOnlineCount(): number {
    return this.clientByPlayerId.size;
  }

  private send(ws: WebSocket, msg: ServerWsMessage): void {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify(msg));
    }
  }

  private broadcastAll(msg: ServerWsMessage): void {
    const payload = JSON.stringify(msg);
    for (const client of this.clientByPlayerId.values()) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(payload);
      }
    }
  }

  private broadcastToZone(
    zoneId: string,
    channel: number,
    msg: ServerWsMessage,
    excludePlayerId?: string,
  ): void {
    const payload = JSON.stringify(msg);
    for (const client of this.clientByPlayerId.values()) {
      if (client.zoneId !== zoneId || client.channel !== channel) continue;
      if (excludePlayerId && client.playerId === excludePlayerId) continue;
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(payload);
      }
    }
  }

  private buildOverworldState(
    profile: PlayerProfile,
    platform: 'pc' | 'mobile',
  ): OverworldPlayerState {
    const outfitVisual: Record<OutfitSlot, string | null> = {
      HEAD: profile.wardrobe.transmog.HEAD ?? profile.wardrobe.equipped.HEAD ?? null,
      BODY: profile.wardrobe.transmog.BODY ?? profile.wardrobe.equipped.BODY ?? null,
      LEGS_BOOTS:
        profile.wardrobe.transmog.LEGS_BOOTS ?? profile.wardrobe.equipped.LEGS_BOOTS ?? null,
      ACCESSORY_CLOAK:
        profile.wardrobe.transmog.ACCESSORY_CLOAK ??
        profile.wardrobe.equipped.ACCESSORY_CLOAK ??
        null,
    };

    let highestTier: OutfitTier = 1;
    for (const slot of OUTFIT_SLOTS) {
      const pieceId = profile.wardrobe.equipped[slot];
      if (!pieceId) continue;
      const piece = OUTFIT_PIECES_BY_ID[pieceId];
      if (!piece) continue;
      const tier = profile.wardrobe.unlocked_sets[piece.set_id];
      if (tier && tier > highestTier) {
        highestTier = tier;
      }
    }

    const partner = resolveActiveLeadPokemon(profile.party);

    return {
      player_id: profile.id,
      display_name: profile.display_name,
      zone_id: profile.zone_id,
      channel: profile.channel,
      x: profile.x,
      y: profile.y,
      facing: profile.facing,
      platform,
      outfit_visual: outfitVisual,
      outfit_tier: highestTier,
      partner_species_id: partner?.species_id ?? null,
      partner_form_id: partner?.form_id ?? null,
      partner_is_shiny: partner?.is_shiny ?? false,
      partner_is_alpha: partner?.is_alpha ?? false,
      partner_cosmetic_id: partner?.cosmetic_id ?? null,
      in_battle: this.battleService.isPlayerInBattle(profile.id),
    };
  }

  private getZonePlayers(zoneId: string, channel: number): OverworldPlayerState[] {
    const players: OverworldPlayerState[] = [];
    for (const client of this.clientByPlayerId.values()) {
      if (client.zoneId !== zoneId || client.channel !== channel || !client.playerId) continue;
      const profile = this.db.getProfileById(client.playerId);
      if (!profile) continue;
      players.push(this.buildOverworldState(profile, client.platform));
    }
    return players;
  }

  /**
   * Synchronizes WS presence when a player moves zones via REST (e.g. POST /api/world/fly).
   */
  notifyPlayerZoneChanged(profile: PlayerProfile, oldZoneId: string, oldChannel: number): void {
    const client = this.clientByPlayerId.get(profile.id);
    if (!client) return;

    if (oldZoneId !== profile.zone_id || oldChannel !== profile.channel) {
      this.broadcastToZone(
        oldZoneId,
        oldChannel,
        { type: 'PLAYER_LEFT', player_id: profile.id },
        profile.id,
      );
      client.zoneId = profile.zone_id;
      client.channel = profile.channel;
      this.send(client.ws, { type: 'PROFILE_SYNC', profile });
      this.send(client.ws, {
        type: 'ZONE_STATE',
        zone_id: profile.zone_id,
        channel: profile.channel,
        players: this.getZonePlayers(profile.zone_id, profile.channel),
      });
      this.broadcastToZone(
        profile.zone_id,
        profile.channel,
        { type: 'PLAYER_MOVED', player: this.buildOverworldState(profile, client.platform) },
        profile.id,
      );
    } else {
      this.send(client.ws, { type: 'PROFILE_SYNC', profile });
    }
  }

  /**
   * Synchronizes WS presence & zone broadcast when player outfit/appearance changes via REST
   * (`POST /api/wardrobe/equip` or `POST /api/wardrobe/craft`).
   */
  notifyPlayerAppearanceChanged(profile: PlayerProfile): void {
    const client = this.clientByPlayerId.get(profile.id);
    if (!client) return;
    this.send(client.ws, { type: 'PROFILE_SYNC', profile });
    this.broadcastToZone(
      profile.zone_id,
      profile.channel,
      { type: 'PLAYER_MOVED', player: this.buildOverworldState(profile, client.platform) },
      profile.id,
    );
  }

  private handleConnection(ws: WebSocket): void {
    const client: ConnectedClient = {
      ws,
      playerId: null,
      platform: 'pc',
      zoneId: 'pallet_town',
      channel: 1,
    };
    this.clientsBySocket.set(ws, client);

    ws.on('message', (raw) => {
      try {
        const parsed = JSON.parse(raw.toString()) as ClientWsMessage;
        this.handleMessage(client, parsed);
      } catch (err) {
        const text =
          err instanceof HttpError
            ? err.message
            : err instanceof Error
              ? err.message
              : 'Malformed WebSocket message.';
        this.send(ws, { type: 'TOAST', level: 'error', text });
      }
    });

    ws.on('close', () => this.handleDisconnect(ws));
    ws.on('error', () => this.handleDisconnect(ws));
  }

  private tickMultiplayerQueues(): void {
    const now = Date.now();
    const clock = getWorldClock();

    // 1. Live PvP Matchmaking (pair 2 human players immediately; fallback to AI after 16s)
    for (const mode of ['PVP_RANKED', 'PVP_DRAFT', 'PVP_CUSTOM'] as const) {
      const idxList = this.pvpQueue
        .map((entry, idx) => ({ entry, idx }))
        .filter((item) => item.entry.mode === mode);

      while (idxList.length >= 2) {
        const aItem = idxList.shift()!;
        const bItem = idxList.shift()!;
        this.removePlayerFromPvpQueue(aItem.entry.playerId);
        this.removePlayerFromPvpQueue(bItem.entry.playerId);
        const leftProf = this.db.getProfileById(aItem.entry.playerId);
        const rightProf = this.db.getProfileById(bItem.entry.playerId);
        const leftClient = this.clientByPlayerId.get(aItem.entry.playerId);
        const rightClient = this.clientByPlayerId.get(bItem.entry.playerId);
        if (leftProf && rightProf && leftClient && rightClient) {
          const liveMode = mode === 'PVP_CUSTOM' ? 'PVP_CUSTOM' : 'PVP_RANKED';
          const match = this.battleService.startLivePvpPair(leftProf, rightProf, liveMode, clock);
          this.send(leftClient.ws, { type: 'PVP_QUEUE_STATUS', queued: false, mode });
          this.send(rightClient.ws, { type: 'PVP_QUEUE_STATUS', queued: false, mode });
          this.send(leftClient.ws, { type: 'BATTLE_UPDATE', battle: match.left.battle });
          this.send(rightClient.ws, { type: 'BATTLE_UPDATE', battle: match.right.battle });
        }
        // Re-index remaining queue entries after removal
        break;
      }
    }

    // Fallback to AI after 16s (15-20s window) when no other human matched
    for (let i = this.pvpQueue.length - 1; i >= 0; i--) {
      const entry = this.pvpQueue[i]!;
      const waited = now - entry.joinedAt;
      if (waited >= 16_000) {
        this.pvpQueue.splice(i, 1);
        const c = this.clientByPlayerId.get(entry.playerId);
        const p = this.db.getProfileById(entry.playerId);
        if (c && p) {
          try {
            const battle = this.battleService.startPvpBattle(p, entry.mode, undefined, clock);
            this.send(c.ws, {
              type: 'PVP_QUEUE_STATUS',
              queued: false,
              mode: entry.mode,
              waited_ms: waited,
              fallback_ai: true,
            });
            this.send(c.ws, { type: 'TOAST', level: 'info', text: 'Không tìm thấy đối thủ Online sau 16s — Đã ghép đấu với Ace AI!' });
            this.send(c.ws, { type: 'BATTLE_UPDATE', battle });
          } catch {
            this.send(c.ws, { type: 'PVP_QUEUE_STATUS', queued: false });
          }
        }
      }
    }

    // 2. Auto-start 20s Co-op Raid Lobbies with AI slot fill when countdown expires
    const expiredRaids = this.battleService.processExpiredLobbies(clock);
    for (const raid of expiredRaids) {
      for (const participant of raid.started) {
        const c = this.clientByPlayerId.get(participant.playerId);
        if (c) {
          this.send(c.ws, { type: 'BATTLE_UPDATE', battle: participant.battle });
          this.send(c.ws, { type: 'PROFILE_SYNC', profile: participant.profile });
          this.send(c.ws, { type: 'TOAST', level: 'success', text: 'Co-op Raid Boss 20s đã bắt đầu!' });
        }
      }
    }
  }

  private removePlayerFromPvpQueue(playerId: string): void {
    for (let i = this.pvpQueue.length - 1; i >= 0; i--) {
      if (this.pvpQueue[i]!.playerId === playerId) {
        this.pvpQueue.splice(i, 1);
      }
    }
  }

  private handleDisconnect(ws: WebSocket): void {
    const client = this.clientsBySocket.get(ws);
    if (!client) return;
    this.clientsBySocket.delete(ws);

    if (client.playerId) {
      this.removePlayerFromPvpQueue(client.playerId);
      const activeTrade = this.tradeService.getActiveTradeForPlayer(client.playerId);
      if (activeTrade) {
        this.tradeService.cancelTrade(activeTrade.tradeId);
        const partnerId =
          activeTrade.leftId === client.playerId ? activeTrade.rightId : activeTrade.leftId;
        const partnerClient = this.clientByPlayerId.get(partnerId);
        if (partnerClient) {
          this.send(partnerClient.ws, {
            type: 'P2P_TRADE_CLOSED',
            trade_id: activeTrade.tradeId,
            completed: false,
            reason: 'Đối tác đã ngắt kết nối.',
          });
        }
      }

      const current = this.clientByPlayerId.get(client.playerId);
      if (current && current.ws === ws) {
        this.clientByPlayerId.delete(client.playerId);
        this.broadcastToZone(
          client.zoneId,
          client.channel,
          { type: 'PLAYER_LEFT', player_id: client.playerId },
          client.playerId,
        );
      }
    }
  }

  private handleMessage(client: ConnectedClient, msg: ClientWsMessage): void {
    if (!msg || typeof msg !== 'object' || typeof msg.type !== 'string') {
      this.send(client.ws, { type: 'TOAST', level: 'error', text: 'Invalid message payload.' });
      return;
    }

    if (msg.type === 'PING') {
      this.send(client.ws, { type: 'PONG', ts: msg.ts });
      return;
    }

    if (msg.type === 'AUTH') {
      const account = this.db.getAccountByToken(msg.token);
      if (!account) {
        this.send(client.ws, { type: 'TOAST', level: 'error', text: 'Invalid authentication token.' });
        client.ws.close(4001, 'Unauthorized');
        return;
      }

      // Disconnect stale session if same account logs in elsewhere
      const prev = this.clientByPlayerId.get(account.id);
      if (prev && prev.ws !== client.ws) {
        this.broadcastToZone(
          prev.zoneId,
          prev.channel,
          { type: 'PLAYER_LEFT', player_id: account.id },
          account.id,
        );
        try {
          prev.ws.close(4002, 'Replaced by new connection');
        } catch {
          // ignore
        }
      }

      const profile = account.profile;
      const authZone = resolveZoneOrInteriorDef(profile.zone_id);
      if (authZone) {
        profile.x = Math.max(0, Math.min(authZone.width - 1, profile.x));
        profile.y = Math.max(0, Math.min(authZone.height - 1, profile.y));
      }
      client.playerId = profile.id;
      client.platform = msg.platform === 'mobile' ? 'mobile' : 'pc';
      client.zoneId = profile.zone_id;
      client.channel = Math.max(MIN_CHANNEL, Math.min(MAX_CHANNEL, profile.channel || 1));
      this.clientByPlayerId.set(profile.id, client);

      const zonePlayers = this.getZonePlayers(client.zoneId, client.channel);
      this.send(client.ws, {
        type: 'WELCOME',
        profile,
        world_clock: getWorldClock(),
        zone_players: zonePlayers,
      });

      this.broadcastToZone(
        client.zoneId,
        client.channel,
        { type: 'PLAYER_MOVED', player: this.buildOverworldState(profile, client.platform) },
        profile.id,
      );
      return;
    }

    // All remaining messages require prior AUTH
    if (!client.playerId) {
      this.send(client.ws, { type: 'TOAST', level: 'error', text: 'Authenticate first via AUTH.' });
      return;
    }

    const profile = this.db.getProfileById(client.playerId);
    if (!profile) {
      this.send(client.ws, { type: 'TOAST', level: 'error', text: 'Player profile not found.' });
      return;
    }

    const clock = getWorldClock();

    switch (msg.type) {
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

        this.broadcastToZone(
          client.zoneId,
          client.channel,
          { type: 'PLAYER_MOVED', player: this.buildOverworldState(profile, client.platform) },
          profile.id,
        );
        break;
      }

      case 'PORTAL': {
        if (msg.target_zone === EXIT_INTERIOR_TARGET) {
          this.exitPlayerInterior(client, profile);
          return;
        }
        const currentZone = resolveZoneOrInteriorDef(profile.zone_id);
        const targetZone = ZONES_BY_ID[msg.target_zone];
        if (!targetZone) {
          this.send(client.ws, { type: 'TOAST', level: 'error', text: `Unknown zone "${msg.target_zone}".` });
          return;
        }

        const portal = currentZone?.portals.find((p) => p.target_zone === msg.target_zone);
        if (portal?.required_bfs && !profile.unlocked_bfs.includes(portal.required_bfs)) {
          const bfsDef = BFS_BY_ID[portal.required_bfs];
          this.send(client.ws, {
            type: 'TOAST',
            level: 'warning',
            text: `Cần kỹ năng đồng hành ${portal.required_bfs} (${bfsDef?.name_vi ?? portal.required_bfs}) để đi qua lối này!`,
          });
          return;
        }
        if (portal?.required_quest && profile.quests[portal.required_quest]?.status !== 'CLAIMED') {
          this.send(client.ws, {
            type: 'TOAST',
            level: 'warning',
            text: `Cần hoàn thành nhiệm vụ ${portal.required_quest} để mở khóa khu vực này!`,
          });
          return;
        }

        const oldZoneId = client.zoneId;
        const oldChannel = client.channel;

        profile.zone_id = targetZone.id;
        profile.interior_return_pos = null;
        profile.x = Math.max(0, Math.min(targetZone.width - 1, Math.round(msg.target_x)));
        profile.y = Math.max(0, Math.min(targetZone.height - 1, Math.round(msg.target_y)));
        this.questService.recordEvent(profile, { type: 'VISIT_ZONE', zoneId: targetZone.id });
        this.db.saveProfile(profile);

        this.broadcastToZone(
          oldZoneId,
          oldChannel,
          { type: 'PLAYER_LEFT', player_id: profile.id },
          profile.id,
        );
        client.zoneId = targetZone.id;

        this.send(client.ws, { type: 'PROFILE_SYNC', profile });
        this.send(client.ws, {
          type: 'ZONE_STATE',
          zone_id: client.zoneId,
          channel: client.channel,
          players: this.getZonePlayers(client.zoneId, client.channel),
        });
        this.broadcastToZone(
          client.zoneId,
          client.channel,
          { type: 'PLAYER_MOVED', player: this.buildOverworldState(profile, client.platform) },
          profile.id,
        );
        break;
      }

      case 'ENTER_INTERIOR': {
        const interior = INTERIOR_ZONES_BY_ID[msg.interior_id];
        if (!interior) {
          this.send(client.ws, { type: 'TOAST', level: 'error', text: 'Unknown building interior.' });
          return;
        }
        const outerZone = resolveZoneOrInteriorDef(profile.zone_id);
        const oldZoneId = client.zoneId;
        const oldChannel = client.channel;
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

        this.broadcastToZone(oldZoneId, oldChannel, { type: 'PLAYER_LEFT', player_id: profile.id }, profile.id);
        client.zoneId = interior.id;
        this.send(client.ws, { type: 'PROFILE_SYNC', profile });
        this.send(client.ws, {
          type: 'ZONE_STATE',
          zone_id: client.zoneId,
          channel: client.channel,
          players: this.getZonePlayers(client.zoneId, client.channel),
        });
        break;
      }

      case 'EXIT_INTERIOR': {
        this.exitPlayerInterior(client, profile);
        break;
      }

      case 'SWITCH_CHANNEL': {
        const nextChannel = Math.round(msg.channel);
        if (nextChannel < MIN_CHANNEL || nextChannel > MAX_CHANNEL) {
          this.send(client.ws, {
            type: 'TOAST',
            level: 'error',
            text: `Channel must be between ${MIN_CHANNEL} and ${MAX_CHANNEL}.`,
          });
          return;
        }
        if (nextChannel === client.channel) {
          this.send(client.ws, {
            type: 'ZONE_STATE',
            zone_id: client.zoneId,
            channel: client.channel,
            players: this.getZonePlayers(client.zoneId, client.channel),
          });
          return;
        }

        const oldChannel = client.channel;
        this.broadcastToZone(
          client.zoneId,
          oldChannel,
          { type: 'PLAYER_LEFT', player_id: profile.id },
          profile.id,
        );

        profile.channel = nextChannel;
        client.channel = nextChannel;
        this.db.saveProfile(profile);

        this.send(client.ws, { type: 'PROFILE_SYNC', profile });
        this.send(client.ws, {
          type: 'ZONE_STATE',
          zone_id: client.zoneId,
          channel: client.channel,
          players: this.getZonePlayers(client.zoneId, client.channel),
        });
        this.broadcastToZone(
          client.zoneId,
          client.channel,
          { type: 'PLAYER_MOVED', player: this.buildOverworldState(profile, client.platform) },
          profile.id,
        );
        break;
      }

      case 'INTERACT_NPC': {
        const res = this.economyService.interactWithNpc(profile, msg.npc_id, clock);
        this.send(client.ws, {
          type: 'NPC_DIALOGUE',
          npc_id: res.dialogue.npc_id,
          npc_name: res.dialogue.npc_name,
          text: res.dialogue.text,
          ...(res.dialogue.action ? { action: res.dialogue.action } : {}),
        });
        if (res.battle) {
          this.send(client.ws, { type: 'BATTLE_UPDATE', battle: res.battle });
          this.broadcastToZone(
            client.zoneId,
            client.channel,
            { type: 'PLAYER_MOVED', player: this.buildOverworldState(res.profile, client.platform) },
            profile.id,
          );
        }
        this.send(client.ws, { type: 'PROFILE_SYNC', profile: res.profile });
        break;
      }

      case 'TRIGGER_BFS': {
        const bfsDef = BFS_BY_ID[msg.bfs_id];
        if (!bfsDef) {
          this.send(client.ws, { type: 'TOAST', level: 'error', text: `Unknown BFS "${msg.bfs_id}".` });
          return;
        }
        if (!profile.unlocked_bfs.includes(msg.bfs_id)) {
          this.send(client.ws, {
            type: 'TOAST',
            level: 'warning',
            text: `Chưa mở khóa ${bfsDef.id} ${bfsDef.name_vi} (mở qua ${bfsDef.unlock_quest}).`,
          });
          return;
        }

        if (msg.bfs_id === 'BFS-04' && msg.target_zone) {
          const { profile: updated, oldZoneId } = this.economyService.flyToZone(
            profile,
            msg.target_zone,
          );
          this.notifyPlayerZoneChanged(updated, oldZoneId, client.channel);
          this.send(client.ws, {
            type: 'TOAST',
            level: 'success',
            text: `Đã bay tới ${ZONES_BY_ID[msg.target_zone]?.name_vi ?? msg.target_zone}!`,
          });
          return;
        }

        this.send(client.ws, {
          type: 'TOAST',
          level: 'success',
          text: `Kích hoạt kỹ năng đồng hành ${bfsDef.id} (${bfsDef.name_vi})!`,
        });
        this.send(client.ws, { type: 'PROFILE_SYNC', profile });
        break;
      }

      case 'TRIGGER_ENCOUNTER': {
        const battle = this.battleService.startWildBattle(profile, clock, {
          shaking: msg.shaking,
          targetSpeciesId: msg.target_species_id,
        });
        this.send(client.ws, { type: 'BATTLE_UPDATE', battle });
        this.send(client.ws, { type: 'PROFILE_SYNC', profile });
        this.broadcastToZone(
          client.zoneId,
          client.channel,
          { type: 'PLAYER_MOVED', player: this.buildOverworldState(profile, client.platform) },
          profile.id,
        );
        break;
      }

      case 'BATTLE_ACTION': {
        const res = this.battleService.submitAction(
          profile,
          msg.battle_id,
          msg.action,
          clock,
        );
        this.send(client.ws, { type: 'BATTLE_UPDATE', battle: res.battle });
        this.send(client.ws, { type: 'PROFILE_SYNC', profile: res.profile });
        if (res.peerUpdates) {
          for (const pu of res.peerUpdates) {
            const peerClient = this.clientByPlayerId.get(pu.playerId);
            if (peerClient) {
              this.send(peerClient.ws, { type: 'BATTLE_UPDATE', battle: pu.battle });
              this.send(peerClient.ws, { type: 'PROFILE_SYNC', profile: pu.profile });
            }
          }
        }
        if (res.battle.status !== 'ACTIVE') {
          this.broadcastToZone(
            client.zoneId,
            client.channel,
            { type: 'PLAYER_MOVED', player: this.buildOverworldState(res.profile, client.platform) },
            profile.id,
          );
        }
        break;
      }

      case 'INSPECT_PLAYER': {
        const target = this.db.getProfileById(msg.target_player_id);
        if (!target) {
          this.send(client.ws, { type: 'TOAST', level: 'warning', text: 'Không tìm thấy hồ sơ người chơi.' });
          return;
        }
        this.send(client.ws, {
          type: 'PLAYER_PROFILE_VIEW',
          view: {
            player_id: target.id,
            display_name: target.display_name,
            pvp_elo: target.pvp_elo,
            badges_count: target.badges.length,
            pokedex_caught: target.pokedex_caught.length,
            best_combo: target.catch_combo?.best_count ?? 0,
            party_preview: target.party.map((m) => ({
              species_id: m.species_id,
              level: m.level,
              is_shiny: m.is_shiny,
            })),
          },
        });
        break;
      }

      case 'PVP_QUEUE_JOIN': {
        this.removePlayerFromPvpQueue(profile.id);
        this.pvpQueue.push({ playerId: profile.id, mode: msg.mode, joinedAt: Date.now() });
        this.send(client.ws, { type: 'PVP_QUEUE_STATUS', queued: true, mode: msg.mode, waited_ms: 0 });
        this.tickMultiplayerQueues();
        break;
      }

      case 'PVP_QUEUE_LEAVE': {
        this.removePlayerFromPvpQueue(profile.id);
        this.send(client.ws, { type: 'PVP_QUEUE_STATUS', queued: false });
        break;
      }

      case 'PVP_CHALLENGE_SEND': {
        const targetClient = this.clientByPlayerId.get(msg.target_player_id);
        const targetProfile = this.db.getProfileById(msg.target_player_id);
        if (!targetClient || !targetProfile) {
          this.send(client.ws, { type: 'TOAST', level: 'warning', text: 'Người chơi hiện không trực tuyến.' });
          return;
        }
        const challengeId = `chal_${crypto.randomUUID().slice(0, 10)}`;
        this.pvpChallenges.set(challengeId, {
          challengeId,
          fromId: profile.id,
          toId: targetProfile.id,
          mode: msg.mode,
          createdAt: Date.now(),
        });
        this.send(targetClient.ws, {
          type: 'PVP_CHALLENGE_OFFER',
          challenge_id: challengeId,
          from_player_id: profile.id,
          from_name: profile.display_name,
          mode: msg.mode,
        });
        this.send(client.ws, { type: 'TOAST', level: 'info', text: `Đã gửi lời thách đấu tới ${targetProfile.display_name}!` });
        break;
      }

      case 'PVP_CHALLENGE_RESPOND': {
        const chal = this.pvpChallenges.get(msg.challenge_id);
        if (!chal || chal.toId !== profile.id) {
          this.send(client.ws, { type: 'TOAST', level: 'warning', text: 'Lời thách đấu đã hết hạn.' });
          return;
        }
        this.pvpChallenges.delete(msg.challenge_id);
        const fromClient = this.clientByPlayerId.get(chal.fromId);
        const fromProf = this.db.getProfileById(chal.fromId);
        if (!msg.accept) {
          if (fromClient) {
            this.send(fromClient.ws, { type: 'TOAST', level: 'info', text: `${profile.display_name} đã từ chối lời thách đấu.` });
          }
          return;
        }
        if (fromClient && fromProf) {
          const match = this.battleService.startLivePvpPair(fromProf, profile, chal.mode, clock);
          this.send(fromClient.ws, { type: 'BATTLE_UPDATE', battle: match.left.battle });
          this.send(client.ws, { type: 'BATTLE_UPDATE', battle: match.right.battle });
        }
        break;
      }

      case 'RAID_LOBBY_JOIN': {
        const lobby = this.battleService.joinOrCreateRaidLobby(profile, msg.event_id, msg.mode);
        for (const m of lobby.members) {
          const mc = this.clientByPlayerId.get(m.id);
          if (mc) this.send(mc.ws, { type: 'RAID_LOBBY_SYNC', lobby });
        }
        break;
      }

      case 'RAID_LOBBY_READY': {
        const lobby = this.battleService.toggleRaidLobbyReady(profile.id, msg.lobby_id);
        for (const m of lobby.members) {
          const mc = this.clientByPlayerId.get(m.id);
          if (mc) this.send(mc.ws, { type: 'RAID_LOBBY_SYNC', lobby });
        }
        break;
      }

      case 'RAID_LOBBY_START': {
        const started = this.battleService.startCoopRaidFromLobby(msg.lobby_id, clock);
        for (const p of started) {
          const pc = this.clientByPlayerId.get(p.playerId);
          if (pc) {
            this.send(pc.ws, { type: 'BATTLE_UPDATE', battle: p.battle });
            this.send(pc.ws, { type: 'PROFILE_SYNC', profile: p.profile });
          }
        }
        break;
      }

      case 'P2P_TRADE_INVITE': {
        const targetProf = this.db.getProfileById(msg.target_player_id);
        const targetClient = this.clientByPlayerId.get(msg.target_player_id);
        if (!targetProf || !targetClient) {
          this.send(client.ws, { type: 'TOAST', level: 'warning', text: 'Người chơi không trực tuyến.' });
          return;
        }
        const view = this.tradeService.createInvite(profile, targetProf);
        this.send(client.ws, { type: 'P2P_TRADE_SYNC', trade: view });
        this.send(targetClient.ws, { type: 'P2P_TRADE_SYNC', trade: view });
        this.send(targetClient.ws, { type: 'TOAST', level: 'info', text: `${profile.display_name} muốn Giao Dịch Pokémon P2P với bạn!` });
        break;
      }

      case 'P2P_TRADE_RESPOND': {
        const view = this.tradeService.respondInvite(msg.trade_id, profile.id, msg.accept);
        const leftC = this.clientByPlayerId.get(view.left.player_id);
        const rightC = this.clientByPlayerId.get(view.right.player_id);
        if (!msg.accept) {
          if (leftC) this.send(leftC.ws, { type: 'P2P_TRADE_CLOSED', trade_id: view.trade_id, completed: false, reason: 'Bị từ chối.' });
          if (rightC) this.send(rightC.ws, { type: 'P2P_TRADE_CLOSED', trade_id: view.trade_id, completed: false, reason: 'Đã từ chối.' });
          return;
        }
        if (leftC) this.send(leftC.ws, { type: 'P2P_TRADE_SYNC', trade: view });
        if (rightC) this.send(rightC.ws, { type: 'P2P_TRADE_SYNC', trade: view });
        break;
      }

      case 'P2P_TRADE_OFFER': {
        const view = this.tradeService.setOffer(msg.trade_id, profile.id, msg.pokemon_uid);
        const leftC = this.clientByPlayerId.get(view.left.player_id);
        const rightC = this.clientByPlayerId.get(view.right.player_id);
        if (leftC) this.send(leftC.ws, { type: 'P2P_TRADE_SYNC', trade: view });
        if (rightC) this.send(rightC.ws, { type: 'P2P_TRADE_SYNC', trade: view });
        break;
      }

      case 'P2P_TRADE_LOCK': {
        const view = this.tradeService.lockOffer(msg.trade_id, profile.id);
        const leftC = this.clientByPlayerId.get(view.left.player_id);
        const rightC = this.clientByPlayerId.get(view.right.player_id);
        if (leftC) this.send(leftC.ws, { type: 'P2P_TRADE_SYNC', trade: view });
        if (rightC) this.send(rightC.ws, { type: 'P2P_TRADE_SYNC', trade: view });
        break;
      }

      case 'P2P_TRADE_CONFIRM': {
        const res = this.tradeService.confirmTrade(msg.trade_id, profile.id);
        const leftC = this.clientByPlayerId.get(res.view.left.player_id);
        const rightC = this.clientByPlayerId.get(res.view.right.player_id);
        if (!res.completed) {
          if (leftC) this.send(leftC.ws, { type: 'P2P_TRADE_SYNC', trade: res.view });
          if (rightC) this.send(rightC.ws, { type: 'P2P_TRADE_SYNC', trade: res.view });
          return;
        }
        if (res.leftProfile && leftC) this.send(leftC.ws, { type: 'PROFILE_SYNC', profile: res.leftProfile });
        if (res.rightProfile && rightC) this.send(rightC.ws, { type: 'PROFILE_SYNC', profile: res.rightProfile });
        if (leftC) this.send(leftC.ws, { type: 'P2P_TRADE_CLOSED', trade_id: res.view.trade_id, completed: true });
        if (rightC) this.send(rightC.ws, { type: 'P2P_TRADE_CLOSED', trade_id: res.view.trade_id, completed: true });
        break;
      }

      case 'P2P_TRADE_CANCEL': {
        const view = this.tradeService.cancelTrade(msg.trade_id);
        if (view) {
          const leftC = this.clientByPlayerId.get(view.left.player_id);
          const rightC = this.clientByPlayerId.get(view.right.player_id);
          if (leftC) this.send(leftC.ws, { type: 'P2P_TRADE_CLOSED', trade_id: view.trade_id, completed: false, reason: 'Đã hủy.' });
          if (rightC) this.send(rightC.ws, { type: 'P2P_TRADE_CLOSED', trade_id: view.trade_id, completed: false, reason: 'Đã hủy.' });
        }
        break;
      }

      case 'HEAL_PARTY': {
        const updated = this.economyService.healPokemon(profile);
        this.send(client.ws, { type: 'PROFILE_SYNC', profile: updated });
        this.send(client.ws, {
          type: 'TOAST',
          level: 'success',
          text: 'Toàn bộ đội hình Pokémon đã hồi phục 100% HP & PP!',
        });
        break;
      }

      case 'CHAT': {
        const text = (msg.text ?? '').trim().slice(0, 300);
        if (!text) return;

        const chatMsg: ChatMessage = {
          id: crypto.randomUUID(),
          channel: msg.channel,
          sender_id: profile.id,
          sender_name: profile.display_name,
          text,
          timestamp: Date.now(),
        };

        if (msg.channel === 'zone') {
          this.broadcastToZone(client.zoneId, client.channel, { type: 'CHAT_MSG', message: chatMsg });
        } else if (msg.channel === 'guild') {
          if (!profile.guild_id) {
            this.send(client.ws, {
              type: 'TOAST',
              level: 'warning',
              text: 'Bạn chưa gia nhập Bang hội nào.',
            });
            return;
          }
          const payload = JSON.stringify({ type: 'CHAT_MSG', message: chatMsg } satisfies ServerWsMessage);
          for (const target of this.clientByPlayerId.values()) {
            if (!target.playerId || target.ws.readyState !== WebSocket.OPEN) continue;
            const targetProfile = this.db.getProfileById(target.playerId);
            if (targetProfile?.guild_id === profile.guild_id) {
              target.ws.send(payload);
            }
          }
        } else {
          // 'global' or 'raid'
          this.broadcastAll({ type: 'CHAT_MSG', message: chatMsg });
        }
        break;
      }
    }
  }

  private exitPlayerInterior(client: ConnectedClient, profile: PlayerProfile): void {
    const ret = profile.interior_return_pos ?? { zone_id: 'pallet_town', x: 16, y: 13 };
    const outerZone = resolveZoneOrInteriorDef(ret.zone_id) ?? ZONES_BY_ID['pallet_town']!;
    const oldZoneId = client.zoneId;
    const oldChannel = client.channel;

    profile.zone_id = outerZone.id;
    profile.x = Math.max(0, Math.min(outerZone.width - 1, Math.round(ret.x)));
    profile.y = Math.max(0, Math.min(outerZone.height - 1, Math.round(ret.y)));
    profile.facing = 'down';
    profile.interior_return_pos = null;
    this.db.saveProfile(profile);

    this.broadcastToZone(oldZoneId, oldChannel, { type: 'PLAYER_LEFT', player_id: profile.id }, profile.id);
    client.zoneId = outerZone.id;
    this.send(client.ws, { type: 'PROFILE_SYNC', profile });
    this.send(client.ws, {
      type: 'ZONE_STATE',
      zone_id: client.zoneId,
      channel: client.channel,
      players: this.getZonePlayers(client.zoneId, client.channel),
    });
    this.broadcastToZone(
      client.zoneId,
      client.channel,
      { type: 'PLAYER_MOVED', player: this.buildOverworldState(profile, client.platform) },
      profile.id,
    );
  }
}
