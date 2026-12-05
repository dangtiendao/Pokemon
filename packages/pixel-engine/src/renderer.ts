import type { PixelAssetManager } from './assetLoader';
import { drawLightingAndWeather, getDirectionalShadowOffset } from './lightingWeather';
import { TILE_SIZE, VIRTUAL_HEIGHT, VIRTUAL_WIDTH, setPixelCrisp } from './palette';
import { drawTrainerPaperDoll } from './paperDoll';
import { drawPokemonOverworld } from './pokemonSprite';
import {
  TileId,
  type YSortedRenderItem,
  type ZoneTilemap,
  renderTilemapDecorAndEntities,
  renderTilemapGround,
} from './tilemap';
import type {
  ChatBubbleState,
  Direction,
  GridPoint,
  OverworldNpcEntity,
  OverworldPlayerState,
  WorldClockState,
} from './types';

export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ViewportConfig {
  /** Container width in CSS pixels. */
  containerWidth: number;
  /** Container height in CSS pixels. */
  containerHeight: number;
  /** Device pixel ratio (default 1). */
  devicePixelRatio?: number;
  /** 'pc' uses strict 480x270 Integer Pixel Scaling; 'mobile' adds Safe-Area Tile Expansion for ultrawide screens. */
  mode: 'pc' | 'mobile';
  /** Expand PC virtual viewport with square pixels to fill container 1:1 without object-fit: cover cropping. */
  adaptivePcFill?: boolean;
  /** Notch / Dynamic Island / gesture bar safe-area insets in CSS pixels. */
  safeAreaInsets?: Partial<SafeAreaInsets>;
}

export interface ViewportLayout {
  virtualWidth: number;
  virtualHeight: number;
  /** Strict integer pixel scale factor (1x, 2x, 3x, 4x...) ensuring zero pixel stretching. */
  scale: number;
  /** CSS display width of the canvas. */
  displayWidth: number;
  /** CSS display height of the canvas. */
  displayHeight: number;
  /** Letterbox horizontal offset in CSS pixels. */
  offsetX: number;
  /** Letterbox vertical offset in CSS pixels. */
  offsetY: number;
  /** Extra 16px tiles added horizontally beyond 480px on wide Mobile viewports. */
  extraTilesX: number;
  /** Whether viewport is currently portrait orientation. */
  isPortrait: boolean;
}

/**
 * Compute pixel-crisp viewport dimensions for PC & Mobile:
 * - PC: Strict Integer Pixel Scaling of the native `480x270` (16:9) virtual canvas (`1x/2x/3x/4x`).
 * - Mobile Landscape (`19.5:9` / `20:9`): Safe-Area Tile Expansion — keeps square pixels
 *   (zero non-uniform stretching) while expanding `virtualWidth` in `16px` tile increments
 *   (`512..608 x 270`) to gracefully fill wide phone screens.
 * - Mobile Portrait: Keeps square pixels and expands vertical tile visibility cleanly.
 */
export function computeViewportLayout(config: ViewportConfig): ViewportLayout {
  const safeTop = Math.max(0, config.safeAreaInsets?.top ?? 0);
  const safeRight = Math.max(0, config.safeAreaInsets?.right ?? 0);
  const safeBottom = Math.max(0, config.safeAreaInsets?.bottom ?? 0);
  const safeLeft = Math.max(0, config.safeAreaInsets?.left ?? 0);

  const availW = Math.max(160, config.containerWidth - safeLeft - safeRight);
  const availH = Math.max(160, config.containerHeight - safeTop - safeBottom);
  const dpr = Math.max(1, config.devicePixelRatio ?? 1);
  const isPortrait = availH > availW;

  if (config.mode === 'pc') {
    if (config.adaptivePcFill) {
      const aspect = availW / availH;
      const baseAspect = VIRTUAL_WIDTH / VIRTUAL_HEIGHT;
      // Preserve iconic 270px GBA/DS vertical zoom and only expand tiles slightly to match window aspect
      const virtualWidth =
        aspect >= baseAspect ? Math.round(VIRTUAL_HEIGHT * aspect) : VIRTUAL_WIDTH;
      const virtualHeight =
        aspect >= baseAspect ? VIRTUAL_HEIGHT : Math.round(VIRTUAL_WIDTH / aspect);
      const scale = Math.max(
        1,
        Math.floor(Math.min((availW * dpr) / virtualWidth, (availH * dpr) / virtualHeight))
      );
      const extraTilesX = Math.max(0, Math.round((virtualWidth - VIRTUAL_WIDTH) / TILE_SIZE));
      return {
        virtualWidth,
        virtualHeight,
        scale,
        displayWidth: availW,
        displayHeight: availH,
        offsetX: safeLeft,
        offsetY: safeTop,
        extraTilesX,
        isPortrait: availH > availW,
      };
    }

    const scale = Math.max(1, Math.floor(Math.min(availW / VIRTUAL_WIDTH, availH / VIRTUAL_HEIGHT)));
    const displayWidth = VIRTUAL_WIDTH * scale;
    const displayHeight = VIRTUAL_HEIGHT * scale;
    return {
      virtualWidth: VIRTUAL_WIDTH,
      virtualHeight: VIRTUAL_HEIGHT,
      scale,
      displayWidth,
      displayHeight,
      offsetX: Math.floor(safeLeft + (availW - displayWidth) / 2),
      offsetY: Math.floor(safeTop + (availH - displayHeight) / 2),
      extraTilesX: 0,
      isPortrait,
    };
  }

  // Mobile Mode: keep uniform square pixel scale on device pixels, expand tiles instead of stretching!
  const aspect = availW / availH;
  if (!isPortrait) {
    // Landscape mobile (16:9, 19.5:9, 20:9, 21:9)
    const virtualHeight = VIRTUAL_HEIGHT;
    const rawVirtualW = Math.round(virtualHeight * aspect);
    // Snap horizontal expansion to 16px tiles, clamped cleanly between 480 (16:9) and 640 (~21.3:9)
    const snappedW = Math.max(
      VIRTUAL_WIDTH,
      Math.min(640, Math.floor(rawVirtualW / TILE_SIZE) * TILE_SIZE)
    );
    const extraTilesX = Math.max(0, Math.round((snappedW - VIRTUAL_WIDTH) / TILE_SIZE));

    // Compute exact integer physical scale so canvas pixels remain 100% square
    const physW = availW * dpr;
    const physH = availH * dpr;
    const physScale = Math.max(1, Math.floor(Math.min(physW / snappedW, physH / virtualHeight)));
    const cssScale = physScale / dpr;
    const displayWidth = Math.round(snappedW * cssScale);
    const displayHeight = Math.round(virtualHeight * cssScale);

    return {
      virtualWidth: snappedW,
      virtualHeight,
      scale: physScale,
      displayWidth,
      displayHeight,
      offsetX: Math.floor(safeLeft + (availW - displayWidth) / 2),
      offsetY: Math.floor(safeTop + (availH - displayHeight) / 2),
      extraTilesX,
      isPortrait: false,
    };
  }

  // Portrait mobile (1-handed mode): crisp zoomed GBA portrait width (176px = 11 tiles)
  // and height capped to standard 24-tile zone height (384px) so Pallet Town fills edge-to-edge cleanly
  const virtualWidth = 176;
  const rawVirtualH = Math.round(virtualWidth / aspect);
  const virtualHeight = Math.max(
    VIRTUAL_HEIGHT + TILE_SIZE,
    Math.min(384, Math.floor(rawVirtualH / TILE_SIZE) * TILE_SIZE)
  );
  const physScale = Math.max(
    1,
    Math.floor(Math.min((availW * dpr) / virtualWidth, (availH * dpr) / virtualHeight))
  );
  const cssScale = physScale / dpr;
  const displayWidth = Math.round(virtualWidth * cssScale);
  const displayHeight = Math.round(virtualHeight * cssScale);

  return {
    virtualWidth,
    virtualHeight,
    scale: physScale,
    displayWidth,
    displayHeight,
    offsetX: Math.floor(safeLeft + (availW - displayWidth) / 2),
    offsetY: Math.floor(safeTop + (availH - displayHeight) / 2),
    extraTilesX: 0,
    isPortrait: true,
  };
}

export const WALK_STEP_MS = 165;
export const SPRINT_STEP_MS = 105;

const ARRIVAL_EPS = 0.05;
const IDLE_GRACE_MS = 85;
const STRIDE_DISTANCE_PX = TILE_SIZE / 2;

interface WorldPoint {
  x: number;
  y: number;
}

interface EnvParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
  bornMs: number;
  lifeMs: number;
  kind: 'leaf' | 'dust' | 'ripple' | 'frost';
}

interface AmbientButterfly {
  anchorX: number;
  anchorY: number;
  phase: number;
  color: string;
}

interface AmbientFish {
  anchorX: number;
  anchorY: number;
  phase: number;
  speed: number;
}

interface ChimneyPoint {
  x: number;
  y: number;
  phase: number;
}

interface InterpolatedActor {
  zoneId: string;
  visualX: number;
  visualY: number;
  lastTileX: number;
  lastTileY: number;
  prevTileX: number;
  prevTileY: number;
  partnerVisualX: number;
  partnerVisualY: number;
  partnerLastTileX: number;
  partnerLastTileY: number;
  partnerFacing: Direction;
  waypoints: WorldPoint[];
  partnerWaypoints: WorldPoint[];
  stepDurationMs: number;
  lastStepUpdateMs: number;
  walkFrame: number;
  stepDistAccum: number;
  idleGraceMs: number;
  isMoving: boolean;
  partnerIdleGraceMs: number;
  partnerIsMoving: boolean;
  hopUntilMs: number;
}

