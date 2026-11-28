import React, { useCallback, useEffect, useRef, useState } from 'react';
import type { BFSId } from '@pokemon/game-data';
import type {
  ContextBfsTarget,
  Direction,
  UnifiedInputController,
} from '@pokemon/pixel-engine';
import {
  RpgCompassIcon,
  RpgFlyWingIcon,
  RpgLockIcon,
  RpgSparkleIcon,
  RpgSunIcon,
  useGameStore,
  type RpgIconProps,
} from '@pokemon/ui-pixel-kit';
import { hapticAction, hapticTap } from '../utils/haptics';

export interface MobileControlsProps {
  controller: UnifiedInputController;
  contextBfs: ContextBfsTarget | null;
  isOutdoor: boolean;
  interactHint: string | null;
  dpadMinimized: boolean;
  onToggleControlMode: () => void;
}

interface BfsUiMeta {
  name: string;
  shortLabel: string;
  bg: string;
  Icon: React.FC<RpgIconProps>;
}

const BFS_UI_META: Record<BFSId, BfsUiMeta> = {
  'BFS-01': {
    name: 'Cut',
    shortLabel: 'Cut • Cắt bụi',
    bg: '#2C6B4E',
    Icon: RpgSparkleIcon,
  },
  'BFS-02': {
    name: 'Flash',
    shortLabel: 'Flash • Soi sáng',
    bg: '#C28A1A',
    Icon: RpgSunIcon,
  },
  'BFS-03': {
    name: 'Rock Smash',
    shortLabel: 'Rock Smash • Đập đá',
    bg: '#A84B24',
    Icon: RpgSparkleIcon,
  },
  'BFS-04': {
    name: 'Fly',
    shortLabel: 'Bay (BFS-04)',
    bg: '#2C6B4E',
    Icon: RpgFlyWingIcon,
  },
  'BFS-05': {
    name: 'Surf',
    shortLabel: 'Surf • Lướt sóng',
    bg: '#2364AA',
    Icon: RpgCompassIcon,
  },
  'BFS-06': {
    name: 'Strength',
    shortLabel: 'Strength • Đẩy đá',
    bg: '#8F5812',
    Icon: RpgSparkleIcon,
  },
  'BFS-07': {
    name: 'Waterfall',
    shortLabel: 'Waterfall • Vượt thác',
    bg: '#1F6E7D',
    Icon: RpgCompassIcon,
  },
  'BFS-08': {
    name: 'Dive',
    shortLabel: 'Dive • Lặn sâu',
    bg: '#264063',
    Icon: RpgCompassIcon,
  },
};

const DpadArrowSvg: React.FC<{ dir: Direction }> = ({ dir }) => {
  const path =
    dir === 'up'
      ? 'M12 6 L18 14 H6 Z'
      : dir === 'down'
        ? 'M12 18 L18 10 H6 Z'
        : dir === 'left'
          ? 'M6 12 L14 6 V18 Z'
          : 'M18 12 L10 6 V18 Z';
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d={path} fill="currentColor" stroke="rgba(26,18,12,0.45)" strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
};

