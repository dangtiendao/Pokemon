import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  MOVES_BY_NAME,
  POKEMON_BY_ID,
  POKEMON_TYPES_18,
  RAID_BOSSES_LIST,
  RELICS_BY_ID,
  RELICS_LIST,
  TYPE_CHART,
  ZONES_BY_ID,
  type PokemonType,
  type RaidBossDef,
} from '@pokemon/game-data';
import { resolveZoneOrInteriorDef, type GuildInfo, type PokemonInstance, type RaidLobbyInfo } from '@pokemon/shared';
import type { PvpLeaderboardEntry } from '../netClient';
import { netClient, useGameStore } from '../store';
import { PokemonThumb } from './PokemonThumb';
import {
  RpgBpIcon,
  RpgCheckSealIcon,
  RpgCloseIcon,
  RpgEggIcon,
  RpgGuildIcon,
  RpgHeartIcon,
  RpgOnlineIcon,
  RpgPinIcon,
  RpgRaidIcon,
  RpgRefreshIcon,
  RpgShieldIcon,
  RpgSparkleIcon,
  RpgStarSealIcon,
  RpgSwordIcon,
  RpgTowerIcon,
  RpgTrophyIcon,
  RpgUserIcon,
} from './RpgIcons';
import { TypeBadge } from './TypeBadge';

export interface OnlineHubModalProps {
  onClose?: () => void;
}

type HubTab = 'pvp' | 'raids' | 'tower' | 'daycare' | 'guilds';

interface TowerMilestone {
  floor: number;
  title: string;
  rewardLabel: string;
  desc: string;
}

const TOWER_MILESTONES: ReadonlyArray<TowerMilestone> = [
  {
    floor: 3,
    title: 'Khởi Động Đại Sảnh',
    rewardLabel: '+15 BP / chuỗi',
    desc: 'Vượt qua 3 tầng liên tiếp để làm quen nhịp độ đấu Battle Frontier.',
  },
  {
    floor: 7,
    title: 'Huy Hiệu Tháp Đồng',
    rewardLabel: '+35 BP / chuỗi',
    desc: 'Chuẩn hóa chiến thuật Held Item Nhóm B và Cổ Vật RLC-* chống phản công.',
  },
  {
    floor: 15,
    title: 'Chiến Tướng Indigo',
    rewardLabel: '+75 BP / chuỗi',
    desc: 'Đối đầu đội hình tinh nhuệ với tốc độ cao và phối hợp hệ khắc chế.',
  },
  {
    floor: 25,
    title: 'Bậc Thầy Bí Cảnh',
    rewardLabel: '+120 BP / chuỗi',
    desc: 'Cột mốc danh giá mở đường chinh phục danh hiệu Quán Quân Tháp.',
  },
  {
    floor: 50,
    title: 'Quán Quân Tháp Indigo',
    rewardLabel: 'Bộ Quán Quân Tháp',
    desc: 'Đỉnh cao Battle Frontier — khẳng định bản lĩnh Huấn luyện viên huyền thoại.',
  },
];

const GUILD_ROLE_LABELS: Record<'LEADER' | 'OFFICER' | 'MEMBER', string> = {
  LEADER: 'Bang Chủ',
  OFFICER: 'Phó Bang',
  MEMBER: 'Thành Viên',
};

const RAID_STATUS_LABELS: Record<RaidLobbyInfo['status'], { label: string; tone: string }> = {
  OPEN: { label: 'Đang mở', tone: 'rpg-pill-forest' },
  IN_BATTLE: { label: 'Đang chiến đấu', tone: 'rpg-pill-gold' },
  CLEARED: { label: 'Đã hạ gục', tone: 'rpg-pill-muted' },
};

function getEloTierLabel(elo: number): { label: string; tone: string } {
  if (elo >= 1800) return { label: 'Huyền Thoại', tone: 'rpg-pill-gold' };
  if (elo >= 1600) return { label: 'Cao Thủ', tone: 'rpg-pill-crimson' };
  if (elo >= 1400) return { label: 'Bạch Kim', tone: 'rpg-pill-cobalt' };
  if (elo >= 1200) return { label: 'Vàng', tone: 'rpg-pill-gold' };
  if (elo >= 1050) return { label: 'Bạc', tone: 'rpg-pill-slate' };
  return { label: 'Tân Binh', tone: 'rpg-pill-muted' };
}