export interface ActorVisualSnapshot {
  visualX: number;
  visualY: number;
  partnerVisualX: number;
  partnerVisualY: number;
  partnerFacing: Direction;
  walkFrame: number;
  isMoving: boolean;
  partnerIsMoving: boolean;
}

export interface CameraPositionSnapshot {
  x: number;
  y: number;
  initialized: boolean;
}

export interface OverworldRendererOptions {
  assets?: PixelAssetManager | null;
  mode?: 'pc' | 'mobile';
  adaptivePcFill?: boolean;
  targetFps?: 60 | 30;
  batterySaver?: boolean;
  safeAreaInsets?: Partial<SafeAreaInsets>;
  cameraPadding?: Partial<SafeAreaInsets>;
}

/**
 * Main HD-Pixel Overworld Renderer managing the `requestAnimationFrame` loop
 * (60 FPS Performance / 30 FPS Mobile Battery Saver), PC Integer Pixel Scaling,
 * Mobile Safe-Area Tile Expansion, smooth damped camera, Y-sorted Paper-Doll
 * trainers + Partner Followers, Lighting/Weather, Online Nameplates,
 * In-Battle icons, and Chat Bubbles.
 */
export class PixelOverworldRenderer {
  /** Unified canonical step duration (ms per 16px tile) for smooth walking (~6.06 tiles/sec). */
  public static readonly WALK_STEP_MS = WALK_STEP_MS;
  /** Unified canonical step duration (ms per 16px tile) for smooth sprinting (~9.52 tiles/sec). */
  public static readonly SPRINT_STEP_MS = SPRINT_STEP_MS;

  private canvas: HTMLCanvasElement | null = null;
  private ctx: CanvasRenderingContext2D | null = null;
  private assets: PixelAssetManager | null;
  private mode: 'pc' | 'mobile';
  private adaptivePcFill: boolean;
  private targetFps: 60 | 30;
  private batterySaver: boolean;
  private safeAreaInsets: Partial<SafeAreaInsets>;
  private cameraPadding: SafeAreaInsets;

  private tilemap: ZoneTilemap | null = null;
  private localPlayerId: string | null = null;
  private localStepDurationMs: number = WALK_STEP_MS;
  private players: Map<string, OverworldPlayerState> = new Map();
  private actors: Map<string, InterpolatedActor> = new Map();
  private npcs: OverworldNpcEntity[] = [];
  private waypointTarget: { x: number; y: number; label?: string } | null = null;
  private chatBubbles: Map<string, ChatBubbleState> = new Map();
  private activePath: GridPoint[] = [];
  private worldClock: WorldClockState = {
    game_hour: 12,
    game_minute: 0,
    period: 'DAY_10_18',
    weather: 'clear',
    active_world_event: null,
    server_time_ms: Date.now(),
  };

  private layout: ViewportLayout = {
    virtualWidth: VIRTUAL_WIDTH,
    virtualHeight: VIRTUAL_HEIGHT,
    scale: 1,
    displayWidth: VIRTUAL_WIDTH,
    displayHeight: VIRTUAL_HEIGHT,
    offsetX: 0,
    offsetY: 0,
    extraTilesX: 0,
    isPortrait: false,
  };

  private cameraX = 0;
  private cameraY = 0;
  private cameraInitialized = false;
  private hdScale = 1;
  private rafId: number | null = null;
  private lastFrameMs = 0;
  private zoneTransitionStartMs = -1;
  private battleTransitionStartMs = -1;
  private battleTransitionDurationMs = 340;
  private envParticles: EnvParticle[] = [];
  private ambientButterflies: AmbientButterfly[] = [];
  private ambientFish: AmbientFish[] = [];
  private chimneys: ChimneyPoint[] = [];
  private beforeFrameCb: ((nowMs: number, dtMs: number) => void) | null = null;

  constructor(opts?: OverworldRendererOptions) {
    this.assets = opts?.assets ?? null;
    this.mode = opts?.mode ?? 'pc';
    this.adaptivePcFill = opts?.adaptivePcFill ?? false;
    this.batterySaver = opts?.batterySaver ?? false;
    this.targetFps = opts?.targetFps ?? (this.batterySaver ? 30 : 60);
    this.safeAreaInsets = opts?.safeAreaInsets ?? {};
    this.cameraPadding = {
      top: Math.max(0, opts?.cameraPadding?.top ?? 0),
      right: Math.max(0, opts?.cameraPadding?.right ?? 0),
      bottom: Math.max(0, opts?.cameraPadding?.bottom ?? 0),
      left: Math.max(0, opts?.cameraPadding?.left ?? 0),
    };
  }

  /** Set safe-area CSS pixel padding for HUD bars/rails so edge portals stay unobstructed by overlays. */
  public setCameraPadding(padding: Partial<SafeAreaInsets>): void {
    this.cameraPadding = {
      top: Math.max(0, padding.top ?? this.cameraPadding.top),
      right: Math.max(0, padding.right ?? this.cameraPadding.right),
      bottom: Math.max(0, padding.bottom ?? this.cameraPadding.bottom),
      left: Math.max(0, padding.left ?? this.cameraPadding.left),
    };
  }

  public attach(canvas: HTMLCanvasElement): void {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    if (this.ctx) {
      setPixelCrisp(this.ctx);
    }
    this.applyCanvasLayout();
  }

  public setAssets(assets: PixelAssetManager | null): void {
    this.assets = assets;
    if (this.canvas) {
      this.canvas.style.imageRendering = assets?.isPixelCrisp ? 'pixelated' : 'auto';
    }
  }

  /**
   * Match local actor visual interpolation speed to the exact logical step cadence
   * (`TILE_SIZE / stepDurationMs`) so continuous tile-to-tile movement glides at
   * constant linear velocity with zero stop-and-go pauses.
   */
  public setLocalStepSpeed(stepDurationMs: number): void {
    const clamped = Math.max(40, Math.min(500, stepDurationMs));
    this.localStepDurationMs = clamped;
    if (this.localPlayerId) {
      const localActor = this.actors.get(this.localPlayerId);
      if (localActor) {
        localActor.stepDurationMs = clamped;
      }
    }
  }

  /**
   * Register a synchronized pre-frame tick invoked inside the renderer's own
   * `requestAnimationFrame` loop immediately BEFORE actor & camera integration.
   * Guarantees zero 1-frame input-to-render lag and zero RAF ordering races.
   */
  public setBeforeFrameCallback(cb: ((nowMs: number, dtMs: number) => void) | null): void {
    this.beforeFrameCb = cb;
  }

  /** Read-only snapshot of an actor's smooth visual coordinates (useful for diagnostics & tests). */
  public getActorVisualState(playerId: string): ActorVisualSnapshot | null {
    const actor = this.actors.get(playerId);
    if (!actor) return null;
    return {
      visualX: actor.visualX,
      visualY: actor.visualY,
      partnerVisualX: actor.partnerVisualX,
      partnerVisualY: actor.partnerVisualY,
      partnerFacing: actor.partnerFacing,
      walkFrame: actor.walkFrame,
      isMoving: actor.isMoving,
      partnerIsMoving: actor.partnerIsMoving,
    };
  }

  /** Read-only snapshot of the current camera position in virtual pixels. */
  public getCameraPosition(): CameraPositionSnapshot {
    return {
      x: this.cameraX,
      y: this.cameraY,
      initialized: this.cameraInitialized,
    };
  }

  public triggerBattleTransition(durationMs = 340): void {
    this.battleTransitionStartMs = performanceNow();
    this.battleTransitionDurationMs = Math.max(160, durationMs);
  }

  public setTilemap(tilemap: ZoneTilemap): void {
    const prevZoneId = this.tilemap?.zoneId;
    const zoneChanged = prevZoneId !== tilemap.zoneId;
    this.tilemap = tilemap;
    if (zoneChanged) {
      this.cameraInitialized = false;
      this.activePath = [];
      this.envParticles = [];
      this.rebuildAmbientWildlife(tilemap);
      if (prevZoneId !== undefined) {
        this.zoneTransitionStartMs = performanceNow();
      }
    }
    if (this.ctx) {
      this.renderFrame(performanceNow(), 0);
    }
  }

  private rebuildAmbientWildlife(tilemap: ZoneTilemap): void {
    this.ambientButterflies = [];
    this.ambientFish = [];
    this.chimneys = [];
    const butterflyPalette = ['#FDE047', '#F472B6', '#38BDF8', '#FB923C'];

    for (let row = 1; row < tilemap.height - 1; row++) {
      for (let col = 1; col < tilemap.width - 1; col++) {
        const g = tilemap.ground[row][col];
        const d = tilemap.decor[row][col];
        if (
          (g === TileId.FLOWERS || d === TileId.FLOWER_BED) &&
          this.ambientButterflies.length < 14 &&
          ((col * 17 + row * 31) % 3 === 0)
        ) {
          this.ambientButterflies.push({
            anchorX: (col + 0.5) * TILE_SIZE,
            anchorY: (row + 0.4) * TILE_SIZE,
            phase: col * 1.3 + row * 0.7,
            color: butterflyPalette[(col + row) % butterflyPalette.length]!,
          });
        } else if (
          (g === TileId.WATER || g === TileId.DEEP_WATER) &&
          this.ambientFish.length < 12 &&
          ((col * 13 + row * 29) % 11 === 0)
        ) {
          this.ambientFish.push({
            anchorX: (col + 0.5) * TILE_SIZE,
            anchorY: (row + 0.5) * TILE_SIZE,
            phase: col * 0.9 + row * 1.4,
            speed: 0.7 + ((col + row) % 3) * 0.25,
          });
        }
      }
    }

    for (const b of tilemap.buildings) {
      if ((b.kind === 'house' || b.zoneId === 'pallet_town') && this.chimneys.length < 8) {
        this.chimneys.push({
          x: (b.x + b.w - 1.2) * TILE_SIZE,
          y: b.y * TILE_SIZE + 2,
          phase: b.x * 0.7 + b.y * 1.1,
        });
      }
    }
  }

