import React from 'react';
import { TMS_LIST } from '@pokemon/game-data';
import {
  ITEM_ATLAS_COLS,
  ITEM_ATLAS_COORDS,
  ITEM_ATLAS_ROWS,
} from '../data/itemIconAtlas';

export interface RpgIconProps {
  size?: number;
  className?: string;
  title?: string;
  style?: React.CSSProperties;
}

const TM_TYPE_BY_CODE: Record<string, string> = Object.fromEntries(
  TMS_LIST.map((tm) => [tm.code.toUpperCase(), tm.type.toLowerCase()]),
);

function renderAtlasSprite(
  atlasKey: string,
  size: number,
  className?: string,
  title?: string,
  style?: React.CSSProperties,
): React.ReactElement | null {
  const coords = ITEM_ATLAS_COORDS[atlasKey];
  if (!coords) return null;
  const [col, row] = coords;
  const posX = ITEM_ATLAS_COLS > 1 ? `${(col / (ITEM_ATLAS_COLS - 1)) * 100}%` : '0%';
  const posY = ITEM_ATLAS_ROWS > 1 ? `${(row / (ITEM_ATLAS_ROWS - 1)) * 100}%` : '0%';
  return (
    <span
      className={className ? `rpg-icon rpg-item-sprite ${className}` : 'rpg-icon rpg-item-sprite'}
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      title={title}
      style={{
        display: 'inline-block',
        width: size,
        height: size,
        flexShrink: 0,
        verticalAlign: 'middle',
        backgroundImage: "url('./assets/items/items_atlas.png')",
        backgroundRepeat: 'no-repeat',
        backgroundSize: `${ITEM_ATLAS_COLS * 100}% ${ITEM_ATLAS_ROWS * 100}%`,
        backgroundPosition: `${posX} ${posY}`,
        ...style,
      }}
    />
  );
}

const INK = '#2A211C';
const PAPER = '#FAF6EC';

function svgProps(
  size: number,
  className?: string,
  title?: string,
  style?: React.CSSProperties,
): React.SVGProps<SVGSVGElement> {
  return {
    width: size,
    height: size,
    viewBox: '0 0 32 32',
    fill: 'none',
    xmlns: 'http://www.w3.org/2000/svg',
    className: className ? `rpg-icon ${className}` : 'rpg-icon',
    style: { display: 'inline-block', verticalAlign: 'middle', flexShrink: 0, ...style },
    role: title ? 'img' : undefined,
    'aria-label': title,
    'aria-hidden': title ? undefined : true,
  };
}

/* ============================================================================
 * 1. POKÉ BALLS (All 16+ Iconic Canonical Variants)
 * ============================================================================ */

export interface RpgBallIconProps extends RpgIconProps {
  ballId?: string;
}

interface BallPalette {
  top: string;
  bottom: string;
  band: string;
  buttonFill: string;
  buttonRing: string;
  pattern?:
    | 'great'
    | 'ultra'
    | 'master'
    | 'premier'
    | 'dusk'
    | 'quick'
    | 'timer'
    | 'net'
    | 'dive'
    | 'nest'
    | 'luxury'
    | 'heal'
    | 'repeat'
    | 'level'
    | 'heavy'
    | 'safari';
}

const BALL_PALETTES: Record<string, BallPalette> = {
  'poke-ball': {
    top: '#D93838',
    bottom: PAPER,
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
  },
  'great-ball': {
    top: '#2D74C4',
    bottom: PAPER,
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'great',
  },
  'ultra-ball': {
    top: '#3B373B',
    bottom: PAPER,
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'ultra',
  },
  'master-ball': {
    top: '#7B42A8',
    bottom: PAPER,
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'master',
  },
  'premier-ball': {
    top: '#F7F3EA',
    bottom: '#F7F3EA',
    band: '#D93838',
    buttonFill: '#FFFDF7',
    buttonRing: '#D93838',
    pattern: 'premier',
  },
  'dusk-ball': {
    top: '#266E47',
    bottom: '#2C3330',
    band: '#D96B27',
    buttonFill: '#F2B830',
    buttonRing: '#2A211C',
    pattern: 'dusk',
  },
  'quick-ball': {
    top: '#2C8FD6',
    bottom: '#2C8FD6',
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'quick',
  },
  'timer-ball': {
    top: '#F5EFE1',
    bottom: '#F5EFE1',
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#D93838',
    pattern: 'timer',
  },
  'net-ball': {
    top: '#2896A8',
    bottom: PAPER,
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'net',
  },
  'dive-ball': {
    top: '#247BC4',
    bottom: '#DDEFF9',
    band: '#1D4F85',
    buttonFill: '#FFFDF7',
    buttonRing: '#1D4F85',
    pattern: 'dive',
  },
  'nest-ball': {
    top: '#4DA649',
    bottom: PAPER,
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'nest',
  },
  'luxury-ball': {
    top: '#322D30',
    bottom: '#322D30',
    band: '#D93838',
    buttonFill: '#F2C230',
    buttonRing: '#D93838',
    pattern: 'luxury',
  },
  'heal-ball': {
    top: '#E57EB0',
    bottom: '#F6CFE0',
    band: '#63BCE5',
    buttonFill: '#FFFDF7',
    buttonRing: '#E5B23A',
    pattern: 'heal',
  },
  'repeat-ball': {
    top: '#D94932',
    bottom: PAPER,
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'repeat',
  },
  'level-ball': {
    top: '#3C3A40',
    bottom: '#F4DFB0',
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'level',
  },
  'heavy-ball': {
    top: '#607387',
    bottom: '#D7E0E8',
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'heavy',
  },
  'safari-ball': {
    top: '#5E8C44',
    bottom: PAPER,
    band: '#2A211C',
    buttonFill: '#FFFDF7',
    buttonRing: '#2A211C',
    pattern: 'safari',
  },
};

