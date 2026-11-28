import { TileId, type ZoneTilemap, findGridPath } from './tilemap';
import type { BFSId, BfsObstacle, Direction, GridPoint } from './types';

export type InputActionEvent =
  | { type: 'INTERACT' }
  | { type: 'CANCEL' }
  | { type: 'BATTLE_MOVE'; moveIndex: 0 | 1 | 2 | 3 }
  | { type: 'TRIGGER_BFS'; bfsId: BFSId }
  | { type: 'CONTEXT_BFS' }
  | { type: 'TAP_TILE'; x: number; y: number };

export interface InputStateSnapshot {
  direction: Direction | null;
  sprinting: boolean;
  activePath: GridPoint[];
}

export interface ContextBfsTarget {
  bfsId: BFSId;
  tile: GridPoint;
  obstacle?: BfsObstacle;
  label: string;
  unlocked: boolean;
}

const KEY_TO_DIR: Record<string, Direction> = {
  KeyW: 'up',
  ArrowUp: 'up',
  KeyS: 'down',
  ArrowDown: 'down',
  KeyA: 'left',
  ArrowLeft: 'left',
  KeyD: 'right',
  ArrowRight: 'right',
};

const FKEY_TO_BFS: Record<string, BFSId> = {
  F1: 'BFS-01',
  F2: 'BFS-02',
  F3: 'BFS-03',
  F4: 'BFS-04',
  F5: 'BFS-05',
  F6: 'BFS-06',
  F7: 'BFS-07',
  F8: 'BFS-08',
};

const MOVE_KEYS: Record<string, 0 | 1 | 2 | 3> = {
  Digit1: 0,
  Digit2: 1,
  Digit3: 2,
  Digit4: 3,
};

/**
 * Detect whether the tile directly in front of the player (or an adjacent tile)
 * has a Buddy Field Skill (`BFS-01`..`BFS-08`) obstacle or surfable water edge.
 * Powers Mobile's smart 1-tap Context BFS button and PC's context interaction!
 */
export function detectContextBfs(
  tilemap: ZoneTilemap,
  playerX: number,
  playerY: number,
  facing: Direction,
  unlockedBfs: ReadonlySet<BFSId> | readonly BFSId[]
): ContextBfsTarget | null {
  const hasSkill = (id: BFSId) =>
    Array.isArray(unlockedBfs)
      ? unlockedBfs.includes(id)
      : (unlockedBfs as ReadonlySet<BFSId>).has(id);

  const offsets: GridPoint[] = [
    directionToDelta(facing),
    { x: 0, y: 1 },
    { x: 0, y: -1 },
    { x: -1, y: 0 },
    { x: 1, y: 0 },
  ];

  const checked = new Set<string>();
  for (const off of offsets) {
    const tx = playerX + off.x;
    const ty = playerY + off.y;
    const key = `${tx},${ty}`;
    if (checked.has(key)) continue;
    checked.add(key);
    if (tx < 0 || ty < 0 || tx >= tilemap.width || ty >= tilemap.height) continue;

    const obs = tilemap.obstacleMap.get(key);
    if (obs) {
      return {
        bfsId: obs.bfs_id,
        tile: { x: tx, y: ty },
        obstacle: obs,
        label: obs.label,
        unlocked: hasSkill(obs.bfs_id),
      };
    }

    // Only check facing tile for generic water Surf prompt so players don't get spammed near ponds
    if (off === offsets[0] && tilemap.ground[ty][tx] === TileId.WATER) {
      return {
        bfsId: 'BFS-05',
        tile: { x: tx, y: ty },
        label: 'Surf',
        unlocked: hasSkill('BFS-05'),
      };
    }
  }

  return null;
}

export function directionToDelta(dir: Direction): GridPoint {
  switch (dir) {
    case 'up': return { x: 0, y: -1 };
    case 'down': return { x: 0, y: 1 };
    case 'left': return { x: -1, y: 0 };
    case 'right': return { x: 1, y: 0 };
  }
}

export function deltaToDirection(dx: number, dy: number): Direction | null {
  if (dx === 0 && dy === 0) return null;
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx > 0 ? 'right' : 'left';
  }
  return dy > 0 ? 'down' : 'up';
}

/**
 * Unified cross-platform input controller combining:
 * 1. PC Keyboard (`WASD`, Arrows, `Shift`, `Z`/`Enter`/`Space`, `X`/`Esc`, `1`–`4`, `F1`–`F8`)
 * 2. HTML5 Gamepad API (left stick, D-pad, A/B/X/Y with edge detection)
 * 3. Mobile Virtual D-Pad / Floating Thumbstick, Tap-to-Move A* queue, & Context BFS button
 */
export class UnifiedInputController {
  private keyDirStack: Direction[] = [];
  private keySprint = false;
  private virtualDir: Direction | null = null;
  private virtualSprint = false;
  private gamepadDir: Direction | null = null;
  private gamepadSprint = false;
  private prevGamepadButtons: boolean[] = [];

  private tapPath: GridPoint[] = [];
  private listeners: Set<(event: InputActionEvent) => void> = new Set();