  public setLocalPlayerId(playerId: string | null): void {
    if (this.localPlayerId === playerId) return;
    const wasNull = this.localPlayerId === null;
    this.localPlayerId = playerId;
    if (playerId !== null) {
      const localActor = this.actors.get(playerId);
      if (localActor) {
        localActor.stepDurationMs = this.localStepDurationMs;
      }
      if (wasNull) {
        this.cameraInitialized = false;
      }
    }
  }

  public setPlayers(players: ReadonlyArray<OverworldPlayerState>): void {
    const incomingIds = new Set<string>();
    for (const p of players) {
      incomingIds.add(p.player_id);
      this.upsertPlayer(p);
    }
    for (const id of [...this.players.keys()]) {
      if (!incomingIds.has(id)) {
        this.players.delete(id);
        this.actors.delete(id);
      }
    }
  }

  public upsertPlayer(player: OverworldPlayerState): void {
    const existing = this.actors.get(player.player_id);
    const nowMs = performanceNow();
    if (!existing) {
      const behind = offsetBehind(player.x, player.y, player.facing);
      this.actors.set(player.player_id, {
        zoneId: player.zone_id,
        visualX: player.x * TILE_SIZE,
        visualY: player.y * TILE_SIZE,
        lastTileX: player.x,
        lastTileY: player.y,
        prevTileX: behind.x,
        prevTileY: behind.y,
        partnerVisualX: behind.x * TILE_SIZE,
        partnerVisualY: behind.y * TILE_SIZE,
        partnerLastTileX: behind.x,
        partnerLastTileY: behind.y,
        partnerFacing: player.facing,
        waypoints: [],
        partnerWaypoints: [],
        stepDurationMs:
          player.player_id === this.localPlayerId ? this.localStepDurationMs : WALK_STEP_MS,
        lastStepUpdateMs: nowMs,
        walkFrame: 0,
        stepDistAccum: 0,
        idleGraceMs: 0,
        isMoving: false,
        partnerIdleGraceMs: 0,
        partnerIsMoving: false,
        hopUntilMs: 0,
      });
    } else {
      const zoneChanged = existing.zoneId !== player.zone_id;
      const tileChanged = existing.lastTileX !== player.x || existing.lastTileY !== player.y;

      if (zoneChanged || tileChanged) {
        // Teleport check (zone switch or big jump > 3 tiles) vs smooth tile step
        const dist = Math.abs(player.x - existing.lastTileX) + Math.abs(player.y - existing.lastTileY);
        if (zoneChanged || dist > 3) {
          const behind = offsetBehind(player.x, player.y, player.facing);
          existing.zoneId = player.zone_id;
          existing.visualX = player.x * TILE_SIZE;
          existing.visualY = player.y * TILE_SIZE;
          existing.prevTileX = behind.x;
          existing.prevTileY = behind.y;
          existing.partnerVisualX = behind.x * TILE_SIZE;
          existing.partnerVisualY = behind.y * TILE_SIZE;
          existing.partnerLastTileX = behind.x;
          existing.partnerLastTileY = behind.y;
          existing.partnerFacing = player.facing;
          existing.waypoints = [];
          existing.partnerWaypoints = [];
          existing.walkFrame = 0;
          existing.stepDistAccum = 0;
          existing.idleGraceMs = 0;
          existing.isMoving = false;
          existing.partnerIdleGraceMs = 0;
          existing.partnerIsMoving = false;
          existing.hopUntilMs = 0;
          if (player.player_id === this.localPlayerId) {
            this.cameraInitialized = false;
          }
        } else {
          if (dist === 2) {
            const midX = Math.round((existing.lastTileX + player.x) / 2);
            const midY = Math.round((existing.lastTileY + player.y) / 2);
            const midDecor = this.tilemap?.decor[midY]?.[midX];
            if (
              midDecor === TileId.LEDGE_DOWN ||
              midDecor === TileId.LEDGE_LEFT ||
              midDecor === TileId.LEDGE_RIGHT
            ) {
              existing.hopUntilMs = nowMs + 280;
            }
          }
          // Queue exact tile waypoints so chained steps & 90-degree turns keep constant velocity
          const prevTargetX = existing.lastTileX * TILE_SIZE;
          const prevTargetY = existing.lastTileY * TILE_SIZE;
          const nextTargetX = player.x * TILE_SIZE;
          const nextTargetY = player.y * TILE_SIZE;

          if (Math.hypot(prevTargetX - existing.visualX, prevTargetY - existing.visualY) > ARRIVAL_EPS) {
            const lastWp = existing.waypoints[existing.waypoints.length - 1];
            if (!lastWp || lastWp.x !== prevTargetX || lastWp.y !== prevTargetY) {
              existing.waypoints.push({ x: prevTargetX, y: prevTargetY });
            }
          }
          existing.waypoints.push({ x: nextTargetX, y: nextTargetY });
          if (existing.waypoints.length > 4) {
            existing.waypoints = existing.waypoints.slice(-2);
          }

          // Queue partner trail waypoint (1 tile behind trainer along exact path)
          const partnerPrevTargetX = existing.prevTileX * TILE_SIZE;
          const partnerPrevTargetY = existing.prevTileY * TILE_SIZE;
          if (
            Math.hypot(
              partnerPrevTargetX - existing.partnerVisualX,
              partnerPrevTargetY - existing.partnerVisualY
            ) > ARRIVAL_EPS
          ) {
            const lastPwp = existing.partnerWaypoints[existing.partnerWaypoints.length - 1];
            if (!lastPwp || lastPwp.x !== partnerPrevTargetX || lastPwp.y !== partnerPrevTargetY) {
              existing.partnerWaypoints.push({ x: partnerPrevTargetX, y: partnerPrevTargetY });
            }
          }
          existing.partnerWaypoints.push({ x: prevTargetX, y: prevTargetY });
          if (existing.partnerWaypoints.length > 4) {
            existing.partnerWaypoints = existing.partnerWaypoints.slice(-2);
          }

          if (player.player_id !== this.localPlayerId) {
            const interval = nowMs - existing.lastStepUpdateMs;
            if (interval >= 60 && interval <= 350) {
              existing.stepDurationMs = existing.stepDurationMs * 0.5 + interval * 0.5;
            }
          }
          existing.lastStepUpdateMs = nowMs;

          existing.prevTileX = existing.lastTileX;
          existing.prevTileY = existing.lastTileY;
          this.spawnStepEnvParticles(player.x, player.y, nowMs, player.facing);
        }
        existing.lastTileX = player.x;
        existing.lastTileY = player.y;
      }
    }
    this.players.set(player.player_id, player);
  }

  public removePlayer(playerId: string): void {
    this.players.delete(playerId);
    this.actors.delete(playerId);
    this.chatBubbles.delete(playerId);
  }

  public setNpcs(npcs: ReadonlyArray<OverworldNpcEntity>): void {
    this.npcs = [...npcs];
  }

  public setWaypointTarget(target: { x: number; y: number; label?: string } | null): void {
    this.waypointTarget = target;
  }

  public setWorldClock(clock: WorldClockState): void {
    this.worldClock = clock;
  }

  public setActivePath(path: ReadonlyArray<GridPoint>): void {
    this.activePath = [...path];
  }

  public showChatBubble(playerId: string, text: string, durationMs = 4500, nowMs = performanceNow()): void {
    const trimmed = text.trim().slice(0, 64);
    if (!trimmed) return;
    this.chatBubbles.set(playerId, {
      playerId,
      text: trimmed,
      expiresAtMs: nowMs + durationMs,
    });
  }

  public setTargetFps(fps: 60 | 30): void {
    this.targetFps = fps;
  }

  public setBatterySaver(enabled: boolean): void {
    this.batterySaver = enabled;
    this.targetFps = enabled ? 30 : 60;
  }

  public getViewportLayout(): ViewportLayout {
    return this.layout;
  }

  public resize(
    containerWidth: number,
    containerHeight: number,
    devicePixelRatio = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1,
    safeAreaInsets?: Partial<SafeAreaInsets>
  ): ViewportLayout {
    if (safeAreaInsets) this.safeAreaInsets = safeAreaInsets;
    this.layout = computeViewportLayout({
      containerWidth,
      containerHeight,
      devicePixelRatio,
      mode: this.mode,
      adaptivePcFill: this.adaptivePcFill,
      safeAreaInsets: this.safeAreaInsets,
    });
    this.applyCanvasLayout();
    return this.layout;
  }

