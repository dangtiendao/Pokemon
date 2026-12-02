import React, { useMemo, useState } from 'react';
import {
  ABILITIES_BY_NAME,
  HELD_ITEMS_BY_ID,
  MEGA_EVOS_BY_SPECIES,
  MOVES_BY_NAME,
  NATIONAL_POKEDEX_BY_ID,
  NATIONAL_POKEDEX_LIST,
  POKEBALLS_BY_ID,
  POKEMON_BY_ID,
  POKEMON_BY_NAME,
  POKEMON_LIST,
  POKEMON_TYPES_18,
  QUESTS_LIST,
  RELICS_BY_ID,
  SHOP_ITEMS_BY_ID,
  SPECIAL_OUTFITS_BY_ID,
  TMS_BY_CODE,
  TUTORS_BY_CODE,
  TYPE_CHART,
  ZONES_LIST,
  type NationalPokemonEntry,
  type PokemonSpecies,
  type PokemonType,
  type QuestDef,
  type RarityTier,
} from '@pokemon/game-data';
import { useGameStore } from '../store';
import { PokemonThumb } from './PokemonThumb';
import {
  RpgBallIcon,
  RpgBpIcon,
  RpgCheckSealIcon,
  RpgCloseIcon,
  RpgCoinIcon,
  RpgCompassIcon,
  RpgItemIcon,
  RpgJournalIcon,
  RpgOnlineIcon,
  RpgPinIcon,
  RpgPokedexIcon,
  RpgSearchIcon,
  RpgSparkleIcon,
  RpgStarSealIcon,
  RpgSwordIcon,
  RpgWardrobeIcon,
} from './RpgIcons';
import { TypeBadge } from './TypeBadge';

export interface PokedexModalProps {
  onClose?: () => void;
}

type DexTab = 'dex' | 'national' | 'research';

const GEN_LABELS: Record<number, string> = {
  1: 'Gen 1 — Kanto (#0001–#0151)',
  2: 'Gen 2 — Johto (#0152–#0251)',
  3: 'Gen 3 — Hoenn (#0252–#0386)',
  4: 'Gen 4 — Sinnoh (#0387–#0493)',
  5: 'Gen 5 — Unova (#0494–#0649)',
  6: 'Gen 6 — Kalos (#0650–#0721)',
  7: 'Gen 7 — Alola (#0722–#0809)',
  8: 'Gen 8 — Galar & Hisui (#0810–#0905)',
  9: 'Gen 9 — Paldea (#0906–#1025)',
};

const RARITY_META: Record<RarityTier, { label: string; pillClass: string }> = {
  common: { label: 'Phổ thông', pillClass: 'rpg-pill-muted' },
  uncommon: { label: 'Khá hiếm', pillClass: 'rpg-pill-cobalt' },
  rare: { label: 'Hiếm', pillClass: 'rpg-pill-plum' },
  pseudo_legendary: { label: 'Bán Huyền Thoại', pillClass: 'rpg-pill-gold' },
  legendary: { label: 'Huyền Thoại', pillClass: 'rpg-pill-crimson' },
  mythical: { label: 'Thần Thoại', pillClass: 'rpg-pill-ink' },
};

const HABITAT_LABELS_VI: Record<string, string> = {
  grassland: 'Đồng cỏ',
  forest: 'Rừng rậm',
  'waters-edge': 'Bờ nước',
  sea: 'Biển khơi',
  cave: 'Hang động',
  mountain: 'Núi cao',
  'rough-terrain': 'Địa hình hiểm trở',
  urban: 'Đô thị',
  rare: 'Bí ẩn / Hiếm gặp',
};

const KEY_ITEM_LABELS_VI: Record<string, string> = {
  'pokedex-scanner-1': 'Máy Quét Pokédex Cấp 1',
  'exp-share': 'Chia Sẻ Kinh Nghiệm (Exp. Share)',
  'amulet-coin': 'Xu Bùa May Mắn',
  'oval-charm': 'Bùa Trứng (Oval Charm)',
  'alpha-radar': 'Ra-đa Pokémon Alpha',
  'catching-charm': 'Bùa Thu Phục',
  'old-sea-map': 'Hải Đồ Cổ',
  'faraway-crest': 'Huy Chương Đảo Xa',
};

const STAT_META: ReadonlyArray<{
  key: 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';
  label: string;
  color: string;
}> = [
  { key: 'hp', label: 'HP', color: '#36A85C' },
  { key: 'atk', label: 'ATK', color: '#D95338' },
  { key: 'def', label: 'DEF', color: '#D99B26' },
  { key: 'spa', label: 'SpA', color: '#2B7CD3' },
  { key: 'spd', label: 'SpD', color: '#2E8B6E' },
  { key: 'spe', label: 'SPE', color: '#8F48B0' },
];

function formatSlugTitle(raw: string): string {
  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function resolveRewardItemNameVi(itemId: string): string {
  return (
    SHOP_ITEMS_BY_ID[itemId]?.name_vi ??
    POKEBALLS_BY_ID[itemId]?.name_vi ??
    HELD_ITEMS_BY_ID[itemId]?.name_vi ??
    RELICS_BY_ID[itemId]?.name_vi ??
    KEY_ITEM_LABELS_VI[itemId] ??
    formatSlugTitle(itemId)
  );
}

function formatTmShort(tmCode: string): string {
  const tm = TMS_BY_CODE[tmCode];
  if (!tm) return tmCode;
  const mv = MOVES_BY_NAME[tm.move_name];
  return `${tm.code} · ${mv?.name_vi ?? mv?.display_name ?? formatSlugTitle(tm.move_name)}`;
}

function formatTutorShort(code: string): string {
  const tutor = TUTORS_BY_CODE[code];
  if (!tutor) return code;
  const mv = MOVES_BY_NAME[tutor.move_name];
  return `${tutor.code} · ${mv?.name_vi ?? mv?.display_name ?? formatSlugTitle(tutor.move_name)}`;
}

/** Crisp ink-outlined Seen (sighted but not yet caught) badge icon */
const SeenEyeIcon: React.FC<{ size?: number; title?: string }> = ({ size = 13, title = 'Đã thấy' }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    role="img"
    aria-label={title}
    style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
  >
    <circle cx="12" cy="12" r="8.5" fill="#FDF1CF" stroke="#2A211C" strokeWidth="2.2" />
    <circle cx="12" cy="12" r="3.6" fill="#D99B26" stroke="#2A211C" strokeWidth="1.6" />
  </svg>
);

/** Classic Kanto Pokédex optical lens & R/Y/G hardware LED bar for specimen display */
const DexScreenHardwareBar: React.FC<{ code: string; isShiny: boolean }> = ({ code, isShiny }) => (
  <div
    style={{
      width: '100%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 6,
      marginBottom: 2,
    }}
  >
    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
      <span
        style={{
          width: 9,
          height: 9,
          borderRadius: '50%',
          background: '#2B7CD3',
          border: '1.5px solid #2A211C',
          boxShadow: 'inset 1.5px 1.5px 0 #A6DCFF',
          display: 'inline-block',
        }}
      />
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: '#D93838',
          border: '1px solid #2A211C',
          display: 'inline-block',
        }}
      />
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: '#E8B838',
          border: '1px solid #2A211C',
          display: 'inline-block',
        }}
      />
      <span
        style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: '#36A85C',
          border: '1px solid #2A211C',
          display: 'inline-block',
        }}
      />
    </div>
    <span
      style={{
        fontSize: 10,
        fontWeight: 800,
        color: isShiny ? 'var(--rpg-ink-gold)' : 'var(--rpg-ink-emerald)',
        fontVariantNumeric: 'tabular-nums',
        letterSpacing: '0.03em',
      }}
    >
      {code}
    </span>
  </div>
);

interface RewardPlaque {
  key: string;
  label: string;
  icon: React.ReactNode;
}

