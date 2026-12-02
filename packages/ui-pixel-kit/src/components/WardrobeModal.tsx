import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  OUTFIT_PIECES_BY_ID,
  OUTFIT_SETS_BY_ID,
  OUTFIT_SETS_LIST,
  SPECIAL_OUTFITS_BY_ID,
  SPECIAL_OUTFITS_LIST,
  TYPE_CHART,
  type OutfitSetDef,
  type OutfitSlot,
  type OutfitTier,
  type SpecialOutfitDef,
} from '@pokemon/game-data';
import {
  drawTrainerPaperDoll,
  type Direction,
  type PixelAssetManager,
} from '@pokemon/pixel-engine';
import { getSharedAssetManager, subscribeAssetReady } from '../assetBridge';
import { useGameStore } from '../store';
import { useLandscapeCompact } from '../useLandscapeCompact';
import {
  RpgCheckSealIcon,
  RpgCloseIcon,
  RpgLockIcon,
  RpgRaidIcon,
  RpgSearchIcon,
  RpgShieldIcon,
  RpgSparkleIcon,
  RpgStarSealIcon,
  RpgTrophyIcon,
  RpgWardrobeIcon,
} from './RpgIcons';
import { TypeBadge } from './TypeBadge';

export interface WardrobeModalProps {
  assets?: PixelAssetManager | null;
  onClose?: () => void;
}

type WardrobeTab = 'pve' | 'transmog' | 'special';
type SetFilter = 'all' | 'unlocked' | 'equipped';

interface TryOnPreview {
  label: string;
  slots: Record<OutfitSlot, string | null>;
  tier: OutfitTier;
}

const SLOTS: ReadonlyArray<{ id: OutfitSlot; label: string; shortLabel: string }> = [
  { id: 'HEAD', label: 'Mũ / Đầu', shortLabel: 'Đầu' },
  { id: 'BODY', label: 'Áo / Thân', shortLabel: 'Thân' },
  { id: 'LEGS_BOOTS', label: 'Quần & Giày', shortLabel: 'Chân' },
  { id: 'ACCESSORY_CLOAK', label: 'Áo Choàng', shortLabel: 'Choàng' },
];

const DIRECTIONS: ReadonlyArray<{ dir: Direction; label: string }> = [
  { dir: 'down', label: 'Trước' },
  { dir: 'left', label: 'Trái' },
  { dir: 'up', label: 'Sau' },
  { dir: 'right', label: 'Phải' },
];

const TIER_ROMAN: Record<OutfitTier, string> = {
  1: 'I',
  2: 'II',
  3: 'III',
  4: 'IV',
};

const TIER_NAMES: Record<OutfitTier, string> = {
  1: 'Tier I · Cơ Bản',
  2: 'Tier II · Tinh Xảo',
  3: 'Tier III · Sử Thi',
  4: 'Tier IV · Masterwork',
};

const SLOT_SHORT_LABEL: Record<OutfitSlot, string> = {
  HEAD: 'Đầu',
  BODY: 'Thân',
  LEGS_BOOTS: 'Chân',
  ACCESSORY_CLOAK: 'Choàng',
};

const INK = '#2A211C';

/** Handcrafted ink-outlined directional arrow for mirror rotation controls */
const DirectionArrowIcon: React.FC<{ dir: Direction; size?: number }> = ({ dir, size = 12 }) => {
  const path =
    dir === 'down'
      ? 'M8 3.5 V12.5 M4.2 8.8 L8 12.8 L11.8 8.8'
      : dir === 'up'
        ? 'M8 12.5 V3.5 M4.2 7.2 L8 3.2 L11.8 7.2'
        : dir === 'left'
          ? 'M12.5 8 H3.5 M7.2 4.2 L3.2 8 L7.2 11.8'
          : 'M3.5 8 H12.5 M8.8 4.2 L12.8 8 L8.8 11.8';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      <path
        d={path}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

/** Handcrafted tailor craft/upgrade chevron crest */
const TailorForgeIcon: React.FC<{ size?: number }> = ({ size = 14 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    aria-hidden="true"
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
  >
    <path
      d="M12 4 L19 11 H14.8 V20 H9.2 V11 H5 Z"
      fill="currentColor"
      stroke={INK}
      strokeWidth="1.8"
      strokeLinejoin="round"
    />
  </svg>
);

/** Bespoke flat-shaded ink garment icon for the 4 physical equipment slots */
const SlotGarmentIcon: React.FC<{ slot: OutfitSlot; size?: number; accent?: string }> = ({
  slot,
  size = 18,
  accent = '#6E2C47',
}) => {
  if (slot === 'HEAD') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
      >
        <path
          d="M5 14 C5 8.8 8.1 5.5 12.2 5.5 C16.3 5.5 19 8.6 19 13.8 V15.2 H5 Z"
          fill={accent}
          stroke={INK}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M8.5 14.5 V9.5 C10 8.2 14 8.2 15.5 9.8 V14.5 Z" fill="#FFFDF7" stroke={INK} strokeWidth="1.3" />
        <path
          d="M3.5 15.2 H20.2 C21.2 15.2 21.6 16.2 21 17.2 C20.3 18.2 18 18.8 14.2 18.8 H6.2 C4.2 18.8 3.2 17.8 3.2 16.5 Z"
          fill="#4A1A2E"
          stroke={INK}
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (slot === 'BODY') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
      >
        <path
          d="M7.5 4.5 L10 6.5 H14 L16.5 4.5 L20.5 8 L18.4 12 L16.8 11 V19.8 H7.2 V11 L5.6 12 L3.5 8 Z"
          fill={accent}
          stroke={INK}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <path d="M9.5 6.5 L12 10 L14.5 6.5" fill="#FAF4E4" stroke={INK} strokeWidth="1.3" strokeLinejoin="round" />
        <line x1="12" y1="10" x2="12" y2="19.2" stroke="#D4982A" strokeWidth="1.6" />
      </svg>
    );
  }
  if (slot === 'LEGS_BOOTS') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
      >
        <path
          d="M6 4.5 H18 V12.5 L17 18.5 H13.2 L12 12 L10.8 18.5 H7 L6 12.5 Z"
          fill={accent}
          stroke={INK}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
        <rect x="6.5" y="17.2" width="4.6" height="2.8" rx="1" fill="#D4982A" stroke={INK} strokeWidth="1.4" />
        <rect x="12.9" y="17.2" width="4.6" height="2.8" rx="1" fill="#D4982A" stroke={INK} strokeWidth="1.4" />
      </svg>
    );
  }
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
    >
      <path
        d="M7.5 5.5 H16.5 L20 19.5 C16 18.2 14 20.5 12 20.5 C10 20.5 8 18.2 4 19.5 Z"
        fill={accent}
        stroke={INK}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <rect x="8" y="4.5" width="8" height="3" rx="1.4" fill="#FAF4E4" stroke={INK} strokeWidth="1.4" />
      <circle cx="12" cy="6" r="1.4" fill="#D4982A" stroke={INK} strokeWidth="1" />
    </svg>
  );
};