  private applyCanvasLayout(): void {
    if (!this.canvas) return;
    // Dual-resolution HD-2D backing store: 3x world resolution (e.g. 1440x810 PC, 528x1104 Mobile)
    // so 2.5D tiles, Chibi 32x48 characters, official 128x128 Pokemon sprites, gradients, AND
    // native HiDPI Vietnamese nameplates/chat bubbles render razor-sharp with zero blurry scaling!
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    const targetScale =
      this.mode === 'mobile'
        ? Math.max(2, Math.min(3, Math.ceil(dpr)))
        : Math.max(2, Math.min(3, Math.ceil((Math.max(this.layout.displayWidth, 960) * dpr) / Math.max(1, this.layout.virtualWidth))));
    this.hdScale = targetScale;

    const backingW = Math.round(this.layout.virtualWidth * this.hdScale);
    const backingH = Math.round(this.layout.virtualHeight * this.hdScale);

    if (this.canvas.width !== backingW) {
      this.canvas.width = backingW;
    }
    if (this.canvas.height !== backingH) {
      this.canvas.height = backingH;
    }
    this.canvas.style.width = `${this.layout.displayWidth}px`;
    this.canvas.style.height = `${this.layout.displayHeight}px`;
    this.canvas.style.imageRendering = this.assets?.isPixelCrisp ? 'pixelated' : 'auto';
    if (this.ctx) {
      if (this.assets?.isPixelCrisp) {
        setPixelCrisp(this.ctx);
      }
      if (this.tilemap) {
        this.renderFrame(performanceNow(), 0);
      }
    }
  }

  /**
   * Convert a mouse click or mobile touch `(clientX, clientY)` on the canvas
   * into exact map tile coordinates `(x, y)` for Tap-to-Move / Click-to-Walk.
   */
  public screenToTile(clientX: number, clientY: number): GridPoint | null {
    if (!this.canvas || !this.tilemap) return null;
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    let renderL = rect.left;
    let renderT = rect.top;
    let renderW = rect.width;
    let renderH = rect.height;

    const cs =
      typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
        ? window.getComputedStyle(this.canvas)
        : null;
    const fit = cs?.objectFit;
    const srcAspect = this.layout.virtualWidth / Math.max(1, this.layout.virtualHeight);
    const boxAspect = rect.width / rect.height;

    if (fit === 'cover' && Math.abs(srcAspect - boxAspect) > 0.001) {
      if (boxAspect > srcAspect) {
        renderW = rect.width;
        renderH = rect.width / srcAspect;
        renderT = rect.top + (rect.height - renderH) / 2;
      } else {
        renderH = rect.height;
        renderW = rect.height * srcAspect;
        renderL = rect.left + (rect.width - renderW) / 2;
      }
    } else if (fit === 'contain' && Math.abs(srcAspect - boxAspect) > 0.001) {
      if (boxAspect > srcAspect) {
        renderH = rect.height;
        renderW = rect.height * srcAspect;
        renderL = rect.left + (rect.width - renderW) / 2;
      } else {
        renderW = rect.width;
        renderH = rect.width / srcAspect;
        renderT = rect.top + (rect.height - renderH) / 2;
      }
    }

    const vx = ((clientX - renderL) / renderW) * this.layout.virtualWidth;
    const vy = ((clientY - renderT) / renderH) * this.layout.virtualHeight;
    const worldX = vx + this.cameraX;
    const worldY = vy + this.cameraY;
    const tileX = Math.floor(worldX / TILE_SIZE);
    const tileY = Math.floor(worldY / TILE_SIZE);
    if (tileX < 0 || tileY < 0 || tileX >= this.tilemap.width || tileY >= this.tilemap.height) {
      return null;
    }
    return { x: tileX, y: tileY };
  }

  public start(): void {
    if (this.rafId !== null || typeof requestAnimationFrame !== 'function') return;
    const loop = (now: number) => {
      const minInterval = 1000 / this.targetFps;
      const isFirst = this.lastFrameMs === 0;
      const rawDt = isFirst ? Math.min(16.67, minInterval) : now - this.lastFrameMs;
      // Full native display refresh rate when targetFps >= 60 (zero accidental vsync frame drops!);
      // only throttle in 30 FPS Mobile Battery Saver mode.
      const shouldRender =
        isFirst ||
        (!this.batterySaver && this.targetFps >= 60
          ? rawDt > 0
          : rawDt < 0 || rawDt >= minInterval - 2);
      if (shouldRender) {
        const clampedDt = rawDt <= 0 ? 16.67 : Math.min(50, rawDt);
        this.lastFrameMs = now;
        this.beforeFrameCb?.(now, clampedDt);
        this.renderFrame(now, clampedDt);
      }
      this.rafId = requestAnimationFrame(loop);
    };
    this.lastFrameMs = 0;
    this.rafId = requestAnimationFrame(loop);
  }

