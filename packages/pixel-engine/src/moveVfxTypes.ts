import type { PokemonType } from './types';

export const OFFENSIVE_VFX_STYLES = [
  'tackle_rush',
  'quick_dash',
  'claw_slash',
  'fang_bite',
  'punch_barrage',
  'kick_strike',
  'whip_tail',
  'wing_dive',
  'spin_impact',
  'flame_stream',
  'fire_blast_kanji',
  'water_jet',
  'surf_wave',
  'bubble_stream',
  'electric_bolt',
  'energy_beam',
  'ice_blizzard',
  'leaf_barrage',
  'orb_projectile',
  'wave_pulse',
  'wind_cyclone',
  'earth_quake',
  'rock_barrage',
  'meteor_rain',
  'poison_sludge',
  'ghost_shadow',
  'fairy_moonlight',
  'bug_swarm',
  'steel_flash',
] as const;

export type OffensiveVfxStyle = (typeof OFFENSIVE_VFX_STYLES)[number];

export const STATUS_VFX_STYLES = [
  'sound_wave',
  'gaze_intimidate',
  'stat_boost',
  'stat_drop',
  'barrier_shield',
  'heal_drain',
  'weather_shift',
  'mega_burst',
  'status_inflict',
] as const;

export type StatusVfxStyle = (typeof STATUS_VFX_STYLES)[number];

export const ALL_MOVE_VFX_STYLES: readonly MoveVfxStyle[] = [
  ...OFFENSIVE_VFX_STYLES,
  ...STATUS_VFX_STYLES,
] as const;

export type MoveVfxStyle = OffensiveVfxStyle | StatusVfxStyle;

export type ActorMotion = 'none' | 'lunge' | 'dash' | 'rise' | 'spin' | 'recoil' | 'charge';

export type TargetMotion = 'none' | 'shake' | 'flinch' | 'compress' | 'float';

export interface CanonicalMoveVfxSpec {
  style: MoveVfxStyle;
  isStatusStyle: boolean;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  durationMs: number;
  impactRatio: number;
  shakeMagnitude: number;
  actorMotion: ActorMotion;
  targetMotion: TargetMotion;
  screenTint?: string;
  variant?: string;
  hitCount?: number;
  targetSelf?: boolean;
}

export interface VfxRenderContext {
  ctx: CanvasRenderingContext2D;
  spec: CanonicalMoveVfxSpec;
  moveType: PokemonType;
  actorX: number;
  actorY: number;
  targetX: number;
  targetY: number;
  actorSide: 'player' | 'opponent';
  targetSide: 'player' | 'opponent';
  progress: number;
  timeMs: number;
  lowPowerMode?: boolean;
}

const STATUS_STYLE_SET: ReadonlySet<string> = new Set<string>(STATUS_VFX_STYLES);

export function isStatusVfxStyle(style: MoveVfxStyle): style is StatusVfxStyle {
  return STATUS_STYLE_SET.has(style);
}