function buildResearchRewardPlaques(quest: QuestDef): RewardPlaque[] {
  const list: RewardPlaque[] = [];
  const { rewards } = quest;

  if (rewards.pokedollars) {
    list.push({
      key: 'pokedollars',
      label: `+${rewards.pokedollars.toLocaleString('vi-VN')} ₽`,
      icon: <RpgCoinIcon size={16} />,
    });
  }

  if (rewards.bp) {
    list.push({
      key: 'bp',
      label: `+${rewards.bp.toLocaleString('vi-VN')} BP`,
      icon: <RpgBpIcon size={16} />,
    });
  }

  if (rewards.key_item) {
    list.push({
      key: `key-${rewards.key_item}`,
      label: KEY_ITEM_LABELS_VI[rewards.key_item] ?? formatSlugTitle(rewards.key_item),
      icon: <RpgItemIcon itemId={rewards.key_item} category="key" size={16} />,
    });
  }

  if (rewards.special_outfit) {
    const outfitName =
      SPECIAL_OUTFITS_BY_ID[rewards.special_outfit]?.name_vi ??
      formatSlugTitle(rewards.special_outfit);
    list.push({
      key: `outfit-${rewards.special_outfit}`,
      label: outfitName,
      icon: <RpgWardrobeIcon size={16} />,
    });
  }

  if (rewards.tms) {
    for (const tm of rewards.tms) {
      list.push({
        key: `tm-${tm}`,
        label: formatTmShort(tm),
        icon: <RpgItemIcon itemId={tm} category="tm" size={16} />,
      });
    }
  }

  if (rewards.tutor_scrolls) {
    for (const code of rewards.tutor_scrolls) {
      list.push({
        key: `tutor-${code}`,
        label: formatTutorShort(code),
        icon: <RpgItemIcon itemId={code} category="tutor" size={16} />,
      });
    }
  }

  if (rewards.items) {
    for (const item of rewards.items) {
      list.push({
        key: `item-${item.item_id}`,
        label: `${resolveRewardItemNameVi(item.item_id)} ×${item.qty}`,
        icon: <RpgItemIcon itemId={item.item_id} size={16} />,
      });
    }
  }

  return list;
}

