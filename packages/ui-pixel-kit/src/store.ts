import { create } from 'zustand';
import {
  POKEMON_BY_ID,
  type BFSId,
  type MapPortal,
  type OutfitSlot,
  type PokemonType,
} from '@pokemon/game-data';
import type {
  BattleAction,
  BattleSnapshot,
  ChatMessage,
  OverworldPlayerState,
  P2pTradeSessionView,
  PlayerInspectView,
  PlayerProfile,
  PokemonInstance,
  RaidLobbyInfo,
  ServerWsMessage,
  WorldClockState,
} from '@pokemon/shared';
import { GameNetClient, type IGameClient, type NpcDialoguePayload } from './netClient';
import { OfflineGameClient } from './offlineClient';
import { pixelSfx } from './sfx';

export type ActiveModal = null | 'pokedex' | 'party' | 'quests' | 'wardrobe' | 'shop' | 'online';

export interface ToastItem {
  id: string;
  level: 'info' | 'success' | 'warning' | 'error';
  text: string;
}

export type BattleSpeedMode = 1 | 2 | 'skip';

export interface EvolutionCeremonyState {
  success: boolean;
  fromSpeciesId: number;
  toSpeciesId: number;
  chance: number;
  pityCount: number;
}

export interface GameState {
  token: string | null;
  profile: PlayerProfile | null;
  worldClock: WorldClockState | null;
  zonePlayers: OverworldPlayerState[];
  activeBattle: BattleSnapshot | null;
  dialogue: NpcDialoguePayload | null;
  chatMessages: ChatMessage[];
  toasts: ToastItem[];
  activeModal: ActiveModal;
  connected: boolean;
  loading: boolean;
  error: string | null;
  platform: 'pc' | 'mobile';
  batterySaver: boolean;
  muted: boolean;
  battleSpriteScale: 'equal' | 'perspective';
  battleSpeed: BattleSpeedMode;
  bgmVolume: number;
  sfxVolume: number;
  evolutionCeremony: EvolutionCeremonyState | null;
  trackedQuestId: string | null;
  onboardingDismissed: boolean;
  offlineMode: boolean;
  isOfflineBuild: boolean;
  selectedStarter: 'bulbasaur' | 'charmander' | 'squirtle';

  // Session & Auth
  initSession: (platform: 'pc' | 'mobile') => Promise<void>;
  setOfflineMode: (offline: boolean) => Promise<void>;
  exportOfflineSave: () => Promise<Uint8Array>;
  importOfflineSave: (bytes: Uint8Array) => Promise<void>;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string, displayName: string) => Promise<void>;
  loginGuest: (displayName?: string) => Promise<void>;
  logout: () => void;
  chooseStarter: (starter: 'bulbasaur' | 'charmander' | 'squirtle') => Promise<void>;
  setSelectedStarter: (starter: 'bulbasaur' | 'charmander' | 'squirtle') => void;

  // Overworld & Realtime
  sendMove: (x: number, y: number, facing: 'up' | 'down' | 'left' | 'right') => void;
  usePortal: (portal: Pick<MapPortal, 'target_zone' | 'target_x' | 'target_y'>) => void;
  enterInterior: (
    interiorId: 'interior_pokecenter' | 'interior_pokemart' | 'interior_oaks_lab' | 'interior_gym',
    returnX: number,
    returnY: number,
  ) => void;
  exitInterior: () => void;
  switchChannel: (ch: number) => void;
  interactNpc: (npcId: string) => Promise<void>;
  triggerBfs: (bfsId: BFSId, targetZone?: string) => void;
  triggerWildEncounter: (opts?: { shaking?: boolean; targetSpeciesId?: number }) => Promise<void>;
  openWorldChest: (chestId: string, kind: 'rare' | 'supply', zoneId?: string) => Promise<void>;
  refreshDailyState: () => Promise<void>;
  claimDailyLogin: () => Promise<void>;
  claimDailyMission: (missionId: string) => Promise<void>;

  // Battle & Recovery
  sendBattleAction: (action: BattleAction) => Promise<void>;
  closeBattle: () => void;
  healParty: (itemId?: string, pokemonUid?: string) => Promise<void>;

  // Chat
  sendChat: (channel: 'zone' | 'global' | 'guild' | 'raid', text: string) => void;

  // Quests & Travel
  acceptQuest: (id: string) => Promise<void>;
  claimQuest: (id: string, rewardClaimToken: string) => Promise<void>;
  flyToZone: (zoneId: string) => Promise<void>;

  // Wardrobe & Shop
  equipWardrobe: (slot: OutfitSlot, pieceId: string | null, isTransmog: boolean) => Promise<void>;
  craftOutfitSet: (setId: string) => Promise<void>;
  buyShopItem: (itemId: string, qty: number) => Promise<void>;

  // Party & Pokemon Management
  equipPokemon: (
    uid: string,
    heldId?: string | null,
    cosId?: string | null,
  ) => Promise<void>;
  learnMove: (
    uid: string,
    sourceType: 'tm' | 'tutor',
    code: string,
    idx: number,
  ) => Promise<void>;
  resolvePendingMoveLearn: (
    uid: string,
    moveName: string,
    replaceIdx: number | null,
  ) => Promise<void>;
  relearnMove: (uid: string, moveName: string, replaceIdx: number) => Promise<void>;
  evolvePokemon: (uid: string, itemId?: string) => Promise<void>;
  dismissEvolutionCeremony: () => void;
  reorderParty: (
    partyUids: string[],
    boxUids: string[],
    partnerUid: string | null,
  ) => Promise<void>;

  // PvP, Raid, Market, Guilds, Daycare, NPC Trade
  startPvp: (
    mode: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM' | 'BATTLE_TOWER',
    rentalRelics?: Record<string, string>,
  ) => Promise<void>;
  startRaid: (eventId: string, mode: '4P' | '12P') => Promise<void>;
  listMarket: (uid: string, price: number) => Promise<void>;
  buyMarket: (listingId: string) => Promise<void>;
  tradeNpc: (speciesId: number, pokemonUid: string) => Promise<PokemonInstance | null>;
  createGuild: (name: string, tag: string, gymType: PokemonType) => Promise<void>;
  joinGuild: (guildId: string) => Promise<void>;
  challengeGuildGym: (guildId: string) => Promise<void>;
  daycareDeposit: (pokemonUid: string) => Promise<void>;
  daycareWithdraw: (pokemonUid: string) => Promise<void>;
  daycareBreed: () => Promise<PokemonInstance | null>;

  // UI Helpers
  requestedWalkTarget: { x: number; y: number; zoneId: string; ts: number } | null;
  hudHidden: boolean;
  rightRailCollapsed: boolean;

  // Live MMO PvP Queue, Direct Duel, 20s Co-op Raid Lobby, P2P Trade & Player Inspect
  pvpQueue: { mode: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM'; startedAt: number } | null;
  incomingChallenge: {
    challengeId: string;
    fromPlayerId: string;
    fromName: string;
    mode: 'PVP_RANKED' | 'PVP_CUSTOM';
  } | null;
  activeRaidLobby: RaidLobbyInfo | null;
  p2pTrade: P2pTradeSessionView | null;
  selectedOverworldPlayer: OverworldPlayerState | null;
  inspectedPlayer: PlayerInspectView | null;

  joinPvpQueue: (mode: 'PVP_RANKED' | 'PVP_DRAFT' | 'PVP_CUSTOM') => void;
  leavePvpQueue: () => void;
  sendPvpChallenge: (targetPlayerId: string, mode: 'PVP_RANKED' | 'PVP_CUSTOM') => void;
  respondPvpChallenge: (challengeId: string, accept: boolean) => void;
  joinRaidLobby: (eventId: string, mode: '4P' | '12P') => void;
  toggleRaidLobbyReady: (lobbyId: string) => void;
  startRaidLobbyNow: (lobbyId: string) => void;
  clearRaidLobby: () => void;
  inviteP2pTrade: (targetPlayerId: string) => void;
  respondP2pTrade: (tradeId: string, accept: boolean) => void;
  offerP2pTrade: (tradeId: string, pokemonUid: string | null) => void;
  lockP2pTrade: (tradeId: string) => void;
  confirmP2pTrade: (tradeId: string) => void;
  cancelP2pTrade: (tradeId: string) => void;
  selectOverworldPlayer: (player: OverworldPlayerState | null) => void;

  requestWalkTo: (x: number, y: number) => void;
  clearWalkRequest: () => void;
  toggleHudHidden: () => void;
  toggleRightRail: () => void;
  dismissDialogue: () => void;
  setActiveModal: (modal: ActiveModal) => void;
  toggleBatterySaver: () => void;
  toggleMute: () => void;
  toggleBattleSpriteScale: () => void;
  setBattleSpeed: (speed: BattleSpeedMode) => void;
  setBgmVolume: (vol: number) => void;
  setSfxVolume: (vol: number) => void;
  setTrackedQuestId: (questId: string | null) => void;
  dismissOnboarding: () => void;
  pushToast: (level: ToastItem['level'], text: string) => void;
  dismissToast: (id: string) => void;
  clearError: () => void;
}

