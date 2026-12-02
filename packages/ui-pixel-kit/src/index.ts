// Public entry point for @pokemon/ui-pixel-kit

export const PIXEL_THEME_CSS_PATH = '@pokemon/ui-pixel-kit/styles/pixel-theme.css';

export { PixelSfx, pixelSfx } from './sfx';
export { useUiTheme, type UiThemeMode } from './useUiTheme';

export {
  getSharedAssetManager,
  setSharedAssetManager,
  subscribeAssetReady,
} from './assetBridge';

export {
  ApiError,
  GameNetClient,
  type AuthResponse,
  type GameNetClientOptions,
  type HealthResponse,
  type IGameClient,
  type NpcDialoguePayload,
  type NpcInteractResponse,
  type ProfileResponse,
  type PvpLeaderboardEntry,
} from './netClient';

export { OfflineGameClient } from './offlineClient';
export { OfflineGameDatabase, OFFLINE_PLAYER_ID } from './offlineDb';
export {
  getExternalSaveMirror,
  registerExternalSaveMirror,
  type IExternalSaveMirror,
} from './offlinePersistence';
export {
  decryptSaveBundle,
  encryptSaveBundle,
  type OfflineSaveBundle,
} from './offlineSaveCrypto';

export {
  netClient,
  offlineGameClient,
  onlineNetClient,
  useGameStore,
  type ActiveModal,
  type GameState,
  type ToastItem,
} from './store';

export {
  EffectivenessBadge,
  TypeBadge,
  type EffectivenessBadgeProps,
  type TypeBadgeProps,
} from './components/TypeBadge';
export {
  RpgBagIcon,
  RpgBallIcon,
  RpgBatteryIcon,
  RpgBoxIcon,
  RpgBpIcon,
  RpgChatIcon,
  RpgCheckSealIcon,
  RpgCloseIcon,
  RpgCloudIcon,
  RpgCoinIcon,
  RpgCompassIcon,
  RpgDawnIcon,
  RpgDiscIcon,
  RpgDuskIcon,
  RpgEggIcon,
  RpgFlyWingIcon,
  RpgFogIcon,
  RpgGemIcon,
  RpgGuildIcon,
  RpgHealIcon,
  RpgHeartIcon,
  RpgItemIcon,
  RpgJournalIcon,
  RpgLockIcon,
  RpgLogoutIcon,
  RpgMapIcon,
  RpgMarketStallIcon,
  RpgMartIcon,
  RpgMoonIcon,
  RpgOnlineIcon,
  RpgPinIcon,
  RpgPokedexIcon,
  RpgPotionIcon,
  RpgRaidIcon,
  RpgRainIcon,
  RpgRefreshIcon,
  RpgRunIcon,
  RpgScrollIcon,
  RpgSearchIcon,
  RpgShieldIcon,
  RpgSnowIcon,
  RpgSoundOffIcon,
  RpgSoundOnIcon,
  RpgSparkleIcon,
  RpgStarSealIcon,
  RpgSunIcon,
  RpgSwapIcon,
  RpgSwordIcon,
  RpgTagIcon,
  RpgTowerIcon,
  RpgTrophyIcon,
  RpgUserIcon,
  RpgVibrateIcon,
  RpgWardrobeIcon,
  RpgWindIcon,
  type RpgBallIconProps,
  type RpgIconProps,
  type RpgItemIconProps,
  type RpgPotionIconProps,
} from './components/RpgIcons';
export { PokemonThumb, type PokemonThumbProps } from './components/PokemonThumb';
export { AuthStarterScreen } from './components/AuthStarterScreen';
export { PokedexModal } from './components/PokedexModal';
export { PartyBoxModal } from './components/PartyBoxModal';
export { QuestLogModal } from './components/QuestLogModal';
export { WardrobeModal, type WardrobeModalProps } from './components/WardrobeModal';
export { ShopMarketModal } from './components/ShopMarketModal';
export { OnlineHubModal } from './components/OnlineHubModal';
export { DialogueBox } from './components/DialogueBox';
export { NpcPortraitFrame, type NpcPortraitFrameProps } from './components/NpcPortraitFrame';
export { VsBossSplashBanner, type VsBossSplashBannerProps } from './components/VsBossSplashBanner';
export { MoveLearnAndEvolutionModal } from './components/MoveLearnAndEvolutionModal';
export { MultiplayerOverlay } from './components/MultiplayerOverlay';
export { OnboardingChecklist } from './components/OnboardingChecklist';
export { ToastStack } from './components/ToastStack';
export { ZoneBanner, type ZoneBannerProps } from './components/ZoneBanner';
export { OverworldMinimap, type OverworldMinimapProps } from './components/OverworldMinimap';
export {
  ActiveModalRouter,
  type ActiveModalRouterProps,
} from './components/ActiveModalRouter';
