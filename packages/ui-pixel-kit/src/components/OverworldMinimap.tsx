import React, { useEffect, useMemo, useRef, useState } from 'react';
import { TileId, buildZoneTilemap } from '@pokemon/pixel-engine';
import { getNpcsForZoneOrInterior, resolveZoneOrInteriorDef } from '@pokemon/shared';
import { useGameStore } from '../store';
import { RpgMapIcon } from './RpgIcons';

export interface OverworldMinimapProps {
  variant?: 'pc' | 'mobile';
}

const InkChevron: React.FC<{ direction: 'up' | 'down' }> = ({ direction }) => (
  <svg
    width={11}
    height={11}
    viewBox="0 0 12 12"
    fill="none"
    aria-hidden="true"
    style={{ flexShrink: 0, display: 'inline-block' }}
  >
    <polyline
      points={direction === 'down' ? '2.5,4.2 6,7.8 9.5,4.2' : '2.5,7.8 6,4.2 9.5,7.8'}
      stroke="#2A211C"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const LEGEND_ITEMS: ReadonlyArray<{
  label: string;
  color: string;
  shape: 'square' | 'dot';
}> = [
  { label: 'PC', color: '#D93838', shape: 'square' },
  { label: 'Mart', color: '#2364AA', shape: 'square' },
  { label: 'Cổng', color: '#2896B8', shape: 'dot' },
  { label: 'NPC', color: '#E5B030', shape: 'dot' },
];

/**
 * Compact live RPG Overworld Minimap framed in a warm ink-and-brass parchment bezel,
 * showing biome terrain, landmarks (PokéCenter red, PokéMart blue, Gym gold),
 * portals (azure), NPCs (amber), online players (emerald), and local player beacon.
 */
export const OverworldMinimap: React.FC<OverworldMinimapProps> = ({ variant = 'pc' }) => {
  const profile = useGameStore((s) => s.profile);
  const zonePlayers = useGameStore((s) => s.zonePlayers);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const activeModal = useGameStore((s) => s.activeModal);
  const hudHidden = useGameStore((s) => s.hudHidden);
  const requestWalkTo = useGameStore((s) => s.requestWalkTo);

  const [collapsed, setCollapsed] = useState(variant === 'mobile');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const zone = profile ? resolveZoneOrInteriorDef(profile.zone_id) : undefined;
  const returnZoneId = profile?.interior_return_pos?.zone_id ?? null;
  const zoneNpcs = useMemo(() => {
    if (!zone) return [];
    return getNpcsForZoneOrInterior(zone.id, returnZoneId);
  }, [zone, returnZoneId]);

  const tilemap = useMemo(
    () => (zone ? buildZoneTilemap(zone, zoneNpcs) : null),
    [zone, zoneNpcs],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !tilemap || !profile || collapsed) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cell = 4;
    const w = tilemap.width * cell;
    const h = tilemap.height * cell;
    if (canvas.width !== w) canvas.width = w;
    if (canvas.height !== h) canvas.height = h;

    // 1. Ground terrain
    for (let y = 0; y < tilemap.height; y++) {
      for (let x = 0; x < tilemap.width; x++) {
        const g = tilemap.ground[y][x];
        const d = tilemap.decor[y][x];
        let col = '#4f9c41';
        if (g === TileId.WATER || g === TileId.DEEP_WATER) col = '#2563eb';
        else if (g === TileId.DIRT_PATH || g === TileId.STONE_PATH || g === TileId.PLAZA_TILE) {
          col = '#d6c6a5';
        } else if (g === TileId.TALL_GRASS) col = '#2d7a2d';
        else if (g === TileId.SAND) col = '#eab308';
        else if (g === TileId.CAVE_FLOOR || g === TileId.VOLCANO_FLOOR) col = '#57534e';
        else if (g === TileId.LAVA) col = '#dc2626';
        else if (g === TileId.SNOW || g === TileId.ICE_FLOOR) col = '#bae6fd';
        else if (g === TileId.INDOOR_FLOOR) col = '#cbd5e1';

        if (d === TileId.TREE || d === TileId.PINE_TREE || d === TileId.PALM_TREE) col = '#16532b';
        else if (d === TileId.ROCK || d === TileId.CAVE_WALL || d === TileId.VOLCANO_ROCK) {
          col = '#334155';
        }

        ctx.fillStyle = col;
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    // 2. Landmark buildings
    for (const b of tilemap.buildings) {
      ctx.fillStyle =
        b.kind === 'pokecenter'
          ? '#ef4444'
          : b.kind === 'pokemart'
            ? '#3b82f6'
            : b.kind === 'gym'
              ? '#f59e0b'
              : '#c25b3e';
      ctx.fillRect(b.x * cell, b.y * cell, b.w * cell, b.h * cell);
    }

    // 3. Portals (azure markers)
    for (const pt of tilemap.portals) {
      ctx.fillStyle = '#22d3ee';
      ctx.fillRect(pt.x * cell, pt.y * cell, cell, cell);
    }

    // 4. NPCs (gold dots)
    for (const npc of zoneNpcs) {
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(npc.x * cell + cell / 2, npc.y * cell + cell / 2, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }

    // 5. Other online players (emerald dots)
    for (const p of zonePlayers) {
      if (p.player_id === profile.id) continue;
      ctx.fillStyle = '#4ade80';
      ctx.beginPath();
      ctx.arc(p.x * cell + cell / 2, p.y * cell + cell / 2, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }

    // 6. Local player beacon (ivory core with crisp crimson-brass halo)
    const px = profile.x * cell + cell / 2;
    const py = profile.y * cell + cell / 2;
    ctx.fillStyle = 'rgba(217, 56, 56, 0.42)';
    ctx.beginPath();
    ctx.arc(px, py, 5.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#2A211C';
    ctx.beginPath();
    ctx.arc(px, py, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#FFFDF7';
    ctx.beginPath();
    ctx.arc(px, py, 2.1, 0, Math.PI * 2);
    ctx.fill();
  }, [tilemap, profile, zonePlayers, zoneNpcs, collapsed]);

  if (!profile || !zone || activeBattle || activeModal) return null;

  const handleMinimapClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!tilemap || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const tx = Math.max(0, Math.min(tilemap.width - 1, Math.floor(((e.clientX - rect.left) / rect.width) * tilemap.width)));
    const ty = Math.max(0, Math.min(tilemap.height - 1, Math.floor(((e.clientY - rect.top) / rect.height) * tilemap.height)));
    // Snap to nearest portal if clicking near an azure portal beacon (radius <= 2.5 tiles)
    let bestPortal: (typeof tilemap.portals)[number] | null = null;
    let bestDist = 2.6;
    for (const pt of tilemap.portals) {
      const d = Math.hypot(pt.x - tx, pt.y - ty);
      if (d <= bestDist) {
        bestDist = d;
        bestPortal = pt;
      }
    }
    if (bestPortal) {
      requestWalkTo(bestPortal.x, bestPortal.y);
      return;
    }
    requestWalkTo(tx, ty);
  };

  const posStyle: React.CSSProperties =
    variant === 'pc'
      ? {
          position: 'fixed',
          top: 66,
          left: 12,
          zIndex: 24,
        }
      : {
          position: 'fixed',
          top: 'calc(env(safe-area-inset-top, 0px) + 78px)',
          right: 'calc(env(safe-area-inset-right, 0px) + 8px)',
          zIndex: 23,
        };

  const frameWidth = variant === 'pc' ? 156 : 132;

  return (
    <div
      className={`rpg-minimap ${variant === 'mobile' ? 'rpg-minimap-mobile' : ''}`}
      style={{
        ...posStyle,
        width: collapsed ? 'auto' : frameWidth,
        borderRadius: collapsed && variant === 'mobile' ? 999 : 10,
        boxShadow:
          collapsed && variant === 'mobile'
            ? '0 4px 14px rgba(2, 6, 23, 0.55)'
            : '0 8px 24px rgba(2, 6, 23, 0.65), inset 0 0 0 1px rgba(34, 211, 238, 0.25)',
      }}
    >
      <button
        type="button"
        className="rpg-minimap-toggle"
        onClick={() => setCollapsed((v) => !v)}
        aria-expanded={!collapsed}
        style={{
          background: collapsed ? 'var(--rpg-paper)' : 'var(--rpg-paper-2)',
          color: 'var(--rpg-ink)',
          borderBottom: collapsed ? 'none' : '1px solid var(--rpg-border-soft)',
          padding: collapsed && variant === 'mobile' ? '5px 10px' : '5px 8px',
          fontSize: 10.5,
        }}
        title="Bật / tắt bản đồ nhỏ"
      >
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            minWidth: 0,
          }}
        >
          <RpgMapIcon size={14} />
          <span
            style={{
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {collapsed ? 'Bản đồ' : `${zone.name_vi} (${profile.x},${profile.y})`}
          </span>
        </span>
        <InkChevron direction={collapsed ? 'down' : 'up'} />
      </button>

      {!collapsed && (
        <div
          style={{
            padding: 5,
            display: 'flex',
            flexDirection: 'column',
            gap: 5,
            background: 'var(--rpg-paper)',
          }}
        >
          <div
            style={{
              padding: 2,
              background: 'var(--rpg-well)',
              border: '1.5px solid var(--rpg-border-soft)',
              borderRadius: 6,
            }}
          >
            <canvas
              ref={canvasRef}
              onClick={handleMinimapClick}
              title="Click lên Minimap để tự bước tới"
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                borderRadius: 3,
                border: '1px solid var(--rpg-border)',
                imageRendering: 'pixelated',
                cursor: 'pointer',
              }}
            />
          </div>

          {/* Minimap Legend Footer */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 4,
              padding: '3px 5px',
              background: 'var(--rpg-paper-2)',
              border: '1px solid var(--rpg-border-soft)',
              borderRadius: 5,
              fontSize: 9,
              fontWeight: 700,
              color: 'var(--rpg-ink-muted)',
            }}
          >
            {LEGEND_ITEMS.map((item) => (
              <span
                key={item.label}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 2.5 }}
              >
                <span
                  aria-hidden="true"
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: item.shape === 'dot' ? '50%' : 1.5,
                    backgroundColor: item.color,
                    border: '1px solid rgba(255, 255, 255, 0.45)',
                    display: 'inline-block',
                    flexShrink: 0,
                  }}
                />
                <span>{item.label}</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