export const RpgBallIcon: React.FC<RpgBallIconProps> = ({
  ballId = 'poke-ball',
  size = 24,
  className,
  title,
  style,
}) => {
  const key = ballId.toLowerCase().replace(/_/g, '-');
  const p = BALL_PALETTES[key] ?? BALL_PALETTES['poke-ball']!;

  return (
    <svg {...svgProps(size, className, title, style)}>
      {/* Top Hemisphere */}
      <path d="M4 16 A12 12 0 0 1 28 16 Z" fill={p.top} />
      {/* Bottom Hemisphere */}
      <path d="M4 16 A12 12 0 0 0 28 16 Z" fill={p.bottom} />

      {/* Subtle Bottom Matte Crescent Shading */}
      <path d="M5.2 19 A12 12 0 0 0 26.8 19 A11.5 11.5 0 0 1 5.2 19 Z" fill="rgba(42,33,28,0.14)" />

      {/* Variant-Specific Markings */}
      {p.pattern === 'great' && (
        <>
          <path d="M6.5 11.5 L11.5 7.5 L13.5 9.8 L8.4 13.6 Z" fill="#D93838" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M25.5 11.5 L20.5 7.5 L18.5 9.8 L23.6 13.6 Z" fill="#D93838" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
        </>
      )}

      {p.pattern === 'ultra' && (
        <>
          <path d="M9.5 6.2 L12.5 5.2 L12.5 15 L9.5 15 Z" fill="#F2C230" />
          <path d="M19.5 5.2 L22.5 6.2 L22.5 15 L19.5 15 Z" fill="#F2C230" />
          <rect x="11.5" y="7.5" width="9" height="3" fill="#F2C230" />
        </>
      )}

      {p.pattern === 'master' && (
        <>
          <ellipse cx="9.2" cy="10.2" rx="3" ry="2.2" transform="rotate(-32 9.2 10.2)" fill="#E35DA3" stroke={INK} strokeWidth="1.1" />
          <ellipse cx="22.8" cy="10.2" rx="3" ry="2.2" transform="rotate(32 22.8 10.2)" fill="#E35DA3" stroke={INK} strokeWidth="1.1" />
          <path d="M13 12.2 V7.6 L16 10.5 L19 7.6 V12.2" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}

      {p.pattern === 'dusk' && (
        <>
          <path d="M6.5 10.5 C10 8.5 13 9.5 13.5 14" stroke="#183D29" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M25.5 10.5 C22 8.5 19 9.5 18.5 14" stroke="#183D29" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="16" cy="8.5" r="2.1" fill="#183D29" />
        </>
      )}

      {p.pattern === 'quick' && (
        <>
          <path d="M7.5 7.5 L24.5 24.5" stroke="#F2C938" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M24.5 7.5 L7.5 24.5" stroke="#F2C938" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M12.5 5.2 L16 11 L19.5 5.2" fill="#F2C938" />
        </>
      )}

      {p.pattern === 'timer' && (
        <>
          <path d="M13.5 4.2 L18.5 4.2 L17.6 12.2 L14.4 12.2 Z" fill="#D93838" />
          <rect x="6" y="10.5" width="3.5" height="2.4" rx="1" fill="#3B373B" />
          <rect x="22.5" y="10.5" width="3.5" height="2.4" rx="1" fill="#3B373B" />
        </>
      )}

      {p.pattern === 'net' && (
        <>
          <path d="M8.5 8 L14 14.5 M13.5 5 L20.5 14.5 M23.5 8 L18 14.5 M18.5 5 L11.5 14.5" stroke="#23373D" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}

      {p.pattern === 'dive' && (
        <>
          <path d="M5.2 13.2 Q10.5 9.5 16 13.2 T26.8 13.2" stroke="#7CC8F2" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      )}

      {p.pattern === 'nest' && (
        <>
          <path d="M7 11.5 Q16 5.5 25 11.5" stroke="#E5C050" strokeWidth="2.6" strokeLinecap="round" fill="none" />
          <path d="M9.5 8 Q16 4.6 22.5 8" stroke="#D9A836" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </>
      )}

      {p.pattern === 'luxury' && (
        <>
          <path d="M5.2 13.4 H26.8" stroke="#E5B339" strokeWidth="1.5" />
          <path d="M5.2 18.6 H26.8" stroke="#E5B339" strokeWidth="1.5" />
          <circle cx="16" cy="8.5" r="2.2" fill="#D93838" stroke="#E5B339" strokeWidth="1.2" />
        </>
      )}

      {p.pattern === 'heal' && (
        <>
          <path d="M13 4.6 H19 L18 13 H14 Z" fill="#63BCE5" />
          <path d="M7.5 10.5 L11.2 13" stroke="#E8B938" strokeWidth="2" strokeLinecap="round" />
          <path d="M24.5 10.5 L20.8 13" stroke="#E8B938" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {p.pattern === 'repeat' && (
        <>
          <circle cx="16" cy="10" r="4.2" stroke="#F2C938" strokeWidth="2" fill="none" />
          <circle cx="16" cy="10" r="1.6" fill="#2A211C" />
        </>
      )}

      {p.pattern === 'level' && (
        <>
          <path d="M11 6.5 L16 12.2 L21 6.5" stroke="#D93838" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M6.5 12.4 H12 M20 12.4 H25.5" stroke="#F2C230" strokeWidth="2.2" strokeLinecap="round" />
        </>
      )}

      {p.pattern === 'heavy' && (
        <>
          <circle cx="16" cy="8.2" r="2.2" fill="#2D74C4" stroke={INK} strokeWidth="1.1" />
          <circle cx="9.6" cy="11.2" r="1.8" fill="#2D74C4" stroke={INK} strokeWidth="1.1" />
          <circle cx="22.4" cy="11.2" r="1.8" fill="#2D74C4" stroke={INK} strokeWidth="1.1" />
        </>
      )}

      {p.pattern === 'safari' && (
        <>
          <ellipse cx="11" cy="9.5" rx="3" ry="2.2" fill="#9BB55A" />
          <ellipse cx="20.5" cy="8.5" rx="2.8" ry="1.9" fill="#3D632C" />
          <ellipse cx="16.5" cy="12" rx="2.5" ry="1.6" fill="#B6985C" />
        </>
      )}

      {/* Center Seam Band */}
      <line x1="4" y1="16" x2="28" y2="16" stroke={p.band} strokeWidth="2.8" />
      {p.pattern === 'premier' && (
        <line x1="4.5" y1="16" x2="27.5" y2="16" stroke="#D93838" strokeWidth="2.4" />
      )}

      {/* Specular Highlight */}
      <ellipse cx="10.8" cy="9.2" rx="2.6" ry="1.4" transform="rotate(-32 10.8 9.2)" fill="rgba(255,253,247,0.58)" />

      {/* Outer Ink Contour */}
      <circle cx="16" cy="16" r="12" stroke={INK} strokeWidth="2.1" />

      {/* Center Capture Button */}
      <circle cx="16" cy="16" r="4.1" fill={p.buttonFill} stroke={p.buttonRing} strokeWidth="2" />
      <circle cx="16" cy="16" r="1.6" fill={p.buttonRing} />
    </svg>
  );
};

/* ============================================================================
 * 2. POTIONS, REVIVES & APOTHECARY MEDICINE
 * ============================================================================ */

export interface RpgPotionIconProps extends RpgIconProps {
  itemId?: string;
}

export const RpgPotionIcon: React.FC<RpgPotionIconProps> = ({
  itemId = 'potion',
  size = 24,
  className,
  title,
  style,
}) => {
  const id = itemId.toLowerCase().replace(/_/g, '-');

  // Revive / Max Revive — Golden Star Crystal
  if (id.includes('revive')) {
    const isMax = id.includes('max');
    return (
      <svg {...svgProps(size, className, title, style)}>
        {isMax ? (
          <>
            <path
              d="M16 3 L19.2 10.8 L27.5 11.4 L21 16.6 L23.1 24.8 L16 20.2 L8.9 24.8 L11 16.6 L4.5 11.4 L12.8 10.8 Z"
              fill="#F2C230"
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="M16 7.5 L18 12.6 L23 13 L19 16.2 L20.2 21 L16 18.2 L11.8 21 L13 16.2 L9 13 L14 12.6 Z" fill="#FFF3B8" />
            <circle cx="16" cy="15" r="2.2" fill="#E38B1F" />
          </>
        ) : (
          <>
            <polygon
              points="16,4 25,16 16,28 7,16"
              fill="#F2C230"
              stroke={INK}
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <polygon points="16,4 25,16 16,16" fill="#FCE07A" />
            <polygon points="16,16 25,16 16,28" fill="#D99B26" />
            <polygon points="16,9 20,16 16,23 12,16" fill="#FFF8D6" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
          </>
        )}
      </svg>
    );
  }

  // Apothecary Status Cure Flasks & Ether/Elixir
  const flaskColors: Record<string, { liquid: string; cap: string; accent: string }> = {
    antidote: { liquid: '#9A5AC2', cap: '#D99B26', accent: '#E0C2F5' },
    'paralyze-heal': { liquid: '#E8B828', cap: '#4B5B6E', accent: '#FFF2B2' },
    'burn-heal': { liquid: '#35A393', cap: '#C23B3B', accent: '#BCECE4' },
    'ice-heal': { liquid: '#5CBCE6', cap: '#2364AA', accent: '#D8F3FF' },
    awakening: { liquid: '#4684DB', cap: '#E8B828', accent: '#C6DFFF' },
    'full-heal': { liquid: '#F0C238', cap: '#2C8C5B', accent: '#FFF6CC' },
    ether: { liquid: '#B852A8', cap: '#7E8E9E', accent: '#F2C2EA' },
    'max-elixir': { liquid: '#3D9C78', cap: '#E3A92B', accent: '#B8F0D8' },
  };

  if (flaskColors[id]) {
    const f = flaskColors[id]!;
    return (
      <svg {...svgProps(size, className, title, style)}>
        {/* Cork / Cap */}
        <rect x="12.5" y="4" width="7" height="4.5" rx="1.2" fill={f.cap} stroke={INK} strokeWidth="1.9" />
        {/* Bottle Neck */}
        <rect x="13.5" y="8.5" width="5" height="3.5" fill={PAPER} stroke={INK} strokeWidth="1.8" />
        {/* Rounded Apothecary Flask Body */}
        <path
          d="M11 12 H21 L24.5 17.5 C25.6 19.3 25.5 22.8 23.8 25 C22.4 26.8 20.1 27.5 16 27.5 C11.9 27.5 9.6 26.8 8.2 25 C6.5 22.8 6.4 19.3 7.5 17.5 Z"
          fill={PAPER}
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        {/* Elixir Fill */}
        <path
          d="M8.6 18.2 H23.4 C24.3 20 24.1 22.8 22.8 24.4 C21.6 25.8 19.6 26.4 16 26.4 C12.4 26.4 10.4 25.8 9.2 24.4 C7.9 22.8 7.7 20 8.6 18.2 Z"
          fill={f.liquid}
        />
        {/* Highlight Bubble */}
        <circle cx="12" cy="21" r="1.5" fill={f.accent} />
        <path d="M10.8 15.2 L12.2 13.5" stroke={INK} strokeWidth="1.4" strokeLinecap="round" opacity="0.35" />
        {/* Full Heal Cross */}
        {id === 'full-heal' && (
          <path d="M16 19.5 V24.5 M13.5 22 H18.5" stroke="#FFFDF7" strokeWidth="1.8" strokeLinecap="round" />
        )}
      </svg>
    );
  }

  // Iconic Pokémon Spray-Bottle Potions
  const sprayMap: Record<string, { body: string; nozzle: string; label: string; stripe: string }> = {
    potion: { body: '#8D58C4', nozzle: '#C49EE8', label: '#FFFDF7', stripe: '#F2C230' },
    'super-potion': { body: '#E36B42', nozzle: '#F7A98B', label: '#FFFDF7', stripe: '#2D74C4' },
    'hyper-potion': { body: '#D94B8E', nozzle: '#F59CC4', label: '#FFFDF7', stripe: '#F2C230' },
    'max-potion': { body: '#2B6EC2', nozzle: '#7DB3F0', label: '#FFFDF7', stripe: '#E8B838' },
    'full-restore': { body: '#2A9466', nozzle: '#F0C238', label: '#FFFDF7', stripe: '#D93838' },
  };
  const sp = sprayMap[id] ?? sprayMap.potion!;

  return (
    <svg {...svgProps(size, className, title, style)}>
      {/* Spray Trigger & Nozzle */}
      <path
        d="M11 6 H19.5 C21 6 22 7 22 8.5 V10 H12 V8.5 L8 8.5 V6.5 Z"
        fill={sp.nozzle}
        stroke={INK}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path d="M10.5 9.5 L8.5 13.5" stroke={INK} strokeWidth="2" strokeLinecap="round" />
      {/* Collar */}
      <rect x="13" y="10" width="7.5" height="3.2" rx="1" fill="#E8DAC0" stroke={INK} strokeWidth="1.8" />
      {/* Spray Bottle Body */}
      <path
        d="M11.5 13.2 H21.5 C23.8 13.2 25 15.2 25 18 V24.5 C25 26.4 23.4 27.6 21.4 27.6 H11.6 C9.6 27.6 8 26.4 8 24.5 V18 C8 15.2 9.2 13.2 11.5 13.2 Z"
        fill={sp.body}
        stroke={INK}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      {/* Bottle Label */}
      <rect x="10.2" y="17.2" width="12.6" height="6.8" rx="1.4" fill={sp.label} stroke={INK} strokeWidth="1.4" />
      <rect x="10.8" y="19.8" width="11.4" height="2" fill={sp.stripe} />
      {/* Gloss */}
      <line x1="10.5" y1="15.2" x2="13.5" y2="15.2" stroke="rgba(255,253,247,0.65)" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
};

/* ============================================================================
 * 3. SPECIALIZED ITEM SUB-ICONS (TM, Scroll, Relic, Stone, Cosmetic, Key)
 * ============================================================================ */

const ELEMENT_COLORS: Record<string, string> = {
  NOR: '#C9B896',
  FIR: '#D95338',
  WAT: '#2E7AC4',
  GRA: '#3F9C52',
  ELE: '#E5B82A',
  ICE: '#5CC0E0',
  FIG: '#B84A32',
  POI: '#8F48B0',
  GRO: '#C4924A',
  FLY: '#689CE0',
  PSY: '#DC588C',
  BUG: '#82A636',
  ROC: '#A88A52',
  GHO: '#634E9E',
  DRA: '#535AC4',
  DAR: '#54474A',
  STE: '#8094A8',
  FAI: '#E384B6',
};

const STONE_COLORS: Record<string, { main: string; light: string; deep: string }> = {
  'fire-stone': { main: '#E0532C', light: '#F7A84A', deep: '#9E2B16' },
  'water-stone': { main: '#2B7CC4', light: '#8AD0F5', deep: '#1B4B80' },
  'thunder-stone': { main: '#E8BC26', light: '#FFF08A', deep: '#3E5E3C' },
  'leaf-stone': { main: '#3D9C52', light: '#A2E07E', deep: '#246635' },
  'moon-stone': { main: '#6E7EA8', light: '#C8D6F0', deep: '#3C4766' },
  'sun-stone': { main: '#E86A32', light: '#FFC266', deep: '#A63A18' },
  'ice-stone': { main: '#58C4E6', light: '#D6F6FF', deep: '#2B7A9E' },
  'dusk-stone': { main: '#6B429E', light: '#B58CE0', deep: '#3A1F5E' },
  'shiny-stone': { main: '#F0D058', light: '#FFFDF0', deep: '#C29628' },
};

export const RpgDiscIcon: React.FC<RpgIconProps & { color?: string }> = ({
  size = 24,
  color = '#3282C4',
  className,
  title,
  style,
}) => (
  <svg {...svgProps(size, className, title, style)}>
    <circle cx="16" cy="16" r="11.5" fill={color} stroke={INK} strokeWidth="2.1" />
    <path d="M16 4.5 A11.5 11.5 0 0 1 27.5 16 L16 16 Z" fill="rgba(255,253,247,0.28)" />
    <path d="M4.5 16 A11.5 11.5 0 0 0 16 27.5 L16 16 Z" fill="rgba(42,33,28,0.16)" />
    <circle cx="16" cy="16" r="5" fill="#EDE4D2" stroke={INK} strokeWidth="1.6" />
    <circle cx="16" cy="16" r="2.2" fill="#2A211C" />
  </svg>
);

export const RpgScrollIcon: React.FC<RpgIconProps> = ({ size = 24, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M7 7 C7 5.3 8.3 4 10 4 H24 C25.7 4 27 5.3 27 7 V22 C27 23.7 25.7 25 24 25 H10"
      fill="#F5E8C8"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M7 7 V24.5 C7 26.2 8.3 27.5 10 27.5 H22.5 C24 27.5 25 26.4 25 25"
      fill="#EAD5A8"
      stroke={INK}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <rect x="5" y="21" width="18" height="6.5" rx="3" fill="#FAF0D8" stroke={INK} strokeWidth="2" />
    <line x1="11" y1="10" x2="22" y2="10" stroke="#6A5A4D" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="11" y1="14" x2="22" y2="14" stroke="#6A5A4D" strokeWidth="1.8" strokeLinecap="round" />
    <line x1="11" y1="18" x2="18" y2="18" stroke="#C23B3B" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const RpgGemIcon: React.FC<RpgIconProps & { main?: string; light?: string; deep?: string }> = ({
  size = 24,
  main = '#E0532C',
  light = '#F7A84A',
  deep = '#9E2B16',
  className,
  title,
  style,
}) => (
  <svg {...svgProps(size, className, title, style)}>
    <polygon points="16,3.5 25.5,11 22,27.5 10,27.5 6.5,11" fill={main} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <polygon points="16,3.5 25.5,11 16,13.5 6.5,11" fill={light} stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    <polygon points="16,13.5 25.5,11 22,27.5 16,27.5" fill={deep} opacity="0.55" />
    <polygon points="16,9 20,14.5 16,22.5 12,14.5" fill="#FFFDF7" opacity="0.55" />
    <polygon points="16,3.5 25.5,11 22,27.5 10,27.5 6.5,11" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

export interface RpgItemIconProps extends RpgIconProps {
  itemId: string;
  category?: string;
}

export const RpgItemIcon: React.FC<RpgItemIconProps> = ({
  itemId,
  category,
  size = 24,
  className,
  title,
  style,
}) => {
  const id = (itemId || '').trim();
  const low = id.toLowerCase().replace(/_/g, '-');
  const cat = (category || '').toLowerCase();

  // 0. Retina HD-2D Sprite Atlas fast path (100% coverage for Shop, Bag & Gear)
  let atlasKey = '';
  if (ITEM_ATLAS_COORDS[id]) {
    atlasKey = id;
  } else if (ITEM_ATLAS_COORDS[low]) {
    atlasKey = low;
  } else if (cat === 'tm' || /^tm\d+/i.test(id)) {
    const tmType = TM_TYPE_BY_CODE[id.toUpperCase()] ?? 'normal';
    atlasKey = `tm_type_${tmType}`;
  } else if (cat === 'tutor' || /^tut|^mt-|^scroll/i.test(id)) {
    atlasKey = 'tutor-scroll';
  } else if (cat === 'badge' || low === 'badge') {
    atlasKey = 'ui-badge';
  }
  if (atlasKey) {
    const sprite = renderAtlasSprite(atlasKey, size, className, title, style);
    if (sprite) return sprite;
  }

  // 1. Poké Balls
  if (cat === 'ball' || cat === 'pokeball' || low.endsWith('-ball') || low === 'pokeball') {
    return <RpgBallIcon ballId={low} size={size} className={className} title={title} style={style} />;
  }

  // 2. Medicine / Potions / Revives / Status Heals
  if (
    cat === 'medicine' ||
    cat === 'heal' ||
    low.includes('potion') ||
    low.includes('restore') ||
    low.includes('revive') ||
    low.includes('antidote') ||
    low.includes('heal') ||
    low.includes('awakening') ||
    low.includes('ether') ||
    low.includes('elixir')
  ) {
    return <RpgPotionIcon itemId={low} size={size} className={className} title={title} style={style} />;
  }

  // 3. TMs (Technical Machines)
  if (cat === 'tm' || /^tm\d+/i.test(id)) {
    const num = parseInt(id.replace(/\D/g, ''), 10) || 1;
    const palette = ['#2D74C4', '#D95338', '#3F9C52', '#E5B82A', '#8F48B0', '#2B96A8'];
    const discColor = palette[num % palette.length]!;
    return <RpgDiscIcon size={size} color={discColor} className={className} title={title} style={style} />;
  }

  // 4. Move Tutor Scrolls
  if (cat === 'tutor' || /^tut|^mt-|^scroll/i.test(id)) {
    return <RpgScrollIcon size={size} className={className} title={title} style={style} />;
  }

  // 5. Battle Relics (RLC-*) — Engraved Antique Octagonal Medallion
  if (cat === 'relic' || /^rlc-/i.test(id)) {
    const code = id.split('-')[1]?.toUpperCase() ?? 'NOR';
    const gemColor = ELEMENT_COLORS[code] ?? '#D99B26';
    return (
      <svg {...svgProps(size, className, title, style)}>
        <polygon
          points="11,4 21,4 28,11 28,21 21,28 11,28 4,21 4,11"
          fill="#D9A84E"
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <polygon
          points="12.2,7 19.8,7 25,12.2 25,19.8 19.8,25 12.2,25 7,19.8 7,12.2"
          fill="#FAF0D8"
          stroke={INK}
          strokeWidth="1.4"
        />
        <polygon points="16,9.2 21.8,16 16,22.8 10.2,16" fill={gemColor} stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="14.5" cy="14" r="1.3" fill="rgba(255,253,247,0.75)" />
      </svg>
    );
  }

  // 6. Cosmetics (COS-*) — Stitched Ribbon & Mini Crown
  if (cat === 'cosmetic' || /^cos-/i.test(id)) {
    const code = id.split('-')[1]?.toUpperCase() ?? 'FAI';
    const tint = ELEMENT_COLORS[code] ?? '#E36B9B';
    return (
      <svg {...svgProps(size, className, title, style)}>
        {/* Crown / Ribbon Crest */}
        <path
          d="M5 20 L7.5 10 L12.5 14.5 L16 7.5 L19.5 14.5 L24.5 10 L27 20 Z"
          fill="#F0C238"
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <rect x="6" y="20" width="20" height="5" rx="1.5" fill={tint} stroke={INK} strokeWidth="2" />
        <circle cx="16" cy="22.5" r="1.4" fill="#FFFDF7" />
        <circle cx="16" cy="14.5" r="1.6" fill={tint} stroke={INK} strokeWidth="1" />
      </svg>
    );
  }

  // 7. Linking Cord (Retro Game Link Cable!)
  if (low === 'linking-cord') {
    return (
      <svg {...svgProps(size, className, title, style)}>
        <path
          d="M9 11 C9 21 23 11 23 21"
          stroke="#4E5B6B"
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <path
          d="M9 11 C9 21 23 11 23 21"
          stroke="#899BAD"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <rect x="5.5" y="4.5" width="7" height="7" rx="1.5" fill="#D99B26" stroke={INK} strokeWidth="1.9" />
        <rect x="19.5" y="20.5" width="7" height="7" rx="1.5" fill="#2364AA" stroke={INK} strokeWidth="1.9" />
        <line x1="8" y1="7" x2="10" y2="7" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        <line x1="22" y1="24" x2="24" y2="24" stroke="#FFFDF7" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  // 8. Evolution Stones & Evo Artifacts
  if (cat === 'stone' || low.endsWith('-stone') || STONE_COLORS[low]) {
    const st = STONE_COLORS[low] ?? { main: '#5E88A8', light: '#B8D4E8', deep: '#35546E' };
    return (
      <RpgGemIcon
        size={size}
        main={st.main}
        light={st.light}
        deep={st.deep}
        className={className}
        title={title}
        style={style}
      />
    );
  }

  // 9. Rare Candy (Iconic Wrapped Candy)
  if (low === 'rare-candy') {
    return (
      <svg {...svgProps(size, className, title, style)}>
        <polygon points="4,10 10,14 10,18 4,22" fill="#4698DC" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <polygon points="28,10 22,14 22,18 28,22" fill="#4698DC" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
        <ellipse cx="16" cy="16" rx="7.5" ry="6.5" fill="#5CB4F2" stroke={INK} strokeWidth="2" />
        <ellipse cx="14" cy="13.8" rx="2.6" ry="1.4" transform="rotate(-20 14 13.8)" fill="#E3F5FF" />
      </svg>
    );
  }

  // 10. Bottle Caps & Ability Capsules & Nature Mint (Lab Materials)
  if (low.includes('bottle-cap')) {
    const isGold = low.includes('gold');
    return (
      <svg {...svgProps(size, className, title, style)}>
        <circle cx="16" cy="16" r="11" fill={isGold ? '#EBB930' : '#B5C2CE'} stroke={INK} strokeWidth="2" strokeDasharray="3.5 1.5" />
        <circle cx="16" cy="16" r="8.2" fill={isGold ? '#F7D868' : '#DEE6EE'} stroke={INK} strokeWidth="1.8" />
        <circle cx="16" cy="16" r="4" fill={isGold ? '#C98A1B' : '#7E8E9E'} />
      </svg>
    );
  }

  if (low.includes('ability-')) {
    const isPatch = low.includes('patch');
    return (
      <svg {...svgProps(size, className, title, style)}>
        <rect x="6" y="10" width="20" height="12" rx="6" fill={isPatch ? '#D99B26' : '#D9483B'} stroke={INK} strokeWidth="2" />
        <path d="M16 10 H20 A6 6 0 0 1 20 22 H16 Z" fill={isPatch ? '#6B42A8' : '#2D74C4'} />
        <line x1="16" y1="10" x2="16" y2="22" stroke={INK} strokeWidth="1.8" />
        <rect x="6" y="10" width="20" height="12" rx="6" fill="none" stroke={INK} strokeWidth="2" />
        <line x1="10" y1="13.2" x2="13.5" y2="13.2" stroke="#FFFDF7" strokeWidth="1.6" strokeLinecap="round" opacity="0.8" />
      </svg>
    );
  }

  if (low.includes('mint') || low.includes('berry')) {
    const isBerry = low.includes('berry');
    return (
      <svg {...svgProps(size, className, title, style)}>
        <path d="M16 7 C18 4 22 4 23 6 C21 8.5 18 9 16 8.5 Z" fill="#469E4E" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <path d="M16 7 C14 4 10 4 9 6 C11 8.5 14 9 16 8.5 Z" fill="#63B85A" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="16" cy="18.5" r="8.5" fill={isBerry ? '#E5A82C' : '#3EA36B'} stroke={INK} strokeWidth="2" />
        <ellipse cx="13" cy="15.5" rx="2.2" ry="1.4" transform="rotate(-25 13 15.5)" fill="rgba(255,253,247,0.65)" />
      </svg>
    );
  }

  // 11. Held Battle Gear (Choice Band/Specs/Scarf, Leftovers, Focus Sash, etc.)
  if (
    cat === 'held' ||
    low.startsWith('choice-') ||
    low.includes('orb') ||
    low.includes('sash') ||
    low.includes('vest') ||
    low.includes('helmet') ||
    low.includes('leftovers') ||
    low.includes('belt') ||
    low.includes('eviolite') ||
    low.includes('policy') ||
    low.includes('clay') ||
    low.includes('lens') ||
    low.includes('club')
  ) {
    return (
      <svg {...svgProps(size, className, title, style)}>
        <path
          d="M16 4 L26 8.5 V16.5 C26 22.5 21.5 26.2 16 28 C10.5 26.2 6 22.5 6 16.5 V8.5 Z"
          fill="#E2A936"
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path
          d="M16 7.5 L22.5 10.5 V16 C22.5 20.2 19.6 22.9 16 24.4 C12.4 22.9 9.5 20.2 9.5 16 V10.5 Z"
          fill="#C23B3B"
          stroke={INK}
          strokeWidth="1.4"
        />
        <polygon points="16,11 18.2,15.2 16,19.4 13.8,15.2" fill="#FFFDF7" />
      </svg>
    );
  }

  // 12. Outfits / Badges / BFS Rewards
  if (cat === 'outfit' || low.startsWith('outfit-')) {
    return (
      <svg {...svgProps(size, className, title, style)}>
        <path
          d="M10 6 L13 8.5 H19 L22 6 L27 10.5 L24 15.5 L22 14 V26.5 H10 V14 L8 15.5 L5 10.5 Z"
          fill="#C23B3B"
          stroke={INK}
          strokeWidth="2"
          strokeLinejoin="round"
        />
        <path d="M13 8.5 L16 12.5 L19 8.5" fill="#FAF4E4" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="16" y1="12.5" x2="16" y2="26.5" stroke="#E5B83B" strokeWidth="1.8" />
      </svg>
    );
  }

  if (cat === 'bfs' || /^bfs-/i.test(id)) {
    return <RpgCompassIcon size={size} className={className} title={title} style={style} />;
  }

  if (cat === 'badge' || low.includes('badge')) {
    return <RpgStarSealIcon size={size} className={className} title={title} style={style} />;
  }

  // 13. Default / Key Item — Antique Golden Adventure Key
  return (
    <svg {...svgProps(size, className, title, style)}>
      <circle cx="11.5" cy="12" r="6.5" fill="#E8B838" stroke={INK} strokeWidth="2" />
      <circle cx="11.5" cy="12" r="2.6" fill={PAPER} stroke={INK} strokeWidth="1.7" />
      <path
        d="M16.5 16.5 L26.5 26.5 L24 28 L21.5 25.5 L19.5 27.2 L17.5 25.2 L19.2 23.2 L14.5 18.5"
        fill="#E8B838"
        stroke={INK}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/* ============================================================================
 * 4. UI EMBLEM ICONS (Handcrafted Nintendo RPG Tactile Emblems)
 * ============================================================================ */

/** Leather Trainer Satchel / Backpack */
export const RpgBagIcon: React.FC<RpgIconProps> = ({ size = 24, className, title, style }) =>
  renderAtlasSprite('ui-bag', size, className, title, style) ?? (
    <svg {...svgProps(size, className, title, style)}>
    {/* Top Handle */}
    <path d="M12 8 V6 C12 4.5 13.2 3.5 15 3.5 H17 C18.8 3.5 20 4.5 20 6 V8" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    {/* Main Satchel Body */}
    <rect x="5" y="8" width="22" height="19.5" rx="4" fill="#C24236" stroke={INK} strokeWidth="2" />
    {/* Front Lower Pocket */}
    <rect x="8.5" y="18.5" width="15" height="6.5" rx="1.8" fill="#FAF4E4" stroke={INK} strokeWidth="1.7" />
    {/* Top Flap */}
    <path d="M5 12 C5 9.5 6.8 8 9 8 H23 C25.2 8 27 9.5 27 12 V15.5 C27 16.8 25.8 17.8 24.4 17.8 H7.6 C6.2 17.8 5 16.8 5 15.5 Z" fill="#D95343" stroke={INK} strokeWidth="2" />
    {/* Brass Buckle Clasp */}
    <rect x="13.5" y="14.5" width="5" height="5.2" rx="1" fill="#E8B838" stroke={INK} strokeWidth="1.7" />
    <circle cx="16" cy="17.1" r="1" fill={INK} />
  </svg>
  );

/** Blue & White Poké Mart Shop Awning */
export const RpgMartIcon: React.FC<RpgIconProps> = ({ size = 24, className, title, style }) =>
  renderAtlasSprite('ui-mart', size, className, title, style) ?? (
    <svg {...svgProps(size, className, title, style)}>
    {/* Shop Base Wall */}
    <rect x="5.5" y="13.5" width="21" height="14" rx="1.5" fill="#FAF4E4" stroke={INK} strokeWidth="2" />
    {/* Counter Window */}
    <rect x="8.5" y="17" width="8.5" height="6" rx="1" fill="#7CC4ED" stroke={INK} strokeWidth="1.6" />
    {/* Door */}
    <rect x="19" y="17.5" width="5" height="10" fill="#2364AA" stroke={INK} strokeWidth="1.6" />
    {/* Striped Cobalt & White Awning */}
    <path d="M3.5 13.5 L6 6 H26 L28.5 13.5 Z" fill="#2364AA" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M10 6 L9 13.5 H13.5 L14 6 Z" fill="#FFFDF7" />
    <path d="M18 6 L18.5 13.5 H23 L22 6 Z" fill="#FFFDF7" />
    <path d="M3.5 13.5 L6 6 H26 L28.5 13.5 Z" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    {/* Awning Scallop Edge */}
    <line x1="4" y1="13.5" x2="28" y2="13.5" stroke={INK} strokeWidth="2" />
  </svg>
  );

/** Forest Leather Adventure Field Journal with Ribbon Bookmark */
export const RpgJournalIcon: React.FC<RpgIconProps> = ({ size = 24, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Bookmark Ribbon Tail */}
    <path d="M19.5 24 V29.5 L21.8 27.6 L24 29.5 V24" fill="#C23B3B" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
    {/* Book Cover */}
    <rect x="6" y="4" width="20" height="22" rx="2.5" fill="#2C6B4E" stroke={INK} strokeWidth="2" />
    {/* Leather Spine */}
    <rect x="6" y="4" width="4.5" height="22" rx="1.5" fill="#1D4B36" stroke={INK} strokeWidth="2" />
    {/* Parchment Title Plaque */}
    <rect x="13" y="8" width="10" height="6.5" rx="1.2" fill="#FAF4E4" stroke={INK} strokeWidth="1.5" />
    <line x1="15" y1="10.5" x2="21" y2="10.5" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
    <line x1="15" y1="12.8" x2="19.5" y2="12.8" stroke="#6A5A4D" strokeWidth="1.3" strokeLinecap="round" />
    {/* Brass Corner Clasp */}
    <rect x="22.5" y="17" width="4.5" height="4" rx="1" fill="#E5B339" stroke={INK} strokeWidth="1.5" />
  </svg>
);

/** Stamped Gold Pokédollar Coin */
export const RpgCoinIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) =>
  renderAtlasSprite('ui-coin', size, className, title, style) ?? (
    <svg {...svgProps(size, className, title, style)}>
      <circle cx="16" cy="16" r="12" fill="#E8B22E" stroke={INK} strokeWidth="2.1" />
      <circle cx="16" cy="16" r="8.8" fill="#F7D35C" stroke="#B37D14" strokeWidth="1.4" />
      {/* Stamped ₽ P-with-double-bar Pokédollar Symbol */}
      <path d="M13 22 V10 H17.5 C19.8 10 21 11.3 21 13.3 C21 15.3 19.8 16.5 17.5 16.5 H13" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="10.8" y1="18.2" x2="19.2" y2="18.2" stroke={INK} strokeWidth="1.8" strokeLinecap="round" />
      <line x1="10.8" y1="15.2" x2="18.5" y2="15.2" stroke={INK} strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );

/** Metallic Battle Point (BP) Ribbon Crest */
export const RpgBpIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) =>
  renderAtlasSprite('ui-bp', size, className, title, style) ?? (
    <svg {...svgProps(size, className, title, style)}>
      {/* Ribbon Tails */}
      <path d="M11 20 L8 28.5 L13.5 26.2 L16 28.5" fill="#C23B3B" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M21 20 L24 28.5 L18.5 26.2 L16 28.5" fill="#9E2B2B" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
      {/* Cobalt Enamel Medallion */}
      <circle cx="16" cy="13.5" r="9.5" fill="#286DB8" stroke={INK} strokeWidth="2" />
      <circle cx="16" cy="13.5" r="6.8" fill="#529BE6" stroke="#E8B838" strokeWidth="1.6" />
      {/* Center Star */}
      <polygon points="16,8.2 17.5,11.6 21.2,11.9 18.4,14.3 19.2,17.8 16,15.9 12.8,17.8 13.6,14.3 10.8,11.9 14.5,11.6" fill="#FFF5C4" stroke={INK} strokeWidth="1.1" strokeLinejoin="round" />
    </svg>
  );

/** Sky-Blue Soaring Pidgeot Wing (Fast Travel / Fly) */
export const RpgFlyWingIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M5 25 C8 14 15 6.5 27.5 5 C26 11.5 23 15.5 19.5 17.5 L24 17.2 C21.5 21 17.5 23 13.5 23.5 L17 24.5 C13.5 26.8 9.2 27.2 5 25 Z"
      fill="#5EB3E6"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M8 23.2 C12.5 16.5 17.5 11.5 25.5 7.2" stroke="#FFFDF7" strokeWidth="2" strokeLinecap="round" />
    <path d="M11.5 22 C14.5 18.2 17.8 15.5 22.2 13.5" stroke="#D9F0FF" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

/** Wax Stamp / Completion Star Seal */
export const RpgStarSealIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) =>
  renderAtlasSprite('ui-raid-seal', size, className, title, style) ?? (
    <svg {...svgProps(size, className, title, style)}>
      <circle cx="16" cy="16" r="11.5" fill="#C23B3B" stroke={INK} strokeWidth="2" />
      <circle cx="16" cy="16" r="8.8" fill="#D95343" stroke="#8C2323" strokeWidth="1.4" strokeDasharray="3 2" />
      <polygon
        points="16,8.5 18.1,13 23,13.6 19.4,17 20.3,21.8 16,19.4 11.7,21.8 12.6,17 9,13.6 13.9,13"
        fill="#F7D35C"
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );

/** PC Storage Link Cartridge / Cabinet Icon */
export const RpgBoxIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <rect x="4.5" y="5" width="23" height="22" rx="3" fill="#D8CEBC" stroke={INK} strokeWidth="2" />
    {/* Retro Monitor / Label Screen */}
    <rect x="8" y="8" width="16" height="9.5" rx="1.5" fill="#5299C9" stroke={INK} strokeWidth="1.7" />
    <path d="M10.5 11.5 H16.5 M10.5 14.5 H14" stroke="#E3F5FF" strokeWidth="1.7" strokeLinecap="round" />
    {/* Disk Slot & LED */}
    <rect x="8.5" y="20.5" width="10" height="3" rx="1" fill="#4B433E" />
    <circle cx="22.5" cy="22" r="1.8" fill="#3BA85C" stroke={INK} strokeWidth="1.2" />
  </svg>
);

/** Emerald Check Seal */
export const RpgCheckSealIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <circle cx="16" cy="16" r="11" fill="#2E8B57" stroke={INK} strokeWidth="2" />
    <path d="M10.5 16.2 L14.4 20 L21.8 12" stroke="#FFFDF7" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Antique Brass Padlock */
export const RpgLockIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path d="M11 14 V10.5 C11 7.5 13.2 5.5 16 5.5 C18.8 5.5 21 7.5 21 10.5 V14" stroke={INK} strokeWidth="2.6" strokeLinecap="round" />
    <rect x="7" y="13.5" width="18" height="13.5" rx="2.5" fill="#D9A338" stroke={INK} strokeWidth="2" />
    <circle cx="16" cy="19.2" r="2" fill={INK} />
    <line x1="16" y1="20.5" x2="16" y2="23.5" stroke={INK} strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Crisp Hand-Drawn Nintendo Sparkle */
export const RpgSparkleIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M15 4 L17.6 12.4 L26 15 L17.6 17.6 L15 26 L12.4 17.6 L4 15 L12.4 12.4 Z"
      fill="#F5C93B"
      stroke={INK}
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <path d="M24.5 5.5 L25.6 8.4 L28.5 9.5 L25.6 10.6 L24.5 13.5 L23.4 10.6 L20.5 9.5 L23.4 8.4 Z" fill="#FFF2A8" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

/** Warm Crimson Enamel Heart */
export const RpgHeartIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M16 26.8 C16 26.8 5.5 20.4 5.5 12.5 C5.5 8.5 8.5 5.8 11.8 5.8 C13.9 5.8 15.2 7 16 8.5 C16.8 7 18.1 5.8 20.2 5.8 C23.5 5.8 26.5 8.5 26.5 12.5 C26.5 20.4 16 26.8 16 26.8 Z"
      fill="#D94242"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <ellipse cx="10.8" cy="11.2" rx="2.1" ry="1.3" transform="rotate(-35 10.8 11.2)" fill="rgba(255,253,247,0.65)" />
  </svg>
);

/** Matte Enamel Heraldic Shield */
export const RpgShieldIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M16 4 L26 8 V16.2 C26 22.2 21.6 26.1 16 28 C10.4 26.1 6 22.2 6 16.2 V8 Z"
      fill="#326FA8"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M16 4 L26 8 V16.2 C26 22.2 21.6 26.1 16 28 Z" fill="rgba(24,42,72,0.22)" />
    <path d="M16 8 V24 M10 14.5 H22" stroke="#F0C238" strokeWidth="2.4" strokeLinecap="round" />
    <path d="M16 4 L26 8 V16.2 C26 22.2 21.6 26.1 16 28 C10.4 26.1 6 22.2 6 16.2 V8 Z" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
  </svg>
);

/** Bold Bidirectional Swap / Reorder Arrows */
export const RpgSwapIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path d="M6 12 H25 M20.5 7.5 L25.5 12 L20.5 16.5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M26 21 H7 M11.5 16.5 L6.5 21 L11.5 25.5" stroke="#2364AA" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Market Stall Canopy (Chợ Online / GTS) */
export const RpgMarketStallIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) =>
  renderAtlasSprite('ui-gts-stall', size, className, title, style) ?? (
    <svg {...svgProps(size, className, title, style)}>
      {/* Posts & Counter */}
      <line x1="7.5" y1="13" x2="7.5" y2="26.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <line x1="24.5" y1="13" x2="24.5" y2="26.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
      <rect x="5" y="19" width="22" height="7.5" rx="1.2" fill="#C98D52" stroke={INK} strokeWidth="2" />
      <line x1="5.5" y1="22.8" x2="26.5" y2="22.8" stroke="#996432" strokeWidth="1.6" />
      {/* Crimson & Cream Striped Canopy */}
      <path d="M3.5 13 L6.5 5.5 H25.5 L28.5 13 Z" fill="#C23B3B" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
      <path d="M10.5 5.5 L9.5 13 H14 L14.5 5.5 Z" fill="#FAF4E4" />
      <path d="M17.5 5.5 L18 13 H22.5 L21.5 5.5 Z" fill="#FAF4E4" />
      <path d="M3.5 13 L6.5 5.5 H25.5 L28.5 13 Z" fill="none" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    </svg>
  );

/** Crisp Ink Close Button Glyph */
export const RpgCloseIcon: React.FC<RpgIconProps> = ({ size = 18, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <line x1="8" y1="8" x2="24" y2="24" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
    <line x1="24" y1="8" x2="8" y2="24" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

/** Field Compass (Kanto Map & Buddy Field Skills) */
export const RpgCompassIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <circle cx="16" cy="16" r="11.5" fill="#E6C98C" stroke={INK} strokeWidth="2" />
    <circle cx="16" cy="16" r="8.5" fill="#FFFDF7" stroke={INK} strokeWidth="1.5" />
    <polygon points="16,8.5 18.8,16 16,17.2 13.2,16" fill="#C23B3B" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    <polygon points="16,23.5 18.8,16 16,14.8 13.2,16" fill="#2364AA" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
    <circle cx="16" cy="16" r="1.6" fill="#FAF4E4" stroke={INK} strokeWidth="1.2" />
  </svg>
);

/** Tactile Magnifying Glass (Ledger Search) */
export const RpgSearchIcon: React.FC<RpgIconProps> = ({ size = 18, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <circle cx="13.5" cy="13.5" r="7.5" fill="#FFFDF7" stroke={INK} strokeWidth="2.2" />
    <line x1="19.2" y1="19.2" x2="26.5" y2="26.5" stroke={INK} strokeWidth="3" strokeLinecap="round" />
  </svg>
);

/** Tactile Price Tag (Player Market Listing) */
export const RpgTagIcon: React.FC<RpgIconProps> = ({ size = 18, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M5 14.5 V6.5 C5 5.6 5.6 5 6.5 5 H14.5 L26.5 17 L17 26.5 Z"
      fill="#E8B838"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="10.2" cy="10.2" r="2" fill="#FFFDF7" stroke={INK} strokeWidth="1.6" />
  </svg>
);

/** Tactile Refresh Arrows (Online Market Sync) */
export const RpgRefreshIcon: React.FC<RpgIconProps> = ({ size = 18, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path d="M25 14 A9.5 9.5 0 0 0 8.5 9.5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    <polyline points="8.5,5 8.5,10 13.5,10" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M7 18 A9.5 9.5 0 0 0 23.5 22.5" stroke={INK} strokeWidth="2.4" strokeLinecap="round" />
    <polyline points="23.5,27 23.5,22 18.5,22" stroke={INK} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/* ============================================================================
 * 5. EXTENDED WORLD, HUD, MODAL & WEATHER EMBLEMS (Flat-Shaded Ink Craft)
 * ============================================================================ */

/** Classic Red Kanto Pokédex Clamshell with Blue Optical Lens & R/Y/G LEDs */
export const RpgPokedexIcon: React.FC<RpgIconProps> = ({ size = 24, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Matte Crimson Clamshell Body */}
    <rect x="6" y="4" width="20" height="24" rx="3" fill="#B8252A" stroke={INK} strokeWidth="2" />
    {/* Right Hinge Strip */}
    <rect x="22" y="4.5" width="3.8" height="23" rx="1.2" fill="#8C181C" stroke={INK} strokeWidth="1.6" />
    {/* Top Blue Optical Lens */}
    <circle cx="11.5" cy="9.5" r="3.4" fill="#2B7CD3" stroke={INK} strokeWidth="1.7" />
    <circle cx="10.6" cy="8.6" r="1.2" fill="#A6DCFF" />
    {/* Classic R / Y / G Status LED Dots */}
    <circle cx="17" cy="7.8" r="1.2" fill="#F04E4E" stroke={INK} strokeWidth="0.9" />
    <circle cx="19.8" cy="7.8" r="1.2" fill="#F2C938" stroke={INK} strokeWidth="0.9" />
    <circle cx="17" cy="10.8" r="1.2" fill="#46B862" stroke={INK} strokeWidth="0.9" />
    {/* Sage-Cream Field Display Screen */}
    <rect x="9" y="14.2" width="11.2" height="7.4" rx="1.4" fill="#DCE8CC" stroke={INK} strokeWidth="1.6" />
    <line x1="11" y1="16.8" x2="18.2" y2="16.8" stroke="#4D6644" strokeWidth="1.3" strokeLinecap="round" />
    <line x1="11" y1="19.3" x2="15.8" y2="19.3" stroke="#6E8764" strokeWidth="1.3" strokeLinecap="round" />
    {/* Mini Tactile D-Pad & Button */}
    <path d="M11 23.6 V26.2 M9.7 24.9 H12.3" stroke="#FAF4E4" strokeWidth="1.5" strokeLinecap="round" />
    <circle cx="18.2" cy="24.9" r="1.3" fill="#E5B030" stroke={INK} strokeWidth="1" />
  </svg>
);

/** Tailored Elemental Trainer Jacket / Cloak Crest (Boutique Wardrobe) */
export const RpgWardrobeIcon: React.FC<RpgIconProps> = ({ size = 24, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Cape Under-Layer */}
    <path d="M8 9 L4.5 23.5 L10 25 L10.5 13 Z" fill="#4A1A2E" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    <path d="M24 9 L27.5 23.5 L22 25 L21.5 13 Z" fill="#4A1A2E" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    {/* Tailored Jacket Torso & Sleeves */}
    <path
      d="M10.5 6 L13.5 8.5 H18.5 L21.5 6 L27 10.5 L24.2 15.5 L22 14.2 V26.5 H10 V14.2 L7.8 15.5 L5 10.5 Z"
      fill="#7B3554"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Crisp Ivory Lapel Collar */}
    <path d="M12.5 8 L16 13 L19.5 8" fill="#FAF4E4" stroke={INK} strokeWidth="1.6" strokeLinejoin="round" />
    {/* Antique Gold Center Piping & Belt Clasp */}
    <line x1="16" y1="13" x2="16" y2="26" stroke="#D4982A" strokeWidth="2" />
    <rect x="10.2" y="19.5" width="11.6" height="2.8" fill="#4A1A2E" stroke={INK} strokeWidth="1.2" />
    <rect x="14.2" y="19" width="3.6" height="3.8" rx="0.8" fill="#E8B838" stroke={INK} strokeWidth="1.2" />
  </svg>
);

/** Global Link Globe with Orbital Signal Ring (Online MMO Hub) */
export const RpgOnlineIcon: React.FC<RpgIconProps> = ({ size = 24, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Globe Sphere */}
    <circle cx="16" cy="16" r="10.2" fill="#2D6BB0" stroke={INK} strokeWidth="2" />
    {/* Warm Landmass Accents */}
    <path d="M11 10 C13 9.2 15 10.5 14.5 12.8 C14 14.5 11.2 14.8 10 13.4 Z" fill="#5CA86E" />
    <path d="M17.5 15 C20 14.2 22.5 15.8 22 18.8 C21.2 21 18.2 21.8 16.8 19.6 Z" fill="#5CA86E" />
    {/* Latitude & Meridian Grid Lines */}
    <ellipse cx="16" cy="16" rx="4.6" ry="10" stroke="rgba(255,253,247,0.48)" strokeWidth="1.3" fill="none" />
    <line x1="6.4" y1="16" x2="25.6" y2="16" stroke="rgba(255,253,247,0.48)" strokeWidth="1.3" />
    {/* Outer Globe Contour */}
    <circle cx="16" cy="16" r="10.2" fill="none" stroke={INK} strokeWidth="2" />
    {/* Tilted Brass Orbital Link Ring */}
    <path
      d="M4.8 21.2 C2.8 18.4 7.2 12.8 14.8 9.8 C22.4 6.8 28.8 7.6 27.6 10.8 C26.6 13.4 21.5 18 14 21 C8.8 23.1 6 22.8 4.8 21.2 Z"
      stroke="#E8B230"
      strokeWidth="2.2"
      fill="none"
    />
    <circle cx="25.8" cy="10.2" r="2.2" fill="#FFF3B8" stroke={INK} strokeWidth="1.5" />
  </svg>
);

/** Crossed Arena Duel Swords (PvP & Battle) */
export const RpgSwordIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Right-to-Left Blade */}
    <path d="M25.5 6.5 L21.8 6.8 L11 17.6 L14.4 21 L25.2 10.2 Z" fill="#CBD6E0" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    {/* Left-to-Right Blade */}
    <path d="M6.5 6.5 L10.2 6.8 L21 17.6 L17.6 21 L6.8 10.2 Z" fill="#EDF3F8" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    {/* Crossguards */}
    <line x1="8.5" y1="17.5" x2="14.5" y2="23.5" stroke="#D99B26" strokeWidth="3.2" strokeLinecap="round" />
    <line x1="23.5" y1="17.5" x2="17.5" y2="23.5" stroke="#D99B26" strokeWidth="3.2" strokeLinecap="round" />
    <line x1="8.5" y1="17.5" x2="14.5" y2="23.5" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    <line x1="23.5" y1="17.5" x2="17.5" y2="23.5" stroke={INK} strokeWidth="1.3" strokeLinecap="round" />
    {/* Grips & Pommels */}
    <line x1="11" y1="21" x2="7.5" y2="24.5" stroke="#7A4932" strokeWidth="3.2" strokeLinecap="round" />
    <line x1="21" y1="21" x2="24.5" y2="24.5" stroke="#7A4932" strokeWidth="3.2" strokeLinecap="round" />
    <circle cx="7" cy="25" r="2.1" fill="#E8B838" stroke={INK} strokeWidth="1.5" />
    <circle cx="25" cy="25" r="2.1" fill="#E8B838" stroke={INK} strokeWidth="1.5" />
  </svg>
);

/** Raid Boss Crystal / Crown Crest */
export const RpgRaidIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Outer Crown Spires */}
    <path
      d="M5 22 L7 10.5 L12.2 14.5 L16 6 L19.8 14.5 L25 10.5 L27 22 Z"
      fill="#C93A48"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Central Raid Crystal Facet */}
    <polygon points="16,9.5 19.5,15.5 16,20.5 12.5,15.5" fill="#F5C93B" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    <polygon points="16,11.8 18,15.5 16,18.2 14,15.5" fill="#FFF7CC" />
    {/* Engraved Brass Crown Base */}
    <rect x="6" y="21.5" width="20" height="4.8" rx="1.4" fill="#D99B26" stroke={INK} strokeWidth="2" />
    <circle cx="11" cy="23.9" r="1.2" fill="#FFFDF7" />
    <circle cx="16" cy="23.9" r="1.2" fill="#FFFDF7" />
    <circle cx="21" cy="23.9" r="1.2" fill="#FFFDF7" />
  </svg>
);

/** Battle Tower Spire Silhouette */
export const RpgTowerIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Spire Flagpole */}
    <line x1="16" y1="3.5" x2="16" y2="8" stroke={INK} strokeWidth="2" strokeLinecap="round" />
    <polygon points="16,4 22.5,6 16,8" fill="#C23B3B" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
    {/* Stepped Upper Crown */}
    <path d="M11 11.5 L16 7.5 L21 11.5 Z" fill="#D99B26" stroke={INK} strokeWidth="1.8" strokeLinejoin="round" />
    {/* Main Tower Keep */}
    <rect x="9.5" y="11.5" width="13" height="15.5" rx="1" fill="#E8DCC6" stroke={INK} strokeWidth="2" />
    {/* Battlement Shoulders */}
    <rect x="6.5" y="19.5" width="3" height="7.5" fill="#CFC0A6" stroke={INK} strokeWidth="1.8" />
    <rect x="22.5" y="19.5" width="3" height="7.5" fill="#CFC0A6" stroke={INK} strokeWidth="1.8" />
    {/* Arched Window & Gate */}
    <rect x="13.8" y="14" width="4.4" height="4" rx="2" fill="#264063" stroke={INK} strokeWidth="1.4" />
    <path d="M13 27 V22.5 C13 21 14.3 20 16 20 C17.7 20 19 21 19 22.5 V27 Z" fill="#264063" stroke={INK} strokeWidth="1.6" />
    {/* Ground Plinth */}
    <line x1="5" y1="27" x2="27" y2="27" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
  </svg>
);

/** Heraldic Guild Banner Shield */
export const RpgGuildIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Banner Crossbar */}
    <line x1="6" y1="6" x2="26" y2="6" stroke="#D99B26" strokeWidth="3.2" strokeLinecap="round" />
    <line x1="6" y1="6" x2="26" y2="6" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
    <circle cx="5.5" cy="6" r="1.8" fill="#E8B838" stroke={INK} strokeWidth="1.4" />
    <circle cx="26.5" cy="6" r="1.8" fill="#E8B838" stroke={INK} strokeWidth="1.4" />
    {/* Hanging Pennant Body */}
    <path
      d="M8.5 7.5 H23.5 V20.5 L16 27.5 L8.5 20.5 Z"
      fill="#264063"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Diagonal Gold Sash */}
    <path d="M9.5 14 L22.5 14 L22.5 17.5 L9.5 17.5 Z" fill="#D99B26" />
    {/* Central Star Crest */}
    <polygon
      points="16,10.5 17.6,14 21.3,14.4 18.5,16.9 19.3,20.5 16,18.6 12.7,20.5 13.5,16.9 10.7,14.4 14.4,14"
      fill="#FFF5CC"
      stroke={INK}
      strokeWidth="1.3"
      strokeLinejoin="round"
    />
  </svg>
);