  private attachedWindow: Window | null = null;
  private attachedCanvas: HTMLCanvasElement | null = null;
  private screenToTileFn: ((clientX: number, clientY: number) => GridPoint | null) | null = null;

  private boundKeyDown: ((e: KeyboardEvent) => void) | null = null;
  private boundKeyUp: ((e: KeyboardEvent) => void) | null = null;
  private boundBlur: (() => void) | null = null;
  private boundPointerDown: ((e: PointerEvent) => void) | null = null;

  public onAction(listener: (event: InputActionEvent) => void): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private emit(event: InputActionEvent): void {
    for (const listener of this.listeners) {
      listener(event);
    }
  }

  /** Attach keyboard listeners and optional canvas Tap-to-Move / Click-to-Walk handler. */
  public attach(
    win: Window | null = typeof window !== 'undefined' ? window : null,
    canvas?: HTMLCanvasElement | null,
    screenToTile?: (clientX: number, clientY: number) => GridPoint | null
  ): void {
    this.detach();
    this.attachedWindow = win;
    this.attachedCanvas = canvas ?? null;
    this.screenToTileFn = screenToTile ?? null;

    if (this.attachedWindow) {
      this.boundKeyDown = (e: KeyboardEvent) => this.handleKeyDown(e);
      this.boundKeyUp = (e: KeyboardEvent) => this.handleKeyUp(e);
      this.boundBlur = () => this.resetHeldState();
      this.attachedWindow.addEventListener('keydown', this.boundKeyDown);
      this.attachedWindow.addEventListener('keyup', this.boundKeyUp);
      this.attachedWindow.addEventListener('blur', this.boundBlur);
    }

    if (this.attachedCanvas && this.screenToTileFn) {
      this.boundPointerDown = (e: PointerEvent) => {
        if (e.button !== 0) return;
        const tile = this.screenToTileFn?.(e.clientX, e.clientY);
        if (tile) {
          this.tapTile(tile.x, tile.y);
        }
      };
      this.attachedCanvas.addEventListener('pointerdown', this.boundPointerDown);
    }
  }

  public detach(): void {
    if (this.attachedWindow && this.boundKeyDown && this.boundKeyUp && this.boundBlur) {
      this.attachedWindow.removeEventListener('keydown', this.boundKeyDown);
      this.attachedWindow.removeEventListener('keyup', this.boundKeyUp);
      this.attachedWindow.removeEventListener('blur', this.boundBlur);
    }
    if (this.attachedCanvas && this.boundPointerDown) {
      this.attachedCanvas.removeEventListener('pointerdown', this.boundPointerDown);
    }
    this.attachedWindow = null;
    this.attachedCanvas = null;
    this.boundKeyDown = null;
    this.boundKeyUp = null;
    this.boundBlur = null;
    this.boundPointerDown = null;
    this.resetHeldState();
  }

  public resetHeldState(): void {
    this.keyDirStack = [];
    this.keySprint = false;
    this.virtualDir = null;
    this.virtualSprint = false;
    this.gamepadDir = null;
    this.gamepadSprint = false;
  }

  /** Programmatically handle a keyboard event (also useful for tests). */
  public handleKeyDown(e: Pick<KeyboardEvent, 'code' | 'repeat' | 'target' | 'preventDefault'>): void {
    if (isEditableTarget(e.target)) return;

    const dir = KEY_TO_DIR[e.code];
    if (dir) {
      e.preventDefault?.();
      this.clearPath();
      if (!this.keyDirStack.includes(dir)) {
        this.keyDirStack.push(dir);
      }
      return;
    }

    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      this.keySprint = true;
      return;
    }

    if (e.repeat) return;

    if (e.code === 'KeyZ' || e.code === 'Enter' || e.code === 'Space') {
      e.preventDefault?.();
      this.emit({ type: 'INTERACT' });
      return;
    }

    if (e.code === 'KeyX' || e.code === 'Escape' || e.code === 'Backspace') {
      e.preventDefault?.();
      this.emit({ type: 'CANCEL' });
      return;
    }

    if (e.code in MOVE_KEYS) {
      this.emit({ type: 'BATTLE_MOVE', moveIndex: MOVE_KEYS[e.code] });
      return;
    }