const DpadMiniGlyph: React.FC = () => (
  <svg width={13} height={13} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M6 2 H10 V6 H14 V10 H10 V14 H6 V10 H2 V6 H6 Z"
      fill="#362B25"
      stroke="#2A211C"
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

export const MobileControls: React.FC<MobileControlsProps> = ({
  controller,
  contextBfs,
  isOutdoor,
  interactHint,
  dpadMinimized,
  onToggleControlMode,
}) => {
  const activeBattle = useGameStore((s) => s.activeBattle);
  const activeModal = useGameStore((s) => s.activeModal);
  const profile = useGameStore((s) => s.profile);

  const [activeDir, setActiveDir] = useState<Direction | null>(null);
  const [bPressed, setBPressed] = useState(false);
  const [aPressed, setAPressed] = useState(false);

  const dpadPointerIdRef = useRef<number | null>(null);
  const bPointerIdRef = useRef<number | null>(null);
  const bDownTimeRef = useRef<number>(0);

  const releaseAllVirtual = useCallback(() => {
    dpadPointerIdRef.current = null;
    bPointerIdRef.current = null;
    setActiveDir(null);
    setBPressed(false);
    setAPressed(false);
    controller.setVirtualDirection(null);
    controller.setVirtualSprint(false);
  }, [controller]);

  // Safety cleanup: never leave keys stuck on blur, visibility change, battle start, or modal open
  useEffect(() => {
    const onBlur = () => releaseAllVirtual();
    const onVisibility = () => {
      if (document.hidden) releaseAllVirtual();
    };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      releaseAllVirtual();
    };
  }, [releaseAllVirtual]);

  useEffect(() => {
    if (activeBattle || activeModal) {
      releaseAllVirtual();
    }
  }, [activeBattle, activeModal, releaseAllVirtual]);

  const resolveDpadDirection = useCallback(
    (el: HTMLDivElement, clientX: number, clientY: number): Direction | null => {
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      if (Math.hypot(dx, dy) < 14) return null;
      if (Math.abs(dx) >= Math.abs(dy)) {
        return dx > 0 ? 'right' : 'left';
      }
      return dy > 0 ? 'down' : 'up';
    },
    [],
  );

  const updateDpadFromEvent = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const nextDir = resolveDpadDirection(e.currentTarget, e.clientX, e.clientY);
      setActiveDir((prev) => {
        if (prev !== nextDir) {
          if (nextDir) hapticTap();
          controller.setVirtualDirection(nextDir);
        }
        return nextDir;
      });
    },
    [resolveDpadDirection, controller],
  );

  const handleDpadPointerDown = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      e.preventDefault();
      e.stopPropagation();
      dpadPointerIdRef.current = e.pointerId;
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Ignore if pointer capture is unsupported
      }
      updateDpadFromEvent(e);
    },
    [updateDpadFromEvent],
  );

  const handleDpadPointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (dpadPointerIdRef.current !== e.pointerId) return;
      e.preventDefault();
      updateDpadFromEvent(e);
    },
    [updateDpadFromEvent],
  );

  const handleDpadPointerEnd = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      if (dpadPointerIdRef.current !== e.pointerId) return;
      e.preventDefault();
      dpadPointerIdRef.current = null;
      setActiveDir(null);
      controller.setVirtualDirection(null);
    },
    [controller],
  );

  // Button B: Hold to sprint, short tap (<240ms) to cancel path/dialogue
  const handleBDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      bPointerIdRef.current = e.pointerId;
      bDownTimeRef.current = performance.now();
      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
      setBPressed(true);
      controller.setVirtualSprint(true);
      hapticTap();
    },
    [controller],
  );

  const handleBEnd = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (bPointerIdRef.current !== e.pointerId) return;
      e.preventDefault();
      const heldMs = performance.now() - bDownTimeRef.current;
      bPointerIdRef.current = null;
      setBPressed(false);
      controller.setVirtualSprint(false);
      if (heldMs < 240) {
        controller.triggerVirtualAction('cancel');
      }
    },
    [controller],
  );

  // Button A: Interact / Tall Grass encounter
  const handleADown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      setAPressed(true);
      hapticAction();
      controller.triggerVirtualAction('interact');
    },
    [controller],
  );

  const handleAEnd = useCallback((e: React.PointerEvent<HTMLButtonElement>) => {
    e.preventDefault();
    setAPressed(false);
  }, []);

  // Context BFS Smart Button
  const handleContextBfs = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      e.stopPropagation();
      controller.triggerVirtualAction('context_bfs');
    },
    [controller],
  );

  if (activeBattle || activeModal || !profile) return null;

  const hasFlyUnlocked = profile.unlocked_bfs.includes('BFS-04');
  const activeBfsId: BFSId | null = contextBfs?.bfsId ?? (isOutdoor ? 'BFS-04' : null);
  const bfsMeta = activeBfsId ? BFS_UI_META[activeBfsId] : null;
  const bfsUnlocked = contextBfs ? contextBfs.unlocked : hasFlyUnlocked;
  const isContextHighlight = Boolean(contextBfs);

  return (
    <div className="mob-controls-layer" aria-label="Điều khiển cảm ứng di động">
      {/* LEFT THUMB CLUSTER: Quick Tap-to-Move Mode Switch + Matte Charcoal Game Boy D-Pad */}
      <div className="mob-thumb-left">
        <button
          type="button"
          className={`mob-hud-btn ${dpadMinimized ? 'mob-hud-btn-active' : ''}`}
          onClick={() => {
            hapticTap();
            onToggleControlMode();
          }}
          style={{
            padding: '4px 10px',
            minHeight: 30,
            borderRadius: 999,
          }}
          aria-pressed={dpadMinimized}
        >
          {dpadMinimized ? (
            <>
              <RpgCompassIcon size={14} />
              <span>Tap-to-Move • Hiện D-Pad</span>
            </>
          ) : (
            <>
              <DpadMiniGlyph />
              <span>D-Pad + Tap</span>
            </>
          )}
        </button>

        {!dpadMinimized && (
          <div
            className="mob-dpad-pad"
            role="group"
            aria-label="Cần điều khiển D-Pad 4 hướng"
            onPointerDown={handleDpadPointerDown}
            onPointerMove={handleDpadPointerMove}
            onPointerUp={handleDpadPointerEnd}
            onPointerCancel={handleDpadPointerEnd}
            onLostPointerCapture={handleDpadPointerEnd}
          >
            <div
              className={`mob-dpad-arm mob-dpad-up ${activeDir === 'up' ? 'mob-dpad-arm-active' : ''}`}
            >
              <DpadArrowSvg dir="up" />
            </div>
            <div
              className={`mob-dpad-arm mob-dpad-down ${activeDir === 'down' ? 'mob-dpad-arm-active' : ''}`}
            >
              <DpadArrowSvg dir="down" />
            </div>
            <div
              className={`mob-dpad-arm mob-dpad-left ${activeDir === 'left' ? 'mob-dpad-arm-active' : ''}`}
            >
              <DpadArrowSvg dir="left" />
            </div>
            <div
              className={`mob-dpad-arm mob-dpad-right ${activeDir === 'right' ? 'mob-dpad-arm-active' : ''}`}
            >
              <DpadArrowSvg dir="right" />
            </div>
            <div className="mob-dpad-center">
              <div className="mob-dpad-dimple" />
            </div>
          </div>
        )}
      </div>

      {/* RIGHT THUMB CLUSTER: Matte Forest Context BFS + Iconic Crimson A & Gold B */}
      <div className="mob-thumb-right">
        {bfsMeta && activeBfsId && (
          <button
            type="button"
            className={`mob-btn-bfs ${isContextHighlight ? 'mob-btn-bfs-glow' : ''}`}
            onPointerDown={handleContextBfs}
            style={{
              background: bfsUnlocked ? bfsMeta.bg : '#5C4D40',
              opacity: bfsUnlocked ? 0.94 : 0.82,
            }}
            aria-label={`Kỹ năng đồng hành ${bfsMeta.shortLabel}`}
          >
            <bfsMeta.Icon size={16} />
            <span>{contextBfs ? bfsMeta.shortLabel : 'Bay (BFS-04)'}</span>
            {!bfsUnlocked && <RpgLockIcon size={14} />}
          </button>
        )}

        <div className="mob-ab-row">
          <button
            type="button"
            className={`mob-btn-circle mob-btn-b ${bPressed ? 'mob-btn-circle-pressed' : ''}`}
            onPointerDown={handleBDown}
            onPointerUp={handleBEnd}
            onPointerCancel={handleBEnd}
            onLostPointerCapture={handleBEnd}
            aria-label="Nút B — Giữ để chạy nhanh hoặc chạm để hủy"
          >
            <span style={{ fontSize: 18, lineHeight: 1 }}>B</span>
            <span style={{ fontSize: 9, fontWeight: 800, opacity: 0.92 }}>
              {bPressed ? 'CHẠY!' : 'Chạy'}
            </span>
          </button>

          <button
            type="button"
            className={`mob-btn-circle mob-btn-a ${aPressed ? 'mob-btn-circle-pressed' : ''}`}
            onPointerDown={handleADown}
            onPointerUp={handleAEnd}
            onPointerCancel={handleAEnd}
            aria-label="Nút A — Tương tác hoặc đánh cỏ hoang dã"
          >
            <span style={{ fontSize: 21, lineHeight: 1 }}>A</span>
            <span
              style={{
                fontSize: 8.5,
                fontWeight: 800,
                maxWidth: 54,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {interactHint ?? 'Tương tác'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