/** Classic Spotted Pokémon Egg (Daycare & Nursery) */
export const RpgEggIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M16 4.5 C21.5 4.5 25.2 12.2 25.2 18.5 C25.2 24.1 21.3 27.5 16 27.5 C10.7 27.5 6.8 24.1 6.8 18.5 C6.8 12.2 10.5 4.5 16 4.5 Z"
      fill="#FAF4E4"
      stroke={INK}
      strokeWidth="2"
    />
    {/* Warm Matte Crescent Shade */}
    <path d="M16 4.5 C21.5 4.5 25.2 12.2 25.2 18.5 C25.2 24.1 21.3 27.5 16 27.5 C19.5 25.5 21.5 21.8 21.5 17.5 C21.5 11.8 19.2 6.8 16 4.5 Z" fill="#EADCC0" />
    {/* Iconic Green & Terracotta Egg Spots */}
    <ellipse cx="12.2" cy="14" rx="2.4" ry="3" transform="rotate(-14 12.2 14)" fill="#4D9E5B" stroke={INK} strokeWidth="1.2" />
    <ellipse cx="20" cy="18.2" rx="2.6" ry="2.2" transform="rotate(18 20 18.2)" fill="#4D9E5B" stroke={INK} strokeWidth="1.2" />
    <circle cx="13.5" cy="22.5" r="2" fill="#D99B26" stroke={INK} strokeWidth="1.2" />
    {/* Outer Ink Outline */}
    <path
      d="M16 4.5 C21.5 4.5 25.2 12.2 25.2 18.5 C25.2 24.1 21.3 27.5 16 27.5 C10.7 27.5 6.8 24.1 6.8 18.5 C6.8 12.2 10.5 4.5 16 4.5 Z"
      fill="none"
      stroke={INK}
      strokeWidth="2"
    />
  </svg>
);