function resolveMoveLabelVi(moveName: string): string {
  const def = MOVES_BY_NAME[moveName];
  if (!def) {
    return moveName
      .replace(/[_-]+/g, ' ')
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  return def.name_vi ?? def.display_name ?? moveName;
}

export const OnlineHubModal: React.FC<OnlineHubModalProps> = ({ onClose }) => {
  const profile = useGameStore((s) => s.profile);
  const loading = useGameStore((s) => s.loading);
  const platform = useGameStore((s) => s.platform);
  const zonePlayers = useGameStore((s) => s.zonePlayers);
  const startPvp = useGameStore((s) => s.startPvp);
  const joinPvpQueue = useGameStore((s) => s.joinPvpQueue);
  const joinRaidLobby = useGameStore((s) => s.joinRaidLobby);
  const createGuild = useGameStore((s) => s.createGuild);
  const joinGuild = useGameStore((s) => s.joinGuild);
  const challengeGuildGym = useGameStore((s) => s.challengeGuildGym);
  const daycareDeposit = useGameStore((s) => s.daycareDeposit);
  const daycareWithdraw = useGameStore((s) => s.daycareWithdraw);
  const daycareBreed = useGameStore((s) => s.daycareBreed);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const offlineMode = useGameStore((s) => s.offlineMode);
  const exportOfflineSave = useGameStore((s) => s.exportOfflineSave);
  const importOfflineSave = useGameStore((s) => s.importOfflineSave);
  const pushToast = useGameStore((s) => s.pushToast);

  const handleExportSave = async () => {
    try {
      const bytes = await exportOfflineSave();
      const blob = new Blob([bytes.buffer as ArrayBuffer], { type: 'application/octet-stream' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `pokemon-adventure-save.pkmsave`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast('success', 'Đã xuất file Save (.pkmsave) đã mã hóa!');
    } catch (err) {
      pushToast('error', err instanceof Error ? err.message : 'Xuất Save thất bại');
    }
  };

  const handleImportSave = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    void (async () => {
      try {
        const buf = await file.arrayBuffer();
        await importOfflineSave(new Uint8Array(buf));
      } catch (err) {
        pushToast('error', err instanceof Error ? err.message : 'File Save không hợp lệ hoặc đã bị sửa');
      }
    })();
  };

  const handleClose = () => {
    if (onClose) onClose();
    else setActiveModal(null);
  };

  const [tab, setTab] = useState<HubTab>('pvp');
  const [isNarrowViewport, setIsNarrowViewport] = useState<boolean>(() => {
    if (typeof window === 'undefined') return platform === 'mobile';
    return window.innerWidth <= 640;
  });

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(max-width: 640px)');
    const syncViewport = () => setIsNarrowViewport(mq.matches);
    syncViewport();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', syncViewport);
      return () => mq.removeEventListener('change', syncViewport);
    }
    mq.addListener(syncViewport);
    return () => mq.removeListener(syncViewport);
  }, []);

  // PvP State (Free Competitive Rental Box: pokemon_uid -> RLC-*)
  const [rentalRelics, setRentalRelics] = useState<Record<string, string>>({});
  const [leaderboard, setLeaderboard] = useState<PvpLeaderboardEntry[]>([]);

  // Raids State
  const [raidBosses, setRaidBosses] = useState<RaidBossDef[]>([...RAID_BOSSES_LIST]);
  const [raidLobbies, setRaidLobbies] = useState<RaidLobbyInfo[]>([]);

  // Daycare State
  const [depositUid, setDepositUid] = useState('');
  const [lastHatched, setLastHatched] = useState<PokemonInstance | null>(null);

  // Guilds State
  const [guilds, setGuilds] = useState<GuildInfo[]>([]);
  const [guildName, setGuildName] = useState('');
  const [guildTag, setGuildTag] = useState('');
  const [guildType, setGuildType] = useState<PokemonType>('dragon');

  const loadLeaderboard = useCallback(async () => {
    try {
      const res = await netClient.getPvpLeaderboard();
      setLeaderboard(res.leaderboard);
    } catch {
      // Keep previous leaderboard data
    }
  }, []);

  const loadRaids = useCallback(async () => {
    try {
      const res = await netClient.getRaids();
      if (res.bosses.length > 0) setRaidBosses(res.bosses);
      setRaidLobbies(res.active_lobbies);
    } catch {
      // Fallback to SSOT RAID_BOSSES_LIST already set
    }
  }, []);

  const loadGuilds = useCallback(async () => {
    try {
      const res = await netClient.getGuilds();
      setGuilds(res.guilds);
    } catch {
      // Keep previous guild list
    }
  }, []);

  useEffect(() => {
    if (tab === 'pvp' || tab === 'tower') void loadLeaderboard();
    else if (tab === 'raids') void loadRaids();
    else if (tab === 'guilds') void loadGuilds();
  }, [tab, loadLeaderboard, loadRaids, loadGuilds]);

  const relicClauseViolation = useMemo(() => {
    const seen = new Set<string>();
    for (const rId of Object.values(rentalRelics)) {
      if (!rId) continue;
      if (seen.has(rId)) return rId;
      seen.add(rId);
    }
    return null;
  }, [rentalRelics]);

  const nearbyTrainers = useMemo(() => {
    if (!profile) return [];
    return zonePlayers.filter((p) => p.player_id !== profile.id);
  }, [zonePlayers, profile]);

  const cleanRentalRelics = useMemo(() => {
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(rentalRelics)) {
      if (v) clean[k] = v;
    }
    return Object.keys(clean).length > 0 ? clean : undefined;
  }, [rentalRelics]);

  const allOwnedByUid = useMemo(() => {
    const map = new Map<string, PokemonInstance>();
    if (!profile) return map;
    for (const m of [...profile.party, ...profile.pc_box]) {
      map.set(m.uid, m);
    }
    return map;
  }, [profile]);

  const availableForDaycare = useMemo(() => {
    if (!profile) return [];
    return profile.pc_box.filter((m) => !profile.daycare_uids.includes(m.uid));
  }, [profile]);

  if (!profile) return null;

  const currentZoneName = resolveZoneOrInteriorDef(profile.zone_id)?.name_vi ?? profile.zone_id;
  const totalMatches = profile.pvp_wins + profile.pvp_losses;
  const winRate = totalMatches > 0 ? Math.round((profile.pvp_wins / totalMatches) * 100) : 0;
  const eloTier = getEloTierLabel(profile.pvp_elo);
  const pityPct = Math.min(100, Math.round((profile.pity_raid_counter / 5) * 100));
  const violationRelic = relicClauseViolation ? RELICS_BY_ID[relicClauseViolation] : undefined;

  const nextTowerMilestone =
    TOWER_MILESTONES.find((m) => profile.battle_tower_streak < m.floor) ??
    TOWER_MILESTONES[TOWER_MILESTONES.length - 1]!;
  const towerProgressPct = Math.min(
    100,
    Math.round((profile.battle_tower_streak / Math.max(1, nextTowerMilestone.floor)) * 100),
  );

  const myGuild = profile.guild_id ? guilds.find((g) => g.id === profile.guild_id) : undefined;
  const resolvedDepositUid =
    depositUid && availableForDaycare.some((m) => m.uid === depositUid)
      ? depositUid
      : (availableForDaycare[0]?.uid ?? '');

  const handleCreateGuild = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!guildName.trim() || !guildTag.trim()) return;
    await createGuild(guildName.trim(), guildTag.trim().toUpperCase(), guildType);
    setGuildName('');
    setGuildTag('');
    void loadGuilds();
  };

  const handleBreed = async () => {
    const hatched = await daycareBreed();
    if (hatched) setLastHatched(hatched);
  };

  const handleLaunchRanked = () => {
    if (loading || Boolean(relicClauseViolation)) return;
    void startPvp('PVP_RANKED', cleanRentalRelics);
  };

  const isCompactMobile = isNarrowViewport;

  const getMobileTabStyle = (active: boolean): React.CSSProperties | undefined =>
    isCompactMobile
      ? {
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 2,
          padding: active ? '7px 2px 7px' : '5px 2px 6px',
          fontSize: 10.5,
          lineHeight: 1.15,
          width: '100%',
          minWidth: 0,
          textAlign: 'center',
        }
      : undefined;

  return (
    <div className="rpg-modal rpg-theme-online">
      {/* ====================================================================
          NAVAL SLATE-INDIGO & ANTIQUE-BRASS ENAMEL HEADER
         ==================================================================== */}
      <div
        className="rpg-header"
        style={
          isCompactMobile
            ? {
                flexDirection: 'column',
                alignItems: 'stretch',
                gap: 7,
                padding: '9px 11px 11px',
              }
            : undefined
        }
      >
        {isCompactMobile ? (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
              <div className="rpg-header-main" style={{ gap: 8 }}>
                <div className="rpg-header-emblem" style={{ width: 32, height: 32 }}>
                  <RpgOnlineIcon size={20} title="Trung Tâm Trực Tuyến" />
                </div>
                <div style={{ minWidth: 0 }}>
                  <h2 className="rpg-header-title" style={{ fontSize: 15 }}>
                    Trung Tâm Trực Tuyến
                  </h2>
                </div>
              </div>
              <button
                type="button"
                className="rpg-close-btn"
                style={{ width: 34, height: 34 }}
                onClick={handleClose}
                aria-label="Đóng Trung Tâm Trực Tuyến"
                title="Đóng (ESC)"
              >
                <RpgCloseIcon size={16} />
              </button>
            </div>

            <div
              className="rpg-header-right"
              style={{
                justifyContent: 'flex-start',
                flexWrap: 'wrap',
                gap: 6,
              }}
            >
              <span
                className="rpg-coin-badge"
                title={`Điểm xếp hạng PvP Elo: ${profile.pvp_elo}`}
              >
                <RpgTrophyIcon size={13} />
                <span>{profile.pvp_elo} ELO</span>
              </span>
              <span
                className="rpg-coin-badge"
                style={{
                  background: 'rgba(185, 28, 28, 0.3)',
                  color: '#FCA5A5',
                  borderColor: 'rgba(248, 113, 113, 0.5)',
                }}
                title={`Huy Chương Raid: ${profile.raid_emblems}`}
              >
                <RpgRaidIcon size={13} />
                <span>{profile.raid_emblems} Raid</span>
              </span>
              <span
                className="rpg-coin-badge rpg-coin-badge-bp"
                title={`Battle Points (BP): ${profile.bp.toLocaleString('vi-VN')}`}
              >
                <RpgBpIcon size={13} />
                <span>{profile.bp.toLocaleString('vi-VN')} BP</span>
              </span>
            </div>
          </>
        ) : (
          <>
            <div className="rpg-header-main">
              <div className="rpg-header-emblem">
                <RpgOnlineIcon size={25} title="Trung Tâm Trực Tuyến" />
              </div>
              <div style={{ minWidth: 0 }}>
                <h2 className="rpg-header-title">Trung Tâm Trực Tuyến</h2>
                <div className="rpg-header-sub">
                  Global Link &amp; Battle Frontier • Kênh #{profile.channel} ({currentZoneName})
                </div>
              </div>
            </div>

            <div className="rpg-header-right" style={{ gap: 6 }}>
              <span
                className="rpg-coin-badge"
                title={`Điểm xếp hạng PvP Elo: ${profile.pvp_elo}`}
              >
                <RpgTrophyIcon size={15} />
                <span>{profile.pvp_elo} ELO</span>
              </span>
              <span
                className="rpg-coin-badge"
                style={{
                  background: 'rgba(185, 28, 28, 0.3)',
                  color: '#FCA5A5',
                  borderColor: 'rgba(248, 113, 113, 0.5)',
                }}
                title={`Huy Chương Raid: ${profile.raid_emblems}`}
              >
                <RpgRaidIcon size={15} />
                <span>{profile.raid_emblems} Raid</span>
              </span>
              <span
                className="rpg-coin-badge rpg-coin-badge-bp"
                title={`Battle Points (BP): ${profile.bp.toLocaleString('vi-VN')}`}
              >
                <RpgBpIcon size={15} />
                <span>{profile.bp.toLocaleString('vi-VN')} BP</span>
              </span>
              <button
                type="button"
                className="rpg-close-btn"
                onClick={handleClose}
                aria-label="Đóng Trung Tâm Trực Tuyến"
                title="Đóng (ESC)"
              >
                <RpgCloseIcon size={17} />
              </button>
            </div>
          </>
        )}
      </div>

      {/* ====================================================================
          5 STITCHED GLOBAL LINK & FRONTIER TABS
         ==================================================================== */}
      <div
        className="rpg-tabs"
        role="tablist"
        aria-label="Sảnh Trung Tâm Trực Tuyến"
        style={
          isCompactMobile
            ? {
                display: 'grid',
                gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                alignItems: 'end',
                gap: 3,
                padding: '6px 6px 0',
                overflowX: 'visible',
              }
            : undefined
        }
      >
        <button
          type="button"
          role="tab"
          aria-selected={tab === 'pvp'}
          aria-label="Đấu Trường PvP"
          className={`rpg-tab ${tab === 'pvp' ? 'active' : ''}`}
          style={getMobileTabStyle(tab === 'pvp')}
          onClick={() => setTab('pvp')}
        >
          <RpgSwordIcon size={isCompactMobile ? 15 : 16} />
          <span>{isCompactMobile ? 'PvP' : 'Đấu Trường PvP'}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'raids'}
          aria-label="Raid Boss 4P"
          className={`rpg-tab ${tab === 'raids' ? 'active' : ''}`}
          style={getMobileTabStyle(tab === 'raids')}
          onClick={() => setTab('raids')}
        >
          <RpgRaidIcon size={isCompactMobile ? 15 : 16} />
          <span>{isCompactMobile ? 'Raid 4P' : 'Raid Boss 4P'}</span>
          {!isCompactMobile && raidLobbies.length > 0 && (
            <span className="rpg-tab-count" title="Số phòng Raid đang mở">
              {raidLobbies.length}
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'tower'}
          aria-label="Tháp Bí Cảnh"
          className={`rpg-tab ${tab === 'tower' ? 'active' : ''}`}
          style={getMobileTabStyle(tab === 'tower')}
          onClick={() => setTab('tower')}
        >
          <RpgTowerIcon size={isCompactMobile ? 15 : 16} />
          <span>{isCompactMobile ? 'Tháp' : 'Tháp Bí Cảnh'}</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'daycare'}
          aria-label="Nhà Trẻ"
          className={`rpg-tab ${tab === 'daycare' ? 'active' : ''}`}
          style={getMobileTabStyle(tab === 'daycare')}
          onClick={() => setTab('daycare')}
        >
          <RpgEggIcon size={isCompactMobile ? 15 : 16} />
          <span>Nhà Trẻ</span>
          {!isCompactMobile && (
            <span className="rpg-tab-count" title="Số Pokémon đang gửi tại Nhà Trẻ">
              {profile.daycare_uids.length}/2
            </span>
          )}
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={tab === 'guilds'}
          aria-label="Bang Hội"
          className={`rpg-tab ${tab === 'guilds' ? 'active' : ''}`}
          style={getMobileTabStyle(tab === 'guilds')}
          onClick={() => setTab('guilds')}
        >
          <RpgGuildIcon size={isCompactMobile ? 15 : 16} />
          <span>Bang Hội</span>
        </button>
      </div>

      {/* ====================================================================
          MODAL BODY
         ==================================================================== */}
      <div className="rpg-body">
        {offlineMode && (
          <div
            className="rpg-online-offline-bar"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: 8,
              padding: '8px 12px',
              marginBottom: 10,
              background: 'rgba(245, 158, 11, 0.14)',
              border: '1.5px solid rgba(251, 191, 36, 0.45)',
              borderLeft: '4px solid #FBBF24',
              borderRadius: 10,
              fontSize: 12,
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <span className="rpg-pill rpg-pill-gold" style={{ fontSize: 10.5 }}>
                OFFLINE AI
              </span>
              <span style={{ color: 'var(--rpg-ink)', fontWeight: 700 }}>
                PvP / Raid / Market / Bang Hội đang chạy giả lập AI Local. Dữ liệu tự động lưu trên máy.
              </span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="rpg-btn rpg-btn-xs rpg-btn-gold"
                onClick={() => void handleExportSave()}
              >
                Xuất Save (.pkmsave)
              </button>
              <label
                className="rpg-btn rpg-btn-xs rpg-btn-cobalt"
                style={{ cursor: 'pointer', margin: 0 }}
              >
                <span>Nhập Save</span>
                <input
                  type="file"
                  accept=".pkmsave"
                  style={{ display: 'none' }}
                  onChange={handleImportSave}
                />
              </label>
            </div>
          </div>
        )}
        {/* ================================================================
            TAB 1: ĐẤU TRƯỜNG PVP (ZERO-P2W + ELO PLAQUE + RENTAL + LEDGER)
           ================================================================ */}
        {tab === 'pvp' && (
          <div className="rpg-split">
            {/* Left Column: Zero-P2W Fairplay Seal + Tournament Plaque + Rental Box */}
            <div className="rpg-pane">
              <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1 }}>
                {/* Official Zero-P2W Fairplay Seal Banner */}
                <div className="rpg-firewall-banner">
                  <div
                    style={{
                      width: 34,
                      height: 34,
                      borderRadius: 7,
                      background: 'var(--rpg-well)',
                      border: '1.5px solid var(--rpg-border-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <RpgShieldIcon size={20} title="Tường lửa Zero-P2W" />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 800, color: 'var(--rpg-ink-cobalt)', fontSize: 12.5 }}>
                      CHỨNG NHẬN CÔNG BẰNG ZERO-P2W (WE-09)
                    </div>
                    <div style={{ color: 'var(--rpg-ink-muted)', marginTop: 2 }}>
                      Chuẩn hóa toàn đội <strong>Lv.50</strong> • Chỉ số Trang Phục = <strong>0%</strong> • Chỉ dùng Cổ Vật Nhóm A (<code>36 RLC-*</code>) với <strong>Relic Clause</strong> (không trùng trong đội).
                    </div>
                  </div>
                </div>

                {/* Naval Slate-Indigo & Brass Elo Tournament Plaque */}
                <div className="rpg-elo-banner">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                    <div
                      style={{
                        width: 44,
                        height: 44,
                        borderRadius: 9,
                        background: 'rgba(15, 23, 42, 0.9)',
                        border: '1.5px solid rgba(251, 191, 36, 0.55)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <RpgTrophyIcon size={26} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 10.5,
                          fontWeight: 800,
                          letterSpacing: '0.07em',
                          textTransform: 'uppercase',
                          color: '#F3D179',
                        }}
                      >
                        Hồ Sơ Đấu Trường Mùa 1
                      </div>
                      <div
                        style={{
                          fontSize: 20,
                          fontWeight: 900,
                          color: '#FFFDF7',
                          lineHeight: 1.15,
                          marginTop: 2,
                        }}
                      >
                        {profile.pvp_elo} ELO
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
                    <span className={`rpg-pill ${eloTier.tone}`}>{eloTier.label}</span>
                    <span
                      className="rpg-pill"
                      style={{
                        background: 'rgba(255, 253, 247, 0.14)',
                        color: '#FFFDF7',
                        borderColor: 'rgba(243, 209, 121, 0.55)',
                      }}
                    >
                      Thắng {profile.pvp_wins} — Thua {profile.pvp_losses} ({winRate}%)
                    </span>
                  </div>
                </div>

                {/* Ranked Lv.50 & Draft Queue Launch Buttons */}
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(145px, 1fr))',
                    gap: 8,
                  }}
                >
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-gold"
                    disabled={loading || Boolean(relicClauseViolation)}
                    onClick={handleLaunchRanked}
                  >
                    <RpgSwordIcon size={16} />
                    <span>Ranked Lv.50</span>
                  </button>
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-cobalt"
                    disabled={loading}
                    onClick={() => void startPvp('PVP_DRAFT')}
                  >
                    <RpgSparkleIcon size={16} />
                    <span>Random Draft PvP</span>
                  </button>
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-plum"
                    disabled={loading}
                    onClick={() => void startPvp('PVP_CUSTOM')}
                    title="Đấu Tự Do mở toàn bộ Mega, Z-Move, Dynamax & Terastallize"
                  >
                    <RpgSparkleIcon size={16} />
                    <span>PvP Tự Do (4 Gimmicks)</span>
                  </button>
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-forest"
                    disabled={loading}
                    onClick={() => joinPvpQueue('PVP_RANKED')}
                    title="Ghép đấu Live 1v1 Ranked theo thời gian thực (tự ghép AI sau 16s nếu trống)"
                  >
                    <RpgSwordIcon size={16} />
                    <span>Tìm Trận Live PvP</span>
                  </button>
                </div>

                <hr className="rpg-divider" />

                {/* Free Competitive Rental Box (36 RLC-*) */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 8,
                      flexWrap: 'wrap',
                    }}
                  >
                    <span className="rpg-section-label">
                      Kho Mượn Cổ Vật Miễn Phí (36 RLC-*)
                    </span>
                    {Object.values(rentalRelics).some(Boolean) && (
                      <button
                        type="button"
                        className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                        onClick={() => setRentalRelics({})}
                      >
                        Đặt lại
                      </button>
                    )}
                  </div>

                  {relicClauseViolation && (
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 8,
                        padding: '8px 10px',
                        background: 'rgba(127, 29, 29, 0.45)',
                        color: '#FECACA',
                        border: '1.5px solid rgba(248, 113, 113, 0.6)',
                        borderRadius: 7,
                        fontSize: 12,
                        fontWeight: 700,
                        lineHeight: 1.4,
                      }}
                    >
                      <RpgShieldIcon size={16} />
                      <span>
                        Vi phạm Relic Clause: Cổ vật{' '}
                        <strong>
                          {violationRelic ? `${violationRelic.name_vi} (${relicClauseViolation})` : relicClauseViolation}
                        </strong>{' '}
                        đang bị chọn trùng giữa 2 Pokémon!
                      </span>
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {profile.party.map((mon) => {
                      const sp = POKEMON_BY_ID[mon.species_id];
                      const chosenRelic = rentalRelics[mon.uid] ?? '';
                      const isDup = Boolean(chosenRelic && chosenRelic === relicClauseViolation);
                      return (
                        <div
                          key={mon.uid}
                          className="rpg-well"
                          style={{
                            padding: '7px 9px',
                            display: 'grid',
                            gridTemplateColumns: '40px minmax(0, 1fr)',
                            gap: 9,
                            alignItems: 'center',
                            borderColor: isDup ? '#FB7185' : undefined,
                            background: isDup ? 'rgba(244, 63, 94, 0.14)' : undefined,
                          }}
                        >
                          <div
                            style={{
                              width: 40,
                              height: 40,
                              borderRadius: 7,
                              background: 'var(--rpg-well)',
                              border: '1.5px solid var(--rpg-border-soft)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                            }}
                          >
                            <PokemonThumb speciesId={mon.species_id} size={34} showBadges={false} />
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 6,
                              }}
                            >
                              <strong
                                style={{
                                  fontSize: 12.5,
                                  color: 'var(--rpg-ink)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  whiteSpace: 'nowrap',
                                }}
                              >
                                {mon.nickname || sp?.display_name || `#${mon.species_id}`}
                              </strong>
                              <span className="rpg-pill rpg-pill-muted">Lv.{mon.level}</span>
                            </div>
                            <select
                              className="rpg-select"
                              style={{
                                minWidth: 0,
                                width: '100%',
                                minHeight: 30,
                                padding: '3px 8px',
                                fontSize: 11.5,
                              }}
                              aria-label={`Chọn cổ vật mượn cho ${mon.nickname || sp?.display_name || 'Pokémon'}`}
                              value={chosenRelic}
                              onChange={(e) =>
                                setRentalRelics((prev) => ({
                                  ...prev,
                                  [mon.uid]: e.target.value,
                                }))
                              }
                            >
                              <option value="">Dùng đồ đang cầm (hoặc Không)</option>
                              {RELICS_LIST.map((r) => (
                                <option key={r.id} value={r.id}>
                                  [{TYPE_CHART.types[r.type]?.name_vi}] {r.name_vi} ({r.role === 'offense' ? 'Công' : 'Thủ'})
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Nearby Players Challenge Ledger + Elo Leaderboard */}
            <div className="rpg-pane">
              {/* Live Nearby Players Challenge Ledger */}
              <div className="rpg-card" style={{ display: 'flex', flexDirection: 'column', gap: 7, flexShrink: 0 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 6,
                    flexWrap: 'wrap',
                  }}
                >
                  <span
                    className="rpg-section-label"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                  >
                    <RpgPinIcon size={14} />
                    <span>Đối Thủ Quanh Đây ({nearbyTrainers.length})</span>
                  </span>
                  <span className="rpg-pill rpg-pill-slate">
                    {currentZoneName} • Ch.{profile.channel}
                  </span>
                </div>

                {nearbyTrainers.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 5, maxHeight: 132, overflowY: 'auto' }} className="rpg-scroll">
                    {nearbyTrainers.map((peer) => (
                      <div
                        key={peer.player_id}
                        className="rpg-well"
                        style={{
                          padding: '6px 8px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                          {peer.partner_species_id ? (
                            <PokemonThumb
                              speciesId={peer.partner_species_id}
                              size={30}
                              isShiny={peer.partner_is_shiny}
                              showBadges={false}
                            />
                          ) : (
                            <RpgUserIcon size={20} />
                          )}
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 12.5,
                                fontWeight: 700,
                                color: 'var(--rpg-ink)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {peer.display_name}
                            </div>
                            <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)' }}>
                              {peer.platform === 'mobile' ? 'Di động' : 'PC'} •{' '}
                              {peer.in_battle ? 'Đang thi đấu' : 'Sẵn sàng giao hữu'}
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          className="rpg-btn rpg-btn-xs rpg-btn-slate"
                          disabled={loading || Boolean(relicClauseViolation)}
                          onClick={handleLaunchRanked}
                        >
                          <RpgSwordIcon size={12} />
                          <span>Thách đấu</span>
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)', lineHeight: 1.45 }}>
                    Chưa có Huấn luyện viên khác trong khu vực này. Bấm <strong>Ranked Lv.50</strong> hoặc{' '}
                    <strong>Random Draft</strong> để ghép trận liên kênh ngay!
                  </div>
                )}
              </div>

              {/* Season 1 Elo Leaderboard */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexShrink: 0,
                }}
              >
                <span
                  className="rpg-section-label"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  <RpgTrophyIcon size={15} />
                  <span>Bảng Xếp Hạng Elo Mùa 1</span>
                </span>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                  onClick={() => void loadLeaderboard()}
                >
                  <RpgRefreshIcon size={12} />
                  <span>Cập nhật</span>
                </button>
              </div>

              <div className="rpg-list rpg-scroll" style={{ flex: 1 }}>
                {leaderboard.map((row, idx) => {
                  const total = row.pvp_wins + row.pvp_losses;
                  const wr = total > 0 ? Math.round((row.pvp_wins / total) * 100) : 0;
                  const isMe = row.id === profile.id;
                  const rankTone =
                    idx === 0
                      ? 'rpg-pill-gold'
                      : idx === 1
                        ? 'rpg-pill-slate'
                        : idx === 2
                          ? 'rpg-pill-crimson'
                          : 'rpg-pill-muted';
                  return (
                    <div
                      key={row.id}
                      className={`rpg-card ${isMe ? 'selected' : ''}`}
                      style={{
                        padding: '8px 10px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 9,
                      }}
                    >
                      <span className={`rpg-pill ${rankTone}`} style={{ minWidth: 34, justifyContent: 'center' }}>
                        #{idx + 1}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          <strong
                            style={{
                              fontSize: 13,
                              color: 'var(--rpg-ink)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {row.display_name}
                          </strong>
                          {isMe && <span className="rpg-pill rpg-pill-forest">Bạn</span>}
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)', marginTop: 1 }}>
                          {row.pvp_wins}W / {row.pvp_losses}L ({wr}%) • Tháp: {row.battle_tower_streak} tầng
                        </div>
                      </div>
                      <span className="rpg-pill rpg-pill-gold">{row.pvp_elo} ELO</span>
                    </div>
                  );
                })}

                {leaderboard.length === 0 && (
                  <div className="rpg-empty">
                    Chưa có dữ liệu bảng xếp hạng. Hãy đấu trận đầu tiên để ghi danh!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 2: CO-OP RAID BOSS (BOUNTY BOARD + PITY GAUGE + ROOM LOBBIES)
           ================================================================ */}
        {tab === 'raids' && (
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
            {/* Raid Bounty Board Header & Pity Counter Gauge */}
            <div className="rpg-banner" style={{ flexDirection: 'column', alignItems: 'stretch', gap: 9 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  flexWrap: 'wrap',
                  gap: 10,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, flex: 1, minWidth: 200 }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 8,
                      background: 'var(--rpg-well)',
                      border: '1.5px solid var(--rpg-border-soft)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <RpgRaidIcon size={22} />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <strong style={{ fontSize: 14, color: 'var(--rpg-ink)', display: 'block' }}>
                      BẢNG TRUY NÃ CO-OP RAID BOSS (WE-01 → WE-04)
                    </strong>
                    <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted)', marginTop: 2, lineHeight: 1.45 }}>
                      Phối hợp Tổ đội <strong>4P (HP ×12)</strong> hoặc Đại Chiến <strong>12P (HP ×36)</strong> phá vỡ lớp Khiên Boss để thu thập Huy Chương Raid &amp; Cổ Vật <code>RLC-*</code>.
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                  <span className="rpg-pill rpg-pill-gold">
                    <RpgRaidIcon size={13} />
                    <span>Huy Chương: {profile.raid_emblems}</span>
                  </span>
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                    onClick={() => void loadRaids()}
                  >
                    <RpgRefreshIcon size={12} />
                    <span>Làm mới</span>
                  </button>
                </div>
              </div>

              {/* Pity Progress Gauge */}
              <div
                className="rpg-well"
                style={{
                  padding: '8px 10px',
                  background: 'var(--rpg-well)',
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
                    flexWrap: 'wrap',
                    fontSize: 11.5,
                  }}
                >
                  <strong style={{ color: 'var(--rpg-ink)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                    <RpgStarSealIcon size={13} />
                    <span>Thanh Bảo Hiểm Bản Vẽ Trang Phục Raid (Pity)</span>
                  </strong>
                  <span className="rpg-pill rpg-pill-cobalt">
                    {profile.pity_raid_counter}/5 trận {profile.pity_raid_counter >= 5 ? '• Sẵn sàng đảm bảo!' : ''}
                  </span>
                </div>
                <div className="rpg-progress-track" aria-label={`Tiến độ Pity Raid ${profile.pity_raid_counter} trên 5`}>
                  <div
                    className="rpg-progress-fill"
                    style={{
                      width: `${pityPct}%`,
                      background: profile.pity_raid_counter >= 5 ? '#2C6B4E' : '#264063',
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Parchment Bounty Board Cards */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 330px), 1fr))',
                gap: 12,
              }}
            >
              {raidBosses.map((boss) => {
                const sp = POKEMON_BY_ID[boss.species_id];
                const moveLabels = boss.moves.map(resolveMoveLabelVi);
                return (
                  <div key={boss.event_id} className="rpg-bounty-card">
                    {/* Boss Identity & Portrait */}
                    <div style={{ display: 'flex', gap: 11, alignItems: 'center' }}>
                      <div className="rpg-icon-podium" style={{ width: 76, height: 76 }}>
                        <PokemonThumb
                          speciesId={boss.species_id}
                          size={68}
                          spriteSize={96}
                          isAlpha
                          animate
                        />
                      </div>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', gap: 5, alignItems: 'center', flexWrap: 'wrap' }}>
                          <span className="rpg-pill rpg-pill-crimson">{boss.event_id}</span>
                          <span className="rpg-pill rpg-pill-gold">Lv.{boss.level}</span>
                        </div>
                        <strong
                          style={{
                            display: 'block',
                            fontSize: 15,
                            fontWeight: 800,
                            color: 'var(--rpg-ink)',
                            marginTop: 4,
                            lineHeight: 1.25,
                          }}
                        >
                          {boss.name_vi}
                        </strong>
                        <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                          {sp?.types.map((t) => (
                            <TypeBadge key={t} type={t} size="xs" />
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Visual Shield Bars Indicator */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        flexWrap: 'wrap',
                        padding: '6px 9px',
                        background: 'var(--rpg-paper)',
                        border: '1.5px solid var(--rpg-border-soft)',
                        borderRadius: 7,
                      }}
                    >
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          fontSize: 11.5,
                          fontWeight: 800,
                          color: 'var(--rpg-ink)',
                        }}
                      >
                        <RpgShieldIcon size={14} />
                        <span>Khiên Boss ({boss.shield_bars} lớp)</span>
                      </span>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                        {Array.from({ length: boss.shield_bars }).map((_, idx) => (
                          <span
                            key={idx}
                            aria-hidden="true"
                            style={{
                              width: 18,
                              height: 9,
                              borderRadius: 3,
                              background: '#2D74C4',
                              border: '1.5px solid #2A211C',
                              boxShadow: 'inset 0 1.5px 0 rgba(255, 253, 247, 0.45)',
                            }}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Boss Moveset Ledger */}
                    <div className="rpg-well" style={{ padding: '7px 9px', fontSize: 11.5, lineHeight: 1.45 }}>
                      <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 700 }}>Chiêu thức: </span>
                      <strong style={{ color: 'var(--rpg-ink)' }}>{moveLabels.join(' • ')}</strong>
                    </div>

                    {/* Bounty Rewards */}
                    <div className="rpg-reward-row" style={{ gap: 5 }}>
                      <span className="rpg-pill rpg-pill-gold">
                        <RpgRaidIcon size={12} />
                        <span>+{boss.reward_emblems} Huy Chương</span>
                      </span>
                      <span className="rpg-pill rpg-pill-cobalt">
                        <RpgBpIcon size={12} />
                        <span>+{boss.reward_bp.toLocaleString('vi-VN')} BP</span>
                      </span>
                      {boss.featured_tm && (
                        <span className="rpg-pill rpg-pill-forest">{boss.featured_tm}</span>
                      )}
                      {boss.featured_relics.map((r) => (
                        <span key={r} className="rpg-pill rpg-pill-muted">
                          {r}
                        </span>
                      ))}
                    </div>

                    {/* Tactile Create / Join Raid Buttons */}
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))',
                        gap: 8,
                        marginTop: 'auto',
                        paddingTop: 2,
                      }}
                    >
                      <button
                        type="button"
                        className="rpg-btn rpg-btn-cobalt rpg-btn-sm"
                        disabled={loading}
                        onClick={() => joinRaidLobby(boss.event_id, '4P')}
                      >
                        <RpgSwordIcon size={14} />
                        <span>
                          {isCompactMobile
                            ? `Phòng 4P (×${boss.hp_mult_4p})`
                            : `Phòng Chờ 4P 20s (×${boss.hp_mult_4p})`}
                        </span>
                      </button>
                      <button
                        type="button"
                        className="rpg-btn rpg-btn-crimson rpg-btn-sm"
                        disabled={loading}
                        onClick={() => joinRaidLobby(boss.event_id, '12P')}
                      >
                        <RpgRaidIcon size={14} />
                        <span>
                          {isCompactMobile
                            ? `Raid 12P (×${boss.hp_mult_12p})`
                            : `Phòng Chờ 12P 20s (×${boss.hp_mult_12p})`}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Active Raid Room Lobby List */}
            <div className="rpg-inspect-card" style={{ gap: 9 }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexWrap: 'wrap',
                }}
              >
                <span className="rpg-section-label">
                  Phòng Raid Đang Mở ({raidLobbies.length})
                </span>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                  onClick={() => void loadRaids()}
                >
                  <RpgRefreshIcon size={12} />
                  <span>Cập nhật sảnh</span>
                </button>
              </div>

              {raidLobbies.length > 0 ? (
                <div className="rpg-arena-grid">
                  {raidLobbies.map((lb) => {
                    const statusMeta = RAID_STATUS_LABELS[lb.status];
                    const maxCap = lb.mode === '12P' ? 12 : 4;
                    return (
                      <div
                        key={lb.lobby_id}
                        className="rpg-well"
                        style={{
                          padding: '9px 10px',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 7,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <PokemonThumb speciesId={lb.species_id} size={36} showBadges={false} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <strong
                              style={{
                                display: 'block',
                                fontSize: 13,
                                color: 'var(--rpg-ink)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {lb.boss_name}
                            </strong>
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 2 }}>
                              <span className="rpg-pill rpg-pill-slate">{lb.mode}</span>
                              <span className={`rpg-pill ${statusMeta.tone}`}>{statusMeta.label}</span>
                            </div>
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 8,
                            fontSize: 11.5,
                            color: 'var(--rpg-ink-muted)',
                          }}
                        >
                          <span>
                            Tổ đội: <strong style={{ color: 'var(--rpg-ink)' }}>{lb.members.length}/{maxCap}</strong>
                          </span>
                          <button
                            type="button"
                            className="rpg-btn rpg-btn-xs rpg-btn-forest"
                            disabled={loading || lb.status === 'CLEARED'}
                            onClick={() => joinRaidLobby(lb.event_id, lb.mode)}
                          >
                            <RpgSwordIcon size={12} />
                            <span>Vào trận</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rpg-empty" style={{ padding: '14px 12px' }}>
                  Hiện chưa có phòng công khai nào đang chờ. Bấm <strong>Tạo phòng 4P</strong> hoặc{' '}
                  <strong>Đại chiến 12P</strong> trên bảng truy nã để mở sảnh Raid ngay!
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 3: THÁP BÍ CẢNH INDIGO (SPIRE STREAK + BP MILESTONES)
           ================================================================ */}
        {tab === 'tower' && (
          <div className="rpg-split">
            {/* Left Column: Spire Command Plaque & Launch Counter */}
            <div className="rpg-pane">
              <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1 }}>
                <div className="rpg-elo-banner">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 9,
                        background: 'rgba(15, 23, 42, 0.9)',
                        border: '1.5px solid rgba(251, 191, 36, 0.55)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <RpgTowerIcon size={28} />
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div
                        style={{
                          fontSize: 10.5,
                          fontWeight: 800,
                          letterSpacing: '0.07em',
                          textTransform: 'uppercase',
                          color: '#F3D179',
                        }}
                      >
                        Battle Frontier • WE-12
                      </div>
                      <strong style={{ fontSize: 17, color: '#FFFDF7', display: 'block', marginTop: 2 }}>
                        THÁP BÍ CẢNH INDIGO
                      </strong>
                    </div>
                  </div>
                  <span className="rpg-pill rpg-pill-gold">
                    Chuỗi: {profile.battle_tower_streak} Tầng
                  </span>
                </div>

                {/* Streak & BP Ledger Plaques */}
                <div className="rpg-daycare-slots">
                  <div className="rpg-daycare-slot" style={{ gap: 4 }}>
                    <span className="rpg-section-label">Chuỗi Thắng Hiện Tại</span>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 7,
                        fontSize: 22,
                        fontWeight: 900,
                        color: '#264063',
                      }}
                    >
                      <RpgTowerIcon size={22} />
                      <span>{profile.battle_tower_streak} TẦNG</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)' }}>
                      Thử thách tiếp theo: Tầng #{profile.battle_tower_streak + 1}
                    </div>
                  </div>

                  <div className="rpg-daycare-slot" style={{ gap: 4 }}>
                    <span className="rpg-section-label">Kho Battle Points</span>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 7,
                        fontSize: 22,
                        fontWeight: 900,
                        color: 'var(--rpg-ink-cobalt)',
                      }}
                    >
                      <RpgBpIcon size={22} />
                      <span>{profile.bp.toLocaleString('vi-VN')} BP</span>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)' }}>
                      Dùng đổi 36 Cổ Vật RLC-* &amp; 19 Held Items
                    </div>
                  </div>
                </div>

                {/* Rules Well */}
                <div className="rpg-well" style={{ fontSize: 12.5, lineHeight: 1.55 }}>
                  Thử thách leo tầng vô tận không giới hạn! Cho phép sử dụng toàn bộ{' '}
                  <strong>19 Held Items Nhóm B</strong> &amp; <strong>36 Cổ Vật RLC-*</strong>. Tích lũy chuỗi thắng liên tiếp để cày <strong>Battle Points (BP)</strong> nhanh nhất và mở khóa <strong>Bộ Quán Quân Tháp Bí Cảnh</strong>!
                </div>

                {/* Active Party Preview */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span className="rpg-section-label">
                    Đội Hình Ra Trận ({profile.party.length}/6)
                  </span>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {profile.party.map((mon) => {
                      const sp = POKEMON_BY_ID[mon.species_id];
                      return (
                        <div
                          key={mon.uid}
                          className="rpg-card"
                          style={{
                            padding: '5px 8px',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 6,
                          }}
                        >
                          <PokemonThumb speciesId={mon.species_id} size={28} showBadges={false} />
                          <div style={{ fontSize: 11.5, lineHeight: 1.2 }}>
                            <strong style={{ display: 'block', color: 'var(--rpg-ink)' }}>
                              {mon.nickname || sp?.display_name}
                            </strong>
                            <span style={{ color: 'var(--rpg-ink-muted)' }}>Lv.{mon.level}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Start Challenge Action */}
                <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-gold rpg-btn-block"
                    disabled={loading}
                    onClick={() => void startPvp('BATTLE_TOWER')}
                  >
                    <RpgSwordIcon size={16} />
                    <span>Chinh Phục Tầng #{profile.battle_tower_streak + 1} Ngay!</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Spire Progression Ledger & BP Milestone Rewards */}
            <div className="rpg-pane">
              <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1 }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 8,
                    flexWrap: 'wrap',
                  }}
                >
                  <span className="rpg-section-label">Sổ Tiến Trình &amp; Mốc Thưởng BP</span>
                  <span className="rpg-pill rpg-pill-cobalt">
                    Mục tiêu: Tầng {nextTowerMilestone.floor}
                  </span>
                </div>

                {/* Next Milestone Progress Bar */}
                <div className="rpg-well" style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    <span>Tiến độ tới mốc {nextTowerMilestone.title}</span>
                    <span>
                      {profile.battle_tower_streak}/{nextTowerMilestone.floor} tầng
                    </span>
                  </div>
                  <div className="rpg-progress-track">
                    <div
                      className="rpg-progress-fill"
                      style={{ width: `${towerProgressPct}%`, background: '#D99B26' }}
                    />
                  </div>
                </div>

                {/* Milestone Checklist */}
                <div className="rpg-checklist">
                  {TOWER_MILESTONES.map((ms) => {
                    const reached = profile.battle_tower_streak >= ms.floor;
                    return (
                      <div key={ms.floor} className={`rpg-check-item ${reached ? 'done' : ''}`}>
                        <div
                          style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: 8,
                            flexWrap: 'wrap',
                          }}
                        >
                          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                            {reached ? (
                              <RpgCheckSealIcon size={16} />
                            ) : (
                              <RpgTowerIcon size={15} />
                            )}
                            <strong style={{ fontSize: 13, color: 'var(--rpg-ink)' }}>
                              Tầng {ms.floor} — {ms.title}
                            </strong>
                          </div>
                          <span className={`rpg-pill ${reached ? 'rpg-pill-forest' : 'rpg-pill-gold'}`}>
                            <RpgBpIcon size={11} />
                            <span>{ms.rewardLabel}</span>
                          </span>
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)', lineHeight: 1.4 }}>
                          {ms.desc}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 4: NHÀ TRẺ DAYCARE (COZY NURSERY SLOTS + BREEDING + DEPOSIT)
           ================================================================ */}
        {tab === 'daycare' && (
          <div className="rpg-split">
            {/* Left Column: Cozy Nursery Slots & Egg Incubator */}
            <div className="rpg-pane">
              <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1 }}>
                <div className="rpg-banner">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 9, minWidth: 0 }}>
                    <RpgEggIcon size={22} />
                    <div style={{ minWidth: 0 }}>
                      <strong style={{ fontSize: 14, color: 'var(--rpg-ink)', display: 'block' }}>
                        NHÀ TRẺ DAYCARE &amp; LAI TẠO TRỨNG
                      </strong>
                      <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)' }}>
                        Gửi 2 Pokémon từ PC Box để kế thừa IV cao &amp; cơ hội nở Shiny!
                      </div>
                    </div>
                  </div>
                  <span className="rpg-pill rpg-pill-forest">
                    Đang gửi: {profile.daycare_uids.length}/2
                  </span>
                </div>

                {/* 2 Cozy Parchment Nursery Slots */}
                <div className="rpg-daycare-slots">
                  {[0, 1].map((slotIdx) => {
                    const uid = profile.daycare_uids[slotIdx];
                    const mon = uid ? allOwnedByUid.get(uid) : undefined;
                    const sp = mon ? POKEMON_BY_ID[mon.species_id] : undefined;
                    const expPct = mon
                      ? Math.max(0, Math.min(100, Math.round((mon.exp / Math.max(1, mon.next_level_exp)) * 100)))
                      : 0;

                    return (
                      <div key={slotIdx} className="rpg-daycare-slot" style={{ alignItems: 'center', textAlign: 'center' }}>
                        {uid ? (
                          <>
                            <div className="rpg-icon-podium" style={{ width: 64, height: 64 }}>
                              {mon ? (
                                <PokemonThumb
                                  speciesId={mon.species_id}
                                  size={56}
                                  isShiny={mon.is_shiny}
                                  isAlpha={mon.is_alpha}
                                  animate
                                />
                              ) : (
                                <RpgEggIcon size={30} />
                              )}
                            </div>

                            <div style={{ width: '100%' }}>
                              <strong style={{ fontSize: 13.5, color: 'var(--rpg-ink)', display: 'block' }}>
                                {mon ? (mon.nickname || sp?.display_name) : `Pokémon #${slotIdx + 1}`}
                              </strong>
                              {mon && (
                                <div
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'center',
                                    alignItems: 'center',
                                    gap: 4,
                                    flexWrap: 'wrap',
                                    marginTop: 4,
                                  }}
                                >
                                  <span className="rpg-pill rpg-pill-gold">Lv.{mon.level}</span>
                                  {sp?.types.map((t) => (
                                    <TypeBadge key={t} type={t} size="xs" />
                                  ))}
                                </div>
                              )}
                            </div>

                            {mon && (
                              <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 4, textAlign: 'left' }}>
                                <div
                                  style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    fontSize: 10.5,
                                    fontWeight: 700,
                                    color: 'var(--rpg-ink-muted)',
                                  }}
                                >
                                  <span>EXP ({expPct}%)</span>
                                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                                    <RpgHeartIcon size={11} /> {mon.friendship}/255
                                  </span>
                                </div>
                                <div className="rpg-progress-track" style={{ height: 6 }}>
                                  <div
                                    className="rpg-progress-fill"
                                    style={{ width: `${expPct}%`, background: '#2D74C4' }}
                                  />
                                </div>
                              </div>
                            )}

                            <button
                              type="button"
                              className="rpg-btn rpg-btn-xs rpg-btn-crimson rpg-btn-block"
                              style={{ marginTop: 'auto' }}
                              disabled={loading}
                              onClick={() => void daycareWithdraw(uid)}
                            >
                              Đón Về PC Box
                            </button>
                          </>
                        ) : (
                          <div
                            style={{
                              padding: '22px 8px',
                              display: 'flex',
                              flexDirection: 'column',
                              alignItems: 'center',
                              gap: 6,
                              color: 'var(--rpg-ink-muted)',
                            }}
                          >
                            <div style={{ opacity: 0.45 }}>
                              <RpgEggIcon size={32} />
                            </div>
                            <strong style={{ fontSize: 12.5, color: 'var(--rpg-ink)' }}>
                              Ô Nhà Trẻ Trống #{slotIdx + 1}
                            </strong>
                            <span style={{ fontSize: 11 }}>
                              Chọn Pokémon từ PC Box để gửi vào chăm sóc
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Breed & Hatch Action */}
                <button
                  type="button"
                  className="rpg-btn rpg-btn-forest rpg-btn-block"
                  disabled={profile.daycare_uids.length < 2 || loading}
                  onClick={() => void handleBreed()}
                >
                  <RpgEggIcon size={17} />
                  <span>Lai Tạo &amp; Ấp Trứng Ngay!</span>
                </button>

                {/* Newly Hatched Egg Celebration Card */}
                {lastHatched && (
                  <div
                    className="rpg-banner"
                    style={{
                      background: 'rgba(245, 158, 11, 0.16)',
                      borderColor: 'rgba(251, 191, 36, 0.55)',
                      justifyContent: 'flex-start',
                    }}
                  >
                    <div className="rpg-icon-podium" style={{ width: 60, height: 60 }}>
                      <PokemonThumb
                        speciesId={lastHatched.species_id}
                        size={52}
                        isShiny={lastHatched.is_shiny}
                        animate
                      />
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                        <strong style={{ fontSize: 14, color: 'var(--rpg-ink)' }}>
                          Trứng vừa nở: {POKEMON_BY_ID[lastHatched.species_id]?.display_name}!
                        </strong>
                        {lastHatched.is_shiny && (
                          <span className="rpg-pill rpg-pill-gold">
                            <RpgSparkleIcon size={12} /> SHINY CỰC HIẾM
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted)', marginTop: 3 }}>
                        Lv.{lastHatched.level} • Tính cách <strong>{lastHatched.nature}</strong> • Đã chuyển an toàn vào PC Box
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Right Column: PC Box Deposit Counter & Quick Selection Ledger */}
            <div className="rpg-pane">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexShrink: 0,
                }}
              >
                <span className="rpg-section-label">
                  Gửi Từ Kho PC Box ({availableForDaycare.length})
                </span>
                <span className="rpg-pill rpg-pill-muted">
                  {profile.daycare_uids.length >= 2 ? 'Đã đủ 2/2 ô' : `Còn ${2 - profile.daycare_uids.length} ô trống`}
                </span>
              </div>

              {/* Classic Select + Deposit Control */}
              {profile.daycare_uids.length < 2 && (
                <div style={{ display: 'flex', gap: 7, flexShrink: 0 }}>
                  <select
                    className="rpg-select"
                    style={{ flex: 1, minWidth: 0 }}
                    aria-label="Chọn Pokémon từ PC Box để gửi vào Nhà Trẻ"
                    value={resolvedDepositUid}
                    onChange={(e) => setDepositUid(e.target.value)}
                    disabled={availableForDaycare.length === 0}
                  >
                    {availableForDaycare.length === 0 ? (
                      <option value="">Cất Pokémon vào PC Box để gửi</option>
                    ) : (
                      availableForDaycare.map((m) => (
                        <option key={m.uid} value={m.uid}>
                          {m.nickname || POKEMON_BY_ID[m.species_id]?.display_name} (Lv.{m.level} • {m.nature})
                        </option>
                      ))
                    )}
                  </select>
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-cobalt rpg-btn-sm"
                    disabled={availableForDaycare.length === 0 || !resolvedDepositUid || loading}
                    onClick={() => {
                      if (resolvedDepositUid) {
                        void daycareDeposit(resolvedDepositUid);
                        setDepositUid('');
                      }
                    }}
                  >
                    Gửi Vào
                  </button>
                </div>
              )}

              {/* Clickable PC Box Nursery Ledger */}
              <div className="rpg-list rpg-scroll" style={{ flex: 1 }}>
                {availableForDaycare.map((mon) => {
                  const sp = POKEMON_BY_ID[mon.species_id];
                  return (
                    <div
                      key={mon.uid}
                      className="rpg-card"
                      style={{
                        padding: '7px 9px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: 9,
                      }}
                    >
                      <PokemonThumb
                        speciesId={mon.species_id}
                        size={38}
                        isShiny={mon.is_shiny}
                        isAlpha={mon.is_alpha}
                        showBadges={false}
                      />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 12.5, color: 'var(--rpg-ink)' }}>
                            {mon.nickname || sp?.display_name}
                          </strong>
                          <span className="rpg-pill rpg-pill-gold">Lv.{mon.level}</span>
                        </div>
                        <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)', marginTop: 1 }}>
                          Tính cách: {mon.nature} • EXP {Math.round((mon.exp / Math.max(1, mon.next_level_exp)) * 100)}%
                        </div>
                      </div>
                      <button
                        type="button"
                        className="rpg-btn rpg-btn-xs rpg-btn-cobalt"
                        disabled={profile.daycare_uids.length >= 2 || loading}
                        onClick={() => void daycareDeposit(mon.uid)}
                      >
                        Gửi vào
                      </button>
                    </div>
                  );
                })}

                {availableForDaycare.length === 0 && (
                  <div className="rpg-empty">
                    {profile.pc_box.length === 0
                      ? 'PC Box hiện đang trống. Hãy chuyển Pokémon từ Đội Hình vào Kho PC Box trước khi gửi Nhà Trẻ!'
                      : 'Tất cả Pokémon trong PC Box hiện đã được gửi vào Nhà Trẻ.'}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================================================================
            TAB 5: BANG HỘI & HỘI QUÁN (HERALDIC HALL + MEMBER LEDGER)
           ================================================================ */}
        {tab === 'guilds' && (
          <div className="rpg-split rpg-split-wide-right">
            {/* Left Column: My Heraldic Guild Hall OR Create Guild Charter */}
            <div className="rpg-pane">
              <div className="rpg-inspect-card rpg-scroll" style={{ flex: 1 }}>
                {profile.guild_id ? (
                  <>
                    <div className="rpg-elo-banner">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <div
                          style={{
                            width: 44,
                            height: 44,
                            borderRadius: 9,
                            background: 'rgba(15, 23, 42, 0.9)',
                            border: '1.5px solid rgba(251, 191, 36, 0.55)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                          }}
                        >
                          <RpgGuildIcon size={26} />
                        </div>
                        <div style={{ minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 10.5,
                              fontWeight: 800,
                              letterSpacing: '0.07em',
                              textTransform: 'uppercase',
                              color: '#F3D179',
                            }}
                          >
                            Đại Sảnh Bang Hội Của Bạn
                          </div>
                          <strong style={{ fontSize: 16, color: '#FFFDF7', display: 'block', marginTop: 2 }}>
                            {myGuild ? `[${myGuild.tag}] ${myGuild.name}` : `Bang Hội #${profile.guild_id}`}
                          </strong>
                        </div>
                      </div>
                      {myGuild && <TypeBadge type={myGuild.gym_type} size="sm" />}
                    </div>

                    {myGuild ? (
                      <>
                        {myGuild.controls_gym && (
                          <div>
                            <span className="rpg-stamp rpg-stamp-done">
                              <RpgStarSealIcon size={13} />
                              <span>
                                Trấn Giữ Hội Quán Hệ {TYPE_CHART.types[myGuild.gym_type]?.name_vi}
                              </span>
                            </span>
                          </div>
                        )}

                        <div className="rpg-ledger-table">
                          <div className="rpg-ledger-row">
                            <span style={{ color: 'var(--rpg-ink-muted)' }}>Quân số Bang</span>
                            <strong>{myGuild.members.length} thành viên</strong>
                          </div>
                          <div className="rpg-ledger-row">
                            <span style={{ color: 'var(--rpg-ink-muted)' }}>Điểm Bang Chiến</span>
                            <strong style={{ color: 'var(--rpg-ink-cobalt)' }}>{myGuild.points} điểm</strong>
                          </div>
                          <div className="rpg-ledger-row">
                            <span style={{ color: 'var(--rpg-ink-muted)' }}>Hệ Hội Quán</span>
                            <strong>{TYPE_CHART.types[myGuild.gym_type]?.name_vi ?? myGuild.gym_type}</strong>
                          </div>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                          <span className="rpg-section-label">
                            Sổ Thành Viên ({myGuild.members.length})
                          </span>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                            {myGuild.members.map((member) => (
                              <div
                                key={member.id}
                                className="rpg-well"
                                style={{
                                  padding: '6px 9px',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  gap: 8,
                                }}
                              >
                                <span
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 6,
                                    fontSize: 12.5,
                                    fontWeight: 700,
                                    minWidth: 0,
                                  }}
                                >
                                  <RpgUserIcon size={15} />
                                  <span
                                    style={{
                                      overflow: 'hidden',
                                      textOverflow: 'ellipsis',
                                      whiteSpace: 'nowrap',
                                    }}
                                  >
                                    {member.display_name}
                                  </span>
                                </span>
                                <span
                                  className={`rpg-pill ${
                                    member.role === 'LEADER'
                                      ? 'rpg-pill-gold'
                                      : member.role === 'OFFICER'
                                        ? 'rpg-pill-cobalt'
                                        : 'rpg-pill-muted'
                                  }`}
                                >
                                  {GUILD_ROLE_LABELS[member.role]}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="rpg-well" style={{ fontSize: 12.5 }}>
                        Mã Bang hội: <strong>{profile.guild_id}</strong>. Bấm <strong>Làm mới</strong> ở danh sách bên phải để đồng bộ sổ thành viên.
                      </div>
                    )}
                  </>
                ) : (
                  <form
                    onSubmit={handleCreateGuild}
                    style={{ display: 'flex', flexDirection: 'column', gap: 11, flex: 1 }}
                  >
                    <div className="rpg-banner" style={{ justifyContent: 'flex-start' }}>
                      <RpgGuildIcon size={22} />
                      <div>
                        <strong style={{ fontSize: 14, color: 'var(--rpg-ink)', display: 'block' }}>
                          THÀNH LẬP BANG HỘI MỚI (WE-10)
                        </strong>
                        <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)' }}>
                          Đăng ký gia huy, chiêu mộ đồng đội và tranh đoạt Hội Quán 18 Hệ!
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label htmlFor="online-guild-name" className="rpg-section-label">
                        Tên Bang Hội
                      </label>
                      <input
                        id="online-guild-name"
                        type="text"
                        className="rpg-input"
                        placeholder="VD: Liên Minh Rồng Kanto"
                        value={guildName}
                        onChange={(e) => setGuildName(e.target.value)}
                        maxLength={32}
                        required
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label htmlFor="online-guild-tag" className="rpg-section-label">
                        Thẻ Viết Tắt (Tag 2–5 ký tự)
                      </label>
                      <input
                        id="online-guild-tag"
                        type="text"
                        className="rpg-input"
                        placeholder="VD: DRG"
                        value={guildTag}
                        onChange={(e) => setGuildTag(e.target.value.toUpperCase())}
                        maxLength={5}
                        required
                      />
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                      <label htmlFor="online-guild-type" className="rpg-section-label">
                        Hệ Hội Quán Trấn Giữ
                      </label>
                      <select
                        id="online-guild-type"
                        className="rpg-select"
                        value={guildType}
                        onChange={(e) => setGuildType(e.target.value as PokemonType)}
                      >
                        {POKEMON_TYPES_18.map((t) => (
                          <option key={t} value={t}>
                            Hội Quán Hệ {TYPE_CHART.types[t]?.name_vi ?? t}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div style={{ marginTop: 'auto', paddingTop: 4 }}>
                      <button type="submit" className="rpg-btn rpg-btn-slate rpg-btn-block" disabled={loading}>
                        <RpgGuildIcon size={16} />
                        <span>Thành Lập Bang Hội</span>
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>

            {/* Right Column: Guilds Directory & Gym Warfare Challenges */}
            <div className="rpg-pane">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 8,
                  flexShrink: 0,
                }}
              >
                <span
                  className="rpg-section-label"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}
                >
                  <RpgGuildIcon size={15} />
                  <span>Danh Sách Bang Hội &amp; Hội Quán ({guilds.length})</span>
                </span>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-xs rpg-btn-ghost"
                  onClick={() => void loadGuilds()}
                >
                  <RpgRefreshIcon size={12} />
                  <span>Làm mới</span>
                </button>
              </div>

              <div className="rpg-list rpg-scroll" style={{ flex: 1 }}>
                {guilds.map((g) => {
                  const isMember = profile.guild_id === g.id;
                  return (
                    <div
                      key={g.id}
                      className={`rpg-card ${isMember ? 'selected' : ''}`}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 10,
                      }}
                    >
                      <div style={{ minWidth: 0, flex: '1 1 200px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span className="rpg-pill rpg-pill-gold">[{g.tag}]</span>
                          <strong style={{ fontSize: 14, color: 'var(--rpg-ink)' }}>{g.name}</strong>
                          <TypeBadge type={g.gym_type} size="xs" />
                          {g.controls_gym && (
                            <span className="rpg-pill rpg-pill-forest">
                              <RpgStarSealIcon size={11} /> Chủ Hội Quán
                            </span>
                          )}
                          {isMember && <span className="rpg-pill rpg-pill-slate">Bang của bạn</span>}
                        </div>
                        <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)', marginTop: 4 }}>
                          Thành viên: <strong style={{ color: 'var(--rpg-ink)' }}>{g.members.length}</strong> • Điểm Bang:{' '}
                          <strong style={{ color: 'var(--rpg-ink-cobalt)' }}>{g.points}</strong>
                        </div>
                      </div>

                      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                        {!profile.guild_id && (
                          <button
                            type="button"
                            className="rpg-btn rpg-btn-xs rpg-btn-cobalt"
                            disabled={loading}
                            onClick={async () => {
                              await joinGuild(g.id);
                              void loadGuilds();
                            }}
                          >
                            Gia Nhập
                          </button>
                        )}
                        <button
                          type="button"
                          className="rpg-btn rpg-btn-xs rpg-btn-crimson"
                          disabled={loading}
                          onClick={() => void challengeGuildGym(g.id)}
                        >
                          <RpgSwordIcon size={12} />
                          <span>Thách Đấu Hội Quán</span>
                        </button>
                      </div>
                    </div>
                  );
                })}

                {guilds.length === 0 && (
                  <div className="rpg-empty">
                    Chưa có Bang hội nào. Hãy thành lập Bang hội đầu tiên và chiếm giữ Hội Quán!
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