const STORAGE_TOKEN_KEY = 'pokemon_mmo_token';
const STORAGE_MUTED_KEY = 'pokemon_mmo_muted';
const STORAGE_BATTERY_KEY = 'pokemon_mmo_battery_saver';
const STORAGE_BATTLE_SCALE_KEY = 'pokemon_mmo_battle_scale';
const STORAGE_BATTLE_SPEED_KEY = 'pokemon_mmo_battle_speed';
const STORAGE_BGM_VOL_KEY = 'pokemon_mmo_bgm_vol';
const STORAGE_SFX_VOL_KEY = 'pokemon_mmo_sfx_vol';
const STORAGE_ONBOARDING_DISMISSED_KEY = 'pokemon_mmo_onboarding_dismissed';
const STORAGE_OFFLINE_KEY = 'pokemon_offline_mode';

function detectOfflineBuildFlag(): boolean {
  try {
    const metaEnv = (import.meta as unknown as { env?: Record<string, string | undefined> }).env;
    if (metaEnv?.VITE_OFFLINE === 'true' || metaEnv?.VITE_OFFLINE === '1') {
      return true;
    }
  } catch {
    // Non-Vite runtime
  }
  return Boolean((globalThis as { __POKEMON_OFFLINE__?: boolean }).__POKEMON_OFFLINE__);
}

function readStorage(key: string): string | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeStorage(key: string, value: string | null): void {
  try {
    if (typeof localStorage === 'undefined') return;
    if (value === null) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, value);
    }
  } catch {
    // Ignore storage quota / private mode failures
  }
}

export const onlineNetClient = new GameNetClient();
export const offlineGameClient = new OfflineGameClient();

let currentOfflineMode = detectOfflineBuildFlag() || readStorage(STORAGE_OFFLINE_KEY) === '1';

function activeClient(): IGameClient {
  return currentOfflineMode ? offlineGameClient : onlineNetClient;
}

export const netClient: IGameClient = new Proxy({} as IGameClient, {
  get(_target, prop) {
    const client = activeClient();
    const val = Reflect.get(client, prop, client);
    return typeof val === 'function' ? val.bind(client) : val;
  },
});

let wsBound = false;
let toastSeq = 0;

function extractErrorMessage(err: unknown, fallback: string): string {
  if (err instanceof Error && err.message) return err.message;
  return fallback;
}