/** Championship Elo Trophy Cup */
export const RpgTrophyIcon: React.FC<RpgIconProps> = ({ size = 22, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Left & Right Cup Handles */}
    <path d="M9.5 8 H5.8 C5.5 12.5 7 15.8 10.8 16.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
    <path d="M22.5 8 H26.2 C26.5 12.5 25 15.8 21.2 16.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
    {/* Gold Chalice Bowl */}
    <path
      d="M9.5 6 H22.5 V13.2 C22.5 17.4 19.6 20.2 16 20.2 C12.4 20.2 9.5 17.4 9.5 13.2 Z"
      fill="#EBB834"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M12.2 8.5 V14" stroke="#FFF4C2" strokeWidth="2" strokeLinecap="round" />
    {/* Stem & Pedestal Base */}
    <rect x="14.2" y="20" width="3.6" height="3.8" fill="#C98F1E" stroke={INK} strokeWidth="1.7" />
    <rect x="9.5" y="23.8" width="13" height="3.6" rx="1.2" fill="#4A3528" stroke={INK} strokeWidth="2" />
    <rect x="13" y="24.8" width="6" height="1.5" rx="0.5" fill="#F2C938" />
  </svg>
);

/** Speaker Sound On Emblem */
export const RpgSoundOnIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M5 12.5 H10 L16.5 7 V25 L10 19.5 H5 C4.2 19.5 3.8 18.8 3.8 18 V14 C3.8 13.2 4.2 12.5 5 12.5 Z"
      fill="#E8B838"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M20.5 11.8 C22.5 13.6 22.5 18.4 20.5 20.2" stroke="#2C6B4E" strokeWidth="2.3" strokeLinecap="round" fill="none" />
    <path d="M23.8 8.8 C27.2 12.2 27.2 19.8 23.8 23.2" stroke={INK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
  </svg>
);