  public stop(): void {
    if (this.rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  public destroy(): void {
    this.stop();
    this.beforeFrameCb = null;
    this.players.clear();
    this.actors.clear();
    this.chatBubbles.clear();
    this.canvas = null;
    this.ctx = null;
  }

  /** Render one complete overworld frame onto the attached canvas (or supplied ctx). */
  public renderFrame(nowMs = performanceNow(), dtMs = 16.67, overrideCtx?: CanvasRenderingContext2D): void {
    const ctx = overrideCtx ?? this.ctx;
    const tilemap = this.tilemap;
    if (!ctx || !tilemap) return;

    const isCrisp = Boolean(this.assets?.isPixelCrisp);
    const s = overrideCtx ? 1 : this.hdScale;
    const snap = (v: number) => (isCrisp ? Math.round(v) : Math.round(v * s) / s);
    const viewW = this.layout.virtualWidth;
    const viewH = this.layout.virtualHeight;

    if (this.canvas && !overrideCtx) {
      const wantRender = isCrisp ? 'pixelated' : 'auto';
      if (this.canvas.style.imageRendering !== wantRender) {
        this.canvas.style.imageRendering = wantRender;
      }
    }

    // 1. Update smooth velocity-matched visual interpolation for all actors & partner followers
    if (dtMs > 0) {
      this.updateActors(dtMs, nowMs);
    }

    // 2. Smooth damped camera tracking local player, snapped to physical HD backing pixels
    this.updateCamera(tilemap, viewW, viewH, dtMs);
    const camX = snap(this.cameraX);
    const camY = snap(this.cameraY);

    // ==================== WORLD LAYER (Scaled cleanly by hdScale) ====================
    ctx.save();
    if (s !== 1) {
      ctx.scale(s, s);
    }
    if (isCrisp) {
      setPixelCrisp(ctx);
    }

    // 3. Clear viewport
    ctx.fillStyle = '#0B1120';
    ctx.fillRect(0, 0, viewW, viewH);

    // 4. Layer 1: Ground, Auto-Tiled paths/water, animated tall grass, portals
    renderTilemapGround(ctx, tilemap, this.assets, camX, camY, viewW, viewH, nowMs);

    // 4.2 Ambient underwater fish silhouettes (drawn below entities & piers)
    this.drawAmbientFish(ctx, camX, camY, viewW, viewH, nowMs);

    // 4.5 PokéRadar Shaking Grass / Anomaly Sparkle (organic grass wisps or soft dust glints — never harsh flat rings)
    if (tilemap.shakingPatches.length > 0) {
      for (const sp of tilemap.shakingPatches) {
        const sx = sp.x * TILE_SIZE - camX;
        const sy = sp.y * TILE_SIZE - camY;
        if (sx + TILE_SIZE < 0 || sy + TILE_SIZE < 0 || sx > viewW || sy > viewH) continue;
        const phase = nowMs * 0.008 + sp.x * 1.3 + sp.y * 0.9;
        const shimmer = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(phase));
        const sway = Math.sin(nowMs * 0.016 + sp.x * 2.1) * 1.1;
        const groundTile = tilemap.ground[sp.y]?.[sp.x];
        const decorTile = tilemap.decor[sp.y]?.[sp.x];
        const isFoliage =
          decorTile === TileId.TALL_GRASS ||
          decorTile === TileId.FLOWERS ||
          decorTile === TileId.FLOWER_BED ||
          groundTile === TileId.TALL_GRASS ||
          groundTile === TileId.GRASS;

        ctx.save();
        if (isFoliage) {
          // Subtle swaying bright grass highlights
          ctx.strokeStyle = `rgba(190, 242, 100, ${(0.55 * shimmer).toFixed(2)})`;
          ctx.lineWidth = 1.1;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(sx + 4.5, sy + 12.5);
          ctx.lineTo(sx + 3.8 + sway, sy + 6.5);
          ctx.moveTo(sx + 8.2, sy + 13.0);
          ctx.lineTo(sx + 8.2 + sway * 1.15, sy + 5.2);
          ctx.moveTo(sx + 11.8, sy + 12.2);
          ctx.lineTo(sx + 12.6 + sway, sy + 7.0);
          ctx.stroke();
        }
        // Crisp 4-point sparkle cross + secondary glint
        const starAlpha = Math.max(0.25, shimmer);
        const gx = Math.round(sx + 8 + sway * 0.7);
        const gy = Math.round(sy + (isFoliage ? 5 : 7) + Math.cos(phase * 0.7) * 1.2);
        ctx.fillStyle = isFoliage
          ? `rgba(254, 240, 138, ${starAlpha.toFixed(2)})`
          : `rgba(186, 230, 253, ${(starAlpha * 0.75).toFixed(2)})`;
        ctx.fillRect(gx - 2, gy, 5, 1);
        ctx.fillRect(gx, gy - 2, 1, 5);
        ctx.fillStyle = `rgba(255, 255, 255, ${starAlpha.toFixed(2)})`;
        ctx.fillRect(gx, gy, 1, 1);
        const gx2 = Math.round(sx + 12 - sway * 0.5);
        const gy2 = Math.round(sy + 10 + Math.sin(phase) * 0.8);
        ctx.fillStyle = `rgba(167, 243, 208, ${(starAlpha * 0.7).toFixed(2)})`;
        ctx.fillRect(gx2 - 1, gy2, 3, 1);
        ctx.fillRect(gx2, gy2 - 1, 1, 3);
        ctx.restore();
      }
    }

    // 5. Tap-to-Move A* path preview breadcrumbs
    if (this.activePath.length > 0) {
      drawTapPathOverlay(ctx, this.activePath, camX, camY, nowMs);
    }

    // 6. Layer 2: Collect Y-sorted dynamic entities (NPCs, Online Players, Partner Followers)
    const dynamicItems: YSortedRenderItem[] = [];
    const shadowOffset = getDirectionalShadowOffset(this.worldClock.period);
    const localPlayer = this.localPlayerId ? this.players.get(this.localPlayerId) ?? null : null;
    const idleDirs: readonly Direction[] = ['down', 'left', 'down', 'right'];

    for (let i = 0; i < this.npcs.length; i++) {
      const npc = this.npcs[i]!;
      const worldFeetY = (npc.y + 1) * TILE_SIZE;
      const npcScale = isCrisp ? 1 : 1.1;
      const sx = snap(npc.x * TILE_SIZE + TILE_SIZE * (1 - npcScale) * 0.5 - camX);
      const sy = snap(npc.y * TILE_SIZE - (24 * npcScale - TILE_SIZE) - camY);

      // Friendly NPCs gently look toward nearby player or glance around calmly
      let liveFacing: Direction = npc.facing;
      if (localPlayer && Math.hypot(localPlayer.x - npc.x, localPlayer.y - npc.y) <= 2.2) {
        const dxp = localPlayer.x - npc.x;
        const dyp = localPlayer.y - npc.y;
        liveFacing =
          Math.abs(dxp) > Math.abs(dyp)
            ? dxp >= 0 ? 'right' : 'left'
            : dyp >= 0 ? 'down' : 'up';
      } else if (npc.role === 'NPC' || npc.role === 'NPC_QUEST' || npc.role === 'TUTOR') {
        const slot = Math.floor((nowMs + i * 1350) / 4200) % idleDirs.length;
        liveFacing = idleDirs[slot]!;
      }

      dynamicItems.push({
        sortY: worldFeetY,
        draw: (c) => {
          if (shadowOffset.alpha > 0) {
            c.fillStyle = `rgba(10, 18, 36, ${(shadowOffset.alpha * 0.65).toFixed(2)})`;
            c.fillRect(
              Math.round(sx + 4 + shadowOffset.dx),
              Math.round(sy + 21 * npcScale + shadowOffset.dy * 0.4),
              10,
              3
            );
          }
          drawTrainerPaperDoll(c, this.assets, {
            x: sx,
            y: sy,
            facing: liveFacing,
            walkFrame: 0,
            scale: npcScale,
            npcRole: npc.role,
            fallbackType: npc.outfitType,
            npcName: npc.name,
            timeMs: nowMs,
          });
        },
      });
    }

    for (const player of this.players.values()) {
      const actor = this.actors.get(player.player_id);
      const vx = actor ? actor.visualX : player.x * TILE_SIZE;
      const vy = actor ? actor.visualY : player.y * TILE_SIZE;
      const trainerScale = isCrisp ? 1 : 1.1;
      const hopRem = actor && actor.hopUntilMs > nowMs ? (actor.hopUntilMs - nowMs) / 280 : 0;
      const hopArcY = hopRem > 0 ? Math.round(Math.sin((1 - hopRem) * Math.PI) * 8) : 0;
      const sx = snap(vx + TILE_SIZE * (1 - trainerScale) * 0.5 - camX);
      const sy = snap(vy - (24 * trainerScale - TILE_SIZE) - hopArcY - camY);
      const walkFrame = actor ? actor.walkFrame : 0;

      // Partner Follower Pokemon glides smoothly along the exact trail 1 tile behind trainer
      if (player.partner_species_id !== null && player.partner_species_id > 0) {
        const pWorldX = actor
          ? actor.partnerVisualX + TILE_SIZE / 2
          : player.x * TILE_SIZE - 10;
        const pWorldY = actor
          ? actor.partnerVisualY + TILE_SIZE
          : (player.y + 1) * TILE_SIZE;
        const pxScreen = snap(pWorldX - camX);
        const pyScreen = snap(pWorldY - camY);
        const pIntX = Math.floor(pxScreen);
        const pIntY = Math.floor(pyScreen);
        const pFracX = isCrisp ? 0 : pxScreen - pIntX;
        const pFracY = isCrisp ? 0 : pyScreen - pIntY;
        const pFacing = actor ? actor.partnerFacing : player.facing;
        const pWalkFrame = actor?.partnerIsMoving ? walkFrame : 0;
        const pFormId = player.partner_form_id ?? null;
        const anchorSize = this.assets?.getPokemonAnchors(player.partner_species_id, pFormId).battleSize ?? 64;
        const followerSize = player.partner_is_alpha ? 32 : anchorSize >= 96 ? 26 : 23;
        const nearShaking =
          player.player_id === this.localPlayerId &&
          tilemap.shakingPatches.some(
            (sp) => Math.abs(sp.x - player.x) + Math.abs(sp.y - player.y) <= 1
          );

        dynamicItems.push({
          sortY: pWorldY - 0.5,
          draw: (c) => {
            c.save();
            if (pFracX !== 0 || pFracY !== 0) {
              c.translate(pFracX, pFracY);
            }
            drawPokemonOverworld(c, this.assets, {
              speciesId: player.partner_species_id!,
              formId: pFormId,
              size: followerSize,
              x: pIntX,
              y: pIntY,
              facing: pFacing,
              walkFrame: pWalkFrame,
              timeMs: nowMs,
              isShiny: player.partner_is_shiny,
              isAlpha: player.partner_is_alpha,
              cosmeticId: player.partner_cosmetic_id,
              emote: nearShaking ? '!' : null,
            });
            c.restore();
          },
        });
      }

      // Trainer Paper-Doll + WorldClock directional cast shadow
      dynamicItems.push({
        sortY: vy + TILE_SIZE,
        draw: (c) => {
          if (shadowOffset.alpha > 0) {
            c.fillStyle = `rgba(10, 18, 36, ${(shadowOffset.alpha * 0.65).toFixed(2)})`;
            c.fillRect(
              Math.round(sx + 4 + shadowOffset.dx),
              Math.round(vy - camY + 13 + shadowOffset.dy * 0.4),
              10,
              3
            );
          }
          drawTrainerPaperDoll(c, this.assets, {
            x: sx,
            y: sy,
            facing: player.facing,
            walkFrame,
            isMoving: actor ? actor.isMoving : false,
            scale: trainerScale,
            outfitVisual: player.outfit_visual,
            outfitTier: player.outfit_tier,
            timeMs: nowMs,
          });
        },
      });
    }

    renderTilemapDecorAndEntities(ctx, tilemap, this.assets, camX, camY, viewW, viewH, nowMs, dynamicItems);

    // 6.5 Environmental Overworld Step Particles (tall grass leaves & sand puffs)
    this.drawEnvParticles(ctx, camX, camY, nowMs, dtMs);

    // 6.7 Ambient Living World (butterflies around flowers & chimney smoke puffs)
    this.drawAmbientAirLife(ctx, camX, camY, viewW, viewH, nowMs);

    // 7. Layer 3: HD-2D Day/Night Atmospheric Gradient, Canopy Light, Streetlamps & Weather
    drawLightingAndWeather(
      ctx,
      viewW,
      viewH,
      this.worldClock,
      nowMs,
      this.batterySaver,
      {
        lightSources: tilemap.lightSources,
        cameraX: camX,
        cameraY: camY,
        tileSize: TILE_SIZE,
        biome: tilemap.biome,
        region: tilemap.region,
      }
    );

    // 7.5 Smooth Zone Transition Fade-In & Pixel Battle Shutter Wipe
    if (this.zoneTransitionStartMs >= 0) {
      let elapsed = nowMs - this.zoneTransitionStartMs;
      if (elapsed < 0) {
        this.zoneTransitionStartMs = nowMs;
        elapsed = 0;
      }
      const duration = 240;
      if (elapsed >= 0 && elapsed < duration) {
        const alpha = 1 - elapsed / duration;
        ctx.fillStyle = `rgba(8, 12, 24, ${(alpha * 0.72).toFixed(3)})`;
        ctx.fillRect(0, 0, viewW, viewH);
      } else if (elapsed >= duration) {
        this.zoneTransitionStartMs = -1;
      }
    }
    if (this.battleTransitionStartMs >= 0) {
      const elapsed = nowMs - this.battleTransitionStartMs;
      if (elapsed >= 0 && elapsed < this.battleTransitionDurationMs) {
        const p = elapsed / this.battleTransitionDurationMs;
        if (p < 0.35 && Math.floor(p * 24) % 2 === 0) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
          ctx.fillRect(0, 0, viewW, viewH);
        } else {
          const barH = Math.round((viewH / 2) * Math.min(1, (p - 0.2) / 0.8));
          ctx.fillStyle = '#070B14';
          ctx.fillRect(0, 0, viewW, barH);
          ctx.fillRect(0, viewH - barH, viewW, barH);
        }
      } else {
        this.battleTransitionStartMs = -1;
      }
    }

    ctx.restore();

    // ==================== NATIVE HiDPI OVERLAY LAYER (Crisp Anti-Aliased Typography!) ====================
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    this.drawNpcLabels(ctx, camX, camY, nowMs, s);
    this.drawPlayerOverlays(ctx, camX, camY, nowMs, s);
    this.drawWaypointCompass(ctx, camX, camY, viewW, viewH, nowMs, s);
    ctx.restore();
  }

