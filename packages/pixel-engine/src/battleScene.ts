import type { PixelAssetManager } from './assetLoader';
import { drawLightingAndWeather } from './lightingWeather';
import { resolveMoveVfxSpec } from './moveVfxCatalog';
import { drawCanonicalOffensiveVfx } from './moveVfxRenderer';
import { drawCanonicalStatusVfx, drawCombatantStatusAura } from './moveVfxStatus';
import type { CanonicalMoveVfxSpec, MoveVfxStyle, VfxRenderContext } from './moveVfxTypes';
import {
  STATUS_COLORS,
  TYPE_PALETTE,
  VIRTUAL_HEIGHT,
  VIRTUAL_WIDTH,
  resolvePokeBallColors,
  setPixelCrisp,
} from './palette';
import { drawPokemonBattle, type BattleSpriteScaleMode } from './pokemonSprite';
import type {
  BattleCombatantView,
  BattleSideHazards,
  BattleSnapshot,
  MapZoneDef,
  PokemonType,
  TerrainType,
  TimePeriod,
} from './types';

interface ActiveMoveVfx {
  spec: CanonicalMoveVfxSpec;
  moveType: PokemonType;
  actorSide: 'player' | 'opponent';
  targetSide: 'player' | 'opponent';
  startedAtMs: number;
  durationMs: number;
  moveName?: string;
  impactTriggered?: boolean;
  label?: string;
}

interface FloatingNumber {
  side: 'player' | 'opponent';
  text: string;
  color: string;
  outline: string;
  startedAtMs: number;
  durationMs: number;
  offsetX: number;
}

interface ScheduledHitFlash {
  side: 'player' | 'opponent';
  startedAtMs: number;
  durationMs: number;
}

interface ScheduledAttackLunge {
  side: 'player' | 'opponent';
  startedAtMs: number;
  durationMs: number;
}

interface ScheduledCameraShake {
  magnitude: number;
  startedAtMs: number;
  durationMs: number;
}

interface ActivePokeballAnim {
  ballId: string;
  shakes: number;
  caught: boolean;
  startedAtMs: number;
  durationMs: number;
}

export interface TriggerMoveVfxOptions {
  moveName?: string;
  moveCategory?: 'Physical' | 'Special' | 'Status';
  actorSide?: 'player' | 'opponent';
  vfxEvent?: string;
  hitCount?: number;
  label?: string;
}

export interface BattleRendererOptions {
  assets?: PixelAssetManager | null;
  biome?: MapZoneDef['biome'];
  timePeriod?: TimePeriod;
  targetFps?: 60 | 30;
  lowPowerMode?: boolean;
  showHud?: boolean;
  playerScaleMode?: BattleSpriteScaleMode;
}

const OPPONENT_POS = { x: 350, y: 126 };
const PLAYER_POS = { x: 132, y: 228 };
const BATTLE_HD_SCALE = 2; // 960x540 crisp HD backing resolution!
const MOVE_STAGGER_MS = 720;
const SECONDARY_STAGGER_MS = 380;

/**
 * HD-2D Battle Scene Renderer (960x540 backing resolution mapped cleanly to 480x270 virtual coords).
 * Features 10 layered 2.5D biome arenas, dynamic 4-period sky (Dawn/Day/Dusk/Night),
 * authentic official Back-Sprites + HOME Front-Sprites, smooth 3D battle pads,
 * camera screen shake, 38 canonical Pokémon move VFX styles, persistent status auras,
 * sequential turn choreography, Poké Ball capture sequence, and crisp HiDPI angled HP plates.
 */
export class PixelBattleRenderer {
  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private assets: PixelAssetManager | null;
  private biome: MapZoneDef['biome'];
  private timePeriod: TimePeriod;
  private snapshot: BattleSnapshot | null = null;
  private targetFps: 60 | 30;
  private lowPowerMode: boolean;
  private showHud: boolean;
  private playerScaleMode: BattleSpriteScaleMode;

  private rafId: number | null = null;
  private lastFrameMs = 0;

  // Animation states (time-windowed queues support staggered sequential choreography)
  private activeVfx: ActiveMoveVfx[] = [];
  private floatingNumbers: FloatingNumber[] = [];
  private pokeballAnim: ActivePokeballAnim | null = null;
  private hitFlashes: ScheduledHitFlash[] = [];
  private attackLunges: ScheduledAttackLunge[] = [];
  private cameraShakes: ScheduledCameraShake[] = [];
  private shieldBreakFlashStart = 0;
  private shieldBreakFlashUntil = 0;
  private battleSpeed: 1 | 2 | 'skip' = 1;
  private introStartMs = 0;
  private introDurationMs = 0;
  private gimmickCutscene: {
    kind: 'mega' | 'z_move' | 'dynamax' | 'tera';
    startedAtMs: number;
    durationMs: number;
    label: string;
  } | null = null;

  // Snapshot diff tracking
  private lastLogCount = 0;
  private lastPlayerHp: number | null = null;
  private lastOpponentHp: number | null = null;
  private displayedPlayerHp: number | null = null;
  private displayedOpponentHp: number | null = null;
  private lastRenderTimeMs = 0;
  private lastOpponentShields: number | null = null;
  private lastBattleId: string | null = null;

  constructor(opts?: BattleRendererOptions) {
    this.assets = opts?.assets ?? null;
    this.biome = opts?.biome ?? 'route';
    this.timePeriod = opts?.timePeriod ?? 'DAY_10_18';
    this.targetFps = opts?.targetFps ?? 60;
    this.lowPowerMode = opts?.lowPowerMode ?? false;
    this.showHud = opts?.showHud ?? true;
    this.playerScaleMode = opts?.playerScaleMode ?? 'equal';
  }

  public attach(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.canvas.width = VIRTUAL_WIDTH * BATTLE_HD_SCALE;
    this.canvas.height = VIRTUAL_HEIGHT * BATTLE_HD_SCALE;
    this.canvas.style.imageRendering = this.assets?.isPixelCrisp ? 'pixelated' : 'auto';
    this.ctx = canvas.getContext('2d');
  }

  public setAssets(assets: PixelAssetManager | null): void {
    this.assets = assets;
    if (this.canvas) {
      this.canvas.style.imageRendering = assets?.isPixelCrisp ? 'pixelated' : 'auto';
    }
  }

  public setBiome(biome: MapZoneDef['biome']): void {
    this.biome = biome;
  }

  public setTimePeriod(period: TimePeriod): void {
    this.timePeriod = period;
  }

  public setTargetFps(fps: 60 | 30): void {
    this.targetFps = fps;
  }

  public setLowPowerMode(enabled: boolean): void {
    this.lowPowerMode = enabled;
  }

  public setShowHud(show: boolean): void {
    this.showHud = show;
  }

  public setPlayerScaleMode(mode: BattleSpriteScaleMode): void {
    this.playerScaleMode = mode;
  }

  public getPlayerScaleMode(): BattleSpriteScaleMode {
    return this.playerScaleMode;
  }

  public setBattleSpeed(speed: 1 | 2 | 'skip'): void {
    this.battleSpeed = speed;
  }

  public getBattleSpeed(): 1 | 2 | 'skip' {
    return this.battleSpeed;
  }