/** Speaker Muted / Sound Off Emblem */
export const RpgSoundOffIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M5 12.5 H10 L16.5 7 V25 L10 19.5 H5 C4.2 19.5 3.8 18.8 3.8 18 V14 C3.8 13.2 4.2 12.5 5 12.5 Z"
      fill="#C9BEB0"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <line x1="20.5" y1="12" x2="27.5" y2="20" stroke="#C23B3B" strokeWidth="2.6" strokeLinecap="round" />
    <line x1="27.5" y1="12" x2="20.5" y2="20" stroke="#C23B3B" strokeWidth="2.6" strokeLinecap="round" />
  </svg>
);

/** Door & Exit Arrow (Logout / Leave) */
export const RpgLogoutIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Door Frame */}
    <path d="M16.5 6 H7.5 C6.4 6 5.5 6.9 5.5 8 V24 C5.5 25.1 6.4 26 7.5 26 H16.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    <rect x="6.5" y="7" width="8.5" height="18" fill="#E8D7B8" stroke={INK} strokeWidth="1.6" />
    <circle cx="12.5" cy="16" r="1.2" fill="#2A211C" />
    {/* Crimson Exit Arrow */}
    <path d="M15.5 16 H26.5 M22.2 11.5 L26.8 16 L22.2 20.5" stroke="#C23B3B" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** Classic Parchment Speech Bubble (Chat) */
