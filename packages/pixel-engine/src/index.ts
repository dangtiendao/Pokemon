// Public API for @pokemon/pixel-engine (HTML5 Canvas 2D HD-Pixel Engine)

export type {
  AnchorCoord,
  BFSId,
  BattleCombatantView,
  BattleLogEntry,
  BattleMode,
  BattleSideHazards,
  BattleSnapshot,
  BfsObstacle,
  ChatBubbleState,
  Direction,
  GridPoint,
  LightSource,
  MapPortal,
  MapZoneDef,
  NpcTrainerDef,
  OutfitSlot,
  OutfitTier,
  OverworldNpcEntity,
  OverworldPlayerState,
  PokemonAnchorPoints,
  PokemonType,
  PrimaryStatus,
  SpriteRect,
  TerrainType,
  TimePeriod,
  WeatherType,
  WorldClockState,
} from './types';

export {
  COSMETIC_SPECS,
  POKEBALL_COLORS,
  STATUS_COLORS,
  TILE_SIZE,
  TYPE_CODE_TO_TYPE,
  TYPE_PALETTE,
  VIRTUAL_HEIGHT,
  VIRTUAL_WIDTH,
  createSeededRng,
  hashCoords,
  parseHexRgb,
  resolveCosmeticSpec,
  resolveOutfitPieceColors,
  resolvePokeBallColors,
  rgbToHex,
  setPixelCrisp,
  shiftHueRgb,
  type CosmeticVisualSpec,
  type PokeBallColors,
  type TypeColorSpec,
} from './palette';

export {
  PixelAssetManager,
  applyShinyPaletteToImageData,
  computeTrimmedAlphaBounds,
  type AssetPackManifest,
  type PokemonSheetManifestEntry,
  type ShinyPaletteEntry,
  type ShinyPaletteTable,
  type TrimmedBounds,
} from './assetLoader';

export {
  HANDCRAFTED_KANTO_ZONE_IDS,
  isHandcraftedKantoZone,
  type HandcraftedKantoZoneId,
} from './handcraftedKanto';

export { isInteriorTilemapZone } from './interiorZones';

export {
  REGIONAL_PALETTES,
  getRegionalPalette,
  pickBiomeArchetype,
  pickUrbanDistrictLayout,
  type ArchetypeGridContext,
  type BiomeArchetypeId,
  type RegionalPalette,
  type UrbanDistrictLayoutId,
  type WorldChestPlacement,
  type WorldSignPlacement,
} from './mapArchetypes';

export {
  TileId,
  buildZoneTilemap,
  clearTilemapGroundCache,
  findGridPath,
  isTileWalkable,
  renderTilemapDecorAndEntities,
  renderTilemapGround,
  type PathfinderOptions,
  type TileIdValue,
  type YSortedRenderItem,
  type ZoneBuilding,
  type ZoneTilemap,
} from './tilemap';

export {
  drawTrainerPaperDoll,
  resolveElementalSheetCharacterKey,
  resolveHdCharacterKey,
  resolveSpecialOutfitCharacterKey,
  type TrainerPaperDollOptions,
} from './paperDoll';

export {
  drawCosmeticOverlay,
  drawPokemonBattle,
  drawPokemonOverworld,
  resolveAnchorPixel,
  type BattleSpriteScaleMode,
  type PokemonBattleOptions,
  type PokemonOverworldOptions,
} from './pokemonSprite';

export {
  TIME_LIGHTING_PRESETS,
  drawLightingAndWeather,
  getDirectionalShadowOffset,
  getTimeLightingConfig,
  getWeatherParticleCount,
  type LightingWeatherOptions,
  type TimeLightingConfig,
} from './lightingWeather';

export {
  PixelBattleRenderer,
  drawElementalMoveVfx,
  resolveBattleSpriteSize,
  type BattleRendererOptions,
  type TriggerMoveVfxOptions,
} from './battleScene';

export {
  ALL_MOVE_VFX_STYLES,
  OFFENSIVE_VFX_STYLES,
  STATUS_VFX_STYLES,
  isStatusVfxStyle,
  type ActorMotion,
  type CanonicalMoveVfxSpec,
  type MoveVfxStyle,
  type OffensiveVfxStyle,
  type StatusVfxStyle,
  type TargetMotion,
  type VfxRenderContext,
} from './moveVfxTypes';

export {
  CANONICAL_MOVE_VFX_OVERRIDES,
  resolveMoveVfxSpec,
  type ResolveMoveVfxInput,
} from './moveVfxCatalog';

export { drawCanonicalOffensiveVfx } from './moveVfxRenderer';

export {
  drawCanonicalStatusVfx,
  drawCombatantStatusAura,
} from './moveVfxStatus';

export {
  PixelOverworldRenderer,
  computeViewportLayout,
  type OverworldRendererOptions,
  type SafeAreaInsets,
  type ViewportConfig,
  type ViewportLayout,
} from './renderer';

export {
  UnifiedInputController,
  deltaToDirection,
  detectContextBfs,
  directionToDelta,
  type ContextBfsTarget,
  type InputActionEvent,
  type InputStateSnapshot,
} from './input';
