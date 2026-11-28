import React from 'react';
import { TYPE_CHART, type PokemonType } from '@pokemon/game-data';

export interface TypeBadgeProps {
  type: PokemonType;
  size?: 'xs' | 'sm' | 'md';
  showEnglish?: boolean;
  showIcon?: boolean;
  className?: string;
}

const DARK_TEXT_TYPES = new Set<PokemonType>(['electric', 'ice', 'ground', 'fairy', 'normal']);

/** Official Vietnamese Pokémon Portal SVG icon mapping (`/assets/pokemon/types/type1..18.svg`). */
const TYPE_ICON_NUM: Record<PokemonType, number> = {
  normal: 1,
  fire: 2,
  water: 3,
  electric: 4,
  grass: 5,
  ice: 6,
  fighting: 7,
  poison: 8,
  ground: 9,
  flying: 10,
  psychic: 11,
  bug: 12,
  rock: 13,
  ghost: 14,
  dragon: 15,
  dark: 16,
  steel: 17,
  fairy: 18,
};

export const TypeBadge: React.FC<TypeBadgeProps> = ({
  type,
  size = 'sm',
  showEnglish = false,
  showIcon = true,
  className = '',
}) => {
  const info = TYPE_CHART.types[type];
  const bg = info?.color ?? '#64748b';
  const label = showEnglish ? `${info?.name_vi ?? type} (${type.toUpperCase()})` : (info?.name_vi ?? type);
  const darkText = DARK_TEXT_TYPES.has(type);
  const iconNum = TYPE_ICON_NUM[type] ?? 1;
  const iconPx = size === 'xs' ? 11 : size === 'md' ? 15 : 13;

  const sizeStyle: React.CSSProperties =
    size === 'xs'
      ? { fontSize: 10, padding: '1px 5px 1px 4px', borderWidth: 1, gap: 3 }
      : size === 'md'
        ? { fontSize: 12, padding: '3px 9px 3px 6px', gap: 5 }
        : { fontSize: 11, padding: '2px 7px 2px 5px', gap: 4 };

  return (
    <span
      className={`px-badge ${className}`}
      style={{
        backgroundColor: bg,
        color: darkText ? '#0b1120' : '#ffffff',
        textShadow: darkText ? '0 1px 0 rgba(255,255,255,0.45)' : '0 1px 1px rgba(0,0,0,0.75)',
        ...sizeStyle,
      }}
      title={`${info?.name_vi ?? type} (${type})`}
    >
      {showIcon && (
        <img
          src={`/assets/pokemon/types/type${iconNum}.svg`}
          alt=""
          aria-hidden="true"
          width={iconPx}
          height={iconPx}
          style={{
            width: iconPx,
            height: iconPx,
            flexShrink: 0,
            borderRadius: '50%',
            boxShadow: '0 1px 2px rgba(0,0,0,0.35)',
          }}
        />
      )}
      <span>{label}</span>
    </span>
  );
};

export interface EffectivenessBadgeProps {
  effectiveness: number;
  compact?: boolean;
  className?: string;
}

export const EffectivenessBadge: React.FC<EffectivenessBadgeProps> = ({
  effectiveness,
  compact = false,
  className = '',
}) => {
  if (effectiveness === 1) return null;

  let text = '';
  let bg = '#334155';
  let border = '#64748b';
  let color = '#f8fafc';

  if (effectiveness === 0) {
    text = compact ? '0×' : '0× MIỄN';
    bg = '#1e293b';
    border = '#94a3b8';
    color = '#cbd5e1';
  } else if (effectiveness >= 4) {
    text = compact ? '4×' : '4× SIÊU KHẮC';
    bg = '#b91c1c';
    border = '#fbbf24';
    color = '#fef08a';
  } else if (effectiveness >= 2) {
    text = compact ? '2×' : '2× KHẮC';
    bg = '#059669';
    border = '#6ee7b7';
    color = '#ecfdf5';
  } else if (effectiveness <= 0.25) {
    text = compact ? '0.25×' : '0.25× KHÁNG KÉP';
    bg = '#3b0764';
    border = '#c084fc';
    color = '#f3e8ff';
  } else if (effectiveness < 1) {
    text = compact ? '0.5×' : '0.5× KHÁNG';
    bg = '#7c2d12';
    border = '#fb923c';
    color = '#ffedd5';
  }

  return (
    <span
      className={`px-badge ${className}`}
      style={{
        backgroundColor: bg,
        borderColor: border,
        color,
        fontSize: compact ? 10 : 11,
        fontWeight: 800,
      }}
    >
      {text}
    </span>
  );
};