/** Crisp currentColor motion-loop icon for walk animation toggle (high contrast on all button tones) */
const WalkMotionIcon: React.FC<{ active: boolean; size?: number }> = ({ active, size = 12 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="none"
    aria-hidden="true"
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
  >
    {active ? (
      <>
        <path
          d="M13 7 A5 5 0 0 0 4.2 4.5 M3 9 A5 5 0 0 0 11.8 11.5"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
        />
        <polyline
          points="4.2,2.2 4.2,4.8 6.8,4.8"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <polyline
          points="11.8,13.8 11.8,11.2 9.2,11.2"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ) : (
      <>
        <rect x="4" y="3.5" width="2.8" height="9" rx="1" fill="currentColor" />
        <rect x="9.2" y="3.5" width="2.8" height="9" rx="1" fill="currentColor" />
      </>
    )}
  </svg>
);

/** Engraved Tier I–IV Pips using `.rpg-tier-pips` / `.rpg-tier-pip` */
const TierPips: React.FC<{ tier: OutfitTier | 0 }> = ({ tier }) => {
  const tierLabel = tier !== 0 ? TIER_NAMES[tier] : 'Chưa mở khóa';
  return (
    <span className="rpg-tier-pips" title={tierLabel} aria-label={tierLabel}>
      {([1, 2, 3, 4] as const).map((pip) => {
        const isFilled = tier >= pip;
        const isMasterwork = tier === 4 && isFilled;
        return (
          <span
            key={pip}
            className={`rpg-tier-pip ${isFilled ? 'filled' : ''} ${isMasterwork ? 'masterwork' : ''}`}
          />
        );
      })}
    </span>
  );
};

function buildFullSetSlots(set: OutfitSetDef): Record<OutfitSlot, string | null> {
  const next: Record<OutfitSlot, string | null> = {
    HEAD: null,
    BODY: null,
    LEGS_BOOTS: null,
    ACCESSORY_CLOAK: null,
  };
  for (const piece of set.pieces) {
    next[piece.slot] = piece.id;
  }
  return next;
}

function buildSpecialSlots(specialId: string): Record<OutfitSlot, string | null> {
  return {
    HEAD: specialId,
    BODY: specialId,
    LEGS_BOOTS: specialId,
    ACCESSORY_CLOAK: specialId,
  };
}

export const WardrobeModal: React.FC<WardrobeModalProps> = ({ assets, onClose }) => {
  const profile = useGameStore((s) => s.profile);
  const batterySaver = useGameStore((s) => s.batterySaver);
  const equipWardrobe = useGameStore((s) => s.equipWardrobe);
  const craftOutfitSet = useGameStore((s) => s.craftOutfitSet);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const isLandscapeCompact = useLandscapeCompact();
  const [firewallExpanded, setFirewallExpanded] = useState(false);

  const handleClose = onClose ?? (() => setActiveModal(null));

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [facing, setFacing] = useState<Direction>('down');
  const [walking, setWalking] = useState(true);
  const [previewLayer, setPreviewLayer] = useState<'combined' | 'pve'>('combined');
  const [previewAuraT4, setPreviewAuraT4] = useState(false);
  const [tryOn, setTryOn] = useState<TryOnPreview | null>(null);
  const [tab, setTab] = useState<WardrobeTab>('pve');
  const [setFilter, setSetFilter] = useState<SetFilter>('all');
  const [search, setSearch] = useState('');
  const [busyAction, setBusyAction] = useState(false);
  const [assetTick, setAssetTick] = useState(0);

  useEffect(() => subscribeAssetReady(() => setAssetTick((n) => n + 1)), []);

  const visualSlots = useMemo<Record<OutfitSlot, string | null>>(() => {
    if (tryOn) return tryOn.slots;
    const eq = profile?.wardrobe.equipped ?? {
      HEAD: null,
      BODY: null,
      LEGS_BOOTS: null,
      ACCESSORY_CLOAK: null,
    };
    const tr = profile?.wardrobe.transmog ?? {
      HEAD: null,
      BODY: null,
      LEGS_BOOTS: null,
      ACCESSORY_CLOAK: null,
    };
    if (previewLayer === 'pve') return eq;
    return {
      HEAD: tr.HEAD ?? eq.HEAD,
      BODY: tr.BODY ?? eq.BODY,
      LEGS_BOOTS: tr.LEGS_BOOTS ?? eq.LEGS_BOOTS,
      ACCESSORY_CLOAK: tr.ACCESSORY_CLOAK ?? eq.ACCESSORY_CLOAK,
    };
  }, [profile?.wardrobe, previewLayer, tryOn]);

  const activeSetSummary = useMemo(() => {
    const counts: Record<string, number> = {};
    const eq = profile?.wardrobe.equipped;
    if (eq) {
      for (const pieceId of Object.values(eq)) {
        if (!pieceId) continue;
        const piece = OUTFIT_PIECES_BY_ID[pieceId];
        if (piece) {
          counts[piece.set_id] = (counts[piece.set_id] ?? 0) + 1;
        }
      }
    }
    let highestTier: OutfitTier = 1;
    for (const [setId, count] of Object.entries(counts)) {
      if (count >= 2) {
        const t = profile?.wardrobe.unlocked_sets[setId] ?? 1;
        if (t > highestTier) highestTier = t;
      }
    }
    const activeSets = Object.entries(counts)
      .filter(([, c]) => c >= 2)
      .map(([setId, count]) => ({
        set: OUTFIT_SETS_BY_ID[setId]!,
        count,
        tier: (profile?.wardrobe.unlocked_sets[setId] ?? 1) as OutfitTier,
      }))
      .filter((x) => Boolean(x.set))
      .sort((a, b) => b.count - a.count);

    const partialSets = Object.entries(counts)
      .filter(([, c]) => c === 1)
      .map(([setId, count]) => ({
        set: OUTFIT_SETS_BY_ID[setId]!,
        count,
      }))
      .filter((x) => Boolean(x.set));

    return { activeSets, partialSets, highestTier, counts };
  }, [profile?.wardrobe]);

  const effectivePreviewTier: OutfitTier = previewAuraT4
    ? 4
    : tryOn
      ? tryOn.tier
      : activeSetSummary.highestTier;

  // Live 5-Layer Trainer Paper-Doll Canvas on Warm Boutique Pedestal
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const mgr = assets ?? getSharedAssetManager();
    const draw = (timeMs: number) => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Handcrafted warm boutique dais (antique oak + plum velvet rug + brass inlay)
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(128, 250, 86, 22, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#C6B089';
      ctx.fill();
      ctx.strokeStyle = '#3B2E26';
      ctx.lineWidth = 3;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(128, 248, 72, 16, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#7A3350';
      ctx.fill();
      ctx.strokeStyle = '#D4982A';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(128, 247, 56, 11, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#8F3F60';
      ctx.fill();
      ctx.restore();

      const walkFrame = walking ? Math.floor(timeMs / 165) % 4 : 0;
      drawTrainerPaperDoll(ctx, mgr, {
        x: 48,
        y: 22,
        facing,
        walkFrame,
        isMoving: walking,
        outfitVisual: visualSlots,
        outfitTier: effectivePreviewTier,
        timeMs,
        scale: 10,
      });
    };

    if (batterySaver) {
      draw(0);
      return;
    }

    let rafId = 0;
    let last = 0;
    const tick = (now: number) => {
      if (now - last >= 75) {
        last = now;
        draw(now);
      }
      rafId = requestAnimationFrame(tick);
    };
    draw(0);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [facing, walking, visualSlots, effectivePreviewTier, batterySaver, assets, assetTick]);

  const wardrobe = profile?.wardrobe;

  const unlockedSetsCount = useMemo(
    () => (wardrobe ? Object.keys(wardrobe.unlocked_sets).length : 0),
    [wardrobe],
  );

  const activeTransmogCount = useMemo(() => {
    if (!wardrobe) return 0;
    return SLOTS.filter((s) => Boolean(wardrobe.transmog[s.id])).length;
  }, [wardrobe]);

  const activePveCount = useMemo(() => {
    if (!wardrobe) return 0;
    return SLOTS.filter((s) => Boolean(wardrobe.equipped[s.id])).length;
  }, [wardrobe]);

  const filteredSets = useMemo(() => {
    if (!wardrobe) return [];
    const q = search.trim().toLowerCase();
    return OUTFIT_SETS_LIST.filter((set) => {
      const isUnlocked = Boolean(wardrobe.unlocked_sets[set.id]);
      const pveWorn = set.pieces.some((p) => wardrobe.equipped[p.slot] === p.id);
      const trWorn = set.pieces.some((p) => wardrobe.transmog[p.slot] === p.id);

      if (setFilter === 'unlocked' && !isUnlocked) return false;
      if (setFilter === 'equipped') {
        if (tab === 'transmog' ? !trWorn : !pveWorn) return false;
      }

      if (!q) return true;
      const typeVi = (TYPE_CHART.types[set.type]?.name_vi ?? set.type).toLowerCase();
      return (
        set.name_vi.toLowerCase().includes(q) ||
        set.type.toLowerCase().includes(q) ||
        typeVi.includes(q) ||
        set.source_hint.toLowerCase().includes(q) ||
        set.pieces.some((p) => p.name_vi.toLowerCase().includes(q))
      );
    });
  }, [wardrobe, search, setFilter, tab]);

  if (!profile || !wardrobe) return null;

  const pityProgress = Math.min(5, profile.pity_raid_counter);
  const unlockedSpecialSet = new Set(wardrobe.unlocked_special);

  const resolvePieceLabel = (pieceId: string | null): string => {
    if (!pieceId) return 'Mặc định';
    return (
      OUTFIT_PIECES_BY_ID[pieceId]?.name_vi ??
      SPECIAL_OUTFITS_BY_ID[pieceId]?.name_vi ??
      pieceId
    );
  };

  const resolvePieceAccent = (pieceId: string | null): string => {
    if (!pieceId) return '#8B7968';
    const piece = OUTFIT_PIECES_BY_ID[pieceId];
    if (piece) {
      return TYPE_CHART.types[piece.type]?.color ?? '#6E2C47';
    }
    return '#D4982A';
  };

  const runAction = async (fn: () => Promise<void>) => {
    if (busyAction) return;
    setBusyAction(true);
    try {
      await fn();
    } finally {
      setBusyAction(false);
    }
  };

  const handleEquipPiece = (slot: OutfitSlot, pieceId: string | null, isTransmog: boolean) =>
    void runAction(async () => {
      setTryOn(null);
      if (isTransmog) {
        setPreviewLayer('combined');
      } else if (wardrobe.transmog[slot]) {
        setPreviewLayer('pve');
      }
      await equipWardrobe(slot, pieceId, isTransmog);
    });

  const handleEquipFullSet = (set: OutfitSetDef, isTransmog: boolean) =>
    void runAction(async () => {
      setTryOn(null);
      if (isTransmog) {
        setPreviewLayer('combined');
      } else if (set.pieces.some((piece) => Boolean(wardrobe.transmog[piece.slot]))) {
        setPreviewLayer('pve');
      }
      const currentMap = isTransmog ? wardrobe.transmog : wardrobe.equipped;
      for (const piece of set.pieces) {
        if (currentMap[piece.slot] !== piece.id) {
          await equipWardrobe(piece.slot, piece.id, isTransmog);
        }
      }
    });

  const handleUnequipFullSet = (set: OutfitSetDef, isTransmog: boolean) =>
    void runAction(async () => {
      setTryOn(null);
      const currentMap = isTransmog ? wardrobe.transmog : wardrobe.equipped;
      if (
        !isTransmog &&
        set.pieces.some((piece) => currentMap[piece.slot] === piece.id && Boolean(wardrobe.transmog[piece.slot]))
      ) {
        setPreviewLayer('pve');
      }
      for (const piece of set.pieces) {
        if (currentMap[piece.slot] === piece.id) {
          await equipWardrobe(piece.slot, null, isTransmog);
        }
      }
    });

  const handleClearLayer = (isTransmog: boolean) =>
    void runAction(async () => {
      setTryOn(null);
      if (!isTransmog && activeTransmogCount > 0) {
        setPreviewLayer('pve');
      }
      const currentMap = isTransmog ? wardrobe.transmog : wardrobe.equipped;
      for (const s of SLOTS) {
        if (currentMap[s.id]) {
          await equipWardrobe(s.id, null, isTransmog);
        }
      }
    });

  const handleCraftOrUpgrade = (setId: string) =>
    void runAction(async () => {
      await craftOutfitSet(setId);
    });

  const handleApplySpecialTransmog = (sp: SpecialOutfitDef) =>
    void runAction(async () => {
      setTryOn(null);
      setPreviewLayer('combined');
      for (const s of SLOTS) {
        if (wardrobe.transmog[s.id] !== sp.id) {
          await equipWardrobe(s.id, sp.id, true);
        }
      }
    });

  const handleRemoveSpecialTransmog = (sp: SpecialOutfitDef) =>
    void runAction(async () => {
      setTryOn(null);
      for (const s of SLOTS) {
        if (wardrobe.transmog[s.id] === sp.id) {
          await equipWardrobe(s.id, null, true);
        }
      }
    });

  const toggleTryOnSet = (set: OutfitSetDef) => {
    if (tryOn?.label === set.name_vi) {
      setTryOn(null);
      return;
    }
    const unlockedTier = wardrobe.unlocked_sets[set.id] ?? 1;
    setTryOn({
      label: set.name_vi,
      slots: buildFullSetSlots(set),
      tier: unlockedTier,
    });
  };

  const toggleTryOnSpecial = (sp: SpecialOutfitDef) => {
    if (tryOn?.label === sp.name_vi) {
      setTryOn(null);
      return;
    }
    setTryOn({
      label: sp.name_vi,
      slots: buildSpecialSlots(sp.id),
      tier: 4,
    });
  };

  return (
    <div className="rpg-modal rpg-theme-wardrobe">
      {/* DEEP PLUM-BURGUNDY BOUTIQUE ATELIER HEADER */}
      <div className="rpg-header">
        <div className="rpg-header-main">
          <div className="rpg-header-emblem">
            <RpgWardrobeIcon size={25} title="Tủ Đồ 18 Hệ & Ảo Hóa" />
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 className="rpg-header-title">Tủ Đồ 18 Hệ &amp; Ảo Hóa</h2>
            <div className="rpg-header-sub">
              Phòng Thử Đồ Paper-Doll 5 Lớp • Chế Tác Tier I–IV • Ảo Hóa Tự Do
            </div>
          </div>
        </div>

        <div className="rpg-header-right">
          <span
            className="rpg-coin-badge"
            title={`Đã mở khóa ${unlockedSetsCount}/18 Bộ Trang Phục Hệ • Bậc hiệu lực cao nhất: ${TIER_NAMES[activeSetSummary.highestTier]}`}
          >
            <RpgStarSealIcon size={15} />
            <span>
              {unlockedSetsCount}/18 · T{TIER_ROMAN[activeSetSummary.highestTier]}
            </span>
          </span>
          <button
            type="button"
            className="rpg-close-btn"
            onClick={handleClose}
            aria-label="Đóng Tủ Đồ 18 Hệ"
            title="Đóng (ESC)"
          >
            <RpgCloseIcon size={17} />
          </button>
        </div>
      </div>

      {/* STITCHED BOUTIQUE TABS */}
      <div className="rpg-tabs" role="tablist" aria-label="Danh mục Tủ Đồ & Ảo Hóa">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pve'}
          className={`rpg-tab ${tab === 'pve' ? 'active' : ''}`}
          onClick={() => {
            setTab('pve');
            setSetFilter('all');
          }}
        >
          <RpgWardrobeIcon size={16} />
          <span>Trang Bị 18 Hệ</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'transmog'}
          className={`rpg-tab ${tab === 'transmog' ? 'active' : ''}`}
          onClick={() => {
            setTab('transmog');
            setSetFilter('all');
            setPreviewLayer('combined');
          }}
        >
          <RpgSparkleIcon size={16} />
          <span>Ảo Hóa (Transmog)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'special'}
          className={`rpg-tab ${tab === 'special' ? 'active' : ''}`}
          onClick={() => {
            setTab('special');
            setPreviewLayer('combined');
          }}
        >
          <RpgTrophyIcon size={16} />
          <span>Bộ Đặc Biệt</span>
        </button>
      </div>

      {/* MODAL BODY */}
      <div className="rpg-body">
        {/* OFFICIAL ZERO-P2W PVP FIREWALL PARCHMENT SEAL BANNER */}
        <div className="rpg-firewall-banner-wrap" style={{ padding: '8px 14px 0', flexShrink: 0 }}>
          <div className="rpg-firewall-banner">
            <RpgShieldIcon size={isLandscapeCompact ? 16 : 22} title="Tường Lửa Zero-P2W PvP" />
            {isLandscapeCompact && !firewallExpanded ? (
              <div
                style={{
                  minWidth: 0,
                  flex: 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span
                  style={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    minWidth: 0,
                  }}
                >
                  <strong style={{ color: '#4A1A2E' }}>TƯỜNG LỬA ZERO-P2W PVP:</strong> Chỉ số Bộ chỉ hiệu lực{' '}
                  <strong>PvE/Raid</strong>, khóa cứng <strong>0%</strong> khi vào <strong>PvP</strong>!
                </span>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                  onClick={() => setFirewallExpanded(true)}
                  style={{ flexShrink: 0 }}
                >
                  Chi tiết
                </button>
              </div>
            ) : (
              <div style={{ minWidth: 0, flex: 1 }}>
                <strong style={{ color: '#4A1A2E' }}>TƯỜNG LỬA ZERO-P2W PVP (SSOT-2):</strong>{' '}
                100% chỉ số Bộ Trang Phục Hệ (bắt <strong>1.15×–1.20×</strong>, miễn nhiễm địa hình,{' '}
                <strong>+25% HA</strong>, <strong>+1 roll Alpha/Shiny</strong>) chỉ hiệu lực trong{' '}
                <strong>PvE / Thám Hiểm / Raid</strong>. Khi vào{' '}
                <strong>PvP Xếp Hạng (WE-09) &amp; Bang Chiến (WE-10)</strong>, chỉ số khóa cứng{' '}
                <strong>0%</strong> — giữ trọn ngoại hình <strong>Ảo hóa</strong>!
                {isLandscapeCompact && (
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                    onClick={() => setFirewallExpanded(false)}
                    style={{ marginLeft: 8 }}
                  >
                    Thu gọn
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* 2-COLUMN FITTING ROOM + ATELIER CATALOG SPLIT */}
        <div className="rpg-split rpg-split-wide-right">
          {/* ==============================================================
              LEFT COLUMN: FITTING MIRROR, 4 SLOTS, ACTIVE SET BONUS & PITY
             ============================================================== */}
          <div className="rpg-pane">
            <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1, gap: 10 }}>
              {/* Framed Linen Fitting Mirror Stage */}
              <div className="rpg-mirror-stage">
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 6,
                    width: '100%',
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="rpg-section-label">Gương Thử Đồ 5 Lớp</span>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <TierPips tier={effectivePreviewTier} />
                    <span
                      className={`rpg-pill ${
                        effectivePreviewTier === 4 ? 'rpg-pill-gold' : 'rpg-pill-plum'
                      }`}
                    >
                      T{TIER_ROMAN[effectivePreviewTier]}
                    </span>
                  </div>
                </div>

                {/* Try-On Indicator Strip */}
                {tryOn && (
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                      padding: '5px 8px',
                      background: 'rgba(245, 158, 11, 0.16)',
                      border: '1.5px solid rgba(251, 191, 36, 0.5)',
                      borderRadius: 6,
                      fontSize: 11,
                      fontWeight: 700,
                      color: 'var(--rpg-ink-gold)',
                    }}
                  >
                    <span
                      style={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                        minWidth: 0,
                      }}
                    >
                      Đang mặc thử: {tryOn.label}
                    </span>
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                      onClick={() => setTryOn(null)}
                      style={{ minHeight: 22, padding: '2px 6px' }}
                    >
                      Hoàn tác
                    </button>
                  </div>
                )}

                {/* Warm Ivory Pedestal & Live Animated Canvas */}
                <div className="rpg-mirror-pedestal" style={{ width: '100%' }}>
                  <canvas
                    ref={canvasRef}
                    className="rpg-wardrobe-canvas"
                    width={256}
                    height={288}
                    aria-label="Mô hình nhân vật 5 lớp trực tiếp"
                    style={{
                      width: 148,
                      height: 166,
                      display: 'block',
                      imageRendering: 'auto',
                    }}
                  />
                </div>

                {/* 4 Direction Rotation Controls */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                    gap: 4,
                    width: '100%',
                  }}
                >
                  {DIRECTIONS.map((d) => (
                    <button
                      key={d.dir}
                      type="button"
                      className={`rpg-btn rpg-btn-xs ${
                        facing === d.dir ? 'rpg-btn-plum' : 'rpg-btn-ghost'
                      }`}
                      style={{ padding: '4px 4px', gap: 3 }}
                      onClick={() => setFacing(d.dir)}
                    >
                      <DirectionArrowIcon dir={d.dir} size={11} />
                      <span>{d.label}</span>
                    </button>
                  ))}
                </div>

                {/* Walk Animation, Layer Mode & Tier IV Masterwork Aura Controls */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, width: '100%' }}>
                  <button
                    type="button"
                    className={`rpg-btn rpg-btn-xs ${walking ? 'rpg-btn-forest' : 'rpg-btn-ghost'}`}
                    style={{ flex: '1 1 88px' }}
                    onClick={() => setWalking((w) => !w)}
                  >
                    <WalkMotionIcon active={walking} size={12} />
                    <span>{walking ? 'Bước đi' : 'Đứng yên'}</span>
                  </button>

                  <button
                    type="button"
                    className={`rpg-btn rpg-btn-xs ${
                      previewLayer === 'combined' ? 'rpg-btn-plum' : 'rpg-btn-ghost'
                    }`}
                    style={{ flex: '1 1 92px' }}
                    onClick={() => {
                      setTryOn(null);
                      setPreviewLayer((m) => (m === 'combined' ? 'pve' : 'combined'));
                    }}
                  >
                    <span>{previewLayer === 'combined' ? 'Xem: Ảo hóa' : 'Xem: Gốc PvE'}</span>
                  </button>

                  <button
                    type="button"
                    className={`rpg-btn rpg-btn-xs ${
                      previewAuraT4 || effectivePreviewTier === 4
                        ? 'rpg-btn-gold'
                        : 'rpg-btn-ghost'
                    }`}
                    style={{ flex: '1 1 92px' }}
                    onClick={() => setPreviewAuraT4((v) => !v)}
                    title="Bật hoặc tắt xem trước Hào Quang Tier IV Masterwork"
                  >
                    <RpgSparkleIcon size={12} />
                    <span>Hào quang IV</span>
                  </button>
                </div>

                {previewLayer === 'pve' && activeTransmogCount > 0 && (
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 5,
                      padding: '6px 8px',
                      background: 'rgba(245, 158, 11, 0.16)',
                      border: '1.5px solid rgba(251, 191, 36, 0.5)',
                      borderRadius: 6,
                      fontSize: 11,
                      lineHeight: 1.35,
                      color: 'var(--rpg-ink-gold)',
                    }}
                  >
                    <span>
                      Đang xem lớp <b>Gốc PvE</b>. Có {activeTransmogCount} ô Ảo hóa đang bật sẽ đè ngoài thế giới.
                    </span>
                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="rpg-btn rpg-btn-xs rpg-btn-plum"
                        disabled={busyAction}
                        onClick={() => handleClearLayer(true)}
                        style={{ minHeight: 22, padding: '2px 7px' }}
                      >
                        Gỡ Ảo hóa
                      </button>
                      <button
                        type="button"
                        className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                        onClick={() => setPreviewLayer('combined')}
                        style={{ minHeight: 22, padding: '2px 7px' }}
                      >
                        Xem lại Ảo hóa
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* 4 Physical Equipment Slot Cards */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 6,
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="rpg-section-label">4 Ô Trang Bị Hiện Tại</span>
                  {(activePveCount > 0 || activeTransmogCount > 0) && (
                    <div style={{ display: 'inline-flex', gap: 4 }}>
                      {activePveCount > 0 && (
                        <button
                          type="button"
                          className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                          disabled={busyAction}
                          onClick={() => handleClearLayer(false)}
                          style={{ minHeight: 22, padding: '2px 6px', fontSize: 10.5 }}
                        >
                          Tháo PvE
                        </button>
                      )}
                      {activeTransmogCount > 0 && (
                        <button
                          type="button"
                          className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                          disabled={busyAction}
                          onClick={() => handleClearLayer(true)}
                          style={{ minHeight: 22, padding: '2px 6px', fontSize: 10.5 }}
                        >
                          Gỡ Ảo hóa
                        </button>
                      )}
                    </div>
                  )}
                </div>

                <div className="rpg-slot-rack">
                  {SLOTS.map((slot) => {
                    const pveId = wardrobe.equipped[slot.id];
                    const trId = wardrobe.transmog[slot.id];
                    const hasAny = Boolean(pveId || trId);
                    const accentColor = resolvePieceAccent(trId ?? pveId);

                    return (
                      <div
                        key={slot.id}
                        className={`rpg-slot-card ${hasAny ? 'equipped' : ''}`}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 5,
                            marginBottom: 2,
                          }}
                        >
                          <SlotGarmentIcon slot={slot.id} size={17} accent={accentColor} />
                          <span
                            style={{
                              fontSize: 11.5,
                              fontWeight: 800,
                              color: 'var(--rpg-ink)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {slot.label}
                          </span>
                        </div>

                        {/* PvE Piece Row */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 4,
                            fontSize: 10.5,
                            minWidth: 0,
                          }}
                        >
                          <span
                            style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              color: pveId ? 'var(--rpg-ink)' : 'var(--rpg-ink-faint)',
                              flex: 1,
                              minWidth: 0,
                            }}
                            title={`Trang bị PvE: ${resolvePieceLabel(pveId)}`}
                          >
                            <strong style={{ color: 'var(--rpg-ink-muted)' }}>PvE:</strong>{' '}
                            {resolvePieceLabel(pveId)}
                          </span>
                          {pveId && (
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                              disabled={busyAction}
                              onClick={() => handleEquipPiece(slot.id, null, false)}
                              title={`Tháo ${slot.label} (PvE)`}
                              aria-label={`Tháo ${slot.label} PvE`}
                              style={{
                                minHeight: 20,
                                width: 20,
                                padding: 0,
                                flexShrink: 0,
                              }}
                            >
                              <RpgCloseIcon size={10} />
                            </button>
                          )}
                        </div>

                        {/* Transmog Piece Row */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 4,
                            fontSize: 10.5,
                            minWidth: 0,
                          }}
                        >
                          <span
                            style={{
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              color: trId ? '#6E2C47' : 'var(--rpg-ink-faint)',
                              fontWeight: trId ? 700 : 500,
                              flex: 1,
                              minWidth: 0,
                            }}
                            title={`Ảo hóa (Transmog): ${trId ? resolvePieceLabel(trId) : 'Theo PvE'}`}
                          >
                            <strong style={{ color: '#6E2C47' }}>Ảo:</strong>{' '}
                            {trId ? resolvePieceLabel(trId) : 'Theo PvE'}
                          </span>
                          {trId && (
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                              disabled={busyAction}
                              onClick={() => handleEquipPiece(slot.id, null, true)}
                              title={`Gỡ Ảo hóa ${slot.label}`}
                              aria-label={`Gỡ Ảo hóa ${slot.label}`}
                              style={{
                                minHeight: 20,
                                width: 20,
                                padding: 0,
                                flexShrink: 0,
                              }}
                            >
                              <RpgCloseIcon size={10} />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Active Elemental Set Bonus Parchment Summary */}
              <div className="rpg-well" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <span className="rpg-section-label">Hiệu Ứng Bộ Đang Kích Hoạt (PvE)</span>
                  {activeSetSummary.activeSets.length > 0 && (
                    <span className="rpg-pill rpg-pill-forest">
                      <RpgCheckSealIcon size={11} /> Đang bật
                    </span>
                  )}
                </div>

                {activeSetSummary.activeSets.length > 0 ? (
                  activeSetSummary.activeSets.map((item) => (
                    <div
                      key={item.set.id}
                      className="rpg-card"
                      style={{
                        padding: '8px 9px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                        borderColor: item.count >= 4 ? '#D4982A' : '#5DA17E',
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 6,
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                          <TypeBadge type={item.set.type} size="xs" />
                          <strong style={{ fontSize: 12, color: 'var(--rpg-ink)' }}>
                            {item.set.name_vi}
                          </strong>
                        </div>
                        <span
                          className={`rpg-pill ${
                            item.count >= 4 ? 'rpg-pill-gold' : 'rpg-pill-forest'
                          }`}
                        >
                          {item.count}/4 món · T{TIER_ROMAN[item.tier]}
                        </span>
                      </div>

                      <div style={{ fontSize: 11, lineHeight: 1.45, color: 'var(--rpg-ink)' }}>
                        <div>
                          <strong style={{ color: '#1E5A3D' }}>
                            2/4 (×{item.set.bonus_gear_2pc.toFixed(2)}):
                          </strong>{' '}
                          {item.set.set_2pc_desc}
                        </div>
                        <div
                          style={{
                            marginTop: 3,
                            color: item.count >= 4 ? 'var(--rpg-ink)' : 'var(--rpg-ink-muted)',
                            opacity: item.count >= 4 ? 1 : 0.78,
                          }}
                        >
                          <strong style={{ color: item.count >= 4 ? 'var(--rpg-ink-gold)' : 'var(--rpg-ink-muted)' }}>
                            4/4 {item.count >= 4 ? '(Kích hoạt)' : '(Cần đủ 4 món)'}:
                          </strong>{' '}
                          {item.set.set_4pc_desc}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)', lineHeight: 1.45 }}>
                    {activeSetSummary.partialSets.length > 0 ? (
                      <>
                        Đang mặc 1/4 món của{' '}
                        <strong style={{ color: 'var(--rpg-ink)' }}>
                          {activeSetSummary.partialSets.map((p) => p.set.name_vi).join(', ')}
                        </strong>
                        . Mặc thêm 1 món cùng hệ để kích hoạt mốc <strong>2/4</strong>!
                      </>
                    ) : (
                      <>
                        Chưa kích hoạt hiệu ứng bộ PvE. Mặc <strong>2/4</strong> hoặc{' '}
                        <strong>4/4</strong> món cùng Hệ để nhận thưởng tỷ lệ bắt, miễn nhiễm địa
                        hình và <strong>+1 roll Alpha/Shiny</strong>.
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Raid Blueprint Pity Counter (/5) & Emblems */}
              <div className="rpg-card" style={{ padding: '9px 10px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 6,
                    marginBottom: 6,
                  }}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 5,
                      fontSize: 11.5,
                      fontWeight: 800,
                      color: '#4A1A2E',
                    }}
                  >
                    <RpgRaidIcon size={15} />
                    <span>Bảo Hiểm Pity Raid Bản Vẽ</span>
                  </span>
                  <span className="rpg-pill rpg-pill-gold">{pityProgress}/5</span>
                </div>

                <div className="rpg-progress-track">
                  <div
                    className="rpg-progress-fill"
                    style={{
                      width: `${Math.round((pityProgress / 5) * 100)}%`,
                      background: '#D4982A',
                    }}
                  />
                </div>

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: 6,
                    fontSize: 11,
                    color: 'var(--rpg-ink-muted)',
                    marginTop: 6,
                  }}
                >
                  <span>
                    Huy hiệu Raid:{' '}
                    <strong style={{ color: 'var(--rpg-ink)' }}>{profile.raid_emblems}</strong>
                  </span>
                  <span>Đủ 5/5 chắc chắn rơi Bản Vẽ!</span>
                </div>
              </div>
            </div>
          </div>

          {/* ==============================================================
              RIGHT COLUMN: ELEMENTAL SETS, TRANSMOG & SPECIAL OUTFITS CATALOG
             ============================================================== */}
          <div className={`rpg-pane ${isLandscapeCompact ? 'rpg-pane-scroll-all' : ''}`}>
            {/* TAB 1 & TAB 2: ELEMENTAL SETS CATALOG (PVE OR TRANSMOG) */}
            {(tab === 'pve' || tab === 'transmog') && (
              <>
                {/* Filter Pills & Search Strip */}
                <div
                  className="rpg-well"
                  style={{
                    padding: '7px 9px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    flexWrap: 'wrap',
                    flexShrink: 0,
                  }}
                >
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${setFilter === 'all' ? 'active' : ''}`}
                    onClick={() => setSetFilter('all')}
                  >
                    Tất cả (18)
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${setFilter === 'unlocked' ? 'active' : ''}`}
                    onClick={() => setSetFilter('unlocked')}
                  >
                    Đã mở ({unlockedSetsCount})
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${setFilter === 'equipped' ? 'active' : ''}`}
                    onClick={() => setSetFilter('equipped')}
                  >
                    {tab === 'transmog' ? `Đang ảo hóa (${activeTransmogCount})` : 'Đang mặc'}
                  </button>

                  {tab === 'transmog' && activeTransmogCount > 0 && (
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                      disabled={busyAction}
                      onClick={() => handleClearLayer(true)}
                    >
                      Gỡ toàn bộ Ảo hóa
                    </button>
                  )}

                  <div className="rpg-search-wrap" style={{ minWidth: 145 }}>
                    <RpgSearchIcon size={15} />
                    <input
                      type="text"
                      className="rpg-input"
                      style={{ minHeight: 30, paddingTop: 4, paddingBottom: 4, fontSize: 12 }}
                      placeholder="Tìm bộ hệ, món đồ..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                </div>

                {tab === 'transmog' && (
                  <div
                    style={{
                      padding: '6px 10px',
                      background: '#F6E6ED',
                      border: '1.5px solid #B47791',
                      borderRadius: 7,
                      fontSize: 11.5,
                      color: '#4A1A2E',
                      lineHeight: 1.4,
                      flexShrink: 0,
                    }}
                  >
                    <strong>Xưởng Ảo Hóa (Transmog):</strong> Thay đổi diện mạo nhân vật trên bản
                    đồ, trận đấu và PvP mà vẫn giữ nguyên <strong>100% chỉ số Bộ PvE</strong> bên
                    dưới.
                  </div>
                )}

                {/* Scrollable Catalog Ledger (expands cleanly on mobile via .rpg-inspect-card) */}
                <div
                  className="rpg-inspect-card rpg-scroll"
                  style={{
                    flex: 1,
                    padding: 10,
                    gap: 10,
                    background: 'var(--rpg-paper-2)',
                  }}
                >
                  {filteredSets.length === 0 ? (
                    <div className="rpg-empty">
                      Không tìm thấy bộ trang phục phù hợp với bộ lọc hiện tại.
                    </div>
                  ) : (
                    filteredSets.map((set) => {
                      const currentTier = wardrobe.unlocked_sets[set.id];
                      const isUnlocked = Boolean(currentTier);
                      const isTransmogMode = tab === 'transmog';
                      const activeLayerMap = isTransmogMode ? wardrobe.transmog : wardrobe.equipped;
                      const wornCount = set.pieces.filter(
                        (p) => activeLayerMap[p.slot] === p.id,
                      ).length;
                      const isFullWorn = wornCount === set.pieces.length;
                      const isTrying = tryOn?.label === set.name_vi;

                      return (
                        <div
                          key={set.id}
                          className={`rpg-card ${wornCount > 0 || isTrying ? 'selected' : ''}`}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                            padding: 10,
                            borderColor:
                              currentTier === 4
                                ? '#D4982A'
                                : wornCount > 0
                                  ? '#6E2C47'
                                  : undefined,
                          }}
                        >
                          {/* Set Header Row */}
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              flexWrap: 'wrap',
                              gap: 6,
                            }}
                          >
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                flexWrap: 'wrap',
                                minWidth: 0,
                              }}
                            >
                              <TypeBadge type={set.type} size="sm" />
                              <strong style={{ fontSize: 13.5, color: 'var(--rpg-ink)' }}>
                                {set.name_vi}
                              </strong>
                              <TierPips tier={currentTier ?? 0} />
                              <span
                                className={`rpg-pill ${
                                  currentTier === 4
                                    ? 'rpg-pill-gold'
                                    : isUnlocked
                                      ? 'rpg-pill-plum'
                                      : 'rpg-pill-muted'
                                }`}
                              >
                                {isUnlocked ? (
                                  <>
                                    <RpgCheckSealIcon size={11} />
                                    <span>{TIER_NAMES[currentTier!]}</span>
                                  </>
                                ) : (
                                  <>
                                    <RpgLockIcon size={11} />
                                    <span>Chưa mở</span>
                                  </>
                                )}
                              </span>
                              {wornCount > 0 && (
                                <span className="rpg-pill rpg-pill-forest">
                                  {isTransmogMode ? `Ảo hóa ${wornCount}/4` : `Mặc ${wornCount}/4`}
                                </span>
                              )}
                            </div>

                            {/* Set-level Action Buttons */}
                            <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className={`rpg-btn rpg-btn-xs ${
                                  isTrying ? 'rpg-btn-gold' : 'rpg-btn-ghost'
                                }`}
                                onClick={() => toggleTryOnSet(set)}
                                title="Mặc thử toàn bộ trang phục này lên gương"
                              >
                                {isTrying ? 'Đang thử' : 'Thử đồ'}
                              </button>

                              {isUnlocked && (
                                <button
                                  type="button"
                                  className={`rpg-btn rpg-btn-xs ${
                                    isFullWorn ? 'rpg-btn-ghost' : 'rpg-btn-plum'
                                  }`}
                                  disabled={busyAction}
                                  onClick={() =>
                                    isFullWorn
                                      ? handleUnequipFullSet(set, isTransmogMode)
                                      : handleEquipFullSet(set, isTransmogMode)
                                  }
                                >
                                  {isTransmogMode
                                    ? isFullWorn
                                      ? 'Gỡ cả bộ'
                                      : 'Ảo hóa cả bộ'
                                    : isFullWorn
                                      ? 'Tháo cả bộ'
                                      : 'Mặc cả bộ'}
                                </button>
                              )}

                              {!isTransmogMode && (
                                <button
                                  type="button"
                                  className={`rpg-btn rpg-btn-xs ${
                                    currentTier === 4 ? 'rpg-btn-ghost' : 'rpg-btn-gold'
                                  }`}
                                  disabled={currentTier === 4 || busyAction}
                                  onClick={() => handleCraftOrUpgrade(set.id)}
                                >
                                  <TailorForgeIcon size={12} />
                                  <span>
                                    {!isUnlocked
                                      ? 'Chế Tạo T1'
                                      : currentTier === 4
                                        ? 'Tối Đa IV'
                                        : `Nâng Tier ${TIER_ROMAN[((currentTier ?? 1) + 1) as OutfitTier]}`}
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>

                          {/* PvE Bonuses & Source Hint */}
                          {!isTransmogMode ? (
                            <div
                              className="rpg-well"
                              style={{
                                padding: '7px 9px',
                                fontSize: 11.5,
                                lineHeight: 1.45,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: 2,
                              }}
                            >
                              <div>
                                <strong style={{ color: 'var(--rpg-ink-emerald)' }}>
                                  Bộ 2/4 (×{set.bonus_gear_2pc.toFixed(2)}):
                                </strong>{' '}
                                {set.set_2pc_desc}
                              </div>
                              <div>
                                <strong style={{ color: 'var(--rpg-ink-gold)' }}>Bộ 4/4:</strong>{' '}
                                {set.set_4pc_desc}
                              </div>
                              <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)', marginTop: 1 }}>
                                Nguồn bản vẽ: {set.source_hint}
                              </div>
                            </div>
                          ) : (
                            <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)' }}>
                              Nguồn mở khóa: <strong style={{ color: 'var(--rpg-ink)' }}>{set.source_hint}</strong>
                            </div>
                          )}

                          {/* 4 Individual Garment Pieces */}
                          <div
                            style={{
                              display: 'grid',
                              gridTemplateColumns: 'repeat(auto-fit, minmax(205px, 1fr))',
                              gap: 6,
                            }}
                          >
                            {set.pieces.map((piece) => {
                              const isEquippedPve = wardrobe.equipped[piece.slot] === piece.id;
                              const isEquippedTr = wardrobe.transmog[piece.slot] === piece.id;
                              const isActiveHere = isTransmogMode ? isEquippedTr : isEquippedPve;

                              return (
                                <div
                                  key={piece.id}
                                  style={{
                                    background: isActiveHere ? 'rgba(157, 23, 77, 0.24)' : 'var(--rpg-paper)',
                                    border: `1.5px solid ${
                                      isActiveHere ? '#F472B6' : 'var(--rpg-border-soft)'
                                    }`,
                                    borderRadius: 6,
                                    padding: '6px 8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 6,
                                    minWidth: 0,
                                  }}
                                >
                                  <div style={{ minWidth: 0, flex: 1 }}>
                                    <div
                                      style={{
                                        fontSize: 10,
                                        fontWeight: 800,
                                        textTransform: 'uppercase',
                                        letterSpacing: '0.04em',
                                        color: 'var(--rpg-ink-muted)',
                                      }}
                                    >
                                      {SLOT_SHORT_LABEL[piece.slot]}
                                      {!isTransmogMode && isEquippedTr && (
                                        <span style={{ color: 'var(--rpg-ink-crimson)', marginLeft: 5 }}>
                                          · Đang ảo hóa
                                        </span>
                                      )}
                                      {isTransmogMode && isEquippedPve && (
                                        <span style={{ color: 'var(--rpg-ink-emerald)', marginLeft: 5 }}>
                                          · Đang mặc PvE
                                        </span>
                                      )}
                                    </div>
                                    <div
                                      style={{
                                        fontSize: 11.5,
                                        fontWeight: 700,
                                        color: 'var(--rpg-ink)',
                                        lineHeight: 1.3,
                                      }}
                                    >
                                      {piece.name_vi}
                                    </div>
                                  </div>

                                  <button
                                    type="button"
                                    className={`rpg-btn rpg-btn-xs ${
                                      isActiveHere
                                        ? isTransmogMode
                                          ? 'rpg-btn-plum'
                                          : 'rpg-btn-forest'
                                        : 'rpg-btn-ghost'
                                    }`}
                                    disabled={!isUnlocked || busyAction}
                                    onClick={() =>
                                      handleEquipPiece(
                                        piece.slot,
                                        isActiveHere ? null : piece.id,
                                        isTransmogMode,
                                      )
                                    }
                                    style={{ flexShrink: 0 }}
                                  >
                                    {isTransmogMode
                                      ? isEquippedTr
                                        ? 'Gỡ'
                                        : 'Ảo hóa'
                                      : isEquippedPve
                                        ? 'Tháo'
                                        : 'Mặc'}
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </>
            )}

            {/* TAB 3: 6 SPECIAL MILESTONE OUTFITS */}
            {tab === 'special' && (
              <>
                <div
                  className="rpg-well"
                  style={{
                    padding: '8px 11px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    flexWrap: 'wrap',
                    flexShrink: 0,
                  }}
                >
                  <div style={{ fontSize: 12, color: 'var(--rpg-ink)', lineHeight: 1.4 }}>
                    <strong>6 Lễ Phục Danh Dự ({wardrobe.unlocked_special.length}/6):</strong>{' '}
                    Mở khóa qua cột mốc cốt truyện &amp; Pokédex. Áp dụng toàn bộ 4 vị trí Ảo hóa
                    (0% PvP).
                  </div>
                  {activeTransmogCount > 0 && (
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                      disabled={busyAction}
                      onClick={() => handleClearLayer(true)}
                    >
                      Gỡ Ảo hóa hiện tại
                    </button>
                  )}
                </div>

                <div
                  className="rpg-inspect-card rpg-scroll"
                  style={{
                    flex: 1,
                    padding: 10,
                    background: 'var(--rpg-paper-2)',
                  }}
                >
                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
                      gap: 10,
                      alignContent: 'start',
                    }}
                  >
                    {SPECIAL_OUTFITS_LIST.map((sp) => {
                      const unlocked = unlockedSpecialSet.has(sp.id);
                      const isFullyApplied = SLOTS.every((s) => wardrobe.transmog[s.id] === sp.id);
                      const isTrying = tryOn?.label === sp.name_vi;

                      return (
                        <div
                          key={sp.id}
                          className={`rpg-card ${unlocked || isTrying ? 'selected' : ''}`}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 8,
                            padding: 11,
                            borderColor: isFullyApplied
                              ? '#F472B6'
                              : unlocked
                                ? '#FBBF24'
                                : undefined,
                          }}
                        >
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'flex-start',
                              gap: 6,
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                              <RpgTrophyIcon size={18} />
                              <strong
                                style={{
                                  fontSize: 13.5,
                                  color: 'var(--rpg-ink)',
                                  lineHeight: 1.25,
                                }}
                              >
                                {sp.name_vi}
                              </strong>
                            </div>
                            <span
                              className={`rpg-pill ${
                                isFullyApplied
                                  ? 'rpg-pill-plum'
                                  : unlocked
                                    ? 'rpg-pill-forest'
                                    : 'rpg-pill-muted'
                              }`}
                            >
                              {isFullyApplied ? (
                                <>
                                  <RpgSparkleIcon size={11} />
                                  <span>Đang mặc</span>
                                </>
                              ) : unlocked ? (
                                <>
                                  <RpgCheckSealIcon size={11} />
                                  <span>Đã sở hữu</span>
                                </>
                              ) : (
                                <>
                                  <RpgLockIcon size={11} />
                                  <span>Chưa mở</span>
                                </>
                              )}
                            </span>
                          </div>

                          <div style={{ fontSize: 11, color: '#F9A8D4', fontWeight: 700 }}>
                            Mốc mở khóa: {sp.unlock_source}
                          </div>

                          <div
                            className="rpg-well"
                            style={{
                              padding: '7px 9px',
                              fontSize: 11.5,
                              color: 'var(--rpg-ink)',
                              lineHeight: 1.45,
                              flex: 1,
                            }}
                          >
                            {sp.pve_perk}
                          </div>

                          <div style={{ display: 'flex', gap: 6, marginTop: 'auto' }}>
                            <button
                              type="button"
                              className={`rpg-btn rpg-btn-sm ${
                                isTrying ? 'rpg-btn-gold' : 'rpg-btn-ghost'
                              }`}
                              onClick={() => toggleTryOnSpecial(sp)}
                            >
                              {isTrying ? 'Đang thử' : 'Thử đồ'}
                            </button>

                            <button
                              type="button"
                              className={`rpg-btn rpg-btn-sm ${
                                isFullyApplied
                                  ? 'rpg-btn-gold'
                                  : unlocked
                                    ? 'rpg-btn-plum'
                                    : 'rpg-btn-ghost'
                              }`}
                              disabled={!unlocked || busyAction}
                              style={{ flex: 1 }}
                              onClick={() =>
                                isFullyApplied
                                  ? handleRemoveSpecialTransmog(sp)
                                  : handleApplySpecialTransmog(sp)
                              }
                            >
                              <RpgSparkleIcon size={13} />
                              <span>
                                {!unlocked
                                  ? 'Hoàn thành mốc'
                                  : isFullyApplied
                                    ? 'Gỡ Ảo hóa'
                                    : 'Ảo hóa toàn bộ'}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