    if (e.code in FKEY_TO_BFS) {
      e.preventDefault?.();
      this.emit({ type: 'TRIGGER_BFS', bfsId: FKEY_TO_BFS[e.code] });
    }
  }

  public handleKeyUp(e: Pick<KeyboardEvent, 'code'>): void {
    const dir = KEY_TO_DIR[e.code];
    if (dir) {
      this.keyDirStack = this.keyDirStack.filter((d) => d !== dir);
      return;
    }
    if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
      this.keySprint = false;
    }
  }

  // --- Mobile Virtual D-Pad / Floating Thumbstick / Touch Actions ---

  public setVirtualDirection(dir: Direction | null): void {
    if (dir !== null) this.clearPath();
    this.virtualDir = dir;
  }

  public setVirtualVector(dx: number, dy: number, deadzone = 0.3): void {
    const mag = Math.hypot(dx, dy);
    if (mag < deadzone) {
      this.virtualDir = null;
      return;
    }
    this.clearPath();
    this.virtualDir = deltaToDirection(dx, dy);
  }

  public setVirtualSprint(active: boolean): void {
    this.virtualSprint = active;
  }

  public triggerVirtualAction(action: 'interact' | 'cancel' | 'context_bfs'): void {
    if (action === 'interact') this.emit({ type: 'INTERACT' });
    else if (action === 'cancel') this.emit({ type: 'CANCEL' });
    else this.emit({ type: 'CONTEXT_BFS' });
  }

  public triggerBattleMove(moveIndex: 0 | 1 | 2 | 3): void {
    this.emit({ type: 'BATTLE_MOVE', moveIndex });
  }

  public triggerBfs(bfsId: BFSId): void {
    this.emit({ type: 'TRIGGER_BFS', bfsId });
  }

  // --- Tap-to-Move / A* Path Queue ---

  public tapTile(x: number, y: number): void {
    this.emit({ type: 'TAP_TILE', x, y });
  }

  public planPathToTile(
    tilemap: ZoneTilemap,
    fromX: number,
    fromY: number,
    goalX: number,
    goalY: number,
    extraBlocked?: Set<string>
  ): GridPoint[] {
    const path = findGridPath(tilemap, fromX, fromY, goalX, goalY, {
      allowGoalBlocked: true,
      extraBlocked,
    });
    this.tapPath = path;
    return [...path];
  }

  public setPath(path: ReadonlyArray<GridPoint>): void {
    this.tapPath = [...path];
  }

  public clearPath(): void {
    this.tapPath = [];
  }

  public getActivePath(): GridPoint[] {
    return [...this.tapPath];
  }

  /**
   * Consume the next queued Tap-to-Move direction from the player's current tile,
   * automatically popping reached waypoints.
   */
  public getNextDirection(currentX?: number, currentY?: number): Direction | null {
    // Manual controls (Keyboard > Virtual D-Pad > Gamepad) always take instant priority
    const manual =
      (this.keyDirStack.length > 0 ? this.keyDirStack[this.keyDirStack.length - 1] : null) ??
      this.virtualDir ??
      this.gamepadDir;
    if (manual) return manual;

    if (this.tapPath.length === 0 || currentX === undefined || currentY === undefined) {
      return null;
    }

    while (
      this.tapPath.length > 0 &&
      this.tapPath[0].x === currentX &&
      this.tapPath[0].y === currentY
    ) {
      this.tapPath.shift();
    }

    if (this.tapPath.length === 0) return null;
    const next = this.tapPath[0];
    return deltaToDirection(next.x - currentX, next.y - currentY);
  }

  public isSprinting(): boolean {
    return this.keySprint || this.virtualSprint || this.gamepadSprint;
  }

  public getState(): InputStateSnapshot {
    return {
      direction:
        (this.keyDirStack.length > 0 ? this.keyDirStack[this.keyDirStack.length - 1] : null) ??
        this.virtualDir ??
        this.gamepadDir,
      sprinting: this.isSprinting(),
      activePath: [...this.tapPath],
    };
  }

  /** Poll HTML5 Gamepad API (call once per animation frame). */
  public pollGamepad(): void {
    if (typeof navigator === 'undefined' || typeof navigator.getGamepads !== 'function') return;
    const pads = navigator.getGamepads();
    const pad = pads ? Array.from(pads).find((p): p is Gamepad => Boolean(p && p.connected)) : null;
    if (!pad) {
      this.gamepadDir = null;
      this.gamepadSprint = false;
      return;
    }

    const deadzone = 0.35;
    const ax = pad.axes[0] ?? 0;
    const ay = pad.axes[1] ?? 0;
    let dir: Direction | null = null;
    if (pad.buttons[12]?.pressed) dir = 'up';
    else if (pad.buttons[13]?.pressed) dir = 'down';
    else if (pad.buttons[14]?.pressed) dir = 'left';
    else if (pad.buttons[15]?.pressed) dir = 'right';
    else if (Math.hypot(ax, ay) >= deadzone) {
      dir = deltaToDirection(ax, ay);
    }

    if (dir) this.clearPath();
    this.gamepadDir = dir;
    this.gamepadSprint = Boolean(pad.buttons[3]?.pressed || pad.buttons[5]?.pressed);

    // Edge-triggered face buttons: A(0)=Interact, B(1)=Cancel, X(2)=Context BFS
    const b0 = Boolean(pad.buttons[0]?.pressed);
    const b1 = Boolean(pad.buttons[1]?.pressed);
    const b2 = Boolean(pad.buttons[2]?.pressed);
    if (b0 && !this.prevGamepadButtons[0]) this.emit({ type: 'INTERACT' });
    if (b1 && !this.prevGamepadButtons[1]) this.emit({ type: 'CANCEL' });
    if (b2 && !this.prevGamepadButtons[2]) this.emit({ type: 'CONTEXT_BFS' });

    this.prevGamepadButtons = [b0, b1, b2];
  }
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || typeof target !== 'object') return false;
  const el = target as { tagName?: string; isContentEditable?: boolean };
  if (el.isContentEditable) return true;
  const tag = el.tagName?.toUpperCase();
  return tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
}