  private drawWaypointCompass(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    nowMs: number,
    hdScale: number,
  ): void {
    if (!this.waypointTarget) return;
    const worldX = (this.waypointTarget.x + 0.5) * TILE_SIZE;
    const worldY = (this.waypointTarget.y + 0.5) * TILE_SIZE;
    const vx = worldX - camX;
    const vy = worldY - camY;
    const pulse = Math.sin(nowMs * 0.006) * 2.5;

    const margin = 20;
    const inView = vx >= margin && vx <= viewW - margin && vy >= margin && vy <= viewH - margin;
    ctx.save();
    if (inView) {
      const sx = vx * hdScale;
      const sy = (vy - 24 + pulse) * hdScale;
      ctx.fillStyle = '#22D3EE';
      ctx.strokeStyle = '#070B14';
      ctx.lineWidth = 1.6 * hdScale;
      ctx.beginPath();
      ctx.moveTo(sx, sy + 6 * hdScale);
      ctx.lineTo(sx - 4.5 * hdScale, sy - 2 * hdScale);
      ctx.lineTo(sx + 4.5 * hdScale, sy - 2 * hdScale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else {
      const cx = viewW / 2;
      const cy = viewH / 2;
      const angle = Math.atan2(vy - cy, vx - cx);
      const edgeX = Math.max(margin, Math.min(viewW - margin, vx));
      const edgeY = Math.max(margin + 12, Math.min(viewH - margin, vy));
      const sx = edgeX * hdScale;
      const sy = edgeY * hdScale;
      ctx.translate(sx, sy);
      ctx.rotate(angle);
      ctx.fillStyle = '#22D3EE';
      ctx.strokeStyle = '#070B14';
      ctx.lineWidth = 1.5 * hdScale;
      ctx.beginPath();
      ctx.moveTo(7 * hdScale, 0);
      ctx.lineTo(-4 * hdScale, -5 * hdScale);
      ctx.lineTo(-2 * hdScale, 0);
      ctx.lineTo(-4 * hdScale, 5 * hdScale);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  private updateActors(dtMs: number, nowMs = Date.now()): void {
    if (dtMs <= 0) return;

    for (const [id, player] of this.players) {
      const actor = this.actors.get(id);
      if (!actor) continue;

      const stepMs = id === this.localPlayerId ? this.localStepDurationMs : actor.stepDurationMs;
      const baseSpeed = TILE_SIZE / Math.max(40, stepMs);
      const catchupThreshold = Math.max(TILE_SIZE * 1.25, TILE_SIZE + dtMs * baseSpeed + 0.5);

      // 1. Trainer velocity-matched waypoint motion
      const targetX = player.x * TILE_SIZE;
      const targetY = player.y * TILE_SIZE;
      const trainerRemaining = computePathDistance(
        actor.visualX,
        actor.visualY,
        actor.waypoints,
        targetX,
        targetY
      );
      const trainerCatchup =
        trainerRemaining > catchupThreshold
          ? Math.min(2.4, 1 + ((trainerRemaining - catchupThreshold) / TILE_SIZE) * 0.85)
          : 1;

      const wasMoving = actor.isMoving;
      const trainerMove = advanceAlongWaypoints(
        actor.visualX,
        actor.visualY,
        actor.waypoints,
        targetX,
        targetY,
        dtMs * baseSpeed * trainerCatchup
      );
      actor.visualX = trainerMove.x;
      actor.visualY = trainerMove.y;

      if (trainerMove.movedPx > 0) {
        // Pre-seed stride accumulator when starting from idle so first step lifts foot responsively
        if (!wasMoving && actor.walkFrame === 0 && actor.stepDistAccum < STRIDE_DISTANCE_PX * 0.65) {
          actor.stepDistAccum = STRIDE_DISTANCE_PX * 0.65;
        }
        actor.stepDistAccum += trainerMove.movedPx;
        while (actor.stepDistAccum >= STRIDE_DISTANCE_PX) {
          actor.stepDistAccum -= STRIDE_DISTANCE_PX;
          actor.walkFrame = (actor.walkFrame + 1) % 4;
        }
        actor.idleGraceMs = IDLE_GRACE_MS;
        actor.isMoving = true;
      } else if (trainerMove.arrived) {
        actor.idleGraceMs = Math.max(0, actor.idleGraceMs - dtMs);
        if (actor.idleGraceMs <= 0) {
          actor.walkFrame = 0;
          actor.stepDistAccum = 0;
          actor.isMoving = false;
        }
      }

      // 2. Partner Follower smooth trail motion (1 tile behind trainer at matched velocity)
      const pTargetX = actor.prevTileX * TILE_SIZE;
      const pTargetY = actor.prevTileY * TILE_SIZE;
      const partnerRemaining = computePathDistance(
        actor.partnerVisualX,
        actor.partnerVisualY,
        actor.partnerWaypoints,
        pTargetX,
        pTargetY
      );
      const partnerCatchup =
        partnerRemaining > catchupThreshold
          ? Math.min(2.4, 1 + ((partnerRemaining - catchupThreshold) / TILE_SIZE) * 0.85)
          : 1;

      const partnerMove = advanceAlongWaypoints(
        actor.partnerVisualX,
        actor.partnerVisualY,
        actor.partnerWaypoints,
        pTargetX,
        pTargetY,
        dtMs * baseSpeed * partnerCatchup
      );
      actor.partnerVisualX = partnerMove.x;
      actor.partnerVisualY = partnerMove.y;

      if (partnerMove.movedPx > 0) {
        if (Math.abs(partnerMove.lastDx) >= Math.abs(partnerMove.lastDy)) {
          actor.partnerFacing = partnerMove.lastDx >= 0 ? 'right' : 'left';
        } else {
          actor.partnerFacing = partnerMove.lastDy >= 0 ? 'down' : 'up';
        }
        const pTileX = Math.round(actor.partnerVisualX / TILE_SIZE);
        const pTileY = Math.round(actor.partnerVisualY / TILE_SIZE);
        if (pTileX !== actor.partnerLastTileX || pTileY !== actor.partnerLastTileY) {
          actor.partnerLastTileX = pTileX;
          actor.partnerLastTileY = pTileY;
          if (player.partner_species_id) {
            this.spawnStepEnvParticles(pTileX, pTileY, nowMs, actor.partnerFacing);
          }
        }
        actor.partnerIdleGraceMs = IDLE_GRACE_MS;
        actor.partnerIsMoving = true;
      } else if (partnerMove.arrived) {
        actor.partnerIdleGraceMs = Math.max(0, actor.partnerIdleGraceMs - dtMs);
        if (actor.partnerIdleGraceMs <= 0) {
          actor.partnerIsMoving = false;
        }
      }
    }
  }

  private updateCamera(tilemap: ZoneTilemap, viewW: number, viewH: number, dtMs: number): void {
    const mapPixelW = tilemap.width * TILE_SIZE;
    const mapPixelH = tilemap.height * TILE_SIZE;

    let focusX = tilemap.spawnX * TILE_SIZE + TILE_SIZE / 2;
    let focusY = tilemap.spawnY * TILE_SIZE + TILE_SIZE / 2;

    if (this.localPlayerId) {
      const actor = this.actors.get(this.localPlayerId);
      const player = this.players.get(this.localPlayerId);
      if (actor) {
        focusX = actor.visualX + TILE_SIZE / 2;
        focusY = actor.visualY + TILE_SIZE / 2;
      } else if (player) {
        focusX = player.x * TILE_SIZE + TILE_SIZE / 2;
        focusY = player.y * TILE_SIZE + TILE_SIZE / 2;
      }
    }

    let targetX = focusX - viewW / 2;
    let targetY = focusY - viewH / 2;

    if (mapPixelW <= viewW) {
      targetX = -(viewW - mapPixelW) / 2;
    } else {
      targetX = Math.max(0, Math.min(mapPixelW - viewW, targetX));
    }

    if (mapPixelH <= viewH) {
      targetY = -(viewH - mapPixelH) / 2;
    } else {
      targetY = Math.max(0, Math.min(mapPixelH - viewH, targetY));
    }

    if (!this.cameraInitialized) {
      this.cameraX = targetX;
      this.cameraY = targetY;
      this.cameraInitialized = true;
    } else if (dtMs > 0) {
      // Responsive frame-rate independent exponential smoothing (zero rubber-band lag, zero step-kick)
      const smooth = 1 - Math.exp(-dtMs * 0.022);
      const dx = targetX - this.cameraX;
      const dy = targetY - this.cameraY;
      this.cameraX = Math.abs(dx) < 0.02 ? targetX : this.cameraX + dx * smooth;
      this.cameraY = Math.abs(dy) < 0.02 ? targetY : this.cameraY + dy * smooth;
    }
  }

  private drawNpcLabels(ctx: CanvasRenderingContext2D, camX: number, camY: number, nowMs: number, s: number): void {
    const bob = Math.sin(nowMs * 0.0065) * 2.2 * s;
    const viewW = this.layout.virtualWidth * s;
    const viewH = this.layout.virtualHeight * s;
    for (const npc of this.npcs) {
      const cx = Math.round((npc.x * TILE_SIZE + TILE_SIZE / 2 - camX) * s);
      const topY = Math.round((npc.y * TILE_SIZE - 16 - camY) * s);
      if (cx < -120 || cx > viewW + 120 || topY < -40 || topY > viewH + 40) continue;

      if (npc.questMarker) {
        const qSize = Math.round(9.5 * s);
        const qy = Math.round(topY - 12 * s + bob);
        drawRoundedPill(
          ctx,
          cx - qSize / 2,
          qy - qSize / 2,
          qSize,
          qSize,
          Math.round(3 * s),
          npc.questMarker === '!' ? '#F5B731' : '#2563EB',
          '#2A211C',
          Math.max(1, Math.round(0.9 * s))
        );
        ctx.fillStyle = npc.questMarker === '!' ? '#2A211C' : '#FAF4E4';
        ctx.font = `800 ${Math.round(6.5 * s)}px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(npc.questMarker, cx, qy + 0.5 * s);
      }

      drawNameplate(ctx, npc.name, cx, topY, '#7D4E06', '#2A211C', s);
    }
  }

  private drawPlayerOverlays(ctx: CanvasRenderingContext2D, camX: number, camY: number, nowMs: number, s: number): void {
    const bob = Math.sin(nowMs * 0.0075) * 2 * s;

    for (const player of this.players.values()) {
      const actor = this.actors.get(player.player_id);
      const cx = Math.round(((actor ? actor.visualX : player.x * TILE_SIZE) + TILE_SIZE / 2 - camX) * s);
      const topY = Math.round(((actor ? actor.visualY : player.y * TILE_SIZE) - 16 - camY) * s);
      const isLocal = player.player_id === this.localPlayerId;

      const label = player.platform === 'mobile' ? `${player.display_name} [M]` : player.display_name;
      drawNameplate(
        ctx,
        label,
        cx,
        topY,
        isLocal ? '#1E5A3D' : '#1B4F8A',
        isLocal ? '#2C6B4E' : '#2A211C',
        s
      );

      // In-Battle status badge (Warm Crimson Parchment Stamp)
      if (player.in_battle) {
        const bw = Math.round(30 * s);
        const bh = Math.round(10.5 * s);
        const by = Math.round(topY - 19 * s + bob);
        drawRoundedPill(ctx, cx - bw / 2, by, bw, bh, Math.round(4 * s), '#C23B3B', '#2A211C', Math.max(1, s * 0.65));
        ctx.fillStyle = '#FFFDF7';
        ctx.font = `800 ${Math.round(5.5 * s)}px "Be Vietnam Pro", system-ui, sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⚔ ĐẤU', cx, by + bh / 2 + 0.5);
      }

      // Active Chat Bubble
      const bubble = this.chatBubbles.get(player.player_id);
      if (bubble) {
        if (nowMs > bubble.expiresAtMs) {
          this.chatBubbles.delete(player.player_id);
        } else {
          const bubbleY = player.in_battle ? topY - Math.round(24 * s) : topY - Math.round(13 * s);
          drawChatBubble(ctx, bubble.text, cx, bubbleY, s);
        }
      }
    }
  }

  private spawnStepEnvParticles(
    tileX: number,
    tileY: number,
    nowMs: number,
    facing: Direction = 'down'
  ): void {
    const tm = this.tilemap;
    if (!tm || tileY < 0 || tileY >= tm.height || tileX < 0 || tileX >= tm.width) return;
    const ground = tm.ground[tileY][tileX];
    const maxPool = this.batterySaver ? 10 : 28;
    if (this.envParticles.length >= maxPool) {
      this.envParticles.splice(0, this.envParticles.length - maxPool + 4);
    }

    // Offset particles behind heels along the reverse movement vector
    const revDx = facing === 'left' ? 1 : facing === 'right' ? -1 : 0;
    const revDy = facing === 'up' ? 1 : facing === 'down' ? -1 : 0;
    const wx = tileX * TILE_SIZE + TILE_SIZE * 0.5 + revDx * 3.2;
    const wy = tileY * TILE_SIZE + TILE_SIZE * 0.78 + revDy * 2.0;
    const sideSpread = ((tileX + tileY) % 2 === 0 ? 1 : -1) * 4.5;

    if (ground === TileId.TALL_GRASS) {
      const count = this.batterySaver ? 2 : 3;
      for (let i = 0; i < count; i++) {
        const dir = i === 0 ? -1 : i === 1 ? 1 : 0;
        this.envParticles.push({
          x: wx + dir * 2.5,
          y: wy - 2,
          vx: dir * (16 + i * 4) + revDx * 8,
          vy: -24 - (i % 2) * 10 + revDy * 6,
          color: i % 2 === 0 ? '#6BD151' : '#C7F9A3',
          size: 2.1,
          bornMs: nowMs,
          lifeMs: 360,
          kind: 'leaf',
        });
      }
      return;
    }

    if (ground === TileId.WATER || ground === TileId.DEEP_WATER || ground === TileId.SWAMP_WATER) {
      const isSwamp = ground === TileId.SWAMP_WATER;
      this.envParticles.push({
        x: wx,
        y: wy,
        vx: revDx * 4,
        vy: revDy * 2.5,
        color: isSwamp ? '#86EFAC' : '#93C5FD',
        size: 3.4,
        bornMs: nowMs,
        lifeMs: 360,
        kind: 'ripple',
      });
      return;
    }

    if (ground === TileId.SNOW || ground === TileId.ICE_FLOOR) {
      this.envParticles.push({
        x: wx + sideSpread * 0.25,
        y: wy,
        vx: revDx * 11 + sideSpread * 0.6,
        vy: revDy * 7 - 7,
        color: ground === TileId.ICE_FLOOR ? '#BAE6FD' : '#F8FAFC',
        size: 1.85,
        bornMs: nowMs,
        lifeMs: 290,
        kind: 'frost',
      });
      return;
    }

    const dustColor =
      ground === TileId.SAND
        ? '#E5CA98'
        : ground === TileId.VOLCANO_FLOOR || ground === TileId.CAVE_FLOOR
          ? '#A8A29E'
          : ground === TileId.GRASS || ground === TileId.GRASS_ALT || ground === TileId.FLOWERS
            ? '#CBE3A8'
            : ground === TileId.DIRT_PATH
              ? '#D9B684'
              : '#E2E8F0';
    const count = ground === TileId.SAND || ground === TileId.DIRT_PATH ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const jitter = i === 0 ? 1 : -1;
      this.envParticles.push({
        x: wx + jitter * 1.4,
        y: wy + (i === 1 ? -0.6 : 0),
        vx: revDx * (10 + i * 3) + sideSpread * 0.45 * jitter,
        vy: revDy * 6 - (6 + i * 2),
        color: dustColor,
        size: ground === TileId.SAND ? 1.8 : 1.45,
        bornMs: nowMs,
        lifeMs: 260,
        kind: 'dust',
      });
    }
  }

  private drawEnvParticles(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    nowMs: number,
    dtMs: number
  ): void {
    if (this.envParticles.length === 0) return;
    const dtSec = Math.max(0, dtMs) * 0.001;
    const alive: EnvParticle[] = [];

    ctx.save();
    for (const p of this.envParticles) {
      const age = nowMs - p.bornMs;
      if (age < 0 || age >= p.lifeMs) continue;
      if (dtSec > 0) {
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
        if (p.kind === 'leaf') p.vy += 68 * dtSec;
      }
      const progress = Math.max(0, Math.min(1, age / p.lifeMs));
      const alpha = Math.max(0, 1 - progress);
      ctx.globalAlpha = p.kind === 'dust' ? alpha * 0.55 : alpha * 0.85;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;
      const sx = p.x - camX;
      const sy = p.y - camY;
      if (p.kind === 'leaf') {
        ctx.beginPath();
        ctx.ellipse(sx, sy, p.size, p.size * 0.55, age * 0.012, 0, Math.PI * 2);
        ctx.fill();
      } else if (p.kind === 'ripple') {
        const rad = p.size + progress * 4.5;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.ellipse(sx, sy, rad, rad * 0.42, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (p.kind === 'frost') {
        const r = p.size * (1 - progress * 0.45);
        ctx.fillRect(sx - r * 0.5, sy - r * 0.5, r, r);
      } else {
        const r = p.size * (0.85 + progress * 0.4);
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      alive.push(p);
    }
    ctx.restore();
    this.envParticles = alive;
  }

  private drawAmbientFish(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    nowMs: number
  ): void {
    if (this.ambientFish.length === 0) return;
    const tSec = nowMs * 0.001;
    const limit = this.batterySaver ? Math.ceil(this.ambientFish.length * 0.5) : this.ambientFish.length;
    ctx.save();
    for (let i = 0; i < limit; i++) {
      const f = this.ambientFish[i]!;
      const wx = f.anchorX + Math.sin(tSec * f.speed + f.phase) * 5;
      const wy = f.anchorY + Math.cos(tSec * f.speed * 0.7 + f.phase) * 3;
      const sx = Math.round(wx - camX);
      const sy = Math.round(wy - camY);
      if (sx < -8 || sy < -8 || sx > viewW + 8 || sy > viewH + 8) continue;
      ctx.fillStyle = 'rgba(12, 42, 82, 0.36)';
      ctx.fillRect(sx - 2, sy, 4, 2);
      const tailDx = Math.cos(tSec * f.speed + f.phase) >= 0 ? -3 : 2;
      ctx.fillRect(sx + tailDx, sy - 1, 1, 3);
    }
    ctx.restore();
  }

  private drawAmbientAirLife(
    ctx: CanvasRenderingContext2D,
    camX: number,
    camY: number,
    viewW: number,
    viewH: number,
    nowMs: number
  ): void {
    const tSec = nowMs * 0.001;
    const isNight = this.worldClock.period === 'NIGHT_20_06';
    const isRaining = this.worldClock.weather === 'rain' || this.worldClock.weather === 'sandstorm';

    ctx.save();
    // 1. Butterflies fluttering over flower patches in daytime
    if (!isNight && !isRaining && this.ambientButterflies.length > 0) {
      const bLimit = this.batterySaver ? Math.ceil(this.ambientButterflies.length * 0.5) : this.ambientButterflies.length;
      for (let i = 0; i < bLimit; i++) {
        const b = this.ambientButterflies[i]!;
        const wx = b.anchorX + Math.sin(tSec * 1.4 + b.phase) * 9;
        const wy = b.anchorY - 4 + Math.cos(tSec * 2.1 + b.phase * 1.3) * 5;
        const sx = Math.round(wx - camX);
        const sy = Math.round(wy - camY);
        if (sx < -8 || sy < -8 || sx > viewW + 8 || sy > viewH + 8) continue;
        const wingOpen = Math.floor(nowMs / 130 + i) % 2 === 0;
        ctx.fillStyle = b.color;
        if (wingOpen) {
          ctx.fillRect(sx - 2, sy, 2, 2);
          ctx.fillRect(sx + 1, sy, 2, 2);
        } else {
          ctx.fillRect(sx, sy - 1, 1, 2);
        }
        ctx.fillStyle = 'rgba(15, 23, 42, 0.7)';
        ctx.fillRect(sx, sy, 1, 2);
      }
    }

    // 2. Cozy rising pixel chimney smoke from houses & labs
    if (this.chimneys.length > 0) {
      const puffs = this.batterySaver ? 2 : 3;
      for (const ch of this.chimneys) {
        const baseX = ch.x - camX;
        const baseY = ch.y - camY;
        if (baseX < -16 || baseY < -24 || baseX > viewW + 16 || baseY > viewH + 16) continue;
        for (let p = 0; p < puffs; p++) {
          const cycle = (tSec * 0.45 + ch.phase + p / puffs) % 1;
          const px = Math.round(baseX + Math.sin(cycle * Math.PI * 2 + ch.phase) * 2.5 + cycle * 4);
          const py = Math.round(baseY - cycle * 16);
          const alpha = (1 - cycle) * 0.38;
          ctx.fillStyle = `rgba(241, 245, 249, ${alpha.toFixed(2)})`;
          ctx.fillRect(px, py, cycle > 0.5 ? 3 : 2, cycle > 0.5 ? 3 : 2);
        }
      }
    }
    ctx.restore();
  }
}

function performanceNow(): number {
  return typeof performance !== 'undefined' ? performance.now() : Date.now();
}

function offsetBehind(x: number, y: number, facing: Direction): GridPoint {
  switch (facing) {
    case 'up': return { x, y: y + 1 };
    case 'down': return { x, y: y - 1 };
    case 'left': return { x: x + 1, y };
    case 'right': return { x: x - 1, y };
  }
}

function computePathDistance(
  startX: number,
  startY: number,
  waypoints: ReadonlyArray<WorldPoint>,
  fallbackX: number,
  fallbackY: number
): number {
  if (waypoints.length === 0) {
    return Math.hypot(fallbackX - startX, fallbackY - startY);
  }
  let total = 0;
  let cx = startX;
  let cy = startY;
  for (const wp of waypoints) {
    total += Math.hypot(wp.x - cx, wp.y - cy);
    cx = wp.x;
    cy = wp.y;
  }
  return total;
}

function advanceAlongWaypoints(
  posX: number,
  posY: number,
  waypoints: WorldPoint[],
  fallbackX: number,
  fallbackY: number,
  budgetPx: number
): { x: number; y: number; movedPx: number; lastDx: number; lastDy: number; arrived: boolean } {
  let x = posX;
  let y = posY;
  let budget = Math.max(0, budgetPx);
  let movedPx = 0;
  let lastDx = 0;
  let lastDy = 0;

  if (waypoints.length === 0) {
    const dx = fallbackX - x;
    const dy = fallbackY - y;
    const dist = Math.hypot(dx, dy);
    if (dist <= ARRIVAL_EPS) {
      return { x: fallbackX, y: fallbackY, movedPx: 0, lastDx: 0, lastDy: 0, arrived: true };
    }
    const step = Math.min(dist, budget);
    x += (dx / dist) * step;
    y += (dy / dist) * step;
    movedPx += step;
    lastDx = dx;
    lastDy = dy;
    if (dist - step <= ARRIVAL_EPS) {
      return { x: fallbackX, y: fallbackY, movedPx, lastDx, lastDy, arrived: true };
    }
    return { x, y, movedPx, lastDx, lastDy, arrived: false };
  }

  while (waypoints.length > 0 && budget > 0) {
    const target = waypoints[0];
    const dx = target.x - x;
    const dy = target.y - y;
    const dist = Math.hypot(dx, dy);

    if (dist <= ARRIVAL_EPS) {
      x = target.x;
      y = target.y;
      waypoints.shift();
      continue;
    }

    if (budget >= dist - ARRIVAL_EPS) {
      x = target.x;
      y = target.y;
      movedPx += dist;
      budget = Math.max(0, budget - dist);
      lastDx = dx;
      lastDy = dy;
      waypoints.shift();
    } else {
      x += (dx / dist) * budget;
      y += (dy / dist) * budget;
      movedPx += budget;
      lastDx = dx;
      lastDy = dy;
      budget = 0;
    }
  }

  while (
    waypoints.length > 0 &&
    Math.hypot(waypoints[0].x - x, waypoints[0].y - y) <= ARRIVAL_EPS
  ) {
    x = waypoints[0].x;
    y = waypoints[0].y;
    waypoints.shift();
  }

  return {
    x,
    y,
    movedPx,
    lastDx,
    lastDy,
    arrived: waypoints.length === 0,
  };
}

function drawTapPathOverlay(
  ctx: CanvasRenderingContext2D,
  path: ReadonlyArray<GridPoint>,
  camX: number,
  camY: number,
  nowMs: number
): void {
  const pulse = 0.5 + 0.35 * Math.sin(nowMs * 0.009);
  for (let i = 0; i < path.length; i++) {
    const pt = path[i];
    const cx = pt.x * TILE_SIZE + TILE_SIZE / 2 - camX;
    const cy = pt.y * TILE_SIZE + TILE_SIZE / 2 - camY;
    if (i === path.length - 1) {
      ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5 + pulse * 1.4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = `rgba(250, 204, 21, ${pulse + 0.18})`;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.arc(cx, cy, 4.5 + pulse * 1.4, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = 'rgba(15, 23, 42, 0.5)';
      ctx.beginPath();
      ctx.arc(cx, cy, 2.6, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(254, 249, 195, ${Math.min(1, pulse + 0.25)})`;
      ctx.beginPath();
      ctx.arc(cx, cy, 1.8, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, cy, 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(250, 244, 228, 0.85)';
      ctx.beginPath();
      ctx.arc(cx, cy, 1.25, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawRoundedPill(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string,
  stroke?: string,
  lineWidth = 1
): void {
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

function drawNameplate(
  ctx: CanvasRenderingContext2D,
  name: string,
  cx: number,
  y: number,
  textColor: string,
  borderColor: string,
  s: number
): void {
  const fontSize = Math.max(8, Math.round(5.8 * s));
  ctx.font = `700 ${fontSize}px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const tw = Math.ceil(ctx.measureText(name).width);
  const padX = Math.round(4.5 * s);
  const pw = tw + padX * 2;
  const ph = Math.round(fontSize + 4 * s);
  const px = Math.round(cx - pw / 2);
  const py = Math.round(y - ph);

  // Warm tabletop drop shadow + Warm Archival Parchment nameplate pill
  drawRoundedPill(ctx, px + Math.max(1, Math.round(0.5 * s)), py + Math.max(1, Math.round(0.9 * s)), pw, ph, Math.round(3.5 * s), 'rgba(28, 20, 14, 0.36)');
  drawRoundedPill(ctx, px, py, pw, ph, Math.round(3.5 * s), 'rgba(250, 244, 228, 0.94)', borderColor, Math.max(1, s * 0.55));

  ctx.fillStyle = textColor;
  ctx.fillText(name, cx, py + ph / 2 + 0.4);
}

function drawChatBubble(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  bottomY: number,
  s: number
): void {
  const fontSize = Math.max(8, Math.round(5.6 * s));
  ctx.font = `600 ${fontSize}px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const display = text.length > 30 ? `${text.slice(0, 29)}…` : text;
  const tw = Math.ceil(ctx.measureText(display).width);
  const bw = Math.max(Math.round(28 * s), tw + Math.round(10 * s));
  const bh = Math.round(fontSize + 5.5 * s);
  const left = Math.round(cx - bw / 2);
  const top = Math.round(bottomY - bh);

  drawRoundedPill(ctx, left, top, bw, bh, Math.round(4 * s), '#FAF4E4', '#2A211C', Math.max(1, s * 0.6));
  // Pointer triangle
  ctx.beginPath();
  ctx.moveTo(cx - 2.5 * s, top + bh - 0.5);
  ctx.lineTo(cx + 2.5 * s, top + bh - 0.5);
  ctx.lineTo(cx, top + bh + 3 * s);
  ctx.closePath();
  ctx.fillStyle = '#FAF4E4';
  ctx.fill();

  ctx.fillStyle = '#2A211C';
  ctx.fillText(display, cx, top + bh / 2 + 0.3);
}
