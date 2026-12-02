import React, { useEffect, useMemo, useState } from 'react';
import {
  BFS_BY_ID,
  BFS_LIST,
  HELD_ITEMS_BY_ID,
  NPCS_BY_ID,
  OUTFIT_SETS_BY_ID,
  POKEBALLS_BY_ID,
  POKEMON_BY_ID,
  QUESTS_LIST,
  REGION_IDS_ALL,
  RELICS_BY_ID,
  SHOP_ITEMS_BY_ID,
  SPECIAL_OUTFITS_BY_ID,
  TMS_BY_CODE,
  TUTORS_BY_CODE,
  ZONES_BY_ID,
  ZONES_LIST,
  type MapZoneDef,
  type QuestCategory,
  type QuestDef,
  type RegionId,
} from '@pokemon/game-data';
import {
  ACHIEVEMENT_DEFS,
  LOGIN_STREAK_REWARDS,
  type QuestProgressState,
} from '@pokemon/shared';
import { useGameStore } from '../store';
import { useLandscapeCompact } from '../useLandscapeCompact';
import {
  RpgBpIcon,
  RpgCheckSealIcon,
  RpgCloseIcon,
  RpgCoinIcon,
  RpgCompassIcon,
  RpgFlyWingIcon,
  RpgHeartIcon,
  RpgItemIcon,
  RpgJournalIcon,
  RpgLockIcon,
  RpgMartIcon,
  RpgScrollIcon,
  RpgSearchIcon,
  RpgShieldIcon,
  RpgSparkleIcon,
  RpgStarSealIcon,
  RpgTrophyIcon,
  RpgUserIcon,
} from './RpgIcons';

export interface QuestLogModalProps {
  onClose?: () => void;
}

type JournalTab = 'main' | 'side' | 'fly' | 'daily' | 'trainer';
type SideSubFilter = 'ALL' | 'SIDE' | 'RESEARCH' | 'WORLD_EVENT';
type MainStatusFilter = 'ALL' | 'ACTIVE_OR_READY' | 'AVAILABLE' | 'CLAIMED';
type MapRegionFilter = 'all' | RegionId | 'flyable';
type QuestStatus = QuestProgressState['status'];

const REGION_LABELS_VI: Record<RegionId, string> = {
  kanto: 'Kanto',
  sevii: 'Sevii',
  johto: 'Johto',
  hoenn: 'Hoenn',
  sinnoh: 'Sinnoh',
  unova: 'Unova',
  kalos: 'Kalos',
  alola: 'Alola',
  galar: 'Galar',
  hisui: 'Hisui',
  paldea: 'Paldea',
};

const STATUS_SORT_ORDER: Record<QuestStatus, number> = {
  READY_TO_CLAIM: 0,
  ACTIVE: 1,
  AVAILABLE: 2,
  CLAIMED: 3,
};

const CATEGORY_LABEL_VI: Record<QuestCategory, string> = {
  MAIN: 'Cốt truyện chính',
  SIDE: 'Nhiệm vụ phụ',
  RESEARCH: 'Nghiên cứu',
  WORLD_EVENT: 'Sự kiện thế giới',
};

const CATEGORY_SHORT_VI: Record<QuestCategory, string> = {
  MAIN: 'Chính tuyến',
  SIDE: 'Phụ tuyến',
  RESEARCH: 'Nghiên cứu',
  WORLD_EVENT: 'Sự kiện',
};

const BIOME_LABELS: Record<string, string> = {
  town: 'Thị trấn / Đô thị',
  route: 'Tuyến đường',
  forest: 'Rừng rậm',
  cave: 'Hang động',
  water: 'Biển đảo',
  indoor: 'Công trình',
  volcano: 'Núi lửa',
  ice: 'Băng giá',
  island: 'Đảo biển',
  league: 'Liên Minh',
  desert: 'Sa mạc',
  swamp: 'Đầm lầy',
  ruins: 'Phế tích cổ',
  city_metro: 'Siêu đô thị',
  canyon: 'Hẻm núi',
  ultra_space: 'Siêu Không Gian',
  area_zero: 'Area Zero',
};

const BADGE_LABELS_VI: Record<string, string> = {
  'Boulder Badge': 'Đá Tảng (Boulder)',
  'Cascade Badge': 'Thác Nước (Cascade)',
  'Thunder Badge': 'Sấm Sét (Thunder)',
  'Rainbow Badge': 'Cầu Vồng (Rainbow)',
  'Soul Badge': 'Linh Hồn (Soul)',
  'Marsh Badge': 'Đầm Lầy (Marsh)',
  'Volcano Badge': 'Núi Lửa (Volcano)',
  'Earth Badge': 'Địa Cầu (Earth)',
};

const KEY_ITEM_LABELS_VI: Record<string, string> = {
  'running-shoes': 'Giày Chạy Bộ',
  pokedex: 'Từ Điển Pokédex',
  'silph-scope': 'Kính Soi Silph Scope',
  'poke-flute': 'Sáo Poké Flute',
  'secret-key': 'Chìa Khóa Bí Mật',
  'mega-ring': 'Vòng Tay Mega Ring',
  'z-ring': 'Vòng Pha Lê Z-Ring',
  'dynamax-band': 'Vòng Năng Lượng Dynamax Band',
  'tera-orb': 'Ngọc Terastallize Orb',
  'rainbow-pass': 'Thẻ Cầu Vồng Sevii',
  'cerulean-cave-pass': 'Giấy Phép Hang Cerulean',
  'helix-or-dome-fossil': 'Hóa Thạch Cổ Đại',
  'ss-ticket': 'Vé Du Thuyền S.S. Anne',
  bicycle: 'Xe Đạp Địa Hình',
  'pokedex-scanner-1': 'Máy Quét Pokédex Cấp 1',
  'exp-share': 'Chia Sẻ Kinh Nghiệm (EXP Share)',
  'amulet-coin': 'Xu Bùa May Mắn',
  'oval-charm': 'Bùa Trứng Oval Charm',
  'alpha-radar': 'Ra-đa Pokémon Alpha',
  'catching-charm': 'Bùa Thu Phục',
  'old-sea-map': 'Hải Đồ Cổ',
  'faraway-crest': 'Huy Chương Đảo Xa',
};

const QUEST_INDEX_MAP: Record<string, number> = Object.fromEntries(
  QUESTS_LIST.map((q, idx) => [q.id, idx]),
);