  public setSnapshot(snapshot: BattleSnapshot, nowMs = performanceNow()): void {
    const isNewBattle = this.lastBattleId !== snapshot.battle_id;
    const speedFactor = this.battleSpeed === 2 ? 0.55 : 1;
    if (isNewBattle) {
      this.lastBattleId = snapshot.battle_id;
      this.lastLogCount = snapshot.logs.length;
      this.lastPlayerHp = snapshot.player_active.current_hp;
      this.lastOpponentHp = snapshot.opponent_active.current_hp;
      this.displayedPlayerHp = snapshot.player_active.current_hp;
      this.displayedOpponentHp = snapshot.opponent_active.current_hp;
      this.lastOpponentShields = snapshot.opponent_active.shield_bars ?? null;
      this.activeVfx = [];
      this.floatingNumbers = [];
      this.pokeballAnim = null;
      this.hitFlashes = [];
      this.attackLunges = [];
      this.cameraShakes = [];
      this.shieldBreakFlashStart = 0;
      this.shieldBreakFlashUntil = 0;
      this.gimmickCutscene = null;
      if (this.battleSpeed !== 'skip') {
        this.introStartMs = nowMs;
        this.introDurationMs = Math.round(780 * speedFactor);
      } else {
        this.introStartMs = 0;
        this.introDurationMs = 0;
      }
      this.snapshot = snapshot;
      return;
    }

    if (this.battleSpeed === 'skip') {
      this.lastLogCount = snapshot.logs.length;
      this.lastPlayerHp = snapshot.player_active.current_hp;
      this.lastOpponentHp = snapshot.opponent_active.current_hp;
      this.displayedPlayerHp = snapshot.player_active.current_hp;
      this.displayedOpponentHp = snapshot.opponent_active.current_hp;
      this.lastOpponentShields = snapshot.opponent_active.shield_bars ?? null;
      this.snapshot = snapshot;
      return;
    }

    // Sequential Turn Choreography across all newly arrived BattleLogEntry events
    let hasPrimaryAction = false;
    let nextMoveStartMs = nowMs;
    let nextSecondaryStartMs = nowMs;
    let currentImpactMs = nowMs;
    let lastPrimaryTargetSide: 'player' | 'opponent' | null = null;
    let lastPrimaryStyle: MoveVfxStyle | null = null;
    const lastImpactMsBySide: Partial<Record<'player' | 'opponent', number>> = {};
    const damageEmittedBySide = { player: false, opponent: false };
    const healEmittedBySide = { player: false, opponent: false };

    if (snapshot.logs.length > this.lastLogCount) {
      const newLogs = snapshot.logs.slice(this.lastLogCount);
      for (const entry of newLogs) {
        const vfxEvent = entry.vfx_event;
        const isPrimaryMoveOrMega =
          vfxEvent === 'move' ||
          vfxEvent === 'mega' ||
          vfxEvent === 'z_move' ||
          vfxEvent === 'dynamax' ||
          vfxEvent === 'tera' ||
          (!vfxEvent && Boolean(entry.vfx_type));

        if (isPrimaryMoveOrMega) {
          if (vfxEvent === 'mega' || vfxEvent === 'z_move' || vfxEvent === 'dynamax' || vfxEvent === 'tera') {
            this.gimmickCutscene = {
              kind: vfxEvent,
              startedAtMs: nowMs,
              durationMs: Math.round(920 * speedFactor),
              label:
                vfxEvent === 'mega'
                  ? 'MEGA EVOLUTION!'
                  : vfxEvent === 'z_move'
                    ? 'Z-POWER UNLEASHED!'
                    : vfxEvent === 'dynamax'
                      ? 'DYNAMAX SURGE!'
                      : 'TERASTALLIZE!',
            };
          }
          const startMs = hasPrimaryAction ? nextMoveStartMs : nowMs;
          hasPrimaryAction = true;

          const moveType: PokemonType = entry.vfx_type ?? 'normal';
          const rawSpec = resolveMoveVfxSpec({
            moveName: entry.move_name,
            moveType,
            moveCategory: entry.move_category,
            vfxEvent: vfxEvent ?? 'move',
            hitCount: entry.hit_count,
          });
          const spec =
            speedFactor === 1
              ? rawSpec
              : { ...rawSpec, durationMs: Math.max(180, Math.round(rawSpec.durationMs * speedFactor)) };

          const actorSide: 'player' | 'opponent' =
            entry.actor_side ??
            (vfxEvent === 'mega' || spec.targetSelf
              ? (entry.target_side ?? 'player')
              : entry.target_side === 'player'
                ? 'opponent'
                : 'player');
          const targetSide: 'player' | 'opponent' =
            entry.target_side ?? (spec.targetSelf ? actorSide : actorSide === 'player' ? 'opponent' : 'player');

          const impactAtMs = startMs + Math.round(spec.durationMs * spec.impactRatio);
          this.activeVfx.push({
            spec,
            moveType,
            actorSide,
            targetSide,
            startedAtMs: startMs,
            durationMs: spec.durationMs,
            moveName: entry.move_name,
            label: vfxEvent === 'mega' ? 'Mega Evolution' : entry.move_name,
            impactTriggered: false,
          });

          currentImpactMs = impactAtMs;
          lastPrimaryTargetSide = targetSide;
          lastPrimaryStyle = spec.style;
          lastImpactMsBySide[targetSide] = impactAtMs;
          nextSecondaryStartMs = Math.max(impactAtMs + 120, startMs + Math.round(SECONDARY_STAGGER_MS * speedFactor));
          nextMoveStartMs = Math.max(
            startMs + Math.round(MOVE_STAGGER_MS * speedFactor),
            startMs + Math.min(spec.durationMs + 100, Math.round(960 * speedFactor))
          );
          continue;
        }

        if (vfxEvent) {
          const secType: PokemonType = entry.vfx_type ?? 'normal';
          const secSpec = resolveMoveVfxSpec({
            moveName: entry.move_name,
            moveType: secType,
            moveCategory: entry.move_category,
            vfxEvent,
            hitCount: entry.hit_count,
          });
          const secTargetSide: 'player' | 'opponent' = entry.target_side ?? 'opponent';
          const secActorSide: 'player' | 'opponent' = secSpec.targetSelf
            ? (entry.target_side ?? entry.actor_side ?? 'player')
            : (entry.actor_side ?? (secTargetSide === 'opponent' ? 'player' : 'opponent'));

          // Avoid doubling identical canonical animation when the preceding primary move already renders it
          const redundantSecondary =
            hasPrimaryAction &&
            lastPrimaryTargetSide === secTargetSide &&
            ((vfxEvent === 'stat_up' && lastPrimaryStyle === 'stat_boost') ||
              (vfxEvent === 'heal' && lastPrimaryStyle === 'heal_drain') ||
              ((vfxEvent === 'weather' || vfxEvent === 'terrain') && lastPrimaryStyle === 'weather_shift') ||
              (vfxEvent === 'status_inflict' && lastPrimaryStyle === 'status_inflict') ||
              (vfxEvent === 'hazard' &&
                (lastPrimaryStyle === 'rock_barrage' ||
                  lastPrimaryStyle === 'poison_sludge' ||
                  lastPrimaryStyle === 'bug_swarm')));

          let eventImpactMs = currentImpactMs + 120;
          if (!redundantSecondary) {
            const secStartMs = hasPrimaryAction ? nextSecondaryStartMs : nowMs;
            eventImpactMs = secStartMs + Math.round(secSpec.durationMs * secSpec.impactRatio);
            this.activeVfx.push({
              spec: secSpec,
              moveType: secType,
              actorSide: secActorSide,
              targetSide: secTargetSide,
              startedAtMs: secStartMs,
              durationMs: secSpec.durationMs,
              impactTriggered: false,
            });
            nextSecondaryStartMs = secStartMs + SECONDARY_STAGGER_MS;
            nextMoveStartMs = Math.max(nextMoveStartMs, secStartMs + 340);
            currentImpactMs = eventImpactMs;
            lastImpactMsBySide[secTargetSide] = eventImpactMs;
          }

          if (vfxEvent === 'heal' || entry.kind === 'heal') {
            const healAmt = parseHealAmount(entry.text);
            if (healAmt !== null) {
              this.triggerDamageNumber(secTargetSide, `+${healAmt}`, 'heal', eventImpactMs);
              healEmittedBySide[secTargetSide] = true;
            }
          } else if (vfxEvent === 'recoil' || vfxEvent === 'status_tick' || vfxEvent === 'hazard') {
            const dmgAmt = parseDamageAmount(entry.text);
            if (dmgAmt !== null) {
              this.triggerHitFlash(secTargetSide, eventImpactMs);
              this.triggerDamageNumber(secTargetSide, -dmgAmt, 'damage', eventImpactMs);
              damageEmittedBySide[secTargetSide] = true;
            }
          }
          continue;
        }

        // Damage, effectiveness, immunity, crit & catch follow-up logs synced to move impact
        const side: 'player' | 'opponent' = entry.target_side ?? 'opponent';
        const calloutAtMs = lastImpactMsBySide[side] ?? currentImpactMs;

        if (entry.kind === 'damage' || entry.kind === 'super' || entry.kind === 'resist') {
          const dmgAmt = parseDamageAmount(entry.text);
          if (dmgAmt !== null) {
            const isCrit = /chí mạng|critical/i.test(entry.text);
            this.triggerHitFlash(side, calloutAtMs);
            this.triggerDamageNumber(side, -dmgAmt, isCrit ? 'crit' : 'damage', calloutAtMs);
            damageEmittedBySide[side] = true;
          }
        }

        if (entry.kind === 'super') {
          this.triggerScreenShake(5.5, 320, calloutAtMs);
          this.triggerDamageNumber(side, 'SIÊU HIỆU QUẢ!', 'super', calloutAtMs + 110);
        } else if (entry.kind === 'resist') {
          this.triggerDamageNumber(side, 'KHÁNG HỆ', 'resist', calloutAtMs + 110);
        } else if (entry.kind === 'immune') {
          this.triggerDamageNumber(side, 'MIỄN NHIỄM!', 'immune', calloutAtMs + 60);
        } else if (entry.kind === 'heal') {
          const healAmt = parseHealAmount(entry.text);
          if (healAmt !== null) {
            this.triggerDamageNumber(side, `+${healAmt}`, 'heal', calloutAtMs);
            healEmittedBySide[side] = true;
          }
        } else if (entry.kind === 'catch') {
          const caught = snapshot.status === 'CAUGHT';
          const ballStartMs = hasPrimaryAction ? nextMoveStartMs : nowMs;
          this.triggerPokeballThrow('poke-ball', caught ? 3 : 2, caught, ballStartMs);
        }
      }
    }

    // Fallback HP delta feedback for snapshots that didn't emit explicit damage/heal log text
    if (this.lastOpponentHp !== null && snapshot.opponent_active.current_hp !== this.lastOpponentHp) {
      const delta = snapshot.opponent_active.current_hp - this.lastOpponentHp;
      const syncMs = lastImpactMsBySide.opponent ?? nowMs;
      if (delta < 0 && !damageEmittedBySide.opponent) {
        this.triggerHitFlash('opponent', syncMs);
        if (!hasPrimaryAction) {
          this.triggerAttackLunge('player', nowMs);
        }
        this.triggerScreenShake(3.5, 240, syncMs);
        this.triggerDamageNumber('opponent', delta, 'damage', syncMs);
      } else if (delta > 0 && !healEmittedBySide.opponent) {
        this.triggerDamageNumber('opponent', `+${delta}`, 'heal', syncMs);
      }
    }

    if (this.lastPlayerHp !== null && snapshot.player_active.current_hp !== this.lastPlayerHp) {
      const delta = snapshot.player_active.current_hp - this.lastPlayerHp;
      const syncMs = lastImpactMsBySide.player ?? nowMs;
      if (delta < 0 && !damageEmittedBySide.player) {
        this.triggerHitFlash('player', syncMs);
        if (!hasPrimaryAction) {
          this.triggerAttackLunge('opponent', nowMs);
        }
        this.triggerScreenShake(3.8, 260, syncMs);
        this.triggerDamageNumber('player', delta, 'damage', syncMs);
      } else if (delta > 0 && !healEmittedBySide.player) {
        this.triggerDamageNumber('player', `+${delta}`, 'heal', syncMs);
      }
    }

    const newShields = snapshot.opponent_active.shield_bars ?? null;
    if (this.lastOpponentShields !== null && newShields !== null && newShields < this.lastOpponentShields) {
      const shieldAtMs = lastImpactMsBySide.opponent ?? nowMs;
      this.shieldBreakFlashStart = shieldAtMs;
      this.shieldBreakFlashUntil = shieldAtMs + 600;
      this.triggerScreenShake(6.5, 420, shieldAtMs);
      this.triggerDamageNumber('opponent', 'VỠ KHIÊN!', 'super', shieldAtMs + 140);
    }

    this.lastLogCount = snapshot.logs.length;
    this.lastPlayerHp = snapshot.player_active.current_hp;
    this.lastOpponentHp = snapshot.opponent_active.current_hp;
    this.lastOpponentShields = newShields;
    this.snapshot = snapshot;
  }

  public triggerScreenShake(magnitude: number, durationMs: number, nowMs = performanceNow()): void {
    if (magnitude <= 0 || durationMs <= 0) return;
    this.cameraShakes.push({
      magnitude,
      startedAtMs: nowMs,
      durationMs,
    });
  }

  public triggerMoveVfx(
    type: PokemonType,
    targetSide: 'player' | 'opponent',
    nowMs = performanceNow(),
    opts?: TriggerMoveVfxOptions
  ): void {
    const spec = resolveMoveVfxSpec({
      moveName: opts?.moveName,
      moveType: type,
      moveCategory: opts?.moveCategory,
      vfxEvent: opts?.vfxEvent,
      hitCount: opts?.hitCount,
    });
    const actorSide: 'player' | 'opponent' =
      opts?.actorSide ?? (spec.targetSelf ? targetSide : targetSide === 'opponent' ? 'player' : 'opponent');

    this.activeVfx.push({
      spec,
      moveType: type,
      actorSide,
      targetSide,
      startedAtMs: nowMs,
      durationMs: spec.durationMs,
      moveName: opts?.moveName,
      label: opts?.label ?? opts?.moveName,
      impactTriggered: false,
    });
  }

  public triggerDamageNumber(
    side: 'player' | 'opponent',
    value: number | string,
    kind: 'damage' | 'super' | 'resist' | 'immune' | 'heal' | 'crit' = 'damage',
    nowMs = performanceNow()
  ): void {
    const text = typeof value === 'number' ? (value > 0 ? `+${value}` : `${value}`) : value;
    const style =
      kind === 'super'
        ? { color: '#FDE047', outline: '#7C2D12' }
        : kind === 'crit'
          ? { color: '#FB923C', outline: '#7C2D12' }
          : kind === 'heal'
            ? { color: '#4ADE80', outline: '#14532D' }
            : kind === 'resist'
              ? { color: '#CBD5E1', outline: '#1E293B' }
              : kind === 'immune'
                ? { color: '#E2E8F0', outline: '#0F172A' }
                : { color: '#FF6B6B', outline: '#450A0A' };

    const jitter = ((this.floatingNumbers.length * 17) % 29) - 14;
    this.floatingNumbers.push({
      side,
      text,
      color: style.color,
      outline: style.outline,
      startedAtMs: nowMs,
      durationMs: 1100,
      offsetX: jitter,
    });
  }

  public triggerHitFlash(side: 'player' | 'opponent', nowMs = performanceNow()): void {
    this.hitFlashes.push({
      side,
      startedAtMs: nowMs,
      durationMs: 420,
    });
  }

  public triggerAttackLunge(side: 'player' | 'opponent', nowMs = performanceNow()): void {
    this.attackLunges.push({
      side,
      startedAtMs: nowMs,
      durationMs: 280,
    });
  }

  public triggerPokeballThrow(
    ballId: string,
    shakes: number,
    caught: boolean,
    nowMs = performanceNow()
  ): void {
    const clampedShakes = Math.max(1, Math.min(3, shakes));
    this.pokeballAnim = {
      ballId,
      shakes: clampedShakes,
      caught,
      startedAtMs: nowMs,
      durationMs: 850 + clampedShakes * 620 + 650,
    };
  }

