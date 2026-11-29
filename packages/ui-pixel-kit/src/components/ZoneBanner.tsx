import React, { useEffect, useState } from 'react';
import { ZONES_BY_ID } from '@pokemon/game-data';
import { useGameStore } from '../store';
import { RpgPinIcon } from './RpgIcons';

export interface ZoneBannerProps {
  compact?: boolean;
}

/**
 * Handcrafted Pokémon RPG cream-parchment & antique-gold geographic plaque ribbon
 * that slides in smoothly whenever the player enters a zone, displaying the
 * Vietnamese zone name, region, and wild level tier.
 */
const REGION_LABELS: Record<string, string> = {
  kanto: 'Vùng Kanto',
  sevii: 'Quần Đảo Sevii',
  johto: 'Vùng Johto',
  hoenn: 'Vùng Hoenn',
  sinnoh: 'Vùng Sinnoh',
  unova: 'Vùng Unova',
  kalos: 'Vùng Kalos',
  alola: 'Quần Đảo Alola',
  galar: 'Vùng Galar',
  hisui: 'Cổ Địa Hisui',
  paldea: 'Vùng Paldea',
};

export const ZoneBanner: React.FC<ZoneBannerProps> = ({ compact = false }) => {
  const zoneId = useGameStore((s) => s.profile?.zone_id ?? null);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const [visibleZoneId, setVisibleZoneId] = useState<string | null>(null);

  useEffect(() => {
    if (!zoneId) return;
    setVisibleZoneId(zoneId);
    const timer = window.setTimeout(() => {
      setVisibleZoneId((curr) => (curr === zoneId ? null : curr));
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [zoneId]);

  if (!visibleZoneId || activeBattle) return null;
  const zone = ZONES_BY_ID[visibleZoneId];
  if (!zone) return null;

  const regionLabel = REGION_LABELS[zone.region] ?? 'Vùng Kanto';

  return (
    <div
      className={compact ? 'rpg-zone-banner-compact' : undefined}
      style={{
        position: 'fixed',
        top: compact ? 'calc(env(safe-area-inset-top, 0px) + 70px)' : 64,
        left: 0,
        right: 0,
        zIndex: 35,
        pointerEvents: 'none',
        display: 'flex',
        justifyContent: 'center',
        padding: '0 12px',
      }}
      role="status"
      aria-live="polite"
    >
      <div
        className="rpg-zone-banner"
        style={{
          maxWidth: '100%',
          display: 'inline-flex',
          alignItems: 'center',
          gap: compact ? 8 : 10,
          padding: compact ? '5px 14px 5px 8px' : '6px 18px 6px 10px',
          animation: 'pxPopIn 220ms cubic-bezier(0.2, 0.85, 0.3, 1.05)',
        }}
      >
        {/* Left Crimson & Gold Emblem Seal */}
        <span
          style={{
            width: compact ? 24 : 28,
            height: compact ? 24 : 28,
            borderRadius: '50%',
            background: '#FFF7DF',
            border: '2px solid #2A211C',
            boxShadow: 'inset 0 0 0 1.5px #D99B26',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
          }}
        >
          <RpgPinIcon size={compact ? 14 : 16} />
        </span>

        <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.18, minWidth: 0 }}>
          <span
            style={{
              fontSize: compact ? 12.5 : 14,
              fontWeight: 800,
              color: '#2A211C',
              letterSpacing: '0.015em',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {zone.name_vi}
          </span>
          <span
            style={{
              fontSize: compact ? 10 : 10.5,
              color: '#6A5A4D',
              fontWeight: 700,
              whiteSpace: 'nowrap',
            }}
          >
            {regionLabel} • Lv.{zone.tier_min_level}–{zone.tier_max_level}
          </span>
        </div>

        {/* Subtle Antique-Gold Brass Stud */}
        <span
          aria-hidden="true"
          style={{
            width: 6,
            height: 6,
            borderRadius: 2,
            transform: 'rotate(45deg)',
            background: '#D99B26',
            border: '1.5px solid #2A211C',
            flexShrink: 0,
          }}
        />
      </div>
    </div>
  );
};
