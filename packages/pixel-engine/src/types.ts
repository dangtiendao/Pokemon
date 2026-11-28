import type {
  BFSId,
  BfsObstacle,
  MapPortal,
  MapZoneDef,
  NpcTrainerDef,
  OutfitSlot,
  OutfitTier,
  PokemonType,
  PrimaryStatus,
  TerrainType,
  TimePeriod,
  WeatherType,
} from '@pokemon/game-data';
import type {
  BattleCombatantView,
  BattleLogEntry,
  BattleMode,
  BattleSideHazards,
  BattleSnapshot,
  OverworldPlayerState,
  WorldClockState,
} from '@pokemon/shared';

export type {
  BFSId,
  BfsObstacle,
  MapPortal,
  MapZoneDef,
  NpcTrainerDef,
  OutfitSlot,
  OutfitTier,
  PokemonType,
  PrimaryStatus,
  TerrainType,
  TimePeriod,
  WeatherType,
  BattleCombatantView,
  BattleLogEntry,
  BattleMode,
  BattleSideHazards,
  BattleSnapshot,
  OverworldPlayerState,
  WorldClockState,
};

export type Direction = 'up' | 'down' | 'left' | 'right';

export interface GridPoint {
  x: number;
  y: number;
}

export interface AnchorCoord {
  x: number;
  y: number;
}

/**
 * Anchor coordinates in normalized 64x64 battle-space pixels (0..64)
 * or relative ratios (0..1 if both x,y <= 1) for attaching COS-* cosmetics.
 */
export interface PokemonAnchorPoints {
  head: AnchorCoord;
  neck: AnchorCoord;
  aura: AnchorCoord;
  battleSize?: 64 | 96 | 128;
  overworldSize?: 32 | 48;
}

export interface SpriteRect {
  image: CanvasImageSource;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface LightSource {
  /** World tile coordinate X (can be fractional) */
  x: number;
  /** World tile coordinate Y (can be fractional) */
  y: number;
  /** CSS hex color e.g. '#FFCC66' */
  color: string;
  /** Radius in virtual pixels */
  radius: number;
  /** Optional intensity multiplier (default 1) */
  intensity?: number;
}

export interface OverworldNpcEntity {
  id: string;
  name: string;
  title?: string;
  x: number;
  y: number;
  facing: Direction;
  role?: NpcTrainerDef['role'];
  outfitType?: PokemonType;
  questMarker?: '!' | '?' | null;
}

export interface ChatBubbleState {
  playerId: string;
  text: string;
  expiresAtMs: number;
}