export const RpgChatIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M5.5 8.5 C5.5 6.6 7 5 9 5 H23 C25 5 26.5 6.6 26.5 8.5 V18.5 C26.5 20.4 25 22 23 22 H13.5 L8.5 26.8 V22 H9 C7 22 5.5 20.4 5.5 18.5 Z"
      fill="#FFFDF7"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <line x1="10" y1="11.2" x2="22" y2="11.2" stroke="#2A211C" strokeWidth="2" strokeLinecap="round" />
    <line x1="10" y1="15.8" x2="18.2" y2="15.8" stroke="#6A5A4D" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Crimson Map Pin / Location Marker */
export const RpgPinIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M16 4 C10.8 4 7 7.8 7 12.8 C7 19.2 16 27.8 16 27.8 C16 27.8 25 19.2 25 12.8 C25 7.8 21.2 4 16 4 Z"
      fill="#C23B3B"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="16" cy="12.6" r="3.8" fill="#FFFDF7" stroke={INK} strokeWidth="1.7" />
  </svg>
);

/** Midday Sun Emblem */
export const RpgSunIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <g stroke="#D98B1C" strokeWidth="2.3" strokeLinecap="round">
      <line x1="16" y1="3.5" x2="16" y2="6.5" />
      <line x1="16" y1="25.5" x2="16" y2="28.5" />
      <line x1="3.5" y1="16" x2="6.5" y2="16" />
      <line x1="25.5" y1="16" x2="28.5" y2="16" />
      <line x1="7.2" y1="7.2" x2="9.4" y2="9.4" />
      <line x1="22.6" y1="22.6" x2="24.8" y2="24.8" />
      <line x1="24.8" y1="7.2" x2="22.6" y2="9.4" />
      <line x1="9.4" y1="22.6" x2="7.2" y2="24.8" />
    </g>
    <circle cx="16" cy="16" r="6.8" fill="#F5C93B" stroke={INK} strokeWidth="2" />
    <circle cx="14" cy="13.8" r="1.8" fill="#FFF7CC" />
  </svg>
);