  public start(): void {
    if (this.rafId !== null || typeof requestAnimationFrame !== 'function') return;
    const tick = (now: number) => {
      const minInterval = 1000 / this.targetFps;
      if (this.lastFrameMs === 0 || now - this.lastFrameMs >= minInterval - 1) {
        this.lastFrameMs = now;
        if (this.ctx) {
          this.render(this.ctx, now);
        }
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.lastFrameMs = 0;
    this.rafId = requestAnimationFrame(tick);
  }

  public stop(): void {
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public render(ctx: CanvasRenderingContext2D, timeMs = performanceNow()): void {
    const snap = this.snapshot;
    const scale =
      this.canvas && this.canvas.width >= VIRTUAL_WIDTH * BATTLE_HD_SCALE ? BATTLE_HD_SCALE : 1;

    // Smooth HP interpolation step (lerps displayed HP toward authoritative HP for crisp RPG drain feel)
    const dtMs = this.lastRenderTimeMs > 0 ? Math.min(64, Math.max(0, timeMs - this.lastRenderTimeMs)) : 16.67;
    this.lastRenderTimeMs = timeMs;
    if (snap) {
      const targetOpp = snap.opponent_active.current_hp;
      const targetPlr = snap.player_active.current_hp;
      if (this.displayedOpponentHp === null) this.displayedOpponentHp = targetOpp;
      if (this.displayedPlayerHp === null) this.displayedPlayerHp = targetPlr;
      const hpSmooth = 1 - Math.exp(-dtMs * 0.011);
      const stepHp = (curr: number, target: number) =>
        Math.abs(target - curr) < 0.35 ? target : curr + (target - curr) * hpSmooth;
      this.displayedOpponentHp = stepHp(this.displayedOpponentHp, targetOpp);
      this.displayedPlayerHp = stepHp(this.displayedPlayerHp, targetPlr);
    }

    // Prune completed timeline queues (preserve future staggered entries!)
    this.activeVfx = this.activeVfx.filter((v) => timeMs < v.startedAtMs + v.durationMs);
    this.floatingNumbers = this.floatingNumbers.filter((f) => timeMs < f.startedAtMs + f.durationMs);
    this.hitFlashes = this.hitFlashes.filter((h) => timeMs < h.startedAtMs + h.durationMs);
    this.attackLunges = this.attackLunges.filter((l) => timeMs < l.startedAtMs + l.durationMs);
    this.cameraShakes = this.cameraShakes.filter((s) => timeMs < s.startedAtMs + s.durationMs);

    // Trigger synchronized impact effects when active move VFX reaches its canonical impactRatio
    const playingVfx: ActiveMoveVfx[] = [];
    for (const vfx of this.activeVfx) {
      if (timeMs < vfx.startedAtMs) continue;
      playingVfx.push(vfx);
      const impactAtMs = vfx.startedAtMs + vfx.durationMs * vfx.spec.impactRatio;
      if (!vfx.impactTriggered && timeMs >= impactAtMs) {
        vfx.impactTriggered = true;
        if (vfx.spec.shakeMagnitude > 0) {
          this.triggerScreenShake(
            vfx.spec.shakeMagnitude,
            Math.round(220 + vfx.spec.shakeMagnitude * 28),
            impactAtMs
          );
        }
        if ((!vfx.spec.isStatusStyle || vfx.spec.variant === 'drain') && !vfx.spec.targetSelf) {
          const alreadyFlashing = this.hitFlashes.some(
            (h) => h.side === vfx.targetSide && Math.abs(h.startedAtMs - impactAtMs) < 120
          );
          if (!alreadyFlashing) {
            this.triggerHitFlash(vfx.targetSide, impactAtMs);
          }
        }
      }
    }

    // Camera impact screen shake & subtle impact zoom pulse
    let activeShakeAmp = 0;
    for (const s of this.cameraShakes) {
      if (timeMs < s.startedAtMs || timeMs >= s.startedAtMs + s.durationMs) continue;
      const remaining = (s.startedAtMs + s.durationMs - timeMs) / Math.max(1, s.durationMs);
      activeShakeAmp = Math.max(activeShakeAmp, s.magnitude * Math.min(1, remaining * 1.15));
    }
    const shakeX = activeShakeAmp > 0 ? Math.sin(timeMs * 0.085) * activeShakeAmp : 0;
    const shakeY = activeShakeAmp > 0 ? Math.cos(timeMs * 0.11) * activeShakeAmp * 0.65 : 0;
    const impactZoom = activeShakeAmp >= 3.5 ? 1 + Math.min(0.045, activeShakeAmp * 0.008) : 1;

    ctx.save();
    if (scale !== 1) {
      ctx.scale(scale, scale);
    }
    if (this.assets?.isPixelCrisp) {
      setPixelCrisp(ctx);
      if (this.canvas && this.canvas.style.imageRendering !== 'pixelated') {
        this.canvas.style.imageRendering = 'pixelated';
      }
    }
    if (impactZoom !== 1) {
      ctx.translate(VIRTUAL_WIDTH / 2, VIRTUAL_HEIGHT / 2);
      ctx.scale(impactZoom, impactZoom);
      ctx.translate(-VIRTUAL_WIDTH / 2, -VIRTUAL_HEIGHT / 2);
    }
    ctx.translate(shakeX, shakeY);

    // 1. Layered 2.5D Biome Background & Smooth 3D Battle Platforms + Terrain Overlay
    drawBiomeBattleBackground(ctx, this.biome, this.timePeriod, timeMs, this.assets);
    drawBattlePlatforms(ctx, this.biome, snap?.terrain ?? 'none', timeMs, this.assets);

    // 1.5 Atmospheric Canonical Move Screen Tint behind combatants (Thunder storm, Psychic, Solar Beam, etc.)
    for (const vfx of playingVfx) {
      if (!vfx.spec.screenTint) continue;
      const p = clamp01((timeMs - vfx.startedAtMs) / Math.max(1, vfx.durationMs));
      const tintEnv = p < 0.16 ? p / 0.16 : p > 0.76 ? (1 - p) / 0.24 : 1;
      if (tintEnv <= 0.01) continue;
      ctx.save();
      ctx.globalAlpha = clamp01(tintEnv);
      ctx.fillStyle = vfx.spec.screenTint;
      ctx.fillRect(-12, -12, VIRTUAL_WIDTH + 24, VIRTUAL_HEIGHT + 24);
      ctx.restore();
    }

    if (!snap) {
      ctx.restore();
      return;
    }

    // 2. Side Hazards & Screens
    drawSideHazards(ctx, snap.opponent_hazards, 'opponent', timeMs, this.assets);
    drawSideHazards(ctx, snap.player_hazards, 'player', timeMs, this.assets);

    // 3. Opponent Pokemon + Persistent Status Aura
    const ballActive =
      this.pokeballAnim !== null &&
      timeMs >= this.pokeballAnim.startedAtMs &&
      timeMs - this.pokeballAnim.startedAtMs < this.pokeballAnim.durationMs;
    const hideOpponentForBall =
      ballActive &&
      this.pokeballAnim !== null &&
      timeMs - this.pokeballAnim.startedAtMs > 520 &&
      (this.pokeballAnim.caught || timeMs - this.pokeballAnim.startedAtMs < this.pokeballAnim.durationMs - 300);

    if (!hideOpponentForBall) {
      const oppSize = resolveBattleSpriteSize(snap.opponent_active, snap.mode === 'RAID_4P');
      const oppHit = this.getActiveHitFlash('opponent', timeMs);
      const oppMotion = computeCombatantMotion(
        'opponent',
        playingVfx,
        this.getActiveLungeProgress('opponent', timeMs),
        timeMs
      );
      const oppFaint = snap.opponent_active.current_hp <= 0 ? 1 : 0;

      drawTransformedBattlePokemon(ctx, this.assets, {
        speciesId: snap.opponent_active.species_id,
        formId: snap.opponent_active.form_id,
        x: OPPONENT_POS.x,
        y: OPPONENT_POS.y,
        side: 'front',
        size: oppSize,
        timeMs,
        isShiny: snap.opponent_active.is_shiny,
        isAlpha: snap.opponent_active.is_alpha,
        isMega: snap.opponent_active.is_mega,
        isDynamax: snap.opponent_active.is_dynamax,
        isTerastallized: snap.opponent_active.is_terastallized,
        teraType: snap.opponent_active.tera_type,
        cosmeticId: snap.opponent_active.cosmetic_id,
        primaryType: snap.opponent_active.types[0],
        hitFlash: oppHit,
        attackLunge: oppMotion.lunge,
        faintProgress: oppFaint,
      }, oppMotion);

      if (snap.opponent_active.status !== 'none' && snap.opponent_active.current_hp > 0) {
        drawCombatantStatusAura(
          ctx,
          snap.opponent_active.status,
          OPPONENT_POS.x + oppMotion.dx,
          OPPONENT_POS.y - oppSize * 0.48 + oppMotion.dy,
          oppSize * 0.44,
          timeMs,
          this.lowPowerMode
        );
      }
    }

    // 4. Player Pokemon + Trainer Ball-Throw Opening + Persistent Status Aura
    const introElapsed = this.introDurationMs > 0 ? timeMs - this.introStartMs : 99999;
    const ballOpeningActive = introElapsed >= 0 && introElapsed < this.introDurationMs;
    const hidePlayerForBallThrow = ballOpeningActive && introElapsed < this.introDurationMs * 0.68;

    if (!hidePlayerForBallThrow) {
      const playerSize = resolveBattleSpriteSize(snap.player_active, false);
      const playerHit = this.getActiveHitFlash('player', timeMs);
      const playerMotion = computeCombatantMotion(
        'player',
        playingVfx,
        this.getActiveLungeProgress('player', timeMs),
        timeMs
      );
      const playerFaint = snap.player_active.current_hp <= 0 ? 1 : 0;

      drawTransformedBattlePokemon(ctx, this.assets, {
        speciesId: snap.player_active.species_id,
        formId: snap.player_active.form_id,
        x: PLAYER_POS.x,
        y: PLAYER_POS.y,
        side: 'back',
        size: playerSize,
        playerScaleMode: this.playerScaleMode,
        timeMs,
        isShiny: snap.player_active.is_shiny,
        isAlpha: snap.player_active.is_alpha,
        isMega: snap.player_active.is_mega,
        isDynamax: snap.player_active.is_dynamax,
        isTerastallized: snap.player_active.is_terastallized,
        teraType: snap.player_active.tera_type,
        cosmeticId: snap.player_active.cosmetic_id,
        primaryType: snap.player_active.types[0],
        hitFlash: playerHit,
        attackLunge: playerMotion.lunge,
        faintProgress: playerFaint,
      }, playerMotion);

      if (snap.player_active.status !== 'none' && snap.player_active.current_hp > 0) {
        drawCombatantStatusAura(
          ctx,
          snap.player_active.status,
          PLAYER_POS.x + playerMotion.dx,
          PLAYER_POS.y - playerSize * 0.48 + playerMotion.dy,
          playerSize * 0.46,
          timeMs,
          this.lowPowerMode
        );
      }
    }

    if (ballOpeningActive) {
      const p = clamp01(introElapsed / Math.max(1, this.introDurationMs));
      if (p < 0.72) {
        const arc = p / 0.72;
        const bx = 24 + (PLAYER_POS.x - 24) * arc;
        const by = VIRTUAL_HEIGHT - 26 + (PLAYER_POS.y - 24 - (VIRTUAL_HEIGHT - 26)) * arc - Math.sin(arc * Math.PI) * 56;
        ctx.save();
        ctx.fillStyle = '#EF4444';
        ctx.beginPath();
        ctx.arc(bx, by, 6, Math.PI, 0);
        ctx.fill();
        ctx.fillStyle = '#F8FAFC';
        ctx.beginPath();
        ctx.arc(bx, by, 6, 0, Math.PI);
        ctx.fill();
        ctx.strokeStyle = '#0F172A';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.restore();
      } else {
        const burst = (p - 0.72) / 0.28;
        ctx.save();
        ctx.strokeStyle = `rgba(34, 211, 238, ${(1 - burst).toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(PLAYER_POS.x, PLAYER_POS.y - 24, 12 + burst * 42, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
    }

    // 5. Canonical Move VFX Animations (29 Offensive + 9 Status Archetypes)
    for (const vfx of playingVfx) {
      const progress = clamp01((timeMs - vfx.startedAtMs) / Math.max(1, vfx.durationMs));
      const actorAnchor = vfx.actorSide === 'opponent' ? OPPONENT_POS : PLAYER_POS;
      const targetAnchor = vfx.targetSide === 'opponent' ? OPPONENT_POS : PLAYER_POS;
      const rc: VfxRenderContext = {
        ctx,
        spec: vfx.spec,
        moveType: vfx.moveType,
        actorX: actorAnchor.x,
        actorY: actorAnchor.y - 34,
        targetX: targetAnchor.x,
        targetY: targetAnchor.y - 34,
        actorSide: vfx.actorSide,
        targetSide: vfx.targetSide,
        progress,
        timeMs,
        lowPowerMode: this.lowPowerMode,
      };
      if (vfx.spec.isStatusStyle) {
        drawCanonicalStatusVfx(rc);
      } else {
        drawCanonicalOffensiveVfx(rc);
      }
    }

    // 6. Poké Ball Throw / Shake / Capture Star Burst
    if (this.pokeballAnim) {
      const elapsed = timeMs - this.pokeballAnim.startedAtMs;
      if (elapsed >= 0 && elapsed < this.pokeballAnim.durationMs) {
        drawPokeballSequence(ctx, this.pokeballAnim, elapsed);
      } else if (elapsed >= this.pokeballAnim.durationMs) {
        this.pokeballAnim = null;
      }
    }

    // 7. Battle Weather Overlay
    if (snap.weather !== 'clear') {
      drawLightingAndWeather(
        ctx,
        VIRTUAL_WIDTH,
        VIRTUAL_HEIGHT,
        { period: 'DAY_10_18', weather: snap.weather },
        timeMs,
        this.lowPowerMode
      );
    }

    // 8. Floating Damage & Effectiveness Callouts (Crisp HiDPI, synced to impact!)
    for (const fn of this.floatingNumbers) {
      if (timeMs < fn.startedAtMs) continue;
      const p = clamp01((timeMs - fn.startedAtMs) / Math.max(1, fn.durationMs));
      const anchor = fn.side === 'opponent' ? OPPONENT_POS : PLAYER_POS;
      const fx = anchor.x + fn.offsetX;
      const fy = anchor.y - 58 - p * 30;
      ctx.save();
      ctx.globalAlpha = p > 0.72 ? Math.max(0, (1 - p) / 0.28) : 1;
      drawCrispOutlinedText(
        ctx,
        fn.text,
        fx,
        fy,
        fn.color,
        fn.outline,
        'center',
        '800 11px "Be Vietnam Pro", system-ui, sans-serif'
      );
      ctx.restore();
    }

    ctx.restore();

    // 9. Crisp Native HiDPI Battle HUD Plates & Move Name Banner (NOT shaken, razor-sharp typography!)
    const activeNamedVfx = findActiveBannerVfx(playingVfx);
    if (this.showHud || activeNamedVfx) {
      ctx.save();
      if (scale !== 1) {
        ctx.scale(scale, scale);
      }
      if (activeNamedVfx) {
        const bannerProgress = clamp01(
          (timeMs - activeNamedVfx.startedAtMs) / Math.max(1, activeNamedVfx.durationMs)
        );
        drawMoveNameBanner(ctx, activeNamedVfx, bannerProgress);
      }
      if (this.showHud) {
        const shieldFlash =
          timeMs >= this.shieldBreakFlashStart &&
          timeMs < this.shieldBreakFlashUntil &&
          Math.floor(timeMs / 80) % 2 === 0;
        drawBattleUnitPlate(
          ctx,
          snap.opponent_active,
          12,
          10,
          202,
          snap.mode === 'RAID_4P',
          shieldFlash,
          'opponent',
          this.displayedOpponentHp ?? snap.opponent_active.current_hp
        );
        drawBattleUnitPlate(
          ctx,
          snap.player_active,
          VIRTUAL_WIDTH - 216,
          VIRTUAL_HEIGHT - 60,
          204,
          false,
          false,
          'player',
          this.displayedPlayerHp ?? snap.player_active.current_hp
        );
      }
      ctx.restore();
    }

    // 10. Layer 1 & Layer 3 Cinematics: Battle Intro Wipe & Gimmick Transformation Cutscene
    if (this.introDurationMs > 0) {
      const wipeDur = this.introDurationMs * 0.65;
      let elapsed = timeMs - this.introStartMs;
      if (elapsed < 0) {
        this.introStartMs = timeMs;
        elapsed = 0;
      }
      if (elapsed >= 0 && elapsed < wipeDur) {
        const p = clamp01(elapsed / Math.max(1, wipeDur));
        const halfOpen = p * (VIRTUAL_HEIGHT / 2 + 24);
        ctx.save();
        if (scale !== 1) ctx.scale(scale, scale);
        ctx.fillStyle = '#070B14';
        ctx.fillRect(0, 0, VIRTUAL_WIDTH, Math.max(0, VIRTUAL_HEIGHT / 2 - halfOpen));
        ctx.fillRect(0, VIRTUAL_HEIGHT / 2 + halfOpen, VIRTUAL_WIDTH, VIRTUAL_HEIGHT / 2);
        ctx.strokeStyle = 'rgba(34, 211, 238, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, Math.max(0, VIRTUAL_HEIGHT / 2 - halfOpen));
        ctx.lineTo(VIRTUAL_WIDTH, Math.max(0, VIRTUAL_HEIGHT / 2 - halfOpen));
        ctx.moveTo(0, Math.min(VIRTUAL_HEIGHT, VIRTUAL_HEIGHT / 2 + halfOpen));
        ctx.lineTo(VIRTUAL_WIDTH, Math.min(VIRTUAL_HEIGHT, VIRTUAL_HEIGHT / 2 + halfOpen));
        ctx.stroke();
        ctx.restore();
      } else if (elapsed >= this.introDurationMs) {
        this.introDurationMs = 0;
      }
    }

    if (this.gimmickCutscene) {
      const elapsed = timeMs - this.gimmickCutscene.startedAtMs;
      if (elapsed >= 0 && elapsed < this.gimmickCutscene.durationMs) {
        const p = clamp01(elapsed / Math.max(1, this.gimmickCutscene.durationMs));
        const alpha = p < 0.2 ? p / 0.2 : p > 0.78 ? (1 - p) / 0.22 : 1;
        const accent =
          this.gimmickCutscene.kind === 'mega'
            ? '#A855F7'
            : this.gimmickCutscene.kind === 'z_move'
              ? '#FBBF24'
              : this.gimmickCutscene.kind === 'dynamax'
                ? '#EF4444'
                : '#22D3EE';
        ctx.save();
        if (scale !== 1) ctx.scale(scale, scale);
        ctx.globalAlpha = alpha * 0.92;
        ctx.fillStyle = 'rgba(7, 11, 20, 0.68)';
        ctx.fillRect(0, VIRTUAL_HEIGHT / 2 - 26, VIRTUAL_WIDTH, 52);
        ctx.strokeStyle = accent;
        ctx.lineWidth = 2;
        ctx.strokeRect(-2, VIRTUAL_HEIGHT / 2 - 26, VIRTUAL_WIDTH + 4, 52);
        drawCrispOutlinedText(
          ctx,
          this.gimmickCutscene.label,
          VIRTUAL_WIDTH / 2,
          VIRTUAL_HEIGHT / 2 + 5,
          accent,
          '#050811',
          'center',
          '900 18px "Be Vietnam Pro", system-ui, sans-serif'
        );
        ctx.restore();
      } else if (elapsed >= this.gimmickCutscene.durationMs) {
        this.gimmickCutscene = null;
      }
    }
  }

  private getActiveHitFlash(side: 'player' | 'opponent', timeMs: number): number {
    let intensity = 0;
    for (const h of this.hitFlashes) {
      if (h.side !== side || timeMs < h.startedAtMs || timeMs >= h.startedAtMs + h.durationMs) continue;
      const rem = (h.startedAtMs + h.durationMs - timeMs) / Math.max(1, h.durationMs);
      intensity = Math.max(intensity, rem);
    }
    return clamp01(intensity);
  }

  private getActiveLungeProgress(side: 'player' | 'opponent', timeMs: number): number {
    let lunge = 0;
    for (const l of this.attackLunges) {
      if (l.side !== side || timeMs < l.startedAtMs || timeMs >= l.startedAtMs + l.durationMs) continue;
      const prog = (timeMs - l.startedAtMs) / Math.max(1, l.durationMs);
      lunge = Math.max(lunge, prog);
    }
    return clamp01(lunge);
  }
}

interface CombatantMotionTransform {
  dx: number;
  dy: number;
  scaleX: number;
  scaleY: number;
  lunge: number;
}

function computeCombatantMotion(
  side: 'player' | 'opponent',
  playingVfx: readonly ActiveMoveVfx[],
  explicitLunge: number,
  timeMs: number
): CombatantMotionTransform {
  let dx = 0;
  let dy = 0;
  let scaleX = 1;
  let scaleY = 1;
  let lunge = explicitLunge;
  const dir = side === 'player' ? 1 : -1;

  for (const vfx of playingVfx) {
    const p = clamp01((timeMs - vfx.startedAtMs) / Math.max(1, vfx.durationMs));
    const impactRatio = Math.max(0.15, Math.min(0.85, vfx.spec.impactRatio));

    // Actor motion synced to animation start (startedAtMs)
    if (vfx.actorSide === side) {
      switch (vfx.spec.actorMotion) {
        case 'lunge': {
          const lp = clamp01(p / Math.max(0.38, impactRatio * 1.15));
          if (lp < 1) {
            lunge = Math.max(lunge, lp);
          }
          break;
        }
        case 'dash': {
          const dp = clamp01(p / Math.max(0.36, impactRatio * 1.1));
          const wave = Math.sin(dp * Math.PI);
          dx += dir * wave * 24;
          dy += -dir * wave * 8;
          break;
        }
        case 'rise': {
          const wave = Math.sin(p * Math.PI);
          dy -= wave * 13;
          break;
        }
        case 'spin': {
          const env = Math.sin(p * Math.PI);
          const spinCos = Math.cos(p * Math.PI * 5);
          scaleX *= 0.28 + 0.72 * Math.abs(spinCos);
          dx += dir * env * 12;
          dy -= env * 5;
          break;
        }
        case 'charge': {
          if (p < impactRatio) {
            const cp = p / impactRatio;
            dx += -dir * cp * 5 + Math.sin(timeMs * 0.08) * 1.6;
            scaleX *= 1 + cp * 0.06;
            scaleY *= 1 - cp * 0.05;
          } else {
            const rp = clamp01((p - impactRatio) / Math.max(0.15, 1 - impactRatio));
            const release = Math.sin(rp * Math.PI);
            dx += dir * release * 10;
            dy += -dir * release * 3;
          }
          break;
        }
        case 'recoil': {
          if (p < impactRatio) {
            const lp = p / impactRatio;
            dx += dir * lp * 18;
            dy += -dir * lp * 6;
          } else {
            const rp = clamp01((p - impactRatio) / Math.max(0.2, 1 - impactRatio));
            dx += -dir * Math.sin(rp * Math.PI) * 9;
          }
          break;
        }
        default:
          break;
      }
    }

    // Target motion synced cleanly to impact moment (startedAtMs + durationMs * impactRatio)
    if (vfx.targetSide === side && p >= impactRatio && !vfx.spec.targetSelf) {
      const tp = clamp01((p - impactRatio) / Math.max(0.18, 1 - impactRatio));
      const decay = 1 - tp;
      switch (vfx.spec.targetMotion) {
        case 'shake':
          dx += Math.sin(tp * Math.PI * 7) * 4.8 * decay;
          break;
        case 'flinch':
          dx += -dir * Math.sin(tp * Math.PI) * 8.5 + Math.sin(tp * Math.PI * 6) * 2.5 * decay;
          dy += dir * Math.sin(tp * Math.PI) * 2.5;
          break;
        case 'compress': {
          const sq = Math.sin(tp * Math.PI);
          scaleX *= 1 + sq * 0.16;
          scaleY *= 1 - sq * 0.18;
          break;
        }
        case 'float':
          dy -= Math.sin(tp * Math.PI) * 7.5;
          break;
        default:
          break;
      }
    }
  }

  return { dx, dy, scaleX, scaleY, lunge };
}

function drawTransformedBattlePokemon(
  ctx: CanvasRenderingContext2D,
  assets: PixelAssetManager | null,
  opts: Parameters<typeof drawPokemonBattle>[2],
  motion: CombatantMotionTransform
): void {
  const crisp = Boolean(assets?.isPixelCrisp);
  const dx = crisp ? Math.round(motion.dx) : motion.dx;
  const dy = crisp ? Math.round(motion.dy) : motion.dy;
  const needsScale = !crisp && (Math.abs(motion.scaleX - 1) > 0.005 || Math.abs(motion.scaleY - 1) > 0.005);
  if (!needsScale) {
    drawPokemonBattle(ctx, assets, {
      ...opts,
      x: Math.round(opts.x + dx),
      y: Math.round(opts.y + dy),
    });
    return;
  }

  ctx.save();
  ctx.translate(opts.x + dx, opts.y + dy);
  ctx.scale(motion.scaleX, motion.scaleY);
  ctx.translate(-opts.x, -opts.y);
  drawPokemonBattle(ctx, assets, opts);
  ctx.restore();
}

function findActiveBannerVfx(playingVfx: readonly ActiveMoveVfx[]): ActiveMoveVfx | null {
  for (let i = playingVfx.length - 1; i >= 0; i--) {
    const vfx = playingVfx[i];
    if (vfx.label && vfx.label.trim().length > 0) {
      return vfx;
    }
  }
  return null;
}

/**
 * Sleek translucent dark-glass Move Name Banner positioned cleanly in the upper open gap
 * right of the opponent HP plate (x >= 214, y = 8..28) so it NEVER overlaps either HP plate!
 */
function drawMoveNameBanner(
  ctx: CanvasRenderingContext2D,
  vfx: ActiveMoveVfx,
  progress: number
): void {
  const rawLabel = (vfx.label ?? vfx.moveName ?? '').trim();
  if (!rawLabel) return;

  const alpha = progress < 0.14 ? progress / 0.14 : progress > 0.78 ? (1 - progress) / 0.22 : 1;
  if (alpha <= 0.02) return;

  const pal = TYPE_PALETTE[vfx.moveType] ?? TYPE_PALETTE.normal;
  const sideColor = vfx.actorSide === 'player' ? '#2364AA' : '#C23B3B';
  const sideArrow = vfx.actorSide === 'player' ? '▶' : '◀';
  const displayLabel = rawLabel.length > 20 ? `${rawLabel.slice(0, 19)}…` : rawLabel;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.font = '800 8.5px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif';
  const measured =
    typeof ctx.measureText === 'function' ? ctx.measureText(displayLabel).width : displayLabel.length * 5.6;
  const pillW = Math.max(92, Math.min(158, Math.ceil(measured + 30)));
  const pillH = 20;
  // Centered near top-center while staying strictly clear of opponent plate (x: 12..214) & right edge (468)
  const pillX = Math.max(220, Math.min(VIRTUAL_WIDTH - pillW - 12, Math.round(296 - pillW * 0.5)));
  const slideOffset = progress < 0.14 ? (1 - progress / 0.14) * -4 : 0;
  const pillY = 9 + slideOffset;

  // Warm drop shadow + Archival Parchment RPG Banner
  drawRoundedRect(ctx, pillX + 1, pillY + 2, pillW, pillH, 6, 'rgba(26, 18, 12, 0.42)');
  drawRoundedRect(ctx, pillX, pillY, pillW, pillH, 6, '#FAF4E4', '#2A211C', 1.4);
  drawRoundedRect(ctx, pillX + 1.5, pillY + 1.5, pillW - 3, pillH - 3, 4.5, 'transparent', '#FFFDF7', 0.8);

  // Canonical type-colored accent bar on left
  drawRoundedRect(ctx, pillX + 4, pillY + 4, 4, pillH - 8, 2, pal.main, '#2A211C', 0.6);

  // Actor side directional indicator
  ctx.fillStyle = sideColor;
  ctx.font = '800 7px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(sideArrow, pillX + 11.5, pillY + pillH * 0.5 + 0.3);

  // Crisp ink move name label
  ctx.fillStyle = '#2A211C';
  ctx.font = '800 8.5px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(displayLabel, pillX + 21, pillY + pillH * 0.5 + 0.3);

  ctx.restore();
}

function parseDamageAmount(text: string): number | null {
  const match = text.match(/(?:chịu|mất)\s+(\d+)\s+(?:sát thương|HP)/i) ?? text.match(/(\d+)\s+damage/i);
  if (!match) return null;
  const val = Number.parseInt(match[1], 10);
  return Number.isFinite(val) && val > 0 ? val : null;
}

function parseHealAmount(text: string): number | null {
  const match = text.match(/hồi(?:\s+phục)?\s+(\d+)\s+HP/i) ?? text.match(/healed?\s+(\d+)\s+HP/i);
  if (!match) return null;
  const val = Number.parseInt(match[1], 10);
  return Number.isFinite(val) && val > 0 ? val : null;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function performanceNow(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

/** Resolve consistent battle base sprite size by form/boss tier without level-based size jumps. */
export function resolveBattleSpriteSize(unit: BattleCombatantView, isRaidBoss: boolean): 64 | 96 | 128 {
  if (isRaidBoss || (unit.max_shield_bars ?? 0) > 0) return 128;
  if (unit.is_mega || unit.is_alpha || unit.is_dynamax) return 96;
  return 64;
}

/**
 * 10 Bespoke Layered 2.5D Biome Battle Stages with dynamic Dawn/Day/Dusk/Night sky,
 * drifting clouds / stars & crescent moon, rolling mountain/forest silhouettes, and
 * atmospheric perspective ground gradients!
 */
function drawBiomeBattleBackground(
  ctx: CanvasRenderingContext2D,
  biome: MapZoneDef['biome'],
  period: TimePeriod,
  timeMs: number,
  assets: PixelAssetManager | null = null
): void {
  // 0. Prefer custom 960x540 Gemini/Art-pack battle background PNG when registered in manifest.json
  const customBg = assets?.getBattleBackgroundImage(biome) ?? null;
  if (customBg) {
    ctx.save();
    ctx.imageSmoothingEnabled = !(assets?.isPixelCrisp ?? false);
    if ('imageSmoothingQuality' in ctx && ctx.imageSmoothingEnabled) {
      ctx.imageSmoothingQuality = 'high';
    }
    ctx.drawImage(customBg, 0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
    const isOutdoor = biome !== 'cave' && biome !== 'indoor' && biome !== 'league';
    if (isOutdoor) {
      if (period === 'MORNING_06_10') {
        ctx.fillStyle = 'rgba(255, 214, 150, 0.12)';
        ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
      } else if (period === 'DUSK_18_20') {
        ctx.fillStyle = 'rgba(228, 108, 68, 0.20)';
        ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
      } else if (period === 'NIGHT_20_06') {
        ctx.fillStyle = 'rgba(12, 20, 58, 0.34)';
        ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);
      }
    }
    ctx.restore();
    return;
  }

  const horizonY = 122;
  const isOutdoor = biome !== 'cave' && biome !== 'indoor' && biome !== 'league';
  const isNight = isOutdoor && period === 'NIGHT_20_06';
  const isDusk = isOutdoor && period === 'DUSK_18_20';
  const isMorning = isOutdoor && period === 'MORNING_06_10';

  // --- 1. MULTI-STOP SKY GRADIENT ---
  const skyGrad = ctx.createLinearGradient(0, 0, 0, horizonY);
  if (biome === 'cave') {
    skyGrad.addColorStop(0, '#121014');
    skyGrad.addColorStop(0.55, '#29242A');
    skyGrad.addColorStop(1, '#3D353A');
  } else if (biome === 'indoor') {
    skyGrad.addColorStop(0, '#1E293B');
    skyGrad.addColorStop(0.6, '#334155');
    skyGrad.addColorStop(1, '#475569');
  } else if (biome === 'league') {
    skyGrad.addColorStop(0, '#0F1035');
    skyGrad.addColorStop(0.5, '#2E1A5E');
    skyGrad.addColorStop(1, '#4C1D95');
  } else if (biome === 'ultra_space') {
    skyGrad.addColorStop(0, '#090D1F');
    skyGrad.addColorStop(0.5, '#311B6B');
    skyGrad.addColorStop(1, '#701A75');
  } else if (biome === 'area_zero') {
    skyGrad.addColorStop(0, '#0F172A');
    skyGrad.addColorStop(0.5, '#164E63');
    skyGrad.addColorStop(1, '#22D3EE');
  } else if (biome === 'volcano') {
    skyGrad.addColorStop(0, '#2A080C');
    skyGrad.addColorStop(0.55, '#7C2D12');
    skyGrad.addColorStop(1, '#EA580C');
  } else if (biome === 'desert' || biome === 'canyon') {
    skyGrad.addColorStop(0, isNight ? '#1E1B4B' : '#B45309');
    skyGrad.addColorStop(0.55, isNight ? '#312E81' : '#F59E0B');
    skyGrad.addColorStop(1, isNight ? '#6366F1' : '#FEF3C7');
  } else if (biome === 'swamp') {
    skyGrad.addColorStop(0, '#1E293B');
    skyGrad.addColorStop(0.55, '#3F6212');
    skyGrad.addColorStop(1, '#A3E635');
  } else if (biome === 'ruins') {
    skyGrad.addColorStop(0, '#27272A');
    skyGrad.addColorStop(0.55, '#52525B');
    skyGrad.addColorStop(1, '#A1A1AA');
  } else if (biome === 'city_metro') {
    skyGrad.addColorStop(0, isNight ? '#09102E' : '#1D4ED8');
    skyGrad.addColorStop(0.55, isNight ? '#1E293B' : '#60A5FA');
    skyGrad.addColorStop(1, isNight ? '#38BDF8' : '#FDE68A');
  } else if (isNight) {
    skyGrad.addColorStop(0, '#09102E');
    skyGrad.addColorStop(0.55, '#172554');
    skyGrad.addColorStop(1, '#2B3F7B');
  } else if (isDusk) {
    skyGrad.addColorStop(0, '#3B1D5E');
    skyGrad.addColorStop(0.52, '#C2415E');
    skyGrad.addColorStop(1, '#FDBA74');
  } else if (isMorning) {
    skyGrad.addColorStop(0, '#38BDF8');
    skyGrad.addColorStop(0.6, '#93C5FD');
    skyGrad.addColorStop(1, '#FEF08A');
  } else if (biome === 'ice') {
    skyGrad.addColorStop(0, '#0369A1');
    skyGrad.addColorStop(0.6, '#7DD3FC');
    skyGrad.addColorStop(1, '#E0F2FE');
  } else {
    skyGrad.addColorStop(0, '#2563EB');
    skyGrad.addColorStop(0.55, '#60A5FA');
    skyGrad.addColorStop(1, '#D8F3FF');
  }
  ctx.fillStyle = skyGrad;
  ctx.fillRect(0, 0, VIRTUAL_WIDTH, horizonY + 2);

  // --- 2. CELESTIAL BODIES, CLOUDS OR STADIUM SPOTLIGHTS ---
  const tSec = timeMs * 0.001;
  if (isNight) {
    // Twinkling stars + luminous crescent moon
    for (let i = 0; i < 24; i++) {
      const sx = (i * 59 + 17) % VIRTUAL_WIDTH;
      const sy = (i * 31 + 11) % (horizonY - 26);
      const tw = 0.4 + 0.6 * Math.sin(tSec * 2.5 + i * 1.4);
      ctx.fillStyle = `rgba(255, 251, 235, ${tw})`;
      ctx.beginPath();
      ctx.arc(sx, sy, i % 5 === 0 ? 1.4 : 0.9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Glowing moon
    const mx = 412;
    const my = 32;
    const mg = ctx.createRadialGradient(mx, my, 4, mx, my, 28);
    mg.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
    mg.addColorStop(0.45, 'rgba(254, 240, 138, 0.25)');
    mg.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.arc(mx, my, 10, 0, Math.PI * 2);
    ctx.fill();
  } else if (biome === 'league') {
    // Dramatic stadium spotlight beams sweeping across Indigo League
    for (let i = 0; i < 4; i++) {
      const bx = 65 + i * 115;
      const sway = Math.sin(tSec * 1.2 + i * 1.4) * 26;
      const beam = ctx.createLinearGradient(bx, 0, bx + sway, horizonY + 40);
      beam.addColorStop(0, 'rgba(250, 204, 21, 0.24)');
      beam.addColorStop(1, 'rgba(250, 204, 21, 0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(bx - 6, 0);
      ctx.lineTo(bx + 6, 0);
      ctx.lineTo(bx + sway + 34, horizonY + 40);
      ctx.lineTo(bx + sway - 34, horizonY + 40);
      ctx.closePath();
      ctx.fill();
    }
  } else if (isOutdoor && biome !== 'volcano') {
    // Soft drifting sunlit clouds
    const cloudTint = isDusk ? 'rgba(254, 215, 170, 0.55)' : 'rgba(255, 255, 255, 0.72)';
    ctx.fillStyle = cloudTint;
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 145 + tSec * (4 + i)) % (VIRTUAL_WIDTH + 90)) - 45;
      const cy = 24 + (i % 3) * 18;
      ctx.beginPath();
      ctx.ellipse(cx, cy, 28, 9, 0, 0, Math.PI * 2);
      ctx.ellipse(cx - 14, cy + 2, 16, 7, 0, 0, Math.PI * 2);
      ctx.ellipse(cx + 15, cy + 3, 18, 7, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // --- 3. DISTANT LAYERED SILHOUETTES (MOUNTAINS / FOREST / CAVE STALACTITES / STADIUM) ---
  if (biome === 'cave') {
    // Cave ceiling stalactites + misty cavern pillars
    ctx.fillStyle = '#1C1917';
    for (let x = 0; x < VIRTUAL_WIDTH; x += 36) {
      const sh = 18 + ((x * 19) % 24);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + 24, 0);
      ctx.lineTo(x + 12, sh);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#292524';
    for (let x = 20; x < VIRTUAL_WIDTH; x += 92) {
      ctx.fillRect(x, 0, 22, horizonY);
    }
  } else if (biome === 'indoor') {
    // Sleek Gym / Lab wall paneling & tall illuminated windows
    ctx.fillStyle = 'rgba(148, 163, 184, 0.18)';
    for (let x = 24; x < VIRTUAL_WIDTH; x += 68) {
      ctx.fillRect(x, 18, 42, 74);
    }
    ctx.fillStyle = '#1E293B';
    ctx.fillRect(0, horizonY - 12, VIRTUAL_WIDTH, 12);
  } else if (biome === 'city_metro') {
    // Metropolis skyline silhouettes with illuminated night/evening windows
    ctx.fillStyle = '#1E293B';
    const bWidths = [34, 42, 28, 52, 36, 46, 30, 44, 38, 48, 32];
    let bx = 0;
    for (let i = 0; i < bWidths.length; i++) {
      const bw = bWidths[i];
      const bh = 36 + ((i * 23) % 44);
      ctx.fillStyle = i % 2 === 0 ? '#1E293B' : '#334155';
      ctx.fillRect(bx, horizonY - bh, bw - 2, bh);
      ctx.fillStyle = i % 3 === 0 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(253, 224, 71, 0.55)';
      for (let wy = horizonY - bh + 6; wy < horizonY - 8; wy += 9) {
        for (let wx = bx + 5; wx < bx + bw - 8; wx += 8) {
          ctx.fillRect(wx, wy, 4, 5);
        }
      }
      bx += bw;
    }
  } else if (biome === 'ruins') {
    // Ancient weathered temple columns
    ctx.fillStyle = '#44403C';
    for (let x = 22; x < VIRTUAL_WIDTH; x += 84) {
      const ch = 46 + ((x * 13) % 28);
      ctx.fillRect(x, horizonY - ch, 18, ch);
      ctx.fillStyle = '#4D7C0F';
      ctx.fillRect(x, horizonY - ch + 8, 18, 5);
      ctx.fillStyle = '#44403C';
    }
  } else if (biome === 'ultra_space' || biome === 'area_zero') {
    const isZero = biome === 'area_zero';
    ctx.fillStyle = isZero ? '#0E7490' : '#581C87';
    for (let i = 0; i < 8; i++) {
      const cx = 24 + i * 62;
      const cy = horizonY - 12 - (i % 3) * 14;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 22);
      ctx.lineTo(cx + 12, cy);
      ctx.lineTo(cx, cy + 16);
      ctx.lineTo(cx - 12, cy);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    // Far rolling mountain ridge
    const farColor =
      biome === 'volcano'
        ? '#450A0A'
        : biome === 'ice'
          ? '#60A5FA'
          : biome === 'water' || biome === 'island'
            ? '#0284C7'
            : biome === 'desert' || biome === 'canyon'
              ? '#B45309'
              : isNight
                ? '#1E293B'
                : isDusk
                  ? '#581C47'
                  : '#529B6B';
    ctx.fillStyle = farColor;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    for (let x = 0; x <= VIRTUAL_WIDTH; x += 24) {
      const ridgeY = horizonY - 18 - Math.sin(x * 0.018 + 1.2) * 14 - Math.cos(x * 0.045) * 6;
      ctx.lineTo(x, ridgeY);
    }
    ctx.lineTo(VIRTUAL_WIDTH, horizonY);
    ctx.closePath();
    ctx.fill();

    // Closer lush tree line / rocky hills silhouette
    const midColor =
      biome === 'volcano'
        ? '#7F1D1D'
        : biome === 'ice'
          ? '#93C5FD'
          : biome === 'water'
            ? '#0369A1'
            : biome === 'desert' || biome === 'canyon'
              ? '#9A3412'
              : biome === 'swamp'
                ? '#365314'
                : isNight
                  ? '#14332B'
                  : isDusk
                    ? '#2F483E'
                    : '#2E7D47';
    ctx.fillStyle = midColor;
    ctx.beginPath();
    ctx.moveTo(0, horizonY);
    for (let x = 0; x <= VIRTUAL_WIDTH; x += 14) {
      const puffY = horizonY - 8 - Math.abs(Math.sin(x * 0.07)) * 12;
      ctx.lineTo(x, puffY);
    }
    ctx.lineTo(VIRTUAL_WIDTH, horizonY);
    ctx.closePath();
    ctx.fill();
  }

  // --- 4. PERSPECTIVE BATTLEFIELD GROUND PLANE (All 17 Biomes!) ---
  const gGrad = ctx.createLinearGradient(0, horizonY, 0, VIRTUAL_HEIGHT);
  if (biome === 'cave') {
    gGrad.addColorStop(0, '#44403C');
    gGrad.addColorStop(1, '#292524');
  } else if (biome === 'volcano') {
    gGrad.addColorStop(0, '#57282A');
    gGrad.addColorStop(1, '#261416');
  } else if (biome === 'ice') {
    gGrad.addColorStop(0, '#BAE6FD');
    gGrad.addColorStop(1, '#E0F2FE');
  } else if (biome === 'water') {
    gGrad.addColorStop(0, '#0284C7');
    gGrad.addColorStop(1, '#1D4ED8');
  } else if (biome === 'island') {
    gGrad.addColorStop(0, '#FDE68A');
    gGrad.addColorStop(1, '#D9B26F');
  } else if (biome === 'desert') {
    gGrad.addColorStop(0, '#F5D284');
    gGrad.addColorStop(1, '#C98E42');
  } else if (biome === 'canyon') {
    gGrad.addColorStop(0, '#D97746');
    gGrad.addColorStop(1, '#8C2F12');
  } else if (biome === 'swamp') {
    gGrad.addColorStop(0, '#58782D');
    gGrad.addColorStop(1, '#2C4219');
  } else if (biome === 'ruins') {
    gGrad.addColorStop(0, '#78716C');
    gGrad.addColorStop(1, '#44403C');
  } else if (biome === 'city_metro') {
    gGrad.addColorStop(0, '#64748B');
    gGrad.addColorStop(1, '#334155');
  } else if (biome === 'ultra_space') {
    gGrad.addColorStop(0, '#4C1D95');
    gGrad.addColorStop(1, '#1E1B4B');
  } else if (biome === 'area_zero') {
    gGrad.addColorStop(0, '#155E75');
    gGrad.addColorStop(1, '#0B2B3C');
  } else if (biome === 'indoor') {
    gGrad.addColorStop(0, '#CBD5E1');
    gGrad.addColorStop(1, '#94A3B8');
  } else if (biome === 'league') {
    gGrad.addColorStop(0, '#312E81');
    gGrad.addColorStop(1, '#1E1B4B');
  } else if (isNight) {
    gGrad.addColorStop(0, '#22543D');
    gGrad.addColorStop(1, '#143628');
  } else if (isDusk) {
    gGrad.addColorStop(0, '#4D7C3F');
    gGrad.addColorStop(1, '#2C5234');
  } else {
    gGrad.addColorStop(0, '#72C45A');
    gGrad.addColorStop(1, '#448E3A');
  }
  ctx.fillStyle = gGrad;
  ctx.fillRect(0, horizonY, VIRTUAL_WIDTH, VIRTUAL_HEIGHT - horizonY);

  // Subtle horizon atmospheric haze softening the sky/ground seam
  const haze = ctx.createLinearGradient(0, horizonY - 12, 0, horizonY + 14);
  haze.addColorStop(0, 'rgba(255, 255, 255, 0)');
  haze.addColorStop(0.5, isNight ? 'rgba(56, 189, 248, 0.14)' : 'rgba(255, 255, 255, 0.22)');
  haze.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = haze;
  ctx.fillRect(0, horizonY - 12, VIRTUAL_WIDTH, 26);

  // Animated water reflections or volcanic embers
  if (biome === 'water' || biome === 'island') {
    const shift = (tSec * 14) % 36;
    ctx.fillStyle = 'rgba(224, 242, 254, 0.35)';
    for (let i = 0; i < 8; i++) {
      ctx.fillRect((i * 67 + shift) % VIRTUAL_WIDTH, horizonY + 14 + (i % 4) * 26, 22, 1.8);
    }
  } else if (biome === 'volcano') {
    for (let i = 0; i < 12; i++) {
      const ex = (i * 47 + Math.sin(tSec * 2 + i) * 14) % VIRTUAL_WIDTH;
      const ey = horizonY - ((tSec * 22 + i * 19) % 90);
      ctx.fillStyle = i % 2 === 0 ? '#FB923C' : '#FEF08A';
      ctx.beginPath();
      ctx.arc(ex, ey, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawBattlePlatforms(
  ctx: CanvasRenderingContext2D,
  biome: MapZoneDef['biome'],
  terrain: TerrainType,
  timeMs: number,
  assets: PixelAssetManager | null = null
): void {
  if (terrain !== 'none') {
    const terrainImg = assets?.getBattleFxImage(`terrain_${terrain}`) ?? null;
    const pulse = 0.72 + 0.16 * Math.sin(timeMs * 0.004);
    const groundTop = 110;
    const groundH = VIRTUAL_HEIGHT - groundTop;

    if (terrainImg) {
      ctx.save();
      if (terrain !== 'grassy') {
        ctx.globalCompositeOperation = 'lighter';
      }
      ctx.globalAlpha = terrain === 'grassy' ? 0.92 : pulse;
      ctx.imageSmoothingEnabled = true;
      if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(terrainImg, 0, groundTop, VIRTUAL_WIDTH, groundH);
      ctx.restore();
    } else {
      // Upgraded perspective terrain aura & particles fallback
      ctx.save();
      const grad = ctx.createLinearGradient(0, 122, 0, VIRTUAL_HEIGHT);
      if (terrain === 'electric') {
        grad.addColorStop(0, 'rgba(250, 204, 21, 0.04)');
        grad.addColorStop(1, 'rgba(234, 179, 8, 0.26)');
      } else if (terrain === 'grassy') {
        grad.addColorStop(0, 'rgba(74, 222, 128, 0.05)');
        grad.addColorStop(1, 'rgba(34, 197, 94, 0.26)');
      } else if (terrain === 'psychic') {
        grad.addColorStop(0, 'rgba(244, 114, 182, 0.05)');
        grad.addColorStop(1, 'rgba(192, 38, 211, 0.26)');
      } else {
        grad.addColorStop(0, 'rgba(249, 168, 212, 0.05)');
        grad.addColorStop(1, 'rgba(244, 114, 182, 0.24)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 122, VIRTUAL_WIDTH, VIRTUAL_HEIGHT - 122);

      const tSec = timeMs * 0.001;
      for (let i = 0; i < 12; i++) {
        const px = ((i * 53 + tSec * (terrain === 'misty' ? 14 : 6)) % (VIRTUAL_WIDTH - 24)) + 12;
        const py = 136 + ((i * 29 + Math.sin(tSec * 2 + i) * 6) % 120);
        ctx.fillStyle =
          terrain === 'electric'
            ? 'rgba(254, 240, 138, 0.75)'
            : terrain === 'grassy'
              ? 'rgba(134, 239, 172, 0.72)'
              : terrain === 'psychic'
                ? 'rgba(240, 171, 252, 0.72)'
                : 'rgba(251, 207, 232, 0.68)';
        ctx.beginPath();
        ctx.arc(px, py, 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  const platColors: Record<MapZoneDef['biome'], { inner: string; outer: string; rim: string; border: string }> = {
    town: { inner: '#BBF7D0', outer: '#65C466', rim: '#166534', border: '#DCFCE7' },
    route: { inner: '#BEF264', outer: '#65A30D', rim: '#365314', border: '#ECFCCB' },
    forest: { inner: '#86EFAC', outer: '#3F8632', rim: '#14532D', border: '#BBF7D0' },
    cave: { inner: '#A8A29E', outer: '#57534E', rim: '#1C1917', border: '#D6D3D1' },
    water: { inner: '#BAE6FD', outer: '#0EA5E9', rim: '#075985', border: '#E0F2FE' },
    indoor: { inner: '#F8FAFC', outer: '#CBD5E1', rim: '#334155', border: '#FFFFFF' },
    volcano: { inner: '#78716C', outer: '#44403C', rim: '#991B1B', border: '#FB923C' },
    ice: { inner: '#FFFFFF', outer: '#7DD3FC', rim: '#0369A1', border: '#E0F2FE' },
    island: { inner: '#FEF3C7', outer: '#EAB308', rim: '#92400E', border: '#FEF9C3' },
    league: { inner: '#94A3B8', outer: '#475569', rim: '#FACC15', border: '#FDE047' },
    desert: { inner: '#FDE68A', outer: '#D97706', rim: '#78350F', border: '#FEF3C7' },
    swamp: { inner: '#A3E635', outer: '#4D7C0F', rim: '#1A2E05', border: '#D9F99D' },
    ruins: { inner: '#D6D3D1', outer: '#78716C', rim: '#292524', border: '#E7E5E4' },
    city_metro: { inner: '#E2E8F0', outer: '#64748B', rim: '#1E293B', border: '#38BDF8' },
    canyon: { inner: '#FED7AA', outer: '#C2410C', rim: '#431407', border: '#FFEDD5' },
    ultra_space: { inner: '#E879F9', outer: '#6B21A8', rim: '#2E1065', border: '#F0ABFC' },
    area_zero: { inner: '#A5F3FC', outer: '#0284C7', rim: '#0C4A6E', border: '#E0F2FE' },
  };
  const c = platColors[biome] ?? platColors.route;

  drawSmooth3DBattlePad(ctx, OPPONENT_POS.x, OPPONENT_POS.y + 2, 76, 19, c);
  drawSmooth3DBattlePad(ctx, PLAYER_POS.x, PLAYER_POS.y + 4, 92, 23, c);
}

function drawSmooth3DBattlePad(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  c: { inner: string; outer: string; rim: string; border: string }
): void {
  ctx.save();
  // Soft ground ambient shadow underneath pad
  ctx.fillStyle = 'rgba(8, 16, 30, 0.28)';
  ctx.beginPath();
  ctx.ellipse(cx, cy + 5, rx + 4, ry + 1, 0, 0, Math.PI * 2);
  ctx.fill();

  // 3D beveled earth/stone rim thickness
  ctx.fillStyle = c.rim;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 3, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Top luminous radial turf surface
  const grad = ctx.createRadialGradient(cx - rx * 0.15, cy - ry * 0.25, rx * 0.1, cx, cy, rx);
  grad.addColorStop(0, c.inner);
  grad.addColorStop(1, c.outer);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crisp inner arena ring highlight
  ctx.strokeStyle = c.border;
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(cx, cy, rx - 3, ry - 2, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawHazardSpriteFitted(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  cx: number,
  cy: number,
  maxW: number,
  maxH: number,
  alpha = 1
): void {
  const natW = img.naturalWidth || img.width || maxW;
  const natH = img.naturalHeight || img.height || maxH;
  const fit = Math.min(maxW / Math.max(1, natW), maxH / Math.max(1, natH));
  const dw = Math.max(8, Math.round(natW * fit));
  const dh = Math.max(8, Math.round(natH * fit));
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.imageSmoothingEnabled = true;
  if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, Math.round(cx - dw / 2), Math.round(cy - dh / 2), dw, dh);
  ctx.restore();
}

function drawSideHazards(
  ctx: CanvasRenderingContext2D,
  hazards: BattleSideHazards,
  side: 'player' | 'opponent',
  timeMs: number,
  assets: PixelAssetManager | null = null
): void {
  const base = side === 'opponent' ? OPPONENT_POS : PLAYER_POS;
  const bob = Math.sin(timeMs * 0.0055) * 2.5;
  const scale = side === 'opponent' ? 0.88 : 1.05;

  if (hazards.sticky_web) {
    const webImg = assets?.getBattleFxImage('hazard_sticky_web') ?? null;
    if (webImg) {
      drawHazardSpriteFitted(ctx, webImg, base.x, base.y + 6, 98 * scale, 34 * scale, 0.88);
    } else {
      ctx.save();
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.58)';
      ctx.lineWidth = 0.9;
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath();
        ctx.ellipse(base.x, base.y + 4, 15 * r, 3.2 * r, 0, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let a = 0; a < 8; a++) {
        const ang = (a / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(base.x, base.y + 4);
        ctx.lineTo(base.x + Math.cos(ang) * 45, base.y + 4 + Math.sin(ang) * 10);
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  if (hazards.stealth_rock) {
    const rockImg = assets?.getBattleFxImage('hazard_stealth_rock') ?? null;
    if (rockImg) {
      drawHazardSpriteFitted(ctx, rockImg, base.x - 30 * scale, base.y - 16 + bob, 32 * scale, 26 * scale);
      drawHazardSpriteFitted(ctx, rockImg, base.x + 32 * scale, base.y - 14 - bob * 0.8, 30 * scale, 24 * scale);
    } else {
      for (let i = 0; i < 4; i++) {
        const rx = base.x - 42 + i * 26;
        const ry = base.y - 16 + (i % 2) * 5 + bob;
        ctx.fillStyle = '#B6A136';
        ctx.beginPath();
        ctx.moveTo(rx, ry - 4.5);
        ctx.lineTo(rx + 4.5, ry);
        ctx.lineTo(rx, ry + 4.5);
        ctx.lineTo(rx - 4.5, ry);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#422006';
        ctx.lineWidth = 0.85;
        ctx.stroke();
      }
    }
  }

  if (hazards.spikes > 0) {
    const spikesImg = assets?.getBattleFxImage('hazard_spikes') ?? null;
    if (spikesImg) {
      const count = Math.min(3, hazards.spikes);
      for (let i = 0; i < count; i++) {
        const offset = (i - (count - 1) / 2) * 28 * scale;
        drawHazardSpriteFitted(ctx, spikesImg, base.x + offset, base.y + 8, 28 * scale, 22 * scale);
      }
    } else {
      ctx.fillStyle = '#CBD5E1';
      for (let i = 0; i < hazards.spikes * 2; i++) {
        const sx = base.x - 36 + i * 14;
        ctx.beginPath();
        ctx.moveTo(sx, base.y + 2);
        ctx.lineTo(sx + 3.5, base.y + 9);
        ctx.lineTo(sx - 3.5, base.y + 9);
        ctx.closePath();
        ctx.fill();
      }
    }
  }

  if (hazards.toxic_spikes > 0) {
    const toxImg = assets?.getBattleFxImage('hazard_toxic_spikes') ?? null;
    if (toxImg) {
      const count = Math.min(2, hazards.toxic_spikes);
      for (let i = 0; i < count; i++) {
        const offset = (i === 0 ? -1 : 1) * 22 * scale;
        drawHazardSpriteFitted(ctx, toxImg, base.x + offset, base.y + 10, 28 * scale, 22 * scale);
      }
    } else {
      ctx.fillStyle = '#A855F7';
      for (let i = 0; i < hazards.toxic_spikes * 2; i++) {
        const sx = base.x - 28 + i * 16;
        ctx.beginPath();
        ctx.arc(sx, base.y + 7, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  if (hazards.reflect_turns > 0 || hazards.light_screen_turns > 0 || hazards.aurora_veil_turns > 0) {
    const isAurora = hazards.aurora_veil_turns > 0;
    const isReflect = hazards.reflect_turns > 0;
    const fillCol = isAurora
      ? 'rgba(125, 211, 252, 0.24)'
      : isReflect
        ? 'rgba(251, 146, 60, 0.22)'
        : 'rgba(250, 204, 21, 0.22)';
    const borderCol = isAurora
      ? 'rgba(165, 243, 252, 0.85)'
      : isReflect
        ? 'rgba(253, 186, 116, 0.85)'
        : 'rgba(254, 240, 138, 0.85)';

    const bx = side === 'opponent' ? base.x - 58 : base.x + 42;
    const by = base.y - 58;
    const bw = 22;
    const bh = 56;
    ctx.save();
    // Angled hexagonal energy shield
    ctx.beginPath();
    ctx.moveTo(bx + bw * 0.5, by);
    ctx.lineTo(bx + bw, by + 10);
    ctx.lineTo(bx + bw, by + bh - 10);
    ctx.lineTo(bx + bw * 0.5, by + bh);
    ctx.lineTo(bx, by + bh - 10);
    ctx.lineTo(bx, by + 10);
    ctx.closePath();
    ctx.fillStyle = fillCol;
    ctx.fill();
    ctx.strokeStyle = borderCol;
    ctx.lineWidth = 1.3;
    ctx.stroke();

    // Inner hexagonal grid & scrolling shimmer band
    ctx.clip();
    const scanY = by + (((timeMs * 0.03) % (bh + 18)) - 9);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.28)';
    ctx.fillRect(bx - 2, scanY, bw + 4, 6);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    ctx.moveTo(bx, by + bh * 0.35);
    ctx.lineTo(bx + bw, by + bh * 0.35);
    ctx.moveTo(bx, by + bh * 0.65);
    ctx.lineTo(bx + bw, by + bh * 0.65);
    ctx.stroke();
    ctx.restore();
  }

  if (hazards.tailwind_turns > 0) {
    ctx.save();
    const tSec = timeMs * 0.001;
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
    ctx.lineWidth = 1.2;
    ctx.lineCap = 'round';
    for (let i = 0; i < 3; i++) {
      const shift = ((tSec * 42 + i * 18) % 52) - 26;
      const wy = base.y - 36 + i * 14;
      ctx.beginPath();
      ctx.moveTo(base.x - 24 + shift, wy);
      ctx.quadraticCurveTo(base.x + shift, wy - 4, base.x + 20 + shift, wy);
      ctx.stroke();
    }
    ctx.restore();
  }
}

export function drawElementalMoveVfx(
  ctx: CanvasRenderingContext2D,
  type: PokemonType,
  cx: number,
  cy: number,
  progress: number,
  timeMs: number
): void {
  const spec = resolveMoveVfxSpec({ moveType: type });
  const targetSide: 'player' | 'opponent' = cx >= VIRTUAL_WIDTH * 0.5 ? 'opponent' : 'player';
  const actorSide: 'player' | 'opponent' = targetSide === 'opponent' ? 'player' : 'opponent';
  const actorAnchor = actorSide === 'opponent' ? OPPONENT_POS : PLAYER_POS;
  const rc: VfxRenderContext = {
    ctx,
    spec,
    moveType: type,
    actorX: actorAnchor.x,
    actorY: actorAnchor.y - 34,
    targetX: cx,
    targetY: cy,
    actorSide,
    targetSide,
    progress: clamp01(progress),
    timeMs,
    lowPowerMode: false,
  };

  if (spec.isStatusStyle) {
    drawCanonicalStatusVfx(rc);
  } else {
    drawCanonicalOffensiveVfx(rc);
  }
}

function drawPokeballSequence(
  ctx: CanvasRenderingContext2D,
  anim: ActivePokeballAnim,
  elapsedMs: number
): void {
  const colors = resolvePokeBallColors(anim.ballId);
  let bx = OPPONENT_POS.x;
  let by = OPPONENT_POS.y - 8;
  let rot = 0;

  if (elapsedMs < 500) {
    const t = elapsedMs / 500;
    bx = PLAYER_POS.x + 20 + (OPPONENT_POS.x - PLAYER_POS.x - 20) * t;
    const linearY = PLAYER_POS.y - 30 + (OPPONENT_POS.y - 42 - (PLAYER_POS.y - 30)) * t;
    by = linearY - Math.sin(t * Math.PI) * 86;
    rot = t * Math.PI * 4;
  } else if (elapsedMs < 820) {
    const t = (elapsedMs - 500) / 320;
    if (t < 0.45 && typeof ctx.createRadialGradient === 'function') {
      const g = ctx.createRadialGradient(OPPONENT_POS.x, OPPONENT_POS.y - 26, 2, OPPONENT_POS.x, OPPONENT_POS.y - 26, 36);
      g.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
      g.addColorStop(0.5, 'rgba(239, 68, 68, 0.55)');
      g.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(OPPONENT_POS.x, OPPONENT_POS.y - 26, 36, 0, Math.PI * 2);
      ctx.fill();
    }
    by = OPPONENT_POS.y - 42 + t * 34;
  } else {
    const shakeWindow = anim.shakes * 620;
    const shakeElapsed = elapsedMs - 820;
    if (shakeElapsed < shakeWindow) {
      const within = (shakeElapsed % 620) / 620;
      if (within < 0.45) {
        rot = Math.sin(within * Math.PI * 4) * 0.45;
      }
      by = OPPONENT_POS.y - 8;
    } else if (anim.caught) {
      const p = Math.min(1, (shakeElapsed - shakeWindow) / 550);
      for (let i = 0; i < 7; i++) {
        const a = -Math.PI * 0.1 - (i / 6) * Math.PI * 0.8;
        const sx = bx + Math.cos(a) * (10 + p * 32);
        const sy = by + Math.sin(a) * (10 + p * 32);
        ctx.fillStyle = '#FACC15';
        ctx.beginPath();
        ctx.arc(sx, sy, 2.5 * (1 - p * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      ctx.fillStyle = 'rgba(248, 113, 113, 0.65)';
      ctx.beginPath();
      ctx.arc(bx, by, 20, 0, Math.PI * 2);
      ctx.fill();
      return;
    }
  }

  // Glossy shaded Poké Ball
  ctx.save();
  ctx.translate(bx, by);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
  ctx.fillStyle = colors.bottom;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 0, 7.2, Math.PI, Math.PI * 2);
  ctx.fillStyle = colors.top;
  ctx.fill();
  ctx.fillStyle = colors.band;
  ctx.fillRect(-7.2, -1.2, 14.4, 2.4);
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.arc(0, 0, 7.2, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 2.4, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.stroke();
  // Specular highlight dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.65)';
  ctx.beginPath();
  ctx.arc(-2.5, -3.0, 1.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Handcrafted Warm Archival Parchment Battle Unit HP Plate (#FAF4E4 + #2A211C ink)
 * rendered at full 2x HD clarity with smooth lerped HP and compact elemental type chips.
 */
function drawBattleUnitPlate(
  ctx: CanvasRenderingContext2D,
  unit: BattleCombatantView,
  x: number,
  y: number,
  w: number,
  isRaid: boolean,
  shieldFlash: boolean,
  side: 'player' | 'opponent',
  displayedHp: number = unit.current_hp
): void {
  const hasShields = (unit.max_shield_bars ?? 0) > 0;
  const h = hasShields ? 54 : 44;
  const accentColor = side === 'player' ? '#2364AA' : '#C23B3B';

  ctx.save();

  // Warm tabletop drop shadow
  drawRoundedRect(ctx, x + 1.5, y + 2.5, w, h, 7, 'rgba(26, 18, 12, 0.42)');

  // Warm Parchment plate body + crisp ink border + ivory inner highlight
  const bgGrad = ctx.createLinearGradient(x, y, x, y + h);
  bgGrad.addColorStop(0, '#FFFDF7');
  bgGrad.addColorStop(1, '#F2E7CF');
  drawRoundedRect(ctx, x, y, w, h, 7, bgGrad, '#2A211C', 1.4);
  drawRoundedRect(ctx, x + 1.4, y + 1.4, w - 2.8, h - 2.8, 5.5, 'transparent', '#FFFDF7', 0.8);

  // Colored left/right enamel accent bar
  ctx.fillStyle = accentColor;
  ctx.fillRect(side === 'opponent' ? x + 2.5 : x + w - 5.5, y + 5, 3, h - 10);

  // Name + Shiny/Alpha/Mega prefix + Level
  const prefix = unit.is_mega ? '✦ Mega ' : unit.is_alpha ? 'α ' : unit.is_shiny ? '★ ' : '';
  const title = `${prefix}${unit.name}${isRaid ? ' [RAID]' : ''}`;
  ctx.font = '800 9.5px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#2A211C';
  ctx.fillText(title.slice(0, 20), x + 10, y + 12);

  // Compact elemental type dots next to Lv.
  const types = unit.types ?? [];
  let rightCursor = x + w - 10;
  ctx.textAlign = 'right';
  ctx.fillStyle = '#9C5A0E';
  ctx.font = '800 9px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Lv.${unit.level}`, rightCursor, y + 12);
  rightCursor -= ctx.measureText(`Lv.${unit.level}`).width + 5;

  for (let i = types.length - 1; i >= 0; i--) {
    const tPal = TYPE_PALETTE[types[i]] ?? TYPE_PALETTE.normal;
    ctx.fillStyle = tPal.main;
    ctx.beginPath();
    ctx.arc(rightCursor - 3, y + 12, 3.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2A211C';
    ctx.lineWidth = 0.7;
    ctx.stroke();
    rightCursor -= 8.5;
  }

  // HP Bar track + ghost trailing bar + smooth lerped HP fill
  const targetRatio = unit.max_hp > 0 ? Math.max(0, Math.min(1, unit.current_hp / unit.max_hp)) : 0;
  const shownRatio = unit.max_hp > 0 ? Math.max(0, Math.min(1, displayedHp / unit.max_hp)) : 0;
  const barX = x + 10;
  const barY = y + 20.5;
  const barW = w - 20;
  const barH = 7.5;

  drawRoundedRect(ctx, barX, barY, barW, barH, 3.5, '#E8DAC0', '#2A211C', 1.0);
  if (shownRatio > targetRatio + 0.005) {
    const ghostW = Math.max(3, (barW - 2) * shownRatio);
    drawRoundedRect(ctx, barX + 1, barY + 1, ghostW, barH - 2, 2.5, '#FCA5A5');
  }
  const fillRatio = shownRatio > targetRatio ? targetRatio : shownRatio;
  const fillW = Math.max(fillRatio > 0 ? 4 : 0, (barW - 2) * fillRatio);
  if (fillW > 0) {
    const hpGrad = ctx.createLinearGradient(barX, barY, barX, barY + barH);
    if (fillRatio > 0.5) {
      hpGrad.addColorStop(0, '#4ADE80');
      hpGrad.addColorStop(1, '#1E7A48');
    } else if (fillRatio > 0.2) {
      hpGrad.addColorStop(0, '#FACC15');
      hpGrad.addColorStop(1, '#C27803');
    } else {
      hpGrad.addColorStop(0, '#F87171');
      hpGrad.addColorStop(1, '#B8252A');
    }
    drawRoundedRect(ctx, barX + 1, barY + 1, fillW, barH - 2, 2.5, hpGrad);
  }

  // Status badge pill (left) + numeric HP readout (right)
  if (unit.status !== 'none') {
    const st = STATUS_COLORS[unit.status];
    drawRoundedRect(ctx, x + 10, y + 31, 28, 9.5, 3, st.bg, '#2A211C', 0.7);
    ctx.fillStyle = st.text;
    ctx.font = '800 6.8px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(st.label, x + 24, y + 36);
  } else {
    ctx.fillStyle = '#6A5A4D';
    ctx.font = '800 7.2px "Be Vietnam Pro", system-ui, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('HP', x + 10, y + 36);
  }

  ctx.fillStyle = '#2A211C';
  ctx.font = '800 8px "Be Vietnam Pro", system-ui, sans-serif';
  ctx.textAlign = 'right';
  const shownHpInt = Math.max(0, Math.round(displayedHp));
  ctx.fillText(`${shownHpInt} / ${unit.max_hp}`, x + w - 10, y + 36);

  // Raid Boss Multi-Segment Crystal Shield Bar
  if (hasShields) {
    const maxSegs = Math.max(1, unit.max_shield_bars ?? 1);
    const activeSegs = Math.max(0, Math.min(maxSegs, unit.shield_bars ?? 0));
    const gap = 3;
    const segW = Math.max(6, (barW - gap * (maxSegs - 1)) / maxSegs);
    const sy = y + 43;
    for (let i = 0; i < maxSegs; i++) {
      const sx = barX + i * (segW + gap);
      drawRoundedRect(
        ctx,
        sx,
        sy,
        segW,
        6,
        2.5,
        i < activeSegs ? (shieldFlash ? '#FFFFFF' : '#2364AA') : '#D9C7AE',
        '#2A211C',
        0.75
      );
    }
  }

  ctx.restore();
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1
): void {
  if (w <= 0 || h <= 0) return;
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawCrispOutlinedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  fill: string,
  outline: string,
  align: CanvasTextAlign,
  font: string
): void {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}