function formatSlugLabel(raw: string): string {
  return raw
    .replace(/[_-]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

function resolveItemNameVi(itemId: string): string {
  return (
    SHOP_ITEMS_BY_ID[itemId]?.name_vi ??
    POKEBALLS_BY_ID[itemId]?.name_vi ??
    HELD_ITEMS_BY_ID[itemId]?.name_vi ??
    RELICS_BY_ID[itemId]?.name_vi ??
    KEY_ITEM_LABELS_VI[itemId] ??
    formatSlugLabel(itemId)
  );
}

function formatTmLabel(tmCode: string): string {
  const tm = TMS_BY_CODE[tmCode];
  if (!tm) return tmCode;
  return `${tm.code} · ${formatSlugLabel(tm.move_name)}`;
}

function formatTutorLabel(tutorCode: string): string {
  const tutor = TUTORS_BY_CODE[tutorCode];
  if (!tutor) return tutorCode;
  return `${tutor.code} · ${formatSlugLabel(tutor.move_name)}`;
}

function canFlyToZone(zone: MapZoneDef | undefined, hasFly: boolean): boolean {
  if (!zone) return false;
  return Boolean(hasFly || zone.fly_unlocked_by_default || zone.has_pokecenter);
}

interface RewardPlaqueItem {
  key: string;
  label: string;
  icon: React.ReactNode;
}

function buildRewardPlaques(quest: QuestDef): RewardPlaqueItem[] {
  const { rewards } = quest;
  const list: RewardPlaqueItem[] = [];

  if (rewards.pokedollars) {
    list.push({
      key: 'pokedollars',
      label: `+${rewards.pokedollars.toLocaleString('vi-VN')} ₽`,
      icon: <RpgCoinIcon size={18} />,
    });
  }

  if (rewards.bp) {
    list.push({
      key: 'bp',
      label: `+${rewards.bp.toLocaleString('vi-VN')} BP`,
      icon: <RpgBpIcon size={18} />,
    });
  }

  if (rewards.exp) {
    list.push({
      key: 'exp',
      label: `+${rewards.exp.toLocaleString('vi-VN')} EXP`,
      icon: <RpgSparkleIcon size={18} />,
    });
  }

  if (rewards.badge) {
    list.push({
      key: `badge-${rewards.badge}`,
      label: `Huy hiệu ${BADGE_LABELS_VI[rewards.badge] ?? rewards.badge}`,
      icon: <RpgItemIcon itemId="badge" category="badge" size={18} />,
    });
  }

  if (rewards.bfs_unlock) {
    const bfsDef = BFS_BY_ID[rewards.bfs_unlock];
    list.push({
      key: `bfs-${rewards.bfs_unlock}`,
      label: `Mở ${rewards.bfs_unlock}${bfsDef ? ` (${bfsDef.name_vi})` : ''}`,
      icon: <RpgItemIcon itemId={rewards.bfs_unlock} category="bfs" size={18} />,
    });
  }

  if (rewards.items) {
    for (const item of rewards.items) {
      list.push({
        key: `item-${item.item_id}`,
        label: `${resolveItemNameVi(item.item_id)} ×${item.qty}`,
        icon: <RpgItemIcon itemId={item.item_id} size={18} />,
      });
    }
  }

  if (rewards.tms) {
    for (const tm of rewards.tms) {
      list.push({
        key: `tm-${tm}`,
        label: formatTmLabel(tm),
        icon: <RpgItemIcon itemId={tm} category="tm" size={18} />,
      });
    }
  }

  if (rewards.tutor_scrolls) {
    for (const code of rewards.tutor_scrolls) {
      list.push({
        key: `tutor-${code}`,
        label: formatTutorLabel(code),
        icon: <RpgItemIcon itemId={code} category="tutor" size={18} />,
      });
    }
  }

  if (rewards.outfit_unlock) {
    const outfitName =
      OUTFIT_SETS_BY_ID[rewards.outfit_unlock]?.name_vi ?? formatSlugLabel(rewards.outfit_unlock);
    list.push({
      key: `outfit-${rewards.outfit_unlock}`,
      label: `Trang phục: ${outfitName}`,
      icon: <RpgItemIcon itemId={rewards.outfit_unlock} category="outfit" size={18} />,
    });
  }

  if (rewards.special_outfit) {
    const spName =
      SPECIAL_OUTFITS_BY_ID[rewards.special_outfit]?.name_vi ??
      formatSlugLabel(rewards.special_outfit);
    list.push({
      key: `special-outfit-${rewards.special_outfit}`,
      label: `Bộ Đặc Biệt: ${spName}`,
      icon: <RpgItemIcon itemId="outfit-special" category="outfit" size={18} />,
    });
  }

  if (rewards.relic_unlock) {
    const relicName =
      RELICS_BY_ID[rewards.relic_unlock]?.name_vi ?? rewards.relic_unlock;
    list.push({
      key: `relic-${rewards.relic_unlock}`,
      label: `Cổ vật: ${relicName}`,
      icon: <RpgItemIcon itemId={rewards.relic_unlock} category="relic" size={18} />,
    });
  }

  if (rewards.key_item) {
    list.push({
      key: `key-${rewards.key_item}`,
      label: KEY_ITEM_LABELS_VI[rewards.key_item] ?? formatSlugLabel(rewards.key_item),
      icon: <RpgItemIcon itemId={rewards.key_item} category="key" size={18} />,
    });
  }

  return list;
}

export const QuestLogModal: React.FC<QuestLogModalProps> = ({ onClose }) => {
  const profile = useGameStore((s) => s.profile);
  const acceptQuest = useGameStore((s) => s.acceptQuest);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const flyToZone = useGameStore((s) => s.flyToZone);
  const refreshDailyState = useGameStore((s) => s.refreshDailyState);
  const claimDailyLogin = useGameStore((s) => s.claimDailyLogin);
  const claimDailyMission = useGameStore((s) => s.claimDailyMission);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const isLandscapeCompact = useLandscapeCompact();

  useEffect(() => {
    void refreshDailyState();
  }, [refreshDailyState]);

  const [activeTab, setActiveTab] = useState<JournalTab>('main');
  const [mainFilter, setMainFilter] = useState<MainStatusFilter>('ALL');
  const [sideFilter, setSideFilter] = useState<SideSubFilter>('ALL');
  const [questSearch, setQuestSearch] = useState('');
  const [selectedQuestId, setSelectedQuestId] = useState<string | null>(null);
  const [mapRegion, setMapRegion] = useState<MapRegionFilter>('all');
  const [zoneSearch, setZoneSearch] = useState('');

  const questsState = profile?.quests;

  const {
    claimedCount,
    mainTotal,
    mainAttentionCount,
    sideAttentionCount,
    sideCounts,
  } = useMemo(() => {
    const qMap = questsState ?? {};
    let claimed = 0;
    let mainCount = 0;
    let mainAttention = 0;
    let sideAttention = 0;
    const counts: Record<SideSubFilter, number> = {
      ALL: 0,
      SIDE: 0,
      RESEARCH: 0,
      WORLD_EVENT: 0,
    };

    for (const q of QUESTS_LIST) {
      const st: QuestStatus = qMap[q.id]?.status ?? 'AVAILABLE';
      if (st === 'CLAIMED') claimed += 1;
      const needsAttention = st === 'ACTIVE' || st === 'READY_TO_CLAIM';

      if (q.category === 'MAIN') {
        mainCount += 1;
        if (needsAttention) mainAttention += 1;
      } else {
        counts.ALL += 1;
        counts[q.category] += 1;
        if (needsAttention) sideAttention += 1;
      }
    }

    return {
      claimedCount: claimed,
      mainTotal: mainCount,
      mainAttentionCount: mainAttention,
      sideAttentionCount: sideAttention,
      sideCounts: counts,
    };
  }, [questsState]);

  const visibleQuests = useMemo(() => {
    const qMap = questsState ?? {};
    const term = questSearch.trim().toLowerCase();

    const filtered = QUESTS_LIST.filter((quest) => {
      if (activeTab === 'main') {
        if (quest.category !== 'MAIN') return false;
        const st: QuestStatus = qMap[quest.id]?.status ?? 'AVAILABLE';
        if (mainFilter === 'ACTIVE_OR_READY' && st !== 'ACTIVE' && st !== 'READY_TO_CLAIM') {
          return false;
        }
        if (mainFilter === 'AVAILABLE' && st !== 'AVAILABLE') return false;
        if (mainFilter === 'CLAIMED' && st !== 'CLAIMED') return false;
      } else if (activeTab === 'side') {
        if (quest.category === 'MAIN') return false;
        if (sideFilter !== 'ALL' && quest.category !== sideFilter) return false;
      } else {
        return false;
      }

      if (!term) return true;
      const zoneName = (ZONES_BY_ID[quest.zone_id]?.name_vi ?? quest.zone_id).toLowerCase();
      const npcName = (NPCS_BY_ID[quest.npc_giver]?.name ?? quest.npc_giver).toLowerCase();
      return (
        quest.id.toLowerCase().includes(term) ||
        quest.title.toLowerCase().includes(term) ||
        quest.summary.toLowerCase().includes(term) ||
        zoneName.includes(term) ||
        npcName.includes(term)
      );
    });

    return filtered.sort((a, b) => {
      const stA: QuestStatus = qMap[a.id]?.status ?? 'AVAILABLE';
      const stB: QuestStatus = qMap[b.id]?.status ?? 'AVAILABLE';
      const diff = STATUS_SORT_ORDER[stA] - STATUS_SORT_ORDER[stB];
      if (diff !== 0) return diff;
      if (a.chapter !== b.chapter) return a.chapter - b.chapter;
      return (QUEST_INDEX_MAP[a.id] ?? 0) - (QUEST_INDEX_MAP[b.id] ?? 0);
    });
  }, [activeTab, mainFilter, sideFilter, questSearch, questsState]);

  const unlockedBfsSet = useMemo(
    () => new Set(profile?.unlocked_bfs ?? []),
    [profile?.unlocked_bfs],
  );
  const hasFly = unlockedBfsSet.has('BFS-04');

  const zoneStats = useMemo(() => {
    const byRegion: Partial<Record<RegionId, number>> = {};
    let flyable = 0;
    for (const z of ZONES_LIST) {
      byRegion[z.region] = (byRegion[z.region] ?? 0) + 1;
      if (canFlyToZone(z, hasFly)) flyable += 1;
    }
    return { byRegion, flyable };
  }, [hasFly]);

  const { hubZones, landmarkZones } = useMemo(() => {
    const term = zoneSearch.trim().toLowerCase();
    const matched = ZONES_LIST.filter((z) => {
      if (mapRegion === 'flyable') {
        if (!canFlyToZone(z, hasFly)) return false;
      } else if (mapRegion !== 'all' && z.region !== mapRegion) {
        return false;
      }
      if (!term) return true;
      const biomeLabel = (BIOME_LABELS[z.biome] ?? z.biome).toLowerCase();
      return (
        z.name_vi.toLowerCase().includes(term) ||
        z.name.toLowerCase().includes(term) ||
        biomeLabel.includes(term)
      );
    });

    const hubs: MapZoneDef[] = [];
    const landmarks: MapZoneDef[] = [];
    for (const z of matched) {
      if (z.fly_unlocked_by_default || z.has_pokecenter) {
        hubs.push(z);
      } else {
        landmarks.push(z);
      }
    }
    return { hubZones: hubs, landmarkZones: landmarks };
  }, [mapRegion, zoneSearch, hasFly]);

  if (!profile) return null;

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setActiveModal(null);
    }
  };

  const selectedQuest: QuestDef | null =
    visibleQuests.find((q) => q.id === selectedQuestId) ?? visibleQuests[0] ?? null;

  const selectedState = selectedQuest ? profile.quests[selectedQuest.id] : undefined;
  const selectedStatus: QuestStatus = selectedState?.status ?? 'AVAILABLE';
  const selectedZone = selectedQuest ? ZONES_BY_ID[selectedQuest.zone_id] : undefined;
  const selectedNpc = selectedQuest ? NPCS_BY_ID[selectedQuest.npc_giver] : undefined;
  const selectedMissingPrereqs = selectedQuest
    ? selectedQuest.prereq_quests.filter((id) => profile.quests[id]?.status !== 'CLAIMED')
    : [];
  const selectedCanAccept = selectedQuest
    ? Boolean(selectedState) ||
      selectedQuest.category === 'WORLD_EVENT' ||
      selectedMissingPrereqs.length === 0
    : false;
  const selectedRewards = selectedQuest ? buildRewardPlaques(selectedQuest) : [];
  const selectedCompletedObjCount = selectedQuest
    ? selectedQuest.objectives.filter((obj) => {
        const cur =
          selectedStatus === 'CLAIMED' ? obj.count : (selectedState?.progress[obj.id] ?? 0);
        return cur >= obj.count;
      }).length
    : 0;
  const selectedIsHere = Boolean(selectedQuest && profile.zone_id === selectedQuest.zone_id);
  const selectedCanFly = canFlyToZone(selectedZone, hasFly);

  const currentZone = ZONES_BY_ID[profile.zone_id];

  const renderStatusSeal = (quest: QuestDef) => {
    const qState = profile.quests[quest.id];
    const status: QuestStatus = qState?.status ?? 'AVAILABLE';
    if (status === 'READY_TO_CLAIM') {
      return (
        <span className="rpg-pill rpg-pill-crimson">
          <RpgStarSealIcon size={12} /> NHẬN THƯỞNG
        </span>
      );
    }
    if (status === 'ACTIVE') {
      return <span className="rpg-pill rpg-pill-forest">ĐANG LÀM</span>;
    }
    if (status === 'CLAIMED') {
      return (
        <span className="rpg-pill rpg-pill-muted">
          <RpgCheckSealIcon size={12} /> XONG
        </span>
      );
    }
    const prereqsMissing =
      !qState &&
      quest.category !== 'WORLD_EVENT' &&
      quest.prereq_quests.some((id) => profile.quests[id]?.status !== 'CLAIMED');
    if (prereqsMissing) {
      return (
        <span className="rpg-pill rpg-pill-muted">
          <RpgLockIcon size={11} /> KHÓA
        </span>
      );
    }
    return <span className="rpg-pill rpg-pill-gold">MỚI</span>;
  };

  const renderDetailStamp = (status: QuestStatus, canAccept: boolean) => {
    if (status === 'CLAIMED') {
      return (
        <span className="rpg-stamp rpg-stamp-done">
          <RpgCheckSealIcon size={13} /> HOÀN THÀNH
        </span>
      );
    }
    if (status === 'READY_TO_CLAIM') {
      return (
        <span className="rpg-stamp rpg-stamp-claim">
          <RpgStarSealIcon size={13} /> SẴN SÀNG NHẬN
        </span>
      );
    }
    if (status === 'ACTIVE') {
      return (
        <span className="rpg-stamp rpg-stamp-active">
          <RpgCompassIcon size={13} /> ĐANG THỰC HIỆN
        </span>
      );
    }
    return (
      <span className="rpg-stamp rpg-stamp-locked">
        {!canAccept && <RpgLockIcon size={12} />}
        {canAccept ? 'CHƯA NHẬN' : 'CHƯA MỞ KHÓA'}
      </span>
    );
  };

  const renderZoneCard = (zone: MapZoneDef) => {
    const isHere = profile.zone_id === zone.id;
    const isFlyable = canFlyToZone(zone, hasFly);
    const sampleSpawns = zone.spawns
      .slice(0, 4)
      .map((s) => POKEMON_BY_ID[s.species_id]?.display_name)
      .filter(Boolean);

    return (
      <div
        key={zone.id}
        className={`rpg-zone-card ${isHere ? 'current' : ''}`}
        style={{ borderLeft: `4px solid ${zone.accent_color}` }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--rpg-ink)', lineHeight: 1.25 }}>
              {zone.name_vi}
            </div>
            <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)', marginTop: 2 }}>
              {BIOME_LABELS[zone.biome] ?? zone.biome} • Lv.{zone.tier_min_level}–{zone.tier_max_level}
            </div>
          </div>

          {isHere ? (
            <span className="rpg-pill rpg-pill-gold">
              <RpgStarSealIcon size={12} /> Đang ở đây
            </span>
          ) : (
            <span className="rpg-pill rpg-pill-muted">
              {zone.region === 'sevii' ? 'Sevii' : `Ch.${zone.chapter}`}
            </span>
          )}
        </div>

        {(zone.has_pokecenter || zone.has_pokemart || zone.gym_id) && (
          <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
            {zone.has_pokecenter && (
              <span className="rpg-pill rpg-pill-forest">
                <RpgHeartIcon size={12} /> PokéCenter
              </span>
            )}
            {zone.has_pokemart && (
              <span className="rpg-pill rpg-pill-cobalt">
                <RpgMartIcon size={12} /> PokéMart
              </span>
            )}
            {zone.gym_id && (
              <span className="rpg-pill rpg-pill-crimson">
                <RpgShieldIcon size={12} /> Hội Quán
              </span>
            )}
          </div>
        )}

        {sampleSpawns.length > 0 && (
          <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)', lineHeight: 1.4 }}>
            Hoang dã: <span style={{ color: 'var(--rpg-ink)' }}>{sampleSpawns.join(', ')}</span>
            {zone.spawns.length > 4 ? ` (+${zone.spawns.length - 4})` : ''}
          </div>
        )}

        <div style={{ marginTop: 'auto', paddingTop: 4, display: 'flex', justifyContent: 'flex-end' }}>
          {isHere ? (
            <button type="button" className="rpg-btn rpg-btn-ghost rpg-btn-sm" disabled>
              <RpgCompassIcon size={14} /> Vị trí hiện tại
            </button>
          ) : isFlyable ? (
            <button
              type="button"
              className="rpg-btn rpg-btn-forest rpg-btn-sm"
              onClick={() => void flyToZone(zone.id)}
            >
              <RpgFlyWingIcon size={15} /> Bay tới
            </button>
          ) : (
            <button
              type="button"
              className="rpg-btn rpg-btn-ghost rpg-btn-sm"
              disabled
              title="Hoàn thành nhiệm vụ MQ-13 để mở khóa BFS-04 Bay Nhanh tới tuyến đường này"
            >
              <RpgLockIcon size={13} /> Cần BFS-04 (MQ-13)
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="rpg-modal rpg-theme-journal">
      {/* Forest-Green Leather Field Journal Header */}
      <div className="rpg-header">
        <div className="rpg-header-main">
          <div className="rpg-header-emblem">
            <RpgJournalIcon size={25} />
          </div>
          <div style={{ minWidth: 0 }}>
            <h2 className="rpg-header-title">Nhật Ký Phiêu Lưu</h2>
            <div className="rpg-header-sub">
              Hành trình Kanto &amp; Quần đảo Sevii • Huy hiệu {profile.badges.length}/8
            </div>
          </div>
        </div>

        <div className="rpg-header-right">
          <div className="rpg-coin-badge" title="Tiến độ hoàn thành toàn bộ tuyến nhiệm vụ">
            <RpgStarSealIcon size={16} />
            <span>
              {claimedCount}/{QUESTS_LIST.length} hoàn thành
            </span>
          </div>
          <button
            type="button"
            className="rpg-close-btn"
            onClick={handleClose}
            aria-label="Đóng Nhật Ký Phiêu Lưu"
            title="Đóng (ESC)"
          >
            <RpgCloseIcon size={17} />
          </button>
        </div>
      </div>

      {/* Stitched Parchment Bookmark Tabs */}
      <div className="rpg-tabs" role="tablist" aria-label="Mục lục Nhật ký Phiêu lưu">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'main'}
          className={`rpg-tab ${activeTab === 'main' ? 'active' : ''}`}
          onClick={() => setActiveTab('main')}
        >
          <RpgJournalIcon size={15} />
          <span>Chính tuyến</span>
          <span className="rpg-tab-count" title="Nhiệm vụ chính đang thực hiện hoặc sẵn sàng nhận thưởng">
            {mainAttentionCount}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'side'}
          className={`rpg-tab ${activeTab === 'side' ? 'active' : ''}`}
          onClick={() => setActiveTab('side')}
        >
          <RpgScrollIcon size={15} />
          <span>Nhiệm vụ phụ</span>
          <span className="rpg-tab-count" title="Nhiệm vụ phụ, nghiên cứu & sự kiện đang thực hiện hoặc sẵn sàng nhận">
            {sideAttentionCount}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'fly'}
          className={`rpg-tab ${activeTab === 'fly' ? 'active' : ''}`}
          onClick={() => setActiveTab('fly')}
          title={`Bay nhanh (Fly) — ${zoneStats.flyable}/${ZONES_LIST.length} điểm khả dụng`}
        >
          <RpgFlyWingIcon size={15} />
          <span>Bay nhanh</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'daily'}
          className={`rpg-tab ${activeTab === 'daily' ? 'active' : ''}`}
          onClick={() => setActiveTab('daily')}
        >
          <RpgSparkleIcon size={15} />
          <span>Hằng Ngày</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'trainer'}
          className={`rpg-tab ${activeTab === 'trainer' ? 'active' : ''}`}
          onClick={() => setActiveTab('trainer')}
        >
          <RpgUserIcon size={15} />
          <span>Thẻ HLV</span>
          <span className="rpg-tab-count">
            {(profile.achievements?.length ?? 0)}/{ACHIEVEMENT_DEFS.length}
          </span>
        </button>
      </div>

      {/* Modal Body */}
      <div className="rpg-body">
        {/* TAB 1 & TAB 2: 2-COLUMN FIELD JOURNAL (INDEX + DETAIL LEDGER) */}
        {(activeTab === 'main' || activeTab === 'side') && (() => {
          const questSubbar = (
            <div className="rpg-subbar">
              {activeTab === 'main' ? (
                <>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${mainFilter === 'ALL' ? 'active' : ''}`}
                    onClick={() => setMainFilter('ALL')}
                  >
                    Tất cả ({mainTotal})
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${mainFilter === 'ACTIVE_OR_READY' ? 'active' : ''}`}
                    onClick={() => setMainFilter('ACTIVE_OR_READY')}
                  >
                    Đang làm ({mainAttentionCount})
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${mainFilter === 'AVAILABLE' ? 'active' : ''}`}
                    onClick={() => setMainFilter('AVAILABLE')}
                  >
                    Chưa nhận
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${mainFilter === 'CLAIMED' ? 'active' : ''}`}
                    onClick={() => setMainFilter('CLAIMED')}
                  >
                    Đã xong
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${sideFilter === 'ALL' ? 'active' : ''}`}
                    onClick={() => setSideFilter('ALL')}
                  >
                    Tất cả ({sideCounts.ALL})
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${sideFilter === 'SIDE' ? 'active' : ''}`}
                    onClick={() => setSideFilter('SIDE')}
                  >
                    Phụ tuyến ({sideCounts.SIDE})
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${sideFilter === 'RESEARCH' ? 'active' : ''}`}
                    onClick={() => setSideFilter('RESEARCH')}
                  >
                    Nghiên cứu ({sideCounts.RESEARCH})
                  </button>
                  <button
                    type="button"
                    className={`rpg-pocket-pill ${sideFilter === 'WORLD_EVENT' ? 'active' : ''}`}
                    onClick={() => setSideFilter('WORLD_EVENT')}
                  >
                    Sự kiện &amp; Huyền thoại ({sideCounts.WORLD_EVENT})
                  </button>
                </>
              )}

              <div className="rpg-search-wrap">
                <RpgSearchIcon size={15} />
                <input
                  type="text"
                  className="rpg-input"
                  style={{ minHeight: 32, paddingTop: 4, paddingBottom: 4, fontSize: 12.5 }}
                  placeholder="Tìm mã (MQ-01, SQ-01) hoặc tên nhiệm vụ..."
                  value={questSearch}
                  onChange={(e) => setQuestSearch(e.target.value)}
                />
              </div>
            </div>
          );

          return (
          <>
            {/* Sub-filter & Search Strip (folds into scrollable left pane in compact landscape) */}
            {!isLandscapeCompact && questSubbar}

            {/* Authentic 2-Column Field Journal Split */}
            <div className="rpg-split rpg-split-wide-right">
              {/* LEFT COLUMN: Clean Field Journal Index */}
              <div className={`rpg-pane ${isLandscapeCompact ? 'rpg-pane-scroll-all' : ''}`}>
                {isLandscapeCompact && questSubbar}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                  <span className="rpg-section-label">
                    Mục lục nhiệm vụ ({visibleQuests.length})
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--rpg-ink-muted)' }}>
                    Ưu tiên: Nhận thưởng → Đang làm
                  </span>
                </div>

                <div className="rpg-list rpg-scroll" role="listbox" aria-label="Danh sách nhiệm vụ">
                  {visibleQuests.length === 0 ? (
                    <div className="rpg-empty">
                      Không tìm thấy nhiệm vụ phù hợp với bộ lọc hiện tại.
                    </div>
                  ) : (
                    visibleQuests.map((quest) => {
                      const isSelected = selectedQuest?.id === quest.id;
                      const zoneName = ZONES_BY_ID[quest.zone_id]?.name_vi ?? quest.zone_id;
                      const npcName = NPCS_BY_ID[quest.npc_giver]?.name ?? quest.npc_giver;

                      return (
                        <button
                          key={quest.id}
                          type="button"
                          role="option"
                          aria-selected={isSelected}
                          className={`rpg-row ${isSelected ? 'selected' : ''}`}
                          onClick={() => setSelectedQuestId(quest.id)}
                        >
                          <div className="rpg-row-main">
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                              <span
                                className="rpg-pill rpg-pill-ink"
                                style={{ fontSize: 10, padding: '1px 6px', flexShrink: 0 }}
                              >
                                {quest.id}
                              </span>
                              <span className="rpg-row-title">{quest.title}</span>
                            </div>
                            <div className="rpg-row-sub">
                              {npcName} • {zoneName}
                              {activeTab === 'side' && sideFilter === 'ALL'
                                ? ` • ${CATEGORY_SHORT_VI[quest.category]}`
                                : ` • Chương ${quest.chapter}`}
                            </div>
                          </div>

                          <div className="rpg-row-meta">{renderStatusSeal(quest)}</div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: Rich Parchment Trang Chi Tiết Nhiệm Vụ */}
              <div className="rpg-pane">
                {!selectedQuest ? (
                  <div className="rpg-inspect-card" style={{ flex: 1, justifyContent: 'center' }}>
                    <div className="rpg-empty">
                      Chọn một mục trong sổ tay bên trái để xem chi tiết nhiệm vụ và phần thưởng.
                    </div>
                  </div>
                ) : (
                  <div className="rpg-inspect-card" style={{ flex: 1, padding: '10px 12px', gap: 7 }}>
                    <div
                      className="rpg-scroll"
                      style={{
                        flex: 1,
                        minHeight: 0,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 7,
                        paddingRight: 2,
                      }}
                    >
                      {/* Ledger Header: Code, Title & Rotated Matte Stamp */}
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          gap: 8,
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          <span className="rpg-pill rpg-pill-ink">{selectedQuest.id}</span>
                          <span className="rpg-pill rpg-pill-muted">
                            {CATEGORY_LABEL_VI[selectedQuest.category]} • Chương {selectedQuest.chapter}
                          </span>
                          {selectedQuest.solo_phased && (
                            <span className="rpg-pill rpg-pill-cobalt">Tuyến cốt truyện</span>
                          )}
                        </div>
                        {renderDetailStamp(selectedStatus, selectedCanAccept)}
                      </div>

                      <h3
                        style={{
                          margin: 0,
                          fontSize: 15.5,
                          fontWeight: 800,
                          color: 'var(--rpg-ink)',
                          lineHeight: 1.25,
                        }}
                      >
                        {selectedQuest.title}
                      </h3>

                      {/* NPC Giver, Zone Location & Prerequisite Meta */}
                      <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span className="rpg-pill">
                          <RpgJournalIcon size={12} />
                          <span>
                            Người giao: <strong>{selectedNpc?.name ?? selectedQuest.npc_giver}</strong>
                          </span>
                        </span>
                        <span className="rpg-pill rpg-pill-forest">
                          <RpgCompassIcon size={12} />
                          <span>{selectedZone?.name_vi ?? selectedQuest.zone_id}</span>
                        </span>
                        {selectedQuest.prereq_quests.length > 0 && (
                          <span
                            className={`rpg-pill ${
                              selectedMissingPrereqs.length === 0
                                ? 'rpg-pill-muted'
                                : 'rpg-pill-crimson'
                            }`}
                          >
                            {selectedMissingPrereqs.length > 0 && <RpgLockIcon size={11} />}
                            <span>Yêu cầu: {selectedQuest.prereq_quests.join(', ')}</span>
                          </span>
                        )}
                      </div>

                      {/* Narrative Flavor Note on Dark Inset Well */}
                      <div
                        className="rpg-well"
                        style={{
                          padding: '7px 10px',
                          borderLeft: '3px solid #34D399',
                          fontSize: 12,
                          lineHeight: 1.45,
                          color: 'var(--rpg-ink)',
                        }}
                      >
                        {selectedQuest.summary}
                      </div>

                      {/* Objectives Checklist with Check Seals & Physical Progress Gauges */}
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span className="rpg-section-label">Mục tiêu thực hiện</span>
                          <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--rpg-ink-muted)' }}>
                            {selectedCompletedObjCount} / {selectedQuest.objectives.length} hoàn tất
                          </span>
                        </div>

                        <div className="rpg-checklist" style={{ gap: 5 }}>
                          {selectedQuest.objectives.map((obj) => {
                            const cur =
                              selectedStatus === 'CLAIMED'
                                ? obj.count
                                : (selectedState?.progress[obj.id] ?? 0);
                            const clamped = Math.min(cur, obj.count);
                            const done = cur >= obj.count;
                            const pct = Math.min(
                              100,
                              Math.round((clamped / Math.max(1, obj.count)) * 100),
                            );

                            return (
                              <div
                                key={obj.id}
                                className={`rpg-check-item ${done ? 'done' : ''}`}
                                style={{ padding: '5px 8px', gap: 4 }}
                              >
                                <div
                                  style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: 8,
                                  }}
                                >
                                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                                    {done ? (
                                      <RpgCheckSealIcon size={16} />
                                    ) : (
                                      <span
                                        aria-hidden="true"
                                        style={{
                                          width: 16,
                                          height: 16,
                                          borderRadius: '50%',
                                          border: '2px solid var(--rpg-border-soft)',
                                          background: 'var(--rpg-well)',
                                          flexShrink: 0,
                                          display: 'inline-block',
                                        }}
                                      />
                                    )}
                                    <span
                                      style={{
                                        fontSize: 12,
                                        fontWeight: done ? 700 : 600,
                                        color: done ? '#34D399' : 'var(--rpg-ink)',
                                        lineHeight: 1.3,
                                      }}
                                    >
                                      {obj.description}
                                    </span>
                                  </div>

                                  <span
                                    style={{
                                      fontSize: 11.5,
                                      fontWeight: 800,
                                      color: done ? 'var(--rpg-ink-emerald)' : 'var(--rpg-ink-gold)',
                                      whiteSpace: 'nowrap',
                                      flexShrink: 0,
                                    }}
                                  >
                                    {clamped} / {obj.count}
                                  </span>
                                </div>

                                <div className="rpg-progress-track" style={{ height: 6 }}>
                                  <div
                                    className="rpg-progress-fill"
                                    style={{
                                      width: `${pct}%`,
                                      background: done ? '#2C6B4E' : '#D99B26',
                                    }}
                                  />
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      {/* Tangible Reward Plaques */}
                      {selectedRewards.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                          <span className="rpg-section-label">Phần thưởng nhiệm vụ</span>
                          <div className="rpg-reward-row" style={{ gap: 5 }}>
                            {selectedRewards.map((rw) => (
                              <div
                                key={rw.key}
                                className="rpg-reward-plaque"
                                style={{ padding: '3px 8px', gap: 5, fontSize: 11.5 }}
                              >
                                {rw.icon}
                                <span>{rw.label}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Bold Tactile Action Footer */}
                    <hr className="rpg-divider" style={{ margin: '1px 0' }} />
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <div>
                        {selectedIsHere ? (
                          <span className="rpg-pill rpg-pill-gold">
                            <RpgCompassIcon size={13} /> Đang tại khu vực này
                          </span>
                        ) : selectedCanFly ? (
                          <button
                            type="button"
                            className="rpg-btn rpg-btn-ghost rpg-btn-sm"
                            onClick={() => void flyToZone(selectedQuest.zone_id)}
                          >
                            <RpgFlyWingIcon size={15} /> Bay tới khu vực
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="rpg-btn rpg-btn-ghost rpg-btn-sm"
                            disabled
                            title="Hoàn thành nhiệm vụ MQ-13 để mở khóa BFS-04 Bay Nhanh tới khu vực này"
                          >
                            <RpgLockIcon size={13} /> Cần BFS-04 (MQ-13)
                          </button>
                        )}
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        {selectedStatus === 'AVAILABLE' &&
                          (selectedCanAccept ? (
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-forest"
                              onClick={() => void acceptQuest(selectedQuest.id)}
                            >
                              <RpgJournalIcon size={16} /> Nhận nhiệm vụ
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-ghost"
                              disabled
                              title={`Hoàn thành ${selectedMissingPrereqs.join(', ')} trước để nhận nhiệm vụ này`}
                            >
                              <RpgLockIcon size={15} /> Cần xong {selectedMissingPrereqs.join(', ')}
                            </button>
                          ))}

                        {selectedStatus === 'READY_TO_CLAIM' && selectedState?.reward_claim_token && (
                          <button
                            type="button"
                            className="rpg-btn rpg-btn-crimson"
                            onClick={() =>
                              void claimQuest(selectedQuest.id, selectedState.reward_claim_token!)
                            }
                          >
                            <RpgSparkleIcon size={16} /> Nhận thưởng ngay
                          </button>
                        )}

                        {selectedStatus === 'ACTIVE' && (
                          <span className="rpg-pill rpg-pill-cobalt">
                            <RpgCompassIcon size={13} /> Hoàn thành mục tiêu để nhận thưởng
                          </span>
                        )}

                        {selectedStatus === 'CLAIMED' &&
                          (selectedQuest.category === 'WORLD_EVENT' ? (
                            <button
                              type="button"
                              className="rpg-btn rpg-btn-gold rpg-btn-sm"
                              onClick={() => void acceptQuest(selectedQuest.id)}
                            >
                              <RpgSparkleIcon size={15} /> Nhận lại sự kiện
                            </button>
                          ) : (
                            <span className="rpg-pill rpg-pill-forest">
                              <RpgCheckSealIcon size={13} /> Đã nhận toàn bộ phần thưởng
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </>
          );
        })()}

        {/* TAB 3: KANTO & SEVII FAST-TRAVEL FLIGHT BOARD (BFS-04 FLY) */}
        {activeTab === 'fly' && (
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
            {/* BFS-04 Fly Status Banner */}
            <div className="rpg-banner">
              <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0, flex: 1 }}>
                <div
                  style={{
                    width: 42,
                    height: 42,
                    borderRadius: 8,
                    background: 'var(--rpg-well)',
                    border: '1.5px solid var(--rpg-border)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                    boxShadow: '0 2px 8px rgba(2, 6, 23, 0.35)',
                  }}
                >
                  {hasFly ? <RpgFlyWingIcon size={24} /> : <RpgLockIcon size={22} />}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                    <strong style={{ fontSize: 14, color: 'var(--rpg-ink)' }}>
                      BFS-04 Bay Nhanh (Fly)
                    </strong>
                    {hasFly ? (
                      <span className="rpg-pill rpg-pill-forest">
                        <RpgCheckSealIcon size={12} /> ĐÃ MỞ KHÓA
                      </span>
                    ) : (
                      <span className="rpg-pill rpg-pill-gold">
                        <RpgLockIcon size={11} /> CHƯA MỞ KHÓA
                      </span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted)', marginTop: 3, lineHeight: 1.45 }}>
                    {hasFly
                      ? `Bạn có thể bay thẳng tới toàn bộ ${ZONES_LIST.length} thành phố, tuyến đường, hang động trên 9 vùng (11 khu vực).`
                      : 'Hoàn thành nhiệm vụ MQ-13 (Thanh Tẩy Tháp Ma Lavender) để mở khóa BFS-04 bay tới mọi tuyến đường & hang động. Các Thị trấn có PokéCenter luôn sẵn sàng di chuyển nhanh!'}
                  </div>
                </div>
              </div>

              <div className="rpg-coin-badge">
                <RpgCompassIcon size={16} />
                <span>Vị trí: {currentZone?.name_vi ?? profile.zone_id}</span>
              </div>
            </div>

            {/* 8 Buddy Field Skills Ledger Ribbon */}
            <div className="rpg-well" style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="rpg-section-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <RpgCompassIcon size={14} /> 8 Kỹ Năng Thám Hiểm Đồng Hành (Buddy Field Skills)
                </span>
                <span className="rpg-pill rpg-pill-forest">
                  {profile.unlocked_bfs.length} / {BFS_LIST.length} đã mở
                </span>
              </div>

              <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                {BFS_LIST.map((bfs) => {
                  const unlocked = unlockedBfsSet.has(bfs.id);
                  return (
                    <span
                      key={bfs.id}
                      className={`rpg-pill ${unlocked ? 'rpg-pill-forest' : 'rpg-pill-muted'}`}
                      title={`${bfs.name_vi}: ${bfs.description} (Mở từ ${bfs.unlock_quest})`}
                    >
                      {unlocked ? <RpgCheckSealIcon size={12} /> : <RpgLockIcon size={11} />}
                      <span>
                        {bfs.id} {bfs.name_vi}
                      </span>
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Region Filter Pills + Zone Search */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
              <button
                type="button"
                className={`rpg-pocket-pill ${mapRegion === 'all' ? 'active' : ''}`}
                onClick={() => setMapRegion('all')}
              >
                Tất cả ({ZONES_LIST.length})
              </button>
              {REGION_IDS_ALL.map((reg) => {
                const cnt = zoneStats.byRegion[reg] ?? 0;
                if (cnt === 0) return null;
                return (
                  <button
                    key={reg}
                    type="button"
                    className={`rpg-pocket-pill ${mapRegion === reg ? 'active' : ''}`}
                    onClick={() => setMapRegion(reg)}
                  >
                    {REGION_LABELS_VI[reg]} ({cnt})
                  </button>
                );
              })}
              <button
                type="button"
                className={`rpg-pocket-pill ${mapRegion === 'flyable' ? 'active' : ''}`}
                onClick={() => setMapRegion('flyable')}
              >
                <RpgFlyWingIcon size={13} /> Có thể bay ({zoneStats.flyable})
              </button>

              <div className="rpg-search-wrap">
                <RpgSearchIcon size={15} />
                <input
                  type="text"
                  className="rpg-input"
                  style={{ minHeight: 32, paddingTop: 4, paddingBottom: 4, fontSize: 12.5 }}
                  placeholder="Tìm thị trấn, tuyến đường, hang động..."
                  value={zoneSearch}
                  onChange={(e) => setZoneSearch(e.target.value)}
                />
              </div>
            </div>

            {/* Organized Flight Destination Sections */}
            {hubZones.length === 0 && landmarkZones.length === 0 ? (
              <div className="rpg-card">
                <div className="rpg-empty">
                  Không có điểm đến nào khớp với từ khóa tìm kiếm.
                </div>
              </div>
            ) : (
              <>
                {hubZones.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="rpg-section-label">
                        Thị trấn &amp; Đô thị — Trạm PokéCenter ({hubZones.length})
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--rpg-ink-muted)' }}>
                        Sẵn sàng di chuyển nhanh
                      </span>
                    </div>
                    <div className="rpg-zone-grid">{hubZones.map(renderZoneCard)}</div>
                  </div>
                )}

                {landmarkZones.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span className="rpg-section-label">
                        Tuyến đường, Hang động &amp; Địa danh ({landmarkZones.length})
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--rpg-ink-muted)' }}>
                        {hasFly ? 'BFS-04 đã kích hoạt' : 'Yêu cầu BFS-04 Bay Nhanh (MQ-13)'}
                      </span>
                    </div>
                    <div className="rpg-zone-grid">{landmarkZones.map(renderZoneCard)}</div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* TAB 4: 7-DAY LOGIN STREAK & DAILY MISSIONS */}
        {activeTab === 'daily' && (
          <div className="rpg-scroll" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 2 }}>
            <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <span className="rpg-section-label">Điểm Danh 7 Ngày Liên Tiếp</span>
                  <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted)', marginTop: 2 }}>
                    Chuỗi hiện tại: <strong style={{ color: '#FBBF24' }}>{profile.daily_state?.streak_day ?? 0}/7 ngày</strong>
                  </div>
                </div>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-gold rpg-btn-sm"
                  disabled={Boolean(profile.daily_state?.claimed_login_today)}
                  onClick={() => void claimDailyLogin()}
                >
                  <RpgSparkleIcon size={14} />
                  <span>{profile.daily_state?.claimed_login_today ? 'Đã nhận hôm nay' : 'Điểm Danh Nhận Quà'}</span>
                </button>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(115px, 1fr))', gap: 8 }}>
                {LOGIN_STREAK_REWARDS.map((rew) => {
                  const streakDay = profile.daily_state?.streak_day ?? 0;
                  const claimed = rew.day <= streakDay;
                  const isTodayTarget =
                    !profile.daily_state?.claimed_login_today && rew.day === (streakDay % 7) + 1;
                  return (
                    <div
                      key={rew.day}
                      className="rpg-well"
                      style={{
                        padding: '8px 9px',
                        borderColor: isTodayTarget ? '#FBBF24' : claimed ? '#34D399' : undefined,
                        background: claimed ? 'rgba(16, 185, 129, 0.14)' : isTodayTarget ? 'rgba(251, 191, 36, 0.14)' : undefined,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 11, fontWeight: 800 }}>
                        <span style={{ color: isTodayTarget ? 'var(--rpg-ink-gold)' : 'var(--rpg-ink)' }}>Ngày {rew.day}</span>
                        {claimed && <RpgCheckSealIcon size={13} />}
                      </div>
                      <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)', lineHeight: 1.35 }}>
                        {rew.label}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span className="rpg-section-label">Nhiệm Vụ Hằng Ngày (Làm mới mỗi ngày)</span>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {(profile.daily_state?.missions ?? []).map((m) => {
                  const pct = Math.min(100, Math.round((m.progress / Math.max(1, m.target)) * 100));
                  const canClaim = !m.claimed && m.progress >= m.target;
                  return (
                    <div
                      key={m.id}
                      className="rpg-well"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                        padding: '9px 11px',
                      }}
                    >
                      <div style={{ flex: 1, minWidth: 180, display: 'flex', flexDirection: 'column', gap: 4 }}>
                        <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--rpg-ink)' }}>{m.title}</div>
                        <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)' }}>
                          Thưởng: +{m.reward_pokedollars.toLocaleString('vi-VN')}₽
                          {m.reward_item_id ? ` • ${m.reward_item_qty ?? 1}× ${resolveItemNameVi(m.reward_item_id)}` : ''}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div className="rpg-hp-track" style={{ height: 7, flex: 1, maxWidth: 200 }}>
                            <div className="rpg-hp-fill high" style={{ width: `${pct}%` }} />
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--rpg-ink)' }}>
                            {m.progress}/{m.target}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        className={`rpg-btn rpg-btn-sm ${canClaim ? 'rpg-btn-gold' : 'rpg-btn-ghost'}`}
                        disabled={!canClaim}
                        onClick={() => void claimDailyMission(m.id)}
                      >
                        {m.claimed ? 'Đã nhận' : canClaim ? 'Nhận Thưởng' : 'Đang tiến hành'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: TRAINER CARD & ACHIEVEMENTS */}
        {activeTab === 'trainer' && (
          <div className="rpg-scroll" style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 2 }}>
            <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div className="rpg-icon-podium" style={{ width: 46, height: 46 }}>
                    <RpgTrophyIcon size={24} />
                  </div>
                  <div>
                    <div style={{ fontSize: 16, fontWeight: 900, color: 'var(--rpg-ink)' }}>
                      {profile.display_name}
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)' }}>
                      ELO PvP: {profile.pvp_elo} • Chuỗi Battle Tower: {profile.battle_tower_streak} tầng
                    </div>
                  </div>
                </div>
                <span className="rpg-pill rpg-pill-gold">
                  {profile.badges.length}/8 Huy Hiệu Gym
                </span>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 8 }}>
                <div className="rpg-well" style={{ padding: '7px 10px' }}>
                  <div style={{ fontSize: 10, color: 'var(--rpg-ink-muted)' }}>Pokédex Đã Bắt</div>
                  <strong style={{ fontSize: 15, color: 'var(--rpg-ink-cobalt)' }}>{profile.pokedex_caught.length} / 1,025</strong>
                </div>
                <div className="rpg-well" style={{ padding: '7px 10px' }}>
                  <div style={{ fontSize: 10, color: 'var(--rpg-ink-muted)' }}>PokéRadar Combo Tốt Nhất</div>
                  <strong style={{ fontSize: 15, color: 'var(--rpg-ink-gold)' }}>×{profile.catch_combo?.best_count ?? 0}</strong>
                </div>
                <div className="rpg-well" style={{ padding: '7px 10px' }}>
                  <div style={{ fontSize: 10, color: 'var(--rpg-ink-muted)' }}>Trận Thắng / Raid</div>
                  <strong style={{ fontSize: 15, color: 'var(--rpg-ink-emerald)' }}>
                    {profile.stats_counters?.battles_won ?? 0} / {profile.stats_counters?.raids_won ?? 0}
                  </strong>
                </div>
                <div className="rpg-well" style={{ padding: '7px 10px' }}>
                  <div style={{ fontSize: 10, color: 'var(--rpg-ink-muted)' }}>Rương Đã Mở / Trứng Nở</div>
                  <strong style={{ fontSize: 15, color: 'var(--rpg-ink-crimson)' }}>
                    {profile.collected_chest_ids?.length ?? 0} / {profile.stats_counters?.eggs_hatched ?? 0}
                  </strong>
                </div>
              </div>
            </div>

            <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span className="rpg-section-label">
                Thành Tựu Danh Dự ({profile.achievements?.length ?? 0}/{ACHIEVEMENT_DEFS.length})
              </span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 8 }}>
                {ACHIEVEMENT_DEFS.map((ach) => {
                  const unlocked = (profile.achievements ?? []).includes(ach.id);
                  return (
                    <div
                      key={ach.id}
                      className="rpg-well"
                      style={{
                        padding: '8px 10px',
                        borderColor: unlocked ? '#FBBF24' : undefined,
                        background: unlocked ? 'rgba(251, 191, 36, 0.12)' : undefined,
                        opacity: unlocked ? 1 : 0.72,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 3,
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 6 }}>
                        <strong style={{ fontSize: 12.5, color: unlocked ? 'var(--rpg-ink-gold)' : 'var(--rpg-ink)' }}>
                          {ach.title}
                        </strong>
                        {unlocked ? <RpgCheckSealIcon size={14} /> : <RpgLockIcon size={12} />}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)', lineHeight: 1.35 }}>
                        {ach.description}
                      </div>
                      <div style={{ fontSize: 10.5, fontWeight: 700, color: 'var(--rpg-ink-cobalt)', marginTop: 2 }}>
                        +{ach.reward_pokedollars.toLocaleString('vi-VN')}₽ • +{ach.reward_bp.toLocaleString('vi-VN')} BP
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