export const PokedexModal: React.FC<PokedexModalProps> = ({ onClose }) => {
  const profile = useGameStore((s) => s.profile);
  const acceptQuest = useGameStore((s) => s.acceptQuest);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const setActiveModal = useGameStore((s) => s.setActiveModal);

  const [tab, setTab] = useState<DexTab>('dex');

  // Tab 1: Kanto & Expanded (181 species) state
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<PokemonType | 'all'>('all');
  const [rarityFilter, setRarityFilter] = useState<RarityTier | 'all'>('all');
  const [regionFilter, setRegionFilter] = useState<'all' | 'kanto' | 'expanded'>('all');
  const [caughtFilter, setCaughtFilter] = useState<'all' | 'caught' | 'uncaught'>('all');
  const [selectedId, setSelectedId] = useState<number>(1);
  const [previewShiny, setPreviewShiny] = useState(false);

  // Tab 2: National 1,025 Pokédex state (VN Portal + PokemonDB merged)
  const [natQuery, setNatQuery] = useState('');
  const [natGenFilter, setNatGenFilter] = useState<number | 'all'>('all');
  const [natTypeFilter, setNatTypeFilter] = useState<PokemonType | 'all'>('all');
  const [natKantoOnly, setNatKantoOnly] = useState(false);
  const [natSelectedId, setNatSelectedId] = useState<number>(1);
  const [natVisibleLimit, setNatVisibleLimit] = useState<number>(96);
  const [natShiny, setNatShiny] = useState(false);

  // Image fallback tracker for artwork safety
  const [failedImages, setFailedImages] = useState<Record<string, true>>({});

  const markImageFailed = (src: string) => {
    setFailedImages((prev) => (prev[src] ? prev : { ...prev, [src]: true }));
  };

  const handleClose = () => {
    if (onClose) onClose();
    else setActiveModal(null);
  };

  const caughtSet = useMemo(() => new Set(profile?.pokedex_caught ?? []), [profile?.pokedex_caught]);
  const seenSet = useMemo(() => new Set(profile?.pokedex_seen ?? []), [profile?.pokedex_seen]);

  const filteredSpecies = useMemo(() => {
    const q = query.trim().toLowerCase();
    return POKEMON_LIST.filter((p) => {
      if (typeFilter !== 'all' && !p.types.includes(typeFilter)) return false;
      if (rarityFilter !== 'all' && p.rarity !== rarityFilter) return false;
      if (regionFilter === 'kanto' && !p.is_kanto) return false;
      if (regionFilter === 'expanded' && p.is_kanto) return false;
      if (caughtFilter === 'caught' && !caughtSet.has(p.id)) return false;
      if (caughtFilter === 'uncaught' && caughtSet.has(p.id)) return false;
      if (q) {
        const idStr = String(p.id);
        const padded = idStr.padStart(3, '0');
        return (
          p.display_name.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          (p.category_vi ?? '').toLowerCase().includes(q) ||
          idStr === q ||
          padded.includes(q)
        );
      }
      return true;
    });
  }, [query, typeFilter, rarityFilter, regionFilter, caughtFilter, caughtSet]);

  const selectedSpecies: PokemonSpecies | undefined = useMemo(
    () => POKEMON_LIST.find((p) => p.id === selectedId) ?? filteredSpecies[0] ?? POKEMON_LIST[0],
    [selectedId, filteredSpecies],
  );

  const filteredNational = useMemo(() => {
    const q = natQuery.trim().toLowerCase();
    return NATIONAL_POKEDEX_LIST.filter((p) => {
      if (natGenFilter !== 'all' && p.generation !== natGenFilter) return false;
      if (natTypeFilter !== 'all' && !p.types.includes(natTypeFilter)) return false;
      if (natKantoOnly && !p.playable_in_kanto) return false;
      if (q) {
        return (
          p.display_name.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q) ||
          p.category_vi.toLowerCase().includes(q) ||
          String(p.id) === q ||
          p.zukan_id.includes(q)
        );
      }
      return true;
    });
  }, [natQuery, natGenFilter, natTypeFilter, natKantoOnly]);

  const selectedNational: NationalPokemonEntry | undefined = useMemo(
    () => NATIONAL_POKEDEX_BY_ID[natSelectedId] ?? filteredNational[0] ?? NATIONAL_POKEDEX_LIST[0],
    [natSelectedId, filteredNational],
  );

  const habitatsBySpecies = useMemo(() => {
    if (!selectedSpecies) return [];
    const results: Array<{
      zoneId: string;
      zoneName: string;
      minLv: number;
      maxLv: number;
      method?: string;
    }> = [];
    for (const z of ZONES_LIST) {
      const matching = z.spawns.filter((s) => s.species_id === selectedSpecies.id);
      if (matching.length > 0) {
        const minLv = Math.min(...matching.map((m) => m.min_level));
        const maxLv = Math.max(...matching.map((m) => m.max_level));
        results.push({
          zoneId: z.id,
          zoneName: z.name_vi,
          minLv,
          maxLv,
          method: matching[0]?.method,
        });
      }
    }
    return results;
  }, [selectedSpecies]);

  const researchQuests = useMemo(
    () => QUESTS_LIST.filter((q) => q.category === 'RESEARCH'),
    [],
  );

  const { researchClaimedCount, researchReadyCount } = useMemo(() => {
    let claimed = 0;
    let ready = 0;
    for (const q of researchQuests) {
      const st = profile?.quests[q.id]?.status;
      if (st === 'CLAIMED') claimed += 1;
      if (st === 'READY_TO_CLAIM') ready += 1;
    }
    return { researchClaimedCount: claimed, researchReadyCount: ready };
  }, [profile?.quests, researchQuests]);

  const caughtCount = caughtSet.size;
  const seenCount = seenSet.size;
  const totalSpecies = POKEMON_LIST.length;
  const dexCompletionPct = Math.min(100, Math.round((caughtCount / Math.max(1, totalSpecies)) * 100));

  const kantoArtSrc = selectedSpecies
    ? (previewShiny ? selectedSpecies.sprite_shiny : selectedSpecies.sprite_normal)
    : undefined;
  const kantoArtOk = Boolean(kantoArtSrc && !failedImages[kantoArtSrc]);

  const natArtSrc = selectedNational
    ? (natShiny ? selectedNational.sprite_shiny : selectedNational.sprite_normal)
    : undefined;
  const natArtOk = Boolean(natArtSrc && !failedImages[natArtSrc]);

  const hasKantoFilters =
    query.trim().length > 0 ||
    typeFilter !== 'all' ||
    rarityFilter !== 'all' ||
    regionFilter !== 'all' ||
    caughtFilter !== 'all';

  const hasNationalFilters =
    natQuery.trim().length > 0 ||
    natGenFilter !== 'all' ||
    natTypeFilter !== 'all' ||
    natKantoOnly;

  return (
    <div className="rpg-modal rpg-theme-pokedex">
      {/* Classic Matte-Red Kanto Pokédex Header */}
      <div className="rpg-header">
        <div className="rpg-header-main">
          <div className="rpg-header-emblem">
            <RpgPokedexIcon size={25} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 className="rpg-header-title">Pokédex Kanto &amp; Quốc Gia</h2>
            <div className="rpg-header-sub">
              Bách Khoa Thực Địa • 181 Loài Kanto &amp; Mở Rộng • 1.025 Loài Quốc Gia
            </div>
          </div>
        </div>

        <div className="rpg-header-right">
          <div
            className="rpg-coin-badge"
            title={`Đã bắt: ${caughtCount}/${totalSpecies} loài • Đã thấy: ${seenCount}/${totalSpecies} loài`}
          >
            <RpgBallIcon ballId="poke-ball" size={16} />
            <span style={{ fontVariantNumeric: 'tabular-nums' }}>
              {caughtCount}/{totalSpecies}
            </span>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 700,
                color: 'var(--rpg-ink-muted)',
                borderLeft: '1.5px solid var(--rpg-border-soft)',
                paddingLeft: 6,
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              Thấy {seenCount}
            </span>
          </div>

          <button
            type="button"
            className="rpg-close-btn"
            onClick={handleClose}
            aria-label="Đóng Pokédex"
            title="Đóng (ESC)"
          >
            <RpgCloseIcon size={17} />
          </button>
        </div>
      </div>

      {/* Stitched Archival Tabs */}
      <div className="rpg-tabs" role="tablist" aria-label="Phân mục Pokédex">
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'dex'}
          className={`rpg-tab ${tab === 'dex' ? 'active' : ''}`}
          onClick={() => setTab('dex')}
          title={`Kanto & Mở Rộng (${filteredSpecies.length}/${totalSpecies} loài)`}
        >
          <RpgPokedexIcon size={15} />
          <span>Kanto</span>
          <span className="rpg-tab-count">{filteredSpecies.length}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'national'}
          className={`rpg-tab ${tab === 'national' ? 'active' : ''}`}
          onClick={() => setTab('national')}
          title={`Pokédex Quốc Gia (${filteredNational.length.toLocaleString('vi-VN')}/1.025 loài)`}
        >
          <RpgOnlineIcon size={15} />
          <span>Quốc Gia</span>
          <span className="rpg-tab-count">{filteredNational.length.toLocaleString('vi-VN')}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'research'}
          className={`rpg-tab ${tab === 'research' ? 'active' : ''}`}
          onClick={() => setTab('research')}
          title={`Nghiên Cứu Giáo Sư Oak (RQ-01 → RQ-10) • Hoàn thành ${researchClaimedCount}/${researchQuests.length}`}
        >
          <RpgJournalIcon size={15} />
          <span>Nghiên Cứu</span>
          <span className="rpg-tab-count">
            {researchReadyCount > 0 ? `${researchReadyCount}!` : 'RQ'}
          </span>
        </button>
      </div>

      {/* Modal Body */}
      <div className="rpg-body">
        {/* ================================================================
            TAB 1: KANTO & EXPANDED POKEDEX (181 SPECIES)
           ================================================================ */}
        {tab === 'dex' && (
          <div className="rpg-split rpg-split-wide-right">
            {/* LEFT COLUMN: Search, Filters & Species Grid */}
            <div className="rpg-pane rpg-pane-scroll-all">
              <div
                className="rpg-well rpg-dex-filters"
                style={{
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  flexShrink: 0,
                }}
              >
                <div className="rpg-search-wrap">
                  <RpgSearchIcon size={15} />
                  <input
                    type="text"
                    className="rpg-input"
                    style={{ minHeight: 32, paddingTop: 4, paddingBottom: 4, fontSize: 12.5 }}
                    placeholder="Tìm tên Pokémon hoặc #ID (VD: Pikachu, 025)..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <select
                    className="rpg-select"
                    style={{ minHeight: 31, padding: '4px 8px', fontSize: 12 }}
                    aria-label="Lọc theo Hệ"
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value as PokemonType | 'all')}
                  >
                    <option value="all">Tất cả 18 Hệ</option>
                    {POKEMON_TYPES_18.map((t) => (
                      <option key={t} value={t}>
                        Hệ {TYPE_CHART.types[t]?.name_vi ?? t}
                      </option>
                    ))}
                  </select>

                  <select
                    className="rpg-select"
                    style={{ minHeight: 31, padding: '4px 8px', fontSize: 12 }}
                    aria-label="Lọc theo Độ Hiếm"
                    value={rarityFilter}
                    onChange={(e) => setRarityFilter(e.target.value as RarityTier | 'all')}
                  >
                    <option value="all">Mọi Độ Hiếm</option>
                    {(Object.keys(RARITY_META) as RarityTier[]).map((r) => (
                      <option key={r} value={r}>
                        {RARITY_META[r].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${regionFilter === 'all' ? 'active' : ''}`}
                    style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={() => setRegionFilter('all')}
                  >
                    181 Loài
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${regionFilter === 'kanto' ? 'active' : ''}`}
                    style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={() => setRegionFilter('kanto')}
                  >
                    Kanto
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${regionFilter === 'expanded' ? 'active' : ''}`}
                    style={{ padding: '3px 8px', fontSize: 11 }}
                    onClick={() => setRegionFilter('expanded')}
                  >
                    Mở Rộng
                  </button>

                  <select
                    className="rpg-select"
                    style={{
                      flex: 1,
                      minWidth: 112,
                      minHeight: 28,
                      padding: '2px 7px',
                      fontSize: 11.5,
                    }}
                    aria-label="Lọc theo Trạng thái bắt"
                    value={caughtFilter}
                    onChange={(e) => setCaughtFilter(e.target.value as 'all' | 'caught' | 'uncaught')}
                  >
                    <option value="all">Mọi trạng thái</option>
                    <option value="caught">Đã bắt ({caughtCount})</option>
                    <option value="uncaught">Chưa bắt ({totalSpecies - caughtCount})</option>
                  </select>

                  {hasKantoFilters && (
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-ghost rpg-btn-xs"
                      onClick={() => {
                        setQuery('');
                        setTypeFilter('all');
                        setRarityFilter('all');
                        setRegionFilter('all');
                        setCaughtFilter('all');
                      }}
                    >
                      Xóa lọc
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable Species Grid (direct child of .rpg-pane for mobile responsive max-height) */}
              <div
                className="rpg-dex-grid rpg-scroll"
                style={{ flex: 1, minHeight: 0 }}
                role="listbox"
                aria-label="Danh sách Pokémon Toàn Cầu 1,025 loài"
              >
                {filteredSpecies.slice(0, natVisibleLimit).map((sp) => {
                  const isCaught = caughtSet.has(sp.id);
                  const isSeen = seenSet.has(sp.id);
                  const isSelected = selectedSpecies?.id === sp.id;
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => setSelectedId(sp.id)}
                      className={`rpg-dex-tile ${isSelected ? 'selected' : ''} ${
                        isCaught ? 'caught' : !isSeen ? 'unseen' : ''
                      }`}
                    >
                      <div
                        style={{
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 800,
                            color: 'var(--rpg-ink-muted)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          #{String(sp.id).padStart(3, '0')}
                        </span>
                        {isCaught ? (
                          <RpgBallIcon ballId="poke-ball" size={14} title="Đã bắt" />
                        ) : isSeen ? (
                          <SeenEyeIcon size={13} title="Đã thấy" />
                        ) : null}
                      </div>

                      <PokemonThumb speciesId={sp.id} size={48} spriteSize={64} showBadges={false} />

                      <div
                        style={{
                          fontSize: 11.5,
                          fontWeight: 800,
                          color: 'var(--rpg-ink)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          width: '100%',
                        }}
                      >
                        {sp.display_name}
                      </div>

                      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
                        {sp.types.map((t) => (
                          <TypeBadge key={t} type={t} size="xs" />
                        ))}
                      </div>
                    </button>
                  );
                })}

                {filteredSpecies.length > natVisibleLimit && (
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-ghost rpg-btn-sm"
                    style={{ gridColumn: '1 / -1', justifySelf: 'center', marginTop: 4 }}
                    onClick={() => setNatVisibleLimit((n) => n + 96)}
                  >
                    Xem thêm ({filteredSpecies.length - natVisibleLimit} loài nữa)
                  </button>
                )}

                {filteredSpecies.length === 0 && (
                  <div className="rpg-empty" style={{ gridColumn: '1 / -1' }}>
                    Không tìm thấy loài Pokémon nào khớp bộ lọc hiện tại.
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: Authentic Encyclopedia Specimen Card */}
            <div className="rpg-pane">
              {selectedSpecies ? (
                <div className="rpg-inspect-card" style={{ flex: 1, padding: 12, gap: 10 }}>
                  <div
                    className="rpg-scroll"
                    style={{
                      flex: 1,
                      minHeight: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      paddingRight: 2,
                    }}
                  >
                    {/* Specimen Portrait & Identity Header */}
                    <div style={{ display: 'flex', gap: 11, alignItems: 'center', flexWrap: 'wrap' }}>
                      {/* Recessed Field Pokédex Optical Screen */}
                      <div
                        className="rpg-dex-screen"
                        style={{
                          width: 136,
                          padding: '8px 9px 9px',
                          gap: 6,
                          flexShrink: 0,
                        }}
                      >
                        <DexScreenHardwareBar
                          code={`#${String(selectedSpecies.id).padStart(3, '0')}`}
                          isShiny={previewShiny}
                        />

                        {kantoArtOk && kantoArtSrc ? (
                          <img
                            className="rpg-dex-specimen-img"
                            src={kantoArtSrc}
                            alt={selectedSpecies.display_name}
                            width={96}
                            height={96}
                            onError={() => markImageFailed(kantoArtSrc)}
                            style={{
                              width: 96,
                              height: 96,
                              objectFit: 'contain',
                              filter: 'drop-shadow(0 3px 4px rgba(42,33,28,0.22))',
                            }}
                          />
                        ) : (
                          <PokemonThumb
                            speciesId={selectedSpecies.id}
                            size={92}
                            spriteSize={96}
                            isShiny={previewShiny}
                            animate
                            showBadges={false}
                          />
                        )}

                        <button
                          type="button"
                          className={`rpg-shiny-toggle ${previewShiny ? 'active' : ''}`}
                          style={{ padding: '3px 8px', fontSize: 11 }}
                          onClick={() => setPreviewShiny((v) => !v)}
                          aria-pressed={previewShiny}
                        >
                          <RpgSparkleIcon size={12} />
                          <span>{previewShiny ? 'Shiny' : 'Thường'}</span>
                        </button>
                      </div>

                      {/* Identity & Type Badges */}
                      <div
                        style={{
                          flex: 1,
                          minWidth: 176,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          <span className="rpg-pill rpg-pill-ink" style={{ fontVariantNumeric: 'tabular-nums' }}>
                            #{String(selectedSpecies.id).padStart(3, '0')}
                          </span>
                          {caughtSet.has(selectedSpecies.id) ? (
                            <span className="rpg-pill rpg-pill-forest">
                              <RpgBallIcon ballId="poke-ball" size={12} /> ĐÃ BẮT
                            </span>
                          ) : seenSet.has(selectedSpecies.id) ? (
                            <span className="rpg-pill rpg-pill-gold">
                              <SeenEyeIcon size={12} /> ĐÃ THẤY
                            </span>
                          ) : (
                            <span className="rpg-pill rpg-pill-muted">CHƯA GẶP</span>
                          )}
                          <span className={`rpg-pill ${RARITY_META[selectedSpecies.rarity].pillClass}`}>
                            {RARITY_META[selectedSpecies.rarity].label}
                          </span>
                        </div>

                        <div>
                          <h3
                            style={{
                              margin: 0,
                              fontSize: 20,
                              fontWeight: 800,
                              color: 'var(--rpg-ink)',
                              lineHeight: 1.15,
                            }}
                          >
                            {selectedSpecies.display_name}
                          </h3>
                          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--rpg-ink-muted)', marginTop: 2 }}>
                            {selectedSpecies.category_vi ?? selectedSpecies.genus_en}
                            {selectedSpecies.category_vi && selectedSpecies.genus_en
                              ? ` • ${selectedSpecies.genus_en}`
                              : ''}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                          {selectedSpecies.types.map((t) => (
                            <TypeBadge key={t} type={t} size="md" />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Full-Width Height / Weight / Genus / Capture Metadata Table */}
                    <div className="rpg-ledger-table" style={{ padding: '7px 10px', gap: 4 }}>
                      <div className="rpg-ledger-row" style={{ fontSize: 11.5 }}>
                        <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 600 }}>Khu vực</span>
                        <strong style={{ color: 'var(--rpg-ink)' }}>
                          {selectedSpecies.region_vi ??
                            (selectedSpecies.is_kanto ? 'Kanto' : 'Mở Rộng Liên Thế Hệ')}
                        </strong>
                      </div>
                      {typeof selectedSpecies.height_m === 'number' &&
                        typeof selectedSpecies.weight_kg === 'number' && (
                          <div className="rpg-ledger-row" style={{ fontSize: 11.5 }}>
                            <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 600 }}>
                              Chiều cao / Cân nặng
                            </span>
                            <strong style={{ color: 'var(--rpg-ink)', fontVariantNumeric: 'tabular-nums' }}>
                              {selectedSpecies.height_m} m / {selectedSpecies.weight_kg} kg
                            </strong>
                          </div>
                        )}
                      <div className="rpg-ledger-row" style={{ fontSize: 11.5 }}>
                        <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 600 }}>
                          Tỷ lệ bắt / Độ thân thiện
                        </span>
                        <strong style={{ color: 'var(--rpg-ink)', fontVariantNumeric: 'tabular-nums' }}>
                          {selectedSpecies.capture_rate} / {selectedSpecies.base_happiness}
                        </strong>
                      </div>
                    </div>

                    {/* Warm Parchment Pokédex Entry Lore Box */}
                    <div
                      className="rpg-well"
                      style={{
                        padding: '9px 11px',
                        borderLeft: '4px solid #B8252A',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <span className="rpg-section-label">Hồ Sơ Nghiên Cứu Pokédex</span>
                      <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.52, color: 'var(--rpg-ink)' }}>
                        {selectedSpecies.flavor_vi ?? selectedSpecies.flavor_en}
                      </p>
                      {selectedSpecies.flavor_vi &&
                        selectedSpecies.flavor_en &&
                        selectedSpecies.flavor_vi !== selectedSpecies.flavor_en && (
                          <p
                            style={{
                              margin: 0,
                              fontSize: 11,
                              lineHeight: 1.45,
                              color: 'var(--rpg-ink-muted)',
                              fontStyle: 'italic',
                            }}
                          >
                            {selectedSpecies.flavor_en}
                          </p>
                        )}
                    </div>

                    {/* Color-Coded Base Stat Bars + BST */}
                    <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          flexWrap: 'wrap',
                        }}
                      >
                        <span className="rpg-section-label">Chỉ Số Gốc (Base Stats)</span>
                        <span className="rpg-pill rpg-pill-gold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          TỔNG BST: {selectedSpecies.base_stats.bst}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {STAT_META.map((st) => {
                          const val = selectedSpecies.base_stats[st.key];
                          const pct = Math.max(4, Math.min(100, Math.round((val / 200) * 100)));
                          return (
                            <div key={st.key} className="rpg-stat-bar-row">
                              <span style={{ color: 'var(--rpg-ink-muted)', fontSize: 11.5 }}>{st.label}</span>
                              <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                                {val}
                              </span>
                              <div className="rpg-stat-bar-track">
                                <div
                                  className="rpg-stat-bar-fill"
                                  style={{ width: `${pct}%`, backgroundColor: st.color }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Abilities */}
                    <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <span className="rpg-section-label">Đặc Tính (Abilities)</span>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {selectedSpecies.abilities.map((ab) => {
                          const def = ABILITIES_BY_NAME[ab.name];
                          return (
                            <div
                              key={`${ab.name}_${ab.is_hidden}`}
                              style={{
                                padding: '6px 9px',
                                background: 'var(--rpg-paper)',
                                border: '1.5px solid var(--rpg-border-soft)',
                                borderRadius: 6,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                                <strong style={{ fontSize: 12.5, color: 'var(--rpg-ink)' }}>
                                  {def?.name_vi ?? def?.display_name ?? formatSlugTitle(ab.name)}
                                </strong>
                                {def?.name_vi && def?.display_name && def.name_vi !== def.display_name && (
                                  <span style={{ fontSize: 11, color: 'var(--rpg-ink-muted)' }}>
                                    ({def.display_name})
                                  </span>
                                )}
                                {ab.is_hidden && (
                                  <span className="rpg-pill rpg-pill-gold">Hidden Ability</span>
                                )}
                              </div>
                              {def?.effect_en && (
                                <div
                                  style={{
                                    fontSize: 11.5,
                                    color: 'var(--rpg-ink-muted)',
                                    marginTop: 3,
                                    lineHeight: 1.4,
                                  }}
                                >
                                  {def.effect_en}
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Evolution Chain & Mega Evolution */}
                    <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <span className="rpg-section-label">
                        Chuỗi Tiến Hóa
                        {MEGA_EVOS_BY_SPECIES[selectedSpecies.id]?.length ? ' & Mega Evolution' : ''}
                      </span>

                      {selectedSpecies.evolution_chain.length > 0 ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {selectedSpecies.evolution_chain.map((chain, idx) => (
                            <div
                              key={idx}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 6,
                                flexWrap: 'wrap',
                                background: 'var(--rpg-paper)',
                                border: '1.5px solid var(--rpg-border-soft)',
                                padding: '6px 8px',
                                borderRadius: 6,
                              }}
                            >
                              {chain.split('->').map((seg, sIdx, arr) => {
                                const cleanName = seg.split('(')[0]?.trim().toLowerCase() ?? '';
                                const linked = POKEMON_BY_NAME[cleanName];
                                const isCurrent = linked?.id === selectedSpecies.id;
                                return (
                                  <React.Fragment key={sIdx}>
                                    <button
                                      type="button"
                                      className={`rpg-btn rpg-btn-xs ${
                                        isCurrent ? 'rpg-btn-crimson' : 'rpg-btn-ghost'
                                      }`}
                                      disabled={!linked}
                                      onClick={() => linked && setSelectedId(linked.id)}
                                    >
                                      {seg.trim()}
                                    </button>
                                    {sIdx < arr.length - 1 && (
                                      <span style={{ color: 'var(--rpg-theme-primary)', fontWeight: 800 }}>
                                        →
                                      </span>
                                    )}
                                  </React.Fragment>
                                );
                              })}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted)' }}>
                          Loài này không có nhánh tiến hóa.
                        </div>
                      )}

                      {MEGA_EVOS_BY_SPECIES[selectedSpecies.id]?.map((mega) => (
                        <div
                          key={mega.id}
                          style={{
                            padding: '8px 10px',
                            background: '#F6E6ED',
                            border: '2px solid #6E2C47',
                            borderRadius: 7,
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 5,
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
                            <span
                              style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 5,
                                fontWeight: 800,
                                fontSize: 12.5,
                                color: '#4A1A2E',
                              }}
                            >
                              <RpgSparkleIcon size={14} />
                              {mega.name}
                            </span>
                            <span className="rpg-pill rpg-pill-gold">BST {mega.base_stats.bst}</span>
                          </div>
                          <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
                            {mega.types.map((t) => (
                              <TypeBadge key={t} type={t} size="xs" />
                            ))}
                            <span className="rpg-pill rpg-pill-plum">Đá: {mega.stone_name}</span>
                            <span style={{ fontSize: 11.5, color: '#4A1A2E', fontWeight: 600 }}>
                              Đặc tính: {ABILITIES_BY_NAME[mega.ability]?.display_name ?? mega.ability}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Habitats */}
                    <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                        <RpgPinIcon size={15} />
                        <span className="rpg-section-label">
                          Sinh Cảnh Hoang Dã ({HABITAT_LABELS_VI[selectedSpecies.habitat] ?? selectedSpecies.habitat})
                        </span>
                      </div>

                      {habitatsBySpecies.length > 0 ? (
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {habitatsBySpecies.map((h) => (
                            <span key={h.zoneId} className="rpg-pill rpg-pill-forest">
                              {h.zoneName} (Lv.{h.minLv}–{h.maxLv}
                              {h.method ? ` • ${h.method}` : ''})
                            </span>
                          ))}
                        </div>
                      ) : (
                        <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted)', lineHeight: 1.45 }}>
                          Không xuất hiện hoang dã trực tiếp (Tiến hóa, Nhiệm vụ, Quà tặng, Raid hoặc Giao dịch).
                        </div>
                      )}
                    </div>

                    {/* Level-Up Learnset */}
                    <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <RpgSwordIcon size={15} />
                        <span className="rpg-section-label">
                          Chiêu Thức Theo Cấp ({selectedSpecies.level_up_moves.length})
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
                          gap: 6,
                        }}
                      >
                        {selectedSpecies.level_up_moves.slice(0, 32).map((lm, i) => {
                          const mv = MOVES_BY_NAME[lm.move];
                          return (
                            <div
                              key={`${lm.level}_${lm.move}_${i}`}
                              title={
                                mv
                                  ? `${mv.name_vi ?? mv.display_name} • Pow ${mv.power ?? '—'} • Acc ${mv.accuracy ?? '—'} • PP ${mv.pp}`
                                  : lm.move
                              }
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 6,
                                padding: '5px 8px',
                                background: 'var(--rpg-paper)',
                                border: '1.5px solid var(--rpg-border-soft)',
                                borderRadius: 6,
                                fontSize: 11.5,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0 }}>
                                <span
                                  className="rpg-pill rpg-pill-gold"
                                  style={{
                                    padding: '1px 5px',
                                    fontSize: 10,
                                    minWidth: 34,
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                  }}
                                >
                                  {lm.level === 0 ? 'Evo' : `Lv.${lm.level}`}
                                </span>
                                <span
                                  style={{
                                    fontWeight: 700,
                                    color: 'var(--rpg-ink)',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  {mv?.name_vi ?? mv?.display_name ?? formatSlugTitle(lm.move)}
                                </span>
                              </div>
                              {mv && <TypeBadge type={mv.type} size="xs" />}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rpg-inspect-card" style={{ flex: 1, justifyContent: 'center' }}>
                  <div className="rpg-empty">Chọn một loài Pokémon để tra cứu hồ sơ chi tiết.</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 2: NATIONAL POKEDEX (1,025 SPECIES — VN PORTAL + POKEMONDB)
           ================================================================ */}
        {tab === 'national' && (
          <div className="rpg-split rpg-split-wide-right">
            {/* LEFT COLUMN: Gen 1–9 & Type Filters + Scrollable Grid */}
            <div className="rpg-pane rpg-pane-scroll-all">
              <div
                className="rpg-well rpg-dex-filters"
                style={{
                  padding: 8,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 6,
                  flexShrink: 0,
                }}
              >
                <div className="rpg-search-wrap">
                  <RpgSearchIcon size={15} />
                  <input
                    type="text"
                    className="rpg-input"
                    style={{ minHeight: 32, paddingTop: 4, paddingBottom: 4, fontSize: 12.5 }}
                    placeholder="Tìm 1.025 loài (VD: Rayquaza, Pecharunt, 0384, 1025)..."
                    value={natQuery}
                    onChange={(e) => {
                      setNatQuery(e.target.value);
                      setNatVisibleLimit(96);
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
                  <select
                    className="rpg-select"
                    style={{ minHeight: 31, padding: '4px 8px', fontSize: 12 }}
                    aria-label="Lọc theo Thế Hệ"
                    value={natGenFilter}
                    onChange={(e) => {
                      const v = e.target.value;
                      setNatGenFilter(v === 'all' ? 'all' : Number(v));
                      setNatVisibleLimit(96);
                    }}
                  >
                    <option value="all">Tất cả Gen 1–9 (1.025)</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((g) => (
                      <option key={g} value={g}>
                        {GEN_LABELS[g]}
                      </option>
                    ))}
                  </select>

                  <select
                    className="rpg-select"
                    style={{ minHeight: 31, padding: '4px 8px', fontSize: 12 }}
                    aria-label="Lọc theo Hệ Quốc Gia"
                    value={natTypeFilter}
                    onChange={(e) => {
                      setNatTypeFilter(e.target.value as PokemonType | 'all');
                      setNatVisibleLimit(96);
                    }}
                  >
                    <option value="all">Tất cả 18 Hệ</option>
                    {POKEMON_TYPES_18.map((t) => (
                      <option key={t} value={t}>
                        Hệ {TYPE_CHART.types[t]?.name_vi ?? t}
                      </option>
                    ))}
                  </select>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 6,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className={`rpg-pocket-pill ${!natKantoOnly ? 'active' : ''}`}
                      style={{ padding: '3px 8px', fontSize: 11 }}
                      onClick={() => {
                        setNatKantoOnly(false);
                        setNatVisibleLimit(96);
                      }}
                    >
                      Tất cả (1.025)
                    </button>
                    <button
                      type="button"
                      className={`rpg-pocket-pill ${natKantoOnly ? 'active' : ''}`}
                      style={{ padding: '3px 8px', fontSize: 11 }}
                      onClick={() => {
                        setNatKantoOnly(true);
                        setNatVisibleLimit(96);
                      }}
                    >
                      Có ở Kanto
                    </button>
                  </div>

                  {hasNationalFilters && (
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-ghost rpg-btn-xs"
                      onClick={() => {
                        setNatQuery('');
                        setNatGenFilter('all');
                        setNatTypeFilter('all');
                        setNatKantoOnly(false);
                        setNatVisibleLimit(96);
                      }}
                    >
                      Xóa lọc
                    </button>
                  )}
                </div>
              </div>

              {/* Scrollable National Species Grid */}
              <div
                className="rpg-dex-grid rpg-scroll"
                style={{ flex: 1, minHeight: 0 }}
                role="listbox"
                aria-label="Danh sách 1.025 loài Pokémon Quốc Gia"
              >
                {filteredNational.slice(0, natVisibleLimit).map((sp) => {
                  const isSelected = selectedNational?.id === sp.id;
                  const isCaughtInKanto = caughtSet.has(sp.id);
                  return (
                    <button
                      key={sp.id}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => setNatSelectedId(sp.id)}
                      className={`rpg-dex-tile ${isSelected ? 'selected' : ''} ${
                        isCaughtInKanto ? 'caught' : ''
                      }`}
                    >
                      <div
                        style={{
                          width: '100%',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 3,
                        }}
                      >
                        <span
                          style={{
                            fontSize: 9.5,
                            fontWeight: 800,
                            color: 'var(--rpg-ink-muted)',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          #{sp.zukan_id}
                        </span>
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                            fontSize: 9.5,
                            fontWeight: 800,
                            color: sp.playable_in_kanto ? '#1E5A3D' : 'var(--rpg-ink-faint)',
                          }}
                        >
                          {isCaughtInKanto && <RpgBallIcon ballId="poke-ball" size={12} title="Đã bắt" />}
                          G{sp.generation}
                        </span>
                      </div>

                      <img
                        src={sp.sprite_normal}
                        alt={sp.display_name}
                        loading="lazy"
                        width={52}
                        height={52}
                        style={{ width: 52, height: 52, objectFit: 'contain' }}
                      />

                      <div
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          color: 'var(--rpg-ink)',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          width: '100%',
                        }}
                      >
                        {sp.display_name}
                      </div>

                      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', justifyContent: 'center' }}>
                        {sp.types.map((t) => (
                          <TypeBadge key={t} type={t} size="xs" />
                        ))}
                      </div>
                    </button>
                  );
                })}

                {filteredNational.length > natVisibleLimit && (
                  <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: '8px 0' }}>
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-cobalt rpg-btn-sm"
                      onClick={() => setNatVisibleLimit((n) => n + 120)}
                    >
                      Tải thêm ({(filteredNational.length - natVisibleLimit).toLocaleString('vi-VN')} loài còn lại)
                    </button>
                  </div>
                )}

                {filteredNational.length === 0 && (
                  <div className="rpg-empty" style={{ gridColumn: '1 / -1' }}>
                    Không tìm thấy loài Pokémon nào khớp bộ lọc hiện tại.
                  </div>
                )}
              </div>
            </div>

            {/* RIGHT COLUMN: National Encyclopedia Specimen Card */}
            <div className="rpg-pane">
              {selectedNational ? (
                <div className="rpg-inspect-card" style={{ flex: 1, padding: 12, gap: 10 }}>
                  <div
                    className="rpg-scroll"
                    style={{
                      flex: 1,
                      minHeight: 0,
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 10,
                      paddingRight: 2,
                    }}
                  >
                    {/* Specimen Showcase Header */}
                    <div style={{ display: 'flex', gap: 11, alignItems: 'center', flexWrap: 'wrap' }}>
                      <div
                        className="rpg-dex-screen"
                        style={{
                          width: 136,
                          padding: '8px 9px 9px',
                          gap: 6,
                          flexShrink: 0,
                        }}
                      >
                        <DexScreenHardwareBar code={`#${selectedNational.zukan_id}`} isShiny={natShiny} />

                        {natArtOk && natArtSrc ? (
                          <img
                            className="rpg-dex-specimen-img"
                            src={natArtSrc}
                            alt={selectedNational.display_name}
                            width={96}
                            height={96}
                            onError={() => markImageFailed(natArtSrc)}
                            style={{
                              width: 96,
                              height: 96,
                              objectFit: 'contain',
                              filter: 'drop-shadow(0 3px 4px rgba(42,33,28,0.22))',
                            }}
                          />
                        ) : (
                          <PokemonThumb
                            speciesId={selectedNational.id}
                            size={92}
                            spriteSize={96}
                            isShiny={natShiny}
                            showBadges={false}
                          />
                        )}

                        <button
                          type="button"
                          className={`rpg-shiny-toggle ${natShiny ? 'active' : ''}`}
                          style={{ padding: '3px 8px', fontSize: 11 }}
                          onClick={() => setNatShiny((v) => !v)}
                          aria-pressed={natShiny}
                        >
                          <RpgSparkleIcon size={12} />
                          <span>{natShiny ? 'Shiny' : 'Thường'}</span>
                        </button>
                      </div>

                      <div
                        style={{
                          flex: 1,
                          minWidth: 176,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          <span className="rpg-pill rpg-pill-ink" style={{ fontVariantNumeric: 'tabular-nums' }}>
                            #{selectedNational.zukan_id}
                          </span>
                          <span className="rpg-pill rpg-pill-cobalt">Gen {selectedNational.generation}</span>
                          {selectedNational.playable_in_kanto && (
                            <span className="rpg-pill rpg-pill-forest">
                              <RpgStarSealIcon size={12} /> Kanto/Sevii
                            </span>
                          )}
                          {selectedNational.forms_count > 0 && (
                            <span className="rpg-pill rpg-pill-gold">
                              {selectedNational.forms_count} Biến thể
                            </span>
                          )}
                        </div>

                        <div>
                          <h3
                            style={{
                              margin: 0,
                              fontSize: 20,
                              fontWeight: 800,
                              color: 'var(--rpg-ink)',
                              lineHeight: 1.15,
                            }}
                          >
                            {selectedNational.display_name}
                          </h3>
                          <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--rpg-ink-muted)', marginTop: 2 }}>
                            {selectedNational.category_vi || 'Pokémon'} • {selectedNational.region_vi}
                          </div>
                        </div>

                        <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                          {selectedNational.types.map((t) => (
                            <TypeBadge key={t} type={t} size="md" />
                          ))}
                          {selectedNational.playable_in_kanto && POKEMON_BY_ID[selectedNational.id] && (
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-ghost rpg-btn-xs"
                              onClick={() => {
                                setSelectedId(selectedNational.id);
                                setTab('dex');
                              }}
                            >
                              Mở hồ sơ Kanto →
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Full-Width National Metadata Table */}
                    <div className="rpg-ledger-table" style={{ padding: '7px 10px', gap: 4 }}>
                      <div className="rpg-ledger-row" style={{ fontSize: 11.5 }}>
                        <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 600 }}>Tên quốc tế (EN)</span>
                        <strong style={{ color: 'var(--rpg-ink)' }}>{formatSlugTitle(selectedNational.slug)}</strong>
                      </div>
                      <div className="rpg-ledger-row" style={{ fontSize: 11.5 }}>
                        <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 600 }}>Vùng xuất xứ</span>
                        <strong style={{ color: 'var(--rpg-ink)' }}>
                          {selectedNational.region_vi} (Thế hệ {selectedNational.generation})
                        </strong>
                      </div>
                      {selectedNational.height_m !== null && selectedNational.weight_kg !== null && (
                        <div className="rpg-ledger-row" style={{ fontSize: 11.5 }}>
                          <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 600 }}>
                            Chiều cao / Cân nặng
                          </span>
                          <strong style={{ color: 'var(--rpg-ink)', fontVariantNumeric: 'tabular-nums' }}>
                            {selectedNational.height_m} m / {selectedNational.weight_kg} kg
                          </strong>
                        </div>
                      )}
                    </div>

                    {/* Warm Parchment National Lore Box */}
                    <div
                      className="rpg-well"
                      style={{
                        padding: '9px 11px',
                        borderLeft: '4px solid #2B7CD3',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <span className="rpg-section-label">Mô Tả Pokédex Quốc Gia</span>
                      <p style={{ margin: 0, fontSize: 12.5, lineHeight: 1.55, color: 'var(--rpg-ink)' }}>
                        {selectedNational.flavor_vi}
                      </p>
                      {selectedNational.descriptions_vi.length > 1 &&
                        selectedNational.descriptions_vi[1] &&
                        selectedNational.descriptions_vi[1] !== selectedNational.flavor_vi && (
                          <p
                            style={{
                              margin: 0,
                              fontSize: 11.5,
                              lineHeight: 1.48,
                              color: 'var(--rpg-ink-muted)',
                            }}
                          >
                            {selectedNational.descriptions_vi[1]}
                          </p>
                        )}
                    </div>

                    {/* Base Stats from PokemonDB */}
                    <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          flexWrap: 'wrap',
                        }}
                      >
                        <span className="rpg-section-label">Chỉ Số Gốc (PokemonDB)</span>
                        <span className="rpg-pill rpg-pill-gold" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          TỔNG BST: {selectedNational.base_stats.bst}
                        </span>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {STAT_META.map((st) => {
                          const val = selectedNational.base_stats[st.key];
                          const pct = Math.max(4, Math.min(100, Math.round((val / 200) * 100)));
                          return (
                            <div key={st.key} className="rpg-stat-bar-row">
                              <span style={{ color: 'var(--rpg-ink-muted)', fontSize: 11.5 }}>{st.label}</span>
                              <span style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                                {val}
                              </span>
                              <div className="rpg-stat-bar-track">
                                <div
                                  className="rpg-stat-bar-fill"
                                  style={{ width: `${pct}%`, backgroundColor: st.color }}
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Weaknesses & Vietnamese Abilities */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(205px, 1fr))',
                        gap: 8,
                      }}
                    >
                      <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                        <span className="rpg-section-label">Điểm Yếu Khắc Hệ</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5 }}>
                          {selectedNational.weaknesses.length > 0 ? (
                            selectedNational.weaknesses.map((w) => (
                              <span
                                key={w.type_id}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}
                              >
                                <TypeBadge type={w.type_id} size="xs" />
                                {w.is_4x && (
                                  <span
                                    className="rpg-pill rpg-pill-crimson"
                                    style={{ padding: '0 5px', fontSize: 10 }}
                                  >
                                    4×
                                  </span>
                                )}
                              </span>
                            ))
                          ) : (
                            <span style={{ fontSize: 12, color: 'var(--rpg-ink-muted)' }}>Không có dữ liệu.</span>
                          )}
                        </div>
                      </div>

                      <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                        <span className="rpg-section-label">Đặc Tính (VN Portal)</span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {selectedNational.abilities_vi.map((ab, idx) => (
                            <div
                              key={`${ab.ability_id}_${idx}`}
                              style={{
                                padding: '5px 8px',
                                background: 'var(--rpg-paper)',
                                border: '1.5px solid var(--rpg-border-soft)',
                                borderRadius: 6,
                              }}
                            >
                              <strong style={{ fontSize: 12, color: 'var(--rpg-ink)' }}>
                                {ab.name_vi || formatSlugTitle(ab.ability_id)}
                              </strong>
                              {ab.description_vi && (
                                <div
                                  style={{
                                    fontSize: 11,
                                    color: 'var(--rpg-ink-muted)',
                                    marginTop: 2,
                                    lineHeight: 1.4,
                                  }}
                                >
                                  {ab.description_vi}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* National Evolution Chain */}
                    {selectedNational.evolutions.length > 0 && (
                      <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                        <span className="rpg-section-label">Chuỗi Tiến Hóa</span>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                          {selectedNational.evolutions.map((ev, idx) => {
                            const targetId = Number(ev.slug.split('_')[0]);
                            const isCurrent = targetId === selectedNational.id;
                            return (
                              <button
                                key={`${ev.slug}_${idx}`}
                                type="button"
                                className={`rpg-btn rpg-btn-xs ${
                                  isCurrent ? 'rpg-btn-crimson' : 'rpg-btn-ghost'
                                }`}
                                onClick={() => Number.isFinite(targetId) && setNatSelectedId(targetId)}
                              >
                                Cấp {ev.stage}: #{ev.slug} {ev.name}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Alternate Forms Stats */}
                    {selectedNational.pokemondb_forms.length > 0 && (
                      <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                        <span className="rpg-section-label">
                          Các Dạng Biến Thể ({selectedNational.pokemondb_forms.length})
                        </span>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          {selectedNational.pokemondb_forms.map((fm, idx) => (
                            <div
                              key={`${fm.icon_stem}_${idx}`}
                              style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: 6,
                                padding: '6px 9px',
                                background: 'var(--rpg-paper)',
                                border: '1.5px solid var(--rpg-border-soft)',
                                borderRadius: 6,
                                fontSize: 11.5,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                                <strong style={{ color: 'var(--rpg-ink)' }}>{fm.form_name}</strong>
                                {fm.types.map((t) => (
                                  <TypeBadge key={t} type={t} size="xs" />
                                ))}
                              </div>
                              <span
                                className="rpg-pill rpg-pill-gold"
                                style={{ fontSize: 10.5, fontVariantNumeric: 'tabular-nums' }}
                              >
                                BST {fm.base_stats.bst} ({fm.base_stats.hp}/{fm.base_stats.atk}/{fm.base_stats.def}/
                                {fm.base_stats.spa}/{fm.base_stats.spd}/{fm.base_stats.spe})
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="rpg-inspect-card" style={{ flex: 1, justifyContent: 'center' }}>
                  <div className="rpg-empty">Chọn một loài Pokémon Quốc Gia để tra cứu thông số.</div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 3: PROFESSOR OAK RESEARCH LEDGER (RQ-01 → RQ-10)
           ================================================================ */}
        {tab === 'research' && (
          <div
            className="rpg-scroll"
            style={{
              flex: 1,
              minHeight: 0,
              padding: 14,
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}
          >
            {/* Professor Oak Research Overview Banner */}
            <div className="rpg-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, flex: 1, minWidth: 220 }}>
                <div className="rpg-header-emblem" style={{ width: 42, height: 42 }}>
                  <RpgPokedexIcon size={24} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 800, color: 'var(--rpg-ink)', fontSize: 14.5, lineHeight: 1.25 }}>
                    Lộ Trình Nghiên Cứu Pokédex Giáo Sư Oak (RQ-01 → RQ-10)
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted)', marginTop: 2, lineHeight: 1.4 }}>
                    Thu phục đủ các mốc loài Pokémon để nhận Exp. Share, Máy Quét Pokédex, Master Ball #2 &amp; Áo Blouse Giáo Sư!
                  </div>
                </div>
              </div>

              <div style={{ minWidth: 190, flexShrink: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: 12,
                    marginBottom: 4,
                  }}
                >
                  <span style={{ fontWeight: 700, color: 'var(--rpg-ink-muted)' }}>Tiến độ tổng</span>
                  <strong style={{ color: 'var(--rpg-theme-primary)', fontVariantNumeric: 'tabular-nums' }}>
                    {caughtCount} / {totalSpecies} ({dexCompletionPct}%)
                  </strong>
                </div>
                <div className="rpg-progress-track" style={{ height: 10 }}>
                  <div
                    className="rpg-progress-fill"
                    style={{ width: `${dexCompletionPct}%`, background: '#2C6B4E' }}
                  />
                </div>
              </div>
            </div>

            {/* Parchment Ledger Research Milestone Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 10,
                alignContent: 'start',
              }}
            >
              {researchQuests.map((q) => {
                const qState = profile?.quests[q.id];
                const status = qState?.status ?? 'AVAILABLE';
                const firstObj = q.objectives[0];
                const targetCount = firstObj?.count ?? 1;
                const currentVal =
                  status === 'CLAIMED'
                    ? targetCount
                    : firstObj?.type === 'CATCH_COUNT'
                      ? Math.max(caughtCount, qState?.progress[firstObj.id] ?? 0)
                      : (qState?.progress[firstObj?.id ?? ''] ?? 0);
                const pct = Math.min(100, Math.round((currentVal / Math.max(1, targetCount)) * 100));
                const rewards = buildResearchRewardPlaques(q);

                return (
                  <div
                    key={q.id}
                    className={`rpg-card ${status === 'READY_TO_CLAIM' ? 'selected' : ''}`}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 9,
                      padding: 12,
                      background: status === 'CLAIMED' ? 'rgba(16, 185, 129, 0.14)' : undefined,
                      borderColor:
                        status === 'CLAIMED'
                          ? 'rgba(52, 211, 153, 0.5)'
                          : status === 'READY_TO_CLAIM'
                            ? '#22D3EE'
                            : undefined,
                    }}
                  >
                    {/* Card Header with Rotated Wax/Ink Stamp */}
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        gap: 8,
                      }}
                    >
                      <div style={{ minWidth: 0, flex: 1 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span className="rpg-pill rpg-pill-ink">{q.id}</span>
                          <strong style={{ fontSize: 13, color: 'var(--rpg-ink)', lineHeight: 1.3 }}>
                            {q.title}
                          </strong>
                        </div>
                      </div>

                      {status === 'CLAIMED' && (
                        <span className="rpg-stamp rpg-stamp-done">
                          <RpgCheckSealIcon size={12} /> HOÀN THÀNH
                        </span>
                      )}
                      {status === 'READY_TO_CLAIM' && (
                        <span className="rpg-stamp rpg-stamp-claim">
                          <RpgStarSealIcon size={12} /> NHẬN THƯỞNG
                        </span>
                      )}
                      {status === 'ACTIVE' && (
                        <span className="rpg-stamp rpg-stamp-active">
                          <RpgCompassIcon size={12} /> ĐANG LÀM
                        </span>
                      )}
                      {status === 'AVAILABLE' && (
                        <span className="rpg-stamp rpg-stamp-locked">CHƯA NHẬN</span>
                      )}
                    </div>

                    <p style={{ margin: 0, fontSize: 12, color: 'var(--rpg-ink-muted)', lineHeight: 1.45 }}>
                      {q.summary}
                    </p>

                    {/* Milestone Progress Bar */}
                    <div
                      className="rpg-well"
                      style={{
                        padding: '7px 9px',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 5,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          fontSize: 11.5,
                        }}
                      >
                        <span style={{ color: 'var(--rpg-ink)', fontWeight: 600 }}>
                          {firstObj?.description}
                        </span>
                        <strong
                          style={{
                            color: pct >= 100 ? '#1E5A3D' : 'var(--rpg-theme-primary)',
                            fontVariantNumeric: 'tabular-nums',
                            flexShrink: 0,
                          }}
                        >
                          {Math.min(currentVal, targetCount)} / {targetCount}
                        </strong>
                      </div>
                      <div className="rpg-progress-track">
                        <div
                          className="rpg-progress-fill"
                          style={{
                            width: `${pct}%`,
                            background: pct >= 100 ? '#2C6B4E' : '#B8252A',
                          }}
                        />
                      </div>
                    </div>

                    {/* Reward Plaques */}
                    {rewards.length > 0 && (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <span className="rpg-section-label">Phần Thưởng Mốc</span>
                        <div className="rpg-reward-row" style={{ gap: 5 }}>
                          {rewards.map((rw) => (
                            <span
                              key={rw.key}
                              className="rpg-reward-plaque"
                              style={{ padding: '4px 8px', fontSize: 11.5, gap: 5 }}
                            >
                              {rw.icon}
                              <span>{rw.label}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Action Footer */}
                    <div
                      style={{
                        marginTop: 'auto',
                        paddingTop: 4,
                        display: 'flex',
                        justifyContent: 'flex-end',
                        alignItems: 'center',
                      }}
                    >
                      {status === 'AVAILABLE' && (
                        <button
                          type="button"
                          className="rpg-btn rpg-btn-cobalt rpg-btn-sm"
                          onClick={() => void acceptQuest(q.id)}
                        >
                          <RpgJournalIcon size={14} /> Nhận Nhiệm Vụ
                        </button>
                      )}
                      {status === 'READY_TO_CLAIM' && qState?.reward_claim_token && (
                        <button
                          type="button"
                          className="rpg-btn rpg-btn-crimson rpg-btn-sm"
                          onClick={() => void claimQuest(q.id, qState.reward_claim_token!)}
                        >
                          <RpgStarSealIcon size={14} /> Nhận Thưởng Ngay!
                        </button>
                      )}
                      {status === 'ACTIVE' && (
                        <span className="rpg-pill rpg-pill-cobalt">
                          <RpgCompassIcon size={12} /> Tự động cập nhật khi thu phục
                        </span>
                      )}
                      {status === 'CLAIMED' && (
                        <span className="rpg-pill rpg-pill-forest">
                          <RpgCheckSealIcon size={12} /> Đã nhận phần thưởng
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