export const useGameStore = create<GameState>((set, get) => {
  const initialMuted = readStorage(STORAGE_MUTED_KEY) === '1';
  const initialBattery = readStorage(STORAGE_BATTERY_KEY) === '1';
  const initialBgmVol = (() => {
    const v = Number(readStorage(STORAGE_BGM_VOL_KEY));
    return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.45;
  })();
  const initialSfxVol = (() => {
    const v = Number(readStorage(STORAGE_SFX_VOL_KEY));
    return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.75;
  })();
  pixelSfx.setMuted(initialMuted);
  pixelSfx.setBgmVolume(initialBgmVol);
  pixelSfx.setSfxVolume(initialSfxVol);

  let lastToastKey = '';
  let lastToastAtMs = 0;
  const pushToastInternal = (level: ToastItem['level'], text: string) => {
    const now = Date.now();
    const dedupKey = `${level}:${text}`;
    if (dedupKey === lastToastKey && now - lastToastAtMs < 1500) {
      return;
    }
    lastToastKey = dedupKey;
    lastToastAtMs = now;
    const id = `t_${now}_${++toastSeq}`;
    set((s) => ({ toasts: [...s.toasts.slice(-3), { id, level, text }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4500);
  };

  const handleServerMessage = (msg: ServerWsMessage) => {
    switch (msg.type) {
      case 'WELCOME':
        set({
          profile: msg.profile,
          worldClock: msg.world_clock,
          zonePlayers: msg.zone_players,
          connected: true,
        });
        break;
      case 'PROFILE_SYNC':
        set({ profile: msg.profile });
        break;
      case 'ZONE_STATE':
        set((s) => ({
          zonePlayers: msg.players,
          profile: s.profile
            ? { ...s.profile, zone_id: msg.zone_id, channel: msg.channel }
            : s.profile,
        }));
        break;
      case 'PLAYER_MOVED':
        set((s) => {
          const idx = s.zonePlayers.findIndex((p) => p.player_id === msg.player.player_id);
          if (idx === -1) {
            return { zonePlayers: [...s.zonePlayers, msg.player] };
          }
          const next = s.zonePlayers.slice();
          next[idx] = msg.player;
          return { zonePlayers: next };
        });
        break;
      case 'PLAYER_LEFT':
        set((s) => ({
          zonePlayers: s.zonePlayers.filter((p) => p.player_id !== msg.player_id),
        }));
        break;
      case 'WORLD_CLOCK':
        set({ worldClock: msg.clock });
        break;
      case 'BATTLE_UPDATE': {
        const prev = get().activeBattle;
        const nextBattle = msg.battle;
        if (!prev || prev.battle_id !== nextBattle.battle_id) {
          pixelSfx.encounter();
          if (nextBattle.opponent_active.is_shiny) {
            setTimeout(() => pixelSfx.shiny(), 380);
          }
        } else if (nextBattle.status === 'CAUGHT') {
          pixelSfx.catchSuccess();
        } else if (nextBattle.status === 'VICTORY') {
          pixelSfx.levelUp();
        } else {
          const lastLog = nextBattle.logs[nextBattle.logs.length - 1];
          if (lastLog?.kind === 'super') pixelSfx.hit(2);
          else if (lastLog?.kind === 'resist') pixelSfx.hit(0.5);
          else if (lastLog?.kind === 'immune') pixelSfx.hit(0);
          else if (lastLog?.kind === 'damage') pixelSfx.hit(1);
          else if (lastLog?.kind === 'heal') pixelSfx.heal();
        }
        set({ activeBattle: nextBattle, activeModal: null, activeRaidLobby: null, pvpQueue: null });
        break;
      }
      case 'NPC_DIALOGUE':
        pixelSfx.click();
        set({
          dialogue: {
            npc_id: msg.npc_id,
            npc_name: msg.npc_name,
            text: msg.text,
            action: msg.action,
          },
        });
        break;
      case 'CHAT_MSG':
        set((s) => ({
          chatMessages: [...s.chatMessages.slice(-149), msg.message],
        }));
        break;
      case 'TOAST':
        if (msg.level === 'error') pixelSfx.error();
        else if (msg.level === 'success') pixelSfx.click();
        pushToastInternal(msg.level, msg.text);
        break;
      case 'PLAYER_PROFILE_VIEW':
        set({ inspectedPlayer: msg.view });
        break;
      case 'PVP_QUEUE_STATUS':
        set({
          pvpQueue: msg.queued && msg.mode ? { mode: msg.mode, startedAt: Date.now() - (msg.waited_ms ?? 0) } : null,
        });
        break;
      case 'PVP_CHALLENGE_OFFER':
        pixelSfx.click();
        set({
          incomingChallenge: {
            challengeId: msg.challenge_id,
            fromPlayerId: msg.from_player_id,
            fromName: msg.from_name,
            mode: msg.mode,
          },
        });
        break;
      case 'RAID_LOBBY_SYNC':
        set({ activeRaidLobby: msg.lobby });
        break;
      case 'P2P_TRADE_SYNC':
        set({ p2pTrade: msg.trade, selectedOverworldPlayer: null });
        break;
      case 'P2P_TRADE_CLOSED':
        set({ p2pTrade: null });
        if (msg.completed) {
          pixelSfx.catchSuccess();
          pushToastInternal('success', 'Giao dịch Pokémon P2P hoàn tất!');
        } else if (msg.reason) {
          pushToastInternal('info', `Giao dịch P2P đã đóng: ${msg.reason}`);
        }
        break;
      case 'PONG':
        break;
    }
  };

  const ensureWsListeners = () => {
    if (wsBound) return;
    wsBound = true;
    onlineNetClient.onMessage((msg) => {
      if (!currentOfflineMode) handleServerMessage(msg);
    });
    onlineNetClient.onConnectionChange((connected) => {
      if (!currentOfflineMode) set({ connected });
    });
    offlineGameClient.onMessage((msg) => {
      if (currentOfflineMode) handleServerMessage(msg);
    });
    offlineGameClient.onConnectionChange((connected) => {
      if (currentOfflineMode) set({ connected });
    });
  };

  const applyAuthenticatedSession = (
    token: string,
    profile: PlayerProfile,
    worldClock: WorldClockState,
  ) => {
    ensureWsListeners();
    writeStorage(STORAGE_TOKEN_KEY, token);
    netClient.setToken(token);
    set({
      token,
      profile,
      worldClock,
      error: null,
      loading: false,
    });
    netClient.connectWs(token, get().platform);
  };

  return {
    token: readStorage(STORAGE_TOKEN_KEY),
    profile: null,
    worldClock: null,
    zonePlayers: [],
    activeBattle: null,
    dialogue: null,
    chatMessages: [],
    toasts: [],
    activeModal: null,
    connected: false,
    loading: false,
    error: null,
    platform: 'pc',
    batterySaver: initialBattery,
    muted: initialMuted,
    battleSpriteScale: readStorage(STORAGE_BATTLE_SCALE_KEY) === 'perspective' ? 'perspective' : 'equal',
    battleSpeed: (() => {
      const v = readStorage(STORAGE_BATTLE_SPEED_KEY);
      return v === '2' ? 2 : v === 'skip' ? 'skip' : 1;
    })(),
    bgmVolume: (() => {
      const v = Number(readStorage(STORAGE_BGM_VOL_KEY));
      return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.45;
    })(),
    sfxVolume: (() => {
      const v = Number(readStorage(STORAGE_SFX_VOL_KEY));
      return Number.isFinite(v) && v >= 0 && v <= 1 ? v : 0.75;
    })(),
    evolutionCeremony: null,
    trackedQuestId: 'MQ-01',
    onboardingDismissed: readStorage(STORAGE_ONBOARDING_DISMISSED_KEY) === '1',
    offlineMode: currentOfflineMode,
    isOfflineBuild: detectOfflineBuildFlag(),
    selectedStarter: 'charmander',
    requestedWalkTarget: null,
    hudHidden: false,
    rightRailCollapsed: false,
    pvpQueue: null,
    incomingChallenge: null,
    activeRaidLobby: null,
    p2pTrade: null,
    selectedOverworldPlayer: null,
    inspectedPlayer: null,

    initSession: async (platform) => {
      ensureWsListeners();
      set({ platform, loading: true, error: null });

      if (currentOfflineMode) {
        try {
          const { restoredFromMirror } = await offlineGameClient.init();
          const res = await offlineGameClient.loginGuest();
          applyAuthenticatedSession(res.token, res.profile, res.world_clock);
          if (restoredFromMirror) {
            pushToastInternal('success', 'Đã tự động khôi phục Save Offline từ bộ nhớ máy!');
          }
        } catch (err) {
          set({ loading: false, error: extractErrorMessage(err, 'Lỗi khởi tạo Offline Mode') });
        }
        return;
      }

      const savedToken = readStorage(STORAGE_TOKEN_KEY);
      if (!savedToken) {
        try {
          const health = await netClient.getHealth();
          set({ worldClock: health.world_clock, loading: false });
        } catch {
          set({ loading: false });
        }
        return;
      }

      netClient.setToken(savedToken);
      try {
        const res = await netClient.getProfile();
        applyAuthenticatedSession(savedToken, res.profile, res.world_clock);
      } catch {
        writeStorage(STORAGE_TOKEN_KEY, null);
        netClient.setToken(null);
        set({ token: null, profile: null, loading: false });
      }
    },

    setOfflineMode: async (offline) => {
      if (detectOfflineBuildFlag() && !offline) {
        return;
      }
      onlineNetClient.disconnectWs();
      offlineGameClient.disconnectWs();
      currentOfflineMode = offline;
      writeStorage(STORAGE_OFFLINE_KEY, offline ? '1' : '0');
      set({
        offlineMode: offline,
        profile: null,
        activeBattle: null,
        zonePlayers: [],
        dialogue: null,
        connected: false,
      });
      await get().initSession(get().platform);
    },

    exportOfflineSave: async () => {
      return offlineGameClient.exportSaveBytes();
    },

    importOfflineSave: async (bytes) => {
      const profile = await offlineGameClient.importSaveBytes(bytes);
      set({ profile });
      pushToastInternal('success', `Đã nhập Save Offline cho ${profile.display_name}!`);
    },

    login: async (username, password) => {
      set({ loading: true, error: null });
      try {
        const res = await netClient.login({ username, password });
        pixelSfx.levelUp();
        applyAuthenticatedSession(res.token, res.profile, res.world_clock);
        pushToastInternal('success', `Chào mừng trở lại, ${res.profile.display_name}!`);
      } catch (err) {
        pixelSfx.error();
        const msg = extractErrorMessage(err, 'Đăng nhập thất bại');
        set({ loading: false, error: msg });
        pushToastInternal('error', msg);
      }
    },

    register: async (username, password, displayName) => {
      set({ loading: true, error: null });
      try {
        const res = await netClient.register({
          username,
          password,
          display_name: displayName,
        });
        pixelSfx.levelUp();
        applyAuthenticatedSession(res.token, res.profile, res.world_clock);
        pushToastInternal('success', `Tạo tài khoản thành công! Chào mừng ${res.profile.display_name}!`);
      } catch (err) {
        pixelSfx.error();
        const msg = extractErrorMessage(err, 'Đăng ký thất bại');
        set({ loading: false, error: msg });
        pushToastInternal('error', msg);
      }
    },

    loginGuest: async (displayName) => {
      set({ loading: true, error: null });
      try {
        const res = await netClient.loginGuest(
          displayName?.trim() ? { display_name: displayName.trim() } : {},
        );
        pixelSfx.levelUp();
        applyAuthenticatedSession(res.token, res.profile, res.world_clock);
        pushToastInternal('success', `Đã vào game với tư cách ${res.profile.display_name} (Cross-Save)!`);
      } catch (err) {
        pixelSfx.error();
        const msg = extractErrorMessage(err, 'Không thể kết nối máy chủ Khách');
        set({ loading: false, error: msg });
        pushToastInternal('error', msg);
      }
    },

    logout: () => {
      pixelSfx.click();
      netClient.disconnectWs();
      netClient.setToken(null);
      writeStorage(STORAGE_TOKEN_KEY, null);
      set({
        token: null,
        profile: null,
        zonePlayers: [],
        activeBattle: null,
        dialogue: null,
        chatMessages: [],
        activeModal: null,
        connected: false,
        error: null,
      });
    },

    chooseStarter: async (starter) => {
      set({ loading: true, error: null });
      try {
        const res = await netClient.chooseStarter(starter);
        pixelSfx.catchSuccess();
        set({ profile: res.profile, loading: false, selectedStarter: starter });
        pushToastInternal('success', 'Bạn đã nhận Pokémon Khởi Đầu! Hành trình Kanto chính thức bắt đầu!');
      } catch (err) {
        pixelSfx.error();
        const msg = extractErrorMessage(err, 'Không thể chọn Starter');
        set({ loading: false, error: msg });
        pushToastInternal('error', msg);
      }
    },

    setSelectedStarter: (starter) => {
      pixelSfx.click();
      set({ selectedStarter: starter });
    },

    sendMove: (x, y, facing) => {
      set((s) => ({
        profile: s.profile ? { ...s.profile, x, y, facing } : s.profile,
      }));
      netClient.sendWs({ type: 'MOVE', x, y, facing });
    },

    usePortal: (portal) => {
      pixelSfx.step();
      const sent = netClient.sendWs({
        type: 'PORTAL',
        target_zone: portal.target_zone,
        target_x: portal.target_x,
        target_y: portal.target_y,
      });
      if (!sent) {
        void get().flyToZone(portal.target_zone);
      }
    },

    enterInterior: (interiorId, returnX, returnY) => {
      pixelSfx.step();
      netClient.sendWs({
        type: 'ENTER_INTERIOR',
        interior_id: interiorId,
        return_x: returnX,
        return_y: returnY,
      });
    },

    exitInterior: () => {
      pixelSfx.step();
      netClient.sendWs({ type: 'EXIT_INTERIOR' });
    },

    switchChannel: (ch) => {
      pixelSfx.click();
      netClient.sendWs({ type: 'SWITCH_CHANNEL', channel: ch });
      pushToastInternal('info', `Đang chuyển sang Kênh #${ch}...`);
    },

    interactNpc: async (npcId) => {
      if (netClient.sendWs({ type: 'INTERACT_NPC', npc_id: npcId })) {
        return;
      }
      try {
        const res = await netClient.interactNpcHttp(npcId);
        pixelSfx.click();
        set({
          profile: res.profile,
          dialogue: res.dialogue,
          activeBattle: res.battle ?? get().activeBattle,
        });
        if (res.battle) {
          pixelSfx.encounter();
        }
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể tương tác NPC'));
      }
    },

    triggerBfs: (bfsId, targetZone) => {
      pixelSfx.click();
      const sent = netClient.sendWs({
        type: 'TRIGGER_BFS',
        bfs_id: bfsId,
        target_zone: targetZone,
      });
      if (!sent && bfsId === 'BFS-04' && targetZone) {
        void get().flyToZone(targetZone);
      }
    },

    triggerWildEncounter: async (opts) => {
      if (
        netClient.sendWs({
          type: 'TRIGGER_ENCOUNTER',
          ...(opts?.shaking ? { shaking: true } : {}),
          ...(opts?.targetSpeciesId ? { target_species_id: opts.targetSpeciesId } : {}),
        })
      ) {
        return;
      }
      try {
        const res = await netClient.triggerWildHttp({
          ...(opts?.shaking ? { shaking: true } : {}),
          ...(opts?.targetSpeciesId ? { target_species_id: opts.targetSpeciesId } : {}),
        });
        pixelSfx.encounter();
        set({ activeBattle: res.battle, activeModal: null });
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không tìm thấy Pokémon hoang dã'));
      }
    },

    openWorldChest: async (chestId, kind, zoneId) => {
      try {
        const res = await netClient.openWorldChest({
          chest_id: chestId,
          kind,
          ...(zoneId ? { zone_id: zoneId } : {}),
        });
        set({ profile: res.profile });
        if (res.already_opened) {
          pushToastInternal(
            'info',
            kind === 'rare'
              ? 'Rương Kho Báu này đã được mở trước đó.'
              : 'Rương Tiếp Tế hôm nay đã nhận rồi. Hãy quay lại ngày mai!',
          );
          return;
        }
        pixelSfx.catchSuccess();
        const itemDesc = res.items_gained.map((it) => `${it.qty}× ${it.item_id}`).join(', ');
        pushToastInternal(
          'success',
          `${kind === 'rare' ? 'Rương Kho Báu' : 'Rương Tiếp Tế'}: +${res.pokedollars_gained.toLocaleString('vi-VN')} ₽${itemDesc ? ` & ${itemDesc}` : ''}!`,
        );
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể mở rương'));
      }
    },

    refreshDailyState: async () => {
      try {
        const res = await netClient.getDailyState();
        set({ profile: res.profile });
      } catch {
        // Silent refresh
      }
    },

    claimDailyLogin: async () => {
      try {
        const res = await netClient.claimDailyLogin();
        pixelSfx.levelUp();
        set({ profile: res.profile });
        pushToastInternal(
          'success',
          `Điểm danh Ngày ${res.streak_day}/7 thành công: ${res.reward.label}!`,
        );
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể nhận thưởng điểm danh'));
      }
    },

    claimDailyMission: async (missionId) => {
      try {
        const res = await netClient.claimDailyMission(missionId);
        pixelSfx.levelUp();
        set({ profile: res.profile });
        pushToastInternal('success', 'Đã nhận thưởng Nhiệm vụ Hằng ngày!');
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Chưa thể nhận thưởng nhiệm vụ'));
      }
    },

    sendBattleAction: async (action) => {
      const battle = get().activeBattle;
      if (!battle) return;
      if (action.type === 'BALL') {
        pixelSfx.ballThrow();
      } else {
        pixelSfx.click();
      }

      if (netClient.sendWs({ type: 'BATTLE_ACTION', battle_id: battle.battle_id, action })) {
        return;
      }

      try {
        const res = await netClient.battleActionHttp(battle.battle_id, action);
        if (res.battle.status === 'CAUGHT') pixelSfx.catchSuccess();
        else if (res.battle.status === 'VICTORY') pixelSfx.levelUp();
        else pixelSfx.hit(1);
        set({ activeBattle: res.battle, profile: res.profile });
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Hành động chiến đấu thất bại'));
      }
    },

    closeBattle: () => {
      pixelSfx.click();
      set({ activeBattle: null });
    },

    healParty: async (itemId, pokemonUid) => {
      if (!itemId && !pokemonUid && netClient.sendWs({ type: 'HEAL_PARTY' })) {
        pixelSfx.heal();
        return;
      }
      try {
        const res = await netClient.healPokemon({
          ...(itemId ? { item_id: itemId } : {}),
          ...(pokemonUid ? { pokemon_uid: pokemonUid } : {}),
        });
        pixelSfx.heal();
        set({ profile: res.profile });
        pushToastInternal('success', itemId ? 'Đã sử dụng vật phẩm hồi phục!' : 'Toàn đội Pokémon đã hồi phục 100%!');
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể hồi phục Pokémon'));
      }
    },

    sendChat: (channel, text) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const sent = netClient.sendWs({ type: 'CHAT', channel, text: trimmed });
      if (!sent) {
        pushToastInternal('warning', 'Mất kết nối máy chủ chat, đang tự động kết nối lại...');
      }
    },

    acceptQuest: async (id) => {
      try {
        const res = await netClient.acceptQuest(id);
        pixelSfx.click();
        set({ profile: res.profile });
        pushToastInternal('success', `Đã nhận nhiệm vụ ${id}!`);
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể nhận nhiệm vụ'));
      }
    },

    claimQuest: async (id, rewardClaimToken) => {
      try {
        const res = await netClient.claimQuest(id, rewardClaimToken);
        pixelSfx.levelUp();
        set({ profile: res.profile });
        pushToastInternal(
          'success',
          res.already_claimed ? `Nhiệm vụ ${id} đã nhận thưởng trước đó.` : `Nhận thưởng nhiệm vụ ${id} thành công!`,
        );
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể nhận thưởng nhiệm vụ'));
      }
    },

    flyToZone: async (zoneId) => {
      try {
        const res = await netClient.flyToZone(zoneId);
        pixelSfx.step();
        set({ profile: res.profile, activeModal: null });
        pushToastInternal('success', 'Đã di chuyển tới khu vực mới!');
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể di chuyển tới khu vực này'));
      }
    },

    equipWardrobe: async (slot, pieceId, isTransmog) => {
      try {
        const res = await netClient.equipWardrobe({
          slot,
          piece_id: pieceId,
          is_transmog: isTransmog,
        });
        pixelSfx.click();
        set({ profile: res.profile });
        pushToastInternal(
          'success',
          isTransmog ? 'Đã cập nhật Ảo hóa (Transmog)!' : 'Đã cập nhật Trang bị PvE!',
        );
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể mặc trang phục'));
      }
    },

    craftOutfitSet: async (setId) => {
      try {
        const res = await netClient.craftOutfit(setId);
        pixelSfx.levelUp();
        set({ profile: res.profile });
        pushToastInternal('success', `Chế tạo / nâng bậc thành công lên Tier ${res.new_tier}!`);
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không đủ nguyên liệu chế tạo'));
      }
    },

    buyShopItem: async (itemId, qty) => {
      try {
        const res = await netClient.buyShopItem(itemId, qty);
        pixelSfx.click();
        set({ profile: res.profile });
        pushToastInternal('success', `Mua thành công ×${qty}!`);
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Giao dịch mua thất bại'));
      }
    },

    equipPokemon: async (uid, heldId, cosId) => {
      try {
        const payload: {
          pokemon_uid: string;
          held_item_id?: string | null;
          cosmetic_id?: string | null;
        } = { pokemon_uid: uid };
        if (heldId !== undefined) payload.held_item_id = heldId;
        if (cosId !== undefined) payload.cosmetic_id = cosId;

        const res = await netClient.equipPokemon(payload);
        pixelSfx.click();
        set({ profile: res.profile });
        pushToastInternal('success', 'Đã cập nhật trang bị cho Pokémon!');
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể trang bị vật phẩm'));
      }
    },

    learnMove: async (uid, sourceType, code, idx) => {
      try {
        const res = await netClient.learnMove({
          pokemon_uid: uid,
          source_type: sourceType,
          code,
          replace_index: idx,
        });
        pixelSfx.levelUp();
        set({ profile: res.profile });
        pushToastInternal('success', `Đã dạy chiêu ${code} thành công!`);
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể học chiêu thức này'));
      }
    },

    resolvePendingMoveLearn: async (uid, moveName, replaceIdx) => {
      try {
        const res = await netClient.resolvePendingMoveLearn({
          pokemon_uid: uid,
          move_name: moveName,
          replace_index: replaceIdx,
        });
        pixelSfx.levelUp();
        set({ profile: res.profile });
        if (replaceIdx !== null) {
          pushToastInternal('success', `Đã học chiêu ${moveName}!`);
        }
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể xử lý chiêu mới'));
      }
    },

    relearnMove: async (uid, moveName, replaceIdx) => {
      try {
        const res = await netClient.relearnMove({
          pokemon_uid: uid,
          move_name: moveName,
          replace_index: replaceIdx,
        });
        pixelSfx.levelUp();
        set({ profile: res.profile });
        pushToastInternal('success', `Đã nhớ lại chiêu ${moveName} (-500₽)!`);
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể nhớ lại chiêu thức này'));
      }
    },

    evolvePokemon: async (uid, itemId) => {
      try {
        const res = await netClient.evolvePokemon({
          pokemon_uid: uid,
          ...(itemId ? { item_id: itemId } : {}),
        });
        set({
          profile: res.profile,
          evolutionCeremony: {
            success: res.success,
            fromSpeciesId: res.evolved_from,
            toSpeciesId: res.evolved_to,
            chance: res.chance,
            pityCount: res.pity_count,
          },
        });
        if (res.success) {
          pixelSfx.shiny();
          const fromName = POKEMON_BY_ID[res.evolved_from]?.display_name ?? `#${res.evolved_from}`;
          const toName = POKEMON_BY_ID[res.evolved_to]?.display_name ?? `#${res.evolved_to}`;
          pushToastInternal('success', `Chúc mừng! ${fromName} đã tiến hóa thành ${toName}!`);
        } else {
          pixelSfx.error();
          pushToastInternal(
            'warning',
            `Tiến hóa thất bại! Vật phẩm bị tiêu hao (+4% Pity, tích lũy ${res.pity_count} lần).`,
          );
        }
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Chưa đủ điều kiện tiến hóa'));
      }
    },

    dismissEvolutionCeremony: () => set({ evolutionCeremony: null }),

    reorderParty: async (partyUids, boxUids, partnerUid) => {
      try {
        const res = await netClient.reorderParty({
          party_uids: partyUids,
          box_uids: boxUids,
          partner_uid: partnerUid,
        });
        pixelSfx.click();
        set({ profile: res.profile });
        pushToastInternal('success', 'Đã cập nhật đội hình & PC Box!');
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể sắp xếp đội hình'));
      }
    },

    startPvp: async (mode, rentalRelics) => {
      set({ loading: true });
      try {
        const res = await netClient.startPvp({
          mode,
          ...(rentalRelics ? { rental_relics: rentalRelics } : {}),
        });
        pixelSfx.encounter();
        set({ activeBattle: res.battle, activeModal: null, loading: false });
      } catch (err) {
        pixelSfx.error();
        set({ loading: false });
        pushToastInternal('error', extractErrorMessage(err, 'Không thể khởi động trận đấu'));
      }
    },

    startRaid: async (eventId, mode) => {
      set({ loading: true });
      try {
        const res = await netClient.startRaid(eventId, mode);
        pixelSfx.encounter();
        set({ activeBattle: res.battle, activeModal: null, loading: false });
      } catch (err) {
        pixelSfx.error();
        set({ loading: false });
        pushToastInternal('error', extractErrorMessage(err, 'Không thể vào phòng Raid'));
      }
    },

    listMarket: async (uid, price) => {
      try {
        const res = await netClient.listMarket(uid, price);
        pixelSfx.click();
        set({ profile: res.profile });
        pushToastInternal('success', `Đã đăng bán lên Chợ GTS với giá ${price.toLocaleString('vi-VN')} ₽!`);
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể đăng bán Pokémon'));
      }
    },

    buyMarket: async (listingId) => {
      try {
        const res = await netClient.buyMarket(listingId);
        pixelSfx.catchSuccess();
        set({ profile: res.profile });
        pushToastInternal('success', 'Mua Pokémon từ Chợ GTS thành công!');
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể mua Pokémon này'));
      }
    },

    tradeNpc: async (speciesId, pokemonUid) => {
      try {
        const res = await netClient.tradeNpc(speciesId, pokemonUid);
        pixelSfx.catchSuccess();
        set({ profile: res.profile });
        const name = POKEMON_BY_ID[res.received.species_id]?.display_name ?? `#${res.received.species_id}`;
        pushToastInternal('success', `Trao đổi NPC thành công! Nhận được ${name}!`);
        return res.received;
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Trao đổi NPC thất bại'));
        return null;
      }
    },

    createGuild: async (name, tag, gymType) => {
      try {
        const res = await netClient.createGuild({ name, tag, gym_type: gymType });
        pixelSfx.levelUp();
        set({ profile: res.profile });
        pushToastInternal('success', `Thành lập Bang hội [${res.guild.tag}] ${res.guild.name} thành công!`);
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể tạo Bang hội'));
      }
    },

    joinGuild: async (guildId) => {
      try {
        const res = await netClient.joinGuild(guildId);
        pixelSfx.levelUp();
        set({ profile: res.profile });
        pushToastInternal('success', `Đã gia nhập Bang hội [${res.guild.tag}] ${res.guild.name}!`);
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể gia nhập Bang hội'));
      }
    },

    challengeGuildGym: async (guildId) => {
      set({ loading: true });
      try {
        const res = await netClient.challengeGuildGym(guildId);
        pixelSfx.encounter();
        set({ activeBattle: res.battle, activeModal: null, loading: false });
      } catch (err) {
        pixelSfx.error();
        set({ loading: false });
        pushToastInternal('error', extractErrorMessage(err, 'Không thể thách đấu Hội Quán'));
      }
    },

    daycareDeposit: async (pokemonUid) => {
      try {
        const res = await netClient.daycareDeposit(pokemonUid);
        pixelSfx.click();
        set({ profile: res.profile });
        pushToastInternal('success', 'Đã gửi Pokémon vào Nhà Trẻ Daycare!');
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể gửi Pokémon vào Daycare'));
      }
    },

    daycareWithdraw: async (pokemonUid) => {
      try {
        const res = await netClient.daycareWithdraw(pokemonUid);
        pixelSfx.click();
        set({ profile: res.profile });
        pushToastInternal('success', 'Đã đón Pokémon về PC Box!');
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Không thể đón Pokémon từ Daycare'));
      }
    },

    daycareBreed: async () => {
      try {
        const res = await netClient.daycareBreed();
        if (res.hatched.is_shiny) pixelSfx.shiny();
        else pixelSfx.catchSuccess();
        set({ profile: res.profile });
        const spName = POKEMON_BY_ID[res.hatched.species_id]?.display_name ?? `#${res.hatched.species_id}`;
        pushToastInternal(
          'success',
          `Trứng nở thành ${spName}${res.hatched.is_shiny ? ' ★ SHINY!' : '!'} (Lv.${res.hatched.level})`,
        );
        return res.hatched;
      } catch (err) {
        pixelSfx.error();
        pushToastInternal('error', extractErrorMessage(err, 'Cần gửi 2 Pokémon tương thích để lai tạo'));
        return null;
      }
    },

    requestWalkTo: (x, y) => {
      const prof = get().profile;
      if (!prof) return;
      set({ requestedWalkTarget: { x, y, zoneId: prof.zone_id, ts: Date.now() } });
    },

    clearWalkRequest: () => set({ requestedWalkTarget: null }),
    toggleHudHidden: () => set((s) => ({ hudHidden: !s.hudHidden })),
    toggleRightRail: () => set((s) => ({ rightRailCollapsed: !s.rightRailCollapsed })),

    dismissDialogue: () => {
      pixelSfx.click();
      set({ dialogue: null });
    },

    setActiveModal: (modal) => {
      pixelSfx.click();
      set({ activeModal: modal });
    },

    toggleBatterySaver: () => {
      const next = !get().batterySaver;
      writeStorage(STORAGE_BATTERY_KEY, next ? '1' : '0');
      set({ batterySaver: next });
    },

    toggleMute: () => {
      const next = pixelSfx.toggleMute();
      writeStorage(STORAGE_MUTED_KEY, next ? '1' : '0');
      set({ muted: next });
    },

    toggleBattleSpriteScale: () => {
      const next = get().battleSpriteScale === 'equal' ? 'perspective' : 'equal';
      writeStorage(STORAGE_BATTLE_SCALE_KEY, next);
      set({ battleSpriteScale: next });
    },

    setBattleSpeed: (speed) => {
      writeStorage(STORAGE_BATTLE_SPEED_KEY, String(speed));
      set({ battleSpeed: speed });
    },

    setBgmVolume: (vol) => {
      const clamped = Math.max(0, Math.min(1, vol));
      pixelSfx.setBgmVolume(clamped);
      writeStorage(STORAGE_BGM_VOL_KEY, String(clamped));
      set({ bgmVolume: clamped });
    },

    setSfxVolume: (vol) => {
      const clamped = Math.max(0, Math.min(1, vol));
      pixelSfx.setSfxVolume(clamped);
      writeStorage(STORAGE_SFX_VOL_KEY, String(clamped));
      set({ sfxVolume: clamped });
    },

    setTrackedQuestId: (questId) => set({ trackedQuestId: questId }),

    dismissOnboarding: () => {
      writeStorage(STORAGE_ONBOARDING_DISMISSED_KEY, '1');
      set({ onboardingDismissed: true });
    },

    joinPvpQueue: (mode) => {
      if (get().offlineMode) {
        void get().startPvp(mode);
        return;
      }
      netClient.sendWs({ type: 'PVP_QUEUE_JOIN', mode });
      set({ pvpQueue: { mode, startedAt: Date.now() } });
    },

    leavePvpQueue: () => {
      netClient.sendWs({ type: 'PVP_QUEUE_LEAVE' });
      set({ pvpQueue: null });
    },

    sendPvpChallenge: (targetPlayerId, mode) => {
      if (get().offlineMode) {
        pushToastInternal('info', 'Hãy chuyển sang Online Server để thách đấu trực tiếp!');
        return;
      }
      netClient.sendWs({ type: 'PVP_CHALLENGE_SEND', target_player_id: targetPlayerId, mode });
      set({ selectedOverworldPlayer: null });
    },

    respondPvpChallenge: (challengeId, accept) => {
      netClient.sendWs({ type: 'PVP_CHALLENGE_RESPOND', challenge_id: challengeId, accept });
      set({ incomingChallenge: null });
    },

    joinRaidLobby: (eventId, mode) => {
      if (get().offlineMode) {
        void get().startRaid(eventId, mode);
        return;
      }
      netClient.sendWs({ type: 'RAID_LOBBY_JOIN', event_id: eventId, mode });
      set({ activeModal: null });
    },

    toggleRaidLobbyReady: (lobbyId) => {
      netClient.sendWs({ type: 'RAID_LOBBY_READY', lobby_id: lobbyId });
    },

    startRaidLobbyNow: (lobbyId) => {
      netClient.sendWs({ type: 'RAID_LOBBY_START', lobby_id: lobbyId });
    },

    clearRaidLobby: () => set({ activeRaidLobby: null }),

    inviteP2pTrade: (targetPlayerId) => {
      if (get().offlineMode) {
        pushToastInternal('info', 'Giao dịch P2P yêu cầu chế độ Online Server!');
        return;
      }
      netClient.sendWs({ type: 'P2P_TRADE_INVITE', target_player_id: targetPlayerId });
      set({ selectedOverworldPlayer: null });
    },

    respondP2pTrade: (tradeId, accept) => {
      netClient.sendWs({ type: 'P2P_TRADE_RESPOND', trade_id: tradeId, accept });
    },

    offerP2pTrade: (tradeId, pokemonUid) => {
      netClient.sendWs({ type: 'P2P_TRADE_OFFER', trade_id: tradeId, pokemon_uid: pokemonUid });
    },

    lockP2pTrade: (tradeId) => {
      netClient.sendWs({ type: 'P2P_TRADE_LOCK', trade_id: tradeId });
    },

    confirmP2pTrade: (tradeId) => {
      netClient.sendWs({ type: 'P2P_TRADE_CONFIRM', trade_id: tradeId });
    },

    cancelP2pTrade: (tradeId) => {
      netClient.sendWs({ type: 'P2P_TRADE_CANCEL', trade_id: tradeId });
      set({ p2pTrade: null });
    },

    selectOverworldPlayer: (player) => {
      set({ selectedOverworldPlayer: player, inspectedPlayer: null });
      if (player) {
        netClient.sendWs({ type: 'INSPECT_PLAYER', target_player_id: player.player_id });
      }
    },

    pushToast: (level, text) => pushToastInternal(level, text),
    dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
    clearError: () => set({ error: null }),
  };
});