/** Crescent Moon & Star Emblem (Night) */
export const RpgMoonIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M21.5 21.8 C15.8 22.8 10.6 18.2 11.4 12.2 C11.9 8.8 14 6.2 16.8 5 C11.2 4.8 6.4 9.5 6.4 15.6 C6.4 21.8 11.5 26.8 17.7 26.8 C21.5 26.8 24.8 24.9 26.6 22 C24.9 22.4 23.2 22.2 21.5 21.8 Z"
      fill="#F2CA46"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <polygon points="22.5,7.2 23.5,9.6 26,10 24.1,11.7 24.6,14.2 22.5,12.9 20.4,14.2 20.9,11.7 19,10 21.5,9.6" fill="#FFF5C4" stroke={INK} strokeWidth="1.2" strokeLinejoin="round" />
  </svg>
);

/** Sunrise Horizon Emblem (Dawn) */
export const RpgDawnIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Rising Sun Rays */}
    <path d="M16 5 V8.5 M8.5 9.5 L10.8 11.8 M23.5 9.5 L21.2 11.8" stroke="#E0882C" strokeWidth="2.2" strokeLinecap="round" />
    {/* Rising Half-Sun */}
    <path d="M8.8 20.5 A7.2 7.2 0 0 1 23.2 20.5 Z" fill="#F5BE42" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    {/* Warm Horizon Line & Hill */}
    <line x1="4" y1="20.5" x2="28" y2="20.5" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    <line x1="7.5" y1="24.5" x2="24.5" y2="24.5" stroke="#D99B26" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Sunset Twilight Horizon Emblem (Dusk) */
export const RpgDuskIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Setting Coral-Amber Sun */}
    <path d="M8.8 20 A7.2 7.2 0 0 1 23.2 20 Z" fill="#DE643A" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    {/* Evening Star */}
    <circle cx="24" cy="8.5" r="1.8" fill="#F5C93B" stroke={INK} strokeWidth="1.1" />
    <circle cx="9" cy="9.5" r="1.3" fill="#F5C93B" />
    {/* Horizon & Twilight Water Reflection */}
    <line x1="4" y1="20" x2="28" y2="20" stroke={INK} strokeWidth="2.2" strokeLinecap="round" />
    <line x1="8" y1="23.8" x2="24" y2="23.8" stroke="#7A4C72" strokeWidth="2.2" strokeLinecap="round" />
    <line x1="11.5" y1="27" x2="20.5" y2="27" stroke="#51385C" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Rain Cloud with Droplets */
export const RpgRainIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M8.5 18.5 H23 C25.5 18.5 27.2 16.8 27.2 14.5 C27.2 12.4 25.6 10.8 23.5 10.6 C22.8 7.4 19.9 5.2 16.5 5.2 C13.2 5.2 10.5 7.4 9.8 10.4 C7.1 10.7 5 12.6 5 15 C5 17 6.5 18.5 8.5 18.5 Z"
      fill="#B8C9D9"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <line x1="10.5" y1="21.5" x2="9" y2="26.2" stroke="#2B7CD3" strokeWidth="2.3" strokeLinecap="round" />
    <line x1="16.5" y1="21.5" x2="15" y2="26.2" stroke="#2B7CD3" strokeWidth="2.3" strokeLinecap="round" />
    <line x1="22.5" y1="21.5" x2="21" y2="26.2" stroke="#2B7CD3" strokeWidth="2.3" strokeLinecap="round" />
  </svg>
);

/** Crisp Snowflake Crystal Emblem */
export const RpgSnowIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <g stroke="#4AAEE0" strokeWidth="2.4" strokeLinecap="round">
      <line x1="16" y1="4.5" x2="16" y2="27.5" />
      <line x1="6" y1="10.2" x2="26" y2="21.8" />
      <line x1="26" y1="10.2" x2="6" y2="21.8" />
    </g>
    <g stroke={INK} strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="13.5,7 16,9.5 18.5,7" fill="none" />
      <polyline points="13.5,25 16,22.5 18.5,25" fill="none" />
      <polyline points="8,14 10.8,13 9.8,10.2" fill="none" />
      <polyline points="24,18 21.2,19 22.2,21.8" fill="none" />
      <polyline points="22.2,10.2 21.2,13 24,14" fill="none" />
      <polyline points="9.8,21.8 10.8,19 8,18" fill="none" />
    </g>
    <circle cx="16" cy="16" r="3" fill="#E6F7FF" stroke={INK} strokeWidth="1.6" />
  </svg>
);

/** Sweeping Wind Gusts Emblem */
export const RpgWindIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path d="M5 12 H20.5 C23.2 12 24.8 10.4 24.8 8.4 C24.8 6.5 23.2 5.2 21.2 5.2 C19.5 5.2 18.2 6.2 18 7.6" stroke="#3F9C8E" strokeWidth="2.5" strokeLinecap="round" fill="none" />
    <path d="M4.5 17 H24.5 C26.6 17 28 18.4 28 20.2 C28 22 26.5 23.4 24.6 23.4 C23 23.4 21.8 22.4 21.5 21.2" stroke={INK} strokeWidth="2.3" strokeLinecap="round" fill="none" />
    <path d="M7.5 22.2 H16.5 C18.2 22.2 19.2 23.2 19.2 24.6 C19.2 26 18 27 16.5 27" stroke="#5EAED6" strokeWidth="2.2" strokeLinecap="round" fill="none" />
  </svg>
);

/** Layered Cumulus Cloud Emblem */
export const RpgCloudIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M8.2 22.5 H23.5 C26.1 22.5 27.8 20.7 27.8 18.2 C27.8 15.9 26.1 14.1 23.8 13.8 C23.1 10.2 19.9 7.8 16.1 7.8 C12.5 7.8 9.6 10.2 8.9 13.5 C6.1 13.8 4.2 15.8 4.2 18.4 C4.2 20.8 5.9 22.5 8.2 22.5 Z"
      fill="#F5F1E6"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M8.5 19.5 H23.2" stroke="#D8CEBC" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** Mist / Fog Cloud with Haze Bars */
export const RpgFogIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M8.5 16.5 H23 C25.2 16.5 26.8 15 26.8 13 C26.8 11.1 25.4 9.7 23.4 9.5 C22.7 6.8 20.1 5 17 5 C14 5 11.6 6.8 10.9 9.4 C8.4 9.6 6.5 11.2 6.5 13.4 C6.5 15.2 7.4 16.5 8.5 16.5 Z"
      fill="#DDE4E8"
      stroke={INK}
      strokeWidth="1.9"
      strokeLinejoin="round"
    />
    <line x1="5" y1="20.2" x2="27" y2="20.2" stroke="#7A8A94" strokeWidth="2.3" strokeLinecap="round" />
    <line x1="8" y1="24.4" x2="24" y2="24.4" stroke="#99A8B0" strokeWidth="2.3" strokeLinecap="round" />
    <line x1="11.5" y1="28" x2="20.5" y2="28" stroke="#B4C0C6" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

/** PokéCenter Red-Cross Heart Emblem (Heal Party) */
export const RpgHealIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path
      d="M16 27 C16 27 5.2 20.4 5.2 12.5 C5.2 8.4 8.3 5.6 11.8 5.6 C13.9 5.6 15.2 6.8 16 8.4 C16.8 6.8 18.1 5.6 20.2 5.6 C23.7 5.6 26.8 8.4 26.8 12.5 C26.8 20.4 16 27 16 27 Z"
      fill="#D93B43"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M16 11.5 V20.5 M11.5 16 H20.5" stroke="#FFFDF7" strokeWidth="3.2" strokeLinecap="round" />
  </svg>
);

/** Classic Trainer Cap Silhouette (Profile / User) */
export const RpgUserIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Cap Dome */}
    <path
      d="M7 18 C7 11.5 10.8 7 16.5 7 C22.2 7 25.5 11.2 25.5 17.5 V19.5 H7 Z"
      fill="#C23B3B"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Iconic White Front Panel */}
    <path d="M11 19 V12.5 C12.8 10.6 18.2 10.6 20.5 12.8 V19 Z" fill="#FFFDF7" stroke={INK} strokeWidth="1.5" strokeLinejoin="round" />
    {/* Mini Pokéball Emblem Arc on Cap */}
    <path d="M13.5 16 A2.4 2.4 0 0 1 18.2 16" stroke="#2C6B4E" strokeWidth="1.7" strokeLinecap="round" fill="none" />
    {/* Cap Visor Brim */}
    <path
      d="M5 19.5 H26.5 C27.8 19.5 28.5 20.6 28 21.8 C27.3 23.2 24.5 24 19.5 24 H8.5 C6 24 4.5 22.8 4.5 21.2 C4.5 20.2 4.7 19.5 5 19.5 Z"
      fill="#8C2323"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Battery Saver Cell Emblem */
export const RpgBatteryIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Battery Terminal */}
    <rect x="26.5" y="12.5" width="2.5" height="7" rx="1" fill="#2A211C" />
    {/* Outer Cell Casing */}
    <rect x="4" y="8.5" width="22.5" height="15" rx="2.6" fill="#FAF4E4" stroke={INK} strokeWidth="2" />
    {/* Charge Bars */}
    <rect x="6.8" y="11.2" width="4.8" height="9.6" rx="1" fill="#36A85C" stroke={INK} strokeWidth="1.1" />
    <rect x="13" y="11.2" width="4.8" height="9.6" rx="1" fill="#36A85C" stroke={INK} strokeWidth="1.1" />
    <rect x="19.2" y="11.2" width="4.5" height="9.6" rx="1" fill="#E5B030" stroke={INK} strokeWidth="1.1" />
  </svg>
);

/** Tactile Haptics / Vibrate Handheld Emblem */
export const RpgVibrateIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Left & Right Vibration Ripples */}
    <path d="M6.8 10.5 L4.5 13.2 L6.8 16 L4.5 18.8 L6.8 21.5" stroke="#D99B26" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    <path d="M25.2 10.5 L27.5 13.2 L25.2 16 L27.5 18.8 L25.2 21.5" stroke="#D99B26" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" fill="none" />
    {/* Handheld Device Body */}
    <rect x="10" y="5.5" width="12" height="21" rx="2.5" fill="#4A403A" stroke={INK} strokeWidth="2" />
    <rect x="12.2" y="8.5" width="7.6" height="10.5" rx="1" fill="#DCE8CC" stroke={INK} strokeWidth="1.3" />
    <circle cx="16" cy="22.8" r="1.4" fill="#FAF4E4" />
  </svg>
);

/** Folded Parchment Field Map Emblem */
export const RpgMapIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    <path d="M4.5 7.5 L12 5.2 V24.5 L4.5 26.8 Z" fill="#EBDAB6" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M12 5.2 L20 7.8 V27 L12 24.5 Z" fill="#FAF4E4" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
    <path d="M20 7.8 L27.5 5.5 V24.8 L20 27 Z" fill="#E3CE9E" stroke={INK} strokeWidth="1.9" strokeLinejoin="round" />
    {/* Painted Trail & Destination Marker */}
    <path d="M7.5 18.5 Q12 13.5 16 16.5 T24 13" stroke="#C23B3B" strokeWidth="1.8" strokeDasharray="2.5 2" strokeLinecap="round" fill="none" />
    <circle cx="23.8" cy="13" r="1.8" fill="#C23B3B" stroke={INK} strokeWidth="1" />
  </svg>
);

/** Running Boot / Flee Shoe Icon with Speed Trails */
export const RpgRunIcon: React.FC<RpgIconProps> = ({ size = 20, className, title, style }) => (
  <svg {...svgProps(size, className, title, style)}>
    {/* Speed Lines */}
    <line x1="3.5" y1="12" x2="8.5" y2="12" stroke="#6A5A4D" strokeWidth="2" strokeLinecap="round" />
    <line x1="4.5" y1="16.5" x2="9.5" y2="16.5" stroke="#6A5A4D" strokeWidth="2" strokeLinecap="round" />
    <line x1="3.5" y1="21" x2="7.5" y2="21" stroke="#6A5A4D" strokeWidth="2" strokeLinecap="round" />
    {/* Classic Trainer Running Shoe */}
    <path
      d="M12.5 9.5 H17.5 L19.2 15.2 L25.2 17.5 C27 18.2 27.8 19.6 27.8 21.5 V23.5 H10.2 V14 C10.2 11.4 11 9.5 12.5 9.5 Z"
      fill="#C23B3B"
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    {/* Crisp White Sole & Lace Accent */}
    <rect x="10" y="21.5" width="18" height="3.2" rx="1.2" fill="#FFFDF7" stroke={INK} strokeWidth="1.8" />
    <line x1="17.8" y1="13.5" x2="20.4" y2="12.5" stroke="#FFFDF7" strokeWidth="1.7" strokeLinecap="round" />
    <line x1="19" y1="16" x2="21.6" y2="15" stroke="#FFFDF7" strokeWidth="1.7" strokeLinecap="round" />
  </svg>
);
