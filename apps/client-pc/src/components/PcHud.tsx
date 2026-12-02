import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BFS_LIST,
  POKEMON_BY_ID,
  QUESTS_BY_ID,
  ZONES_BY_ID,
  type BFSId,
  type TimePeriod,
  type WeatherType,
} from '@pokemon/game-data';
import { STATUS_COLORS } from '@pokemon/pixel-engine';
import { getWorldClock, resolveActiveLeadPokemon, resolveZoneOrInteriorDef } from '@pokemon/shared';
import {
  PokemonThumb,
  RpgBagIcon,
  RpgBpIcon,
  RpgChatIcon,
  RpgCloudIcon,
  RpgCoinIcon,
  RpgCompassIcon,
  RpgDawnIcon,
  RpgDuskIcon,
  RpgFogIcon,
  RpgHealIcon,
  RpgJournalIcon,
  RpgLogoutIcon,
  RpgMartIcon,
  RpgMoonIcon,
  RpgOnlineIcon,
  RpgPinIcon,
  RpgPokedexIcon,
  RpgRainIcon,
  RpgSnowIcon,
  RpgSoundOffIcon,
  RpgSoundOnIcon,
  RpgSparkleIcon,
  RpgStarSealIcon,
  RpgSunIcon,
  RpgSwordIcon,
  RpgTrophyIcon,
  RpgWardrobeIcon,
  RpgWindIcon,
  useGameStore,
  useUiTheme,
  type ActiveModal,
  type RpgIconProps,
} from '@pokemon/ui-pixel-kit';

type ChatTab = 'zone' | 'global' | 'guild' | 'raid';

const CHANNEL_NUMBERS = Array.from({ length: 20 }, (_, i) => i + 1);

const PERIOD_META: Record<
  TimePeriod,
  { label: string; fullLabel: string; color: string; Icon: React.FC<RpgIconProps> }
> = {
  MORNING_06_10: { label: 'Sáng', fullLabel: 'SÁNG', color: '#A35C0E', Icon: RpgDawnIcon },
  DAY_10_18: { label: 'Ngày', fullLabel: 'NGÀY', color: '#1B5B99', Icon: RpgSunIcon },
  DUSK_18_20: { label: 'Chiều', fullLabel: 'HOÀNG HÔN', color: '#A33F1E', Icon: RpgDuskIcon },
  NIGHT_20_06: { label: 'Đêm', fullLabel: 'ĐÊM', color: '#4B367C', Icon: RpgMoonIcon },
};

const WEATHER_META: Record<
  WeatherType,
  { label: string; fullLabel: string; color: string; Icon: React.FC<RpgIconProps> }
> = {
  clear: { label: 'Quang', fullLabel: 'Quang đãng', color: '#5C4D40', Icon: RpgCloudIcon },
  sun: { label: 'Nắng', fullLabel: 'Nắng gắt', color: '#A35C0E', Icon: RpgSunIcon },
  rain: { label: 'Mưa', fullLabel: 'Mưa rào', color: '#1B5B99', Icon: RpgRainIcon },
  sandstorm: { label: 'Cát', fullLabel: 'Bão cát', color: '#8F5812', Icon: RpgWindIcon },
  snow: { label: 'Tuyết', fullLabel: 'Tuyết rơi', color: '#2B6E94', Icon: RpgSnowIcon },
  heavy_fog: { label: 'Sương', fullLabel: 'Sương mù', color: '#52606B', Icon: RpgFogIcon },
};

const CHAT_TABS: ReadonlyArray<{ id: ChatTab; label: string; inkColor: string }> = [
  { id: 'zone', label: 'Khu vực', inkColor: '#1E6B45' },
  { id: 'global', label: 'Thế giới', inkColor: '#1D5694' },
  { id: 'guild', label: 'Bang hội', inkColor: '#9C5A0E' },
  { id: 'raid', label: 'Raid', inkColor: '#B62E2E' },
];

const QUICK_MENU: ReadonlyArray<{
  modal: Exclude<ActiveModal, null>;
  keyLabel: string;
  label: string;
  hint: string;
  Icon: React.FC<RpgIconProps>;
}> = [
  { modal: 'pokedex', keyLabel: 'P', label: 'Pokédex', hint: 'Mở Pokédex [P]', Icon: RpgPokedexIcon },
  { modal: 'party', keyLabel: 'B', label: 'Đội', hint: 'Đội hình & PC Box [B]', Icon: RpgBagIcon },
  { modal: 'quests', keyLabel: 'Q', label: 'N.Vụ', hint: 'Nhiệm vụ & Bản đồ Bay [Q]', Icon: RpgJournalIcon },
  {
    modal: 'wardrobe',
    keyLabel: 'C',
    label: 'Đồ Hệ',
    hint: 'Tủ đồ 18 Hệ & Transmog [C hoặc Alt+W]',
    Icon: RpgWardrobeIcon,
  },
  { modal: 'shop', keyLabel: 'M', label: 'Shop', hint: 'PokéMart, BP Shop & Chợ GTS [M]', Icon: RpgMartIcon },
  { modal: 'online', keyLabel: 'O', label: 'Online', hint: 'Online Hub: PvP, Raid, Bang hội [O]', Icon: RpgOnlineIcon },
];

const ChevronToggleSvg: React.FC<{ up: boolean }> = ({ up }) => (
  <svg width={14} height={14} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d={up ? 'M4 10 L8 6 L12 10' : 'M4 6 L8 10 L12 6'}
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

const SendArrowSvg: React.FC = () => (
  <svg width={13} height={13} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M2.5 8 L13.5 3 L10.5 13.5 L7.8 9.2 Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

export const PcHud: React.FC = () => {
  const profile = useGameStore((s) => s.profile);
  const worldClock = useGameStore((s) => s.worldClock);
  const connected = useGameStore((s) => s.connected);
  const zonePlayers = useGameStore((s) => s.zonePlayers);
  const activeModal = useGameStore((s) => s.activeModal);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const muted = useGameStore((s) => s.muted);
  const [uiTheme, toggleUiTheme] = useUiTheme();
  const chatMessages = useGameStore((s) => s.chatMessages);
  const rightRailCollapsed = useGameStore((s) => s.rightRailCollapsed);

  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const switchChannel = useGameStore((s) => s.switchChannel);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const healParty = useGameStore((s) => s.healParty);
  const triggerWildEncounter = useGameStore((s) => s.triggerWildEncounter);
  const triggerBfs = useGameStore((s) => s.triggerBfs);
  const sendChat = useGameStore((s) => s.sendChat);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const logout = useGameStore((s) => s.logout);
  const toggleRightRail = useGameStore((s) => s.toggleRightRail);

  const [chatTab, setChatTab] = useState<ChatTab>('zone');
  const [chatCollapsed, setChatCollapsed] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  const filteredMessages = useMemo(
    () =>
      chatMessages.filter(
        (m) => m.channel === chatTab || m.channel === 'system',
      ),
    [chatMessages, chatTab],
  );

  useEffect(() => {
    if (!chatCollapsed) {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [filteredMessages.length, chatCollapsed]);

  const activeQuests = useMemo(() => {
    if (!profile) return [];
    return Object.values(profile.quests)
      .filter((q) => q.status === 'READY_TO_CLAIM' || q.status === 'ACTIVE')
      .sort((a, b) => (a.status === 'READY_TO_CLAIM' ? -1 : b.status === 'READY_TO_CLAIM' ? 1 : 0))
      .slice(0, 3);
  }, [profile]);

  if (!profile || activeBattle) return null;

  const zone = resolveZoneOrInteriorDef(profile.zone_id) ?? ZONES_BY_ID['pallet_town'];
  const clock = worldClock ?? getWorldClock();
  const periodMeta = PERIOD_META[clock.period] ?? PERIOD_META.DAY_10_18;
  const PeriodIcon = periodMeta.Icon;
  const weatherMeta = WEATHER_META[clock.weather] ?? WEATHER_META.clear;
  const WeatherIcon = weatherMeta.Icon;
  const clockText = `${String(clock.game_hour).padStart(2, '0')}:${String(clock.game_minute).padStart(2, '0')}`;
  const onlineInZone = Math.max(1, zonePlayers.length);

  const handleChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    sendChat(chatTab, chatInput);
    setChatInput('');
  };

  const handleBfsClick = (bfsId: BFSId) => {
    triggerBfs(bfsId);
    if (bfsId === 'BFS-04' && profile.unlocked_bfs.includes('BFS-04')) {
      setActiveModal('quests');
    }
  };

  return (
    <div className="pc-hud-layer">
      {/* ==================== TOP BAR ==================== */}
      <header className="pc-topbar pc-hud-interactive">
        {/* Left: Zone Info + Channel + 12x Clock & Weather */}
        <div className="pc-topbar-group pc-topbar-left">
          <div className="pc-chip pc-chip-zone" title={`${zone?.name_vi ?? profile.zone_id} (Lv.${zone?.tier_min_level ?? 1}–${zone?.tier_max_level ?? 5})`}>
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: '50%',
                background: connected ? '#2C8C5B' : '#C23B3B',
                border: '1.5px solid #2A211C',
                flexShrink: 0,
              }}
              title={connected ? 'Đã kết nối Realtime MMO' : 'Đang kết nối lại...'}
            />
            <RpgPinIcon size={13} />
            <strong
              style={{
                color: 'var(--rpg-ink, #F1F5F9)',
                fontSize: 11.5,
                fontWeight: 800,
                maxWidth: 124,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {zone?.name_vi ?? profile.zone_id}
            </strong>
            <span style={{ color: 'var(--rpg-ink-muted, #94A3B8)', fontSize: 10, fontWeight: 700 }}>
              Lv.{zone?.tier_min_level ?? 1}–{zone?.tier_max_level ?? 5}
            </span>
          </div>

          <label className="pc-chip" style={{ padding: '2px 5px' }} title="Chọn Kênh MMO (1–20)">
            <RpgCompassIcon size={13} />
            <select
              className="pc-channel-select"
              value={profile.channel}
              onChange={(e) => switchChannel(Number(e.target.value))}
              aria-label="Chọn kênh"
            >
              {CHANNEL_NUMBERS.map((ch) => (
                <option key={ch} value={ch}>
                  Ch.{ch}
                </option>
              ))}
            </select>
            <span style={{ fontSize: 9.5, color: 'var(--rpg-ink-muted, #94A3B8)', fontWeight: 700 }}>
              {onlineInZone} HLV
            </span>
          </label>

          {/* Combined 12x World Clock & Weather Pill (Crisp Be Vietnam Pro tabular) */}
          <div
            className="pc-chip"
            title={`Đồng hồ Thế giới 12× (${periodMeta.fullLabel}) — Thời tiết: ${weatherMeta.fullLabel}`}
          >
            <PeriodIcon size={13} />
            <span style={{ fontSize: 11, fontWeight: 800, color: 'var(--rpg-ink, #F1F5F9)' }}>
              {clockText}
            </span>
            <span style={{ fontSize: 10, fontWeight: 800, color: periodMeta.color }}>
              {periodMeta.label}
            </span>
            <span style={{ color: 'rgba(148, 163, 184, 0.35)' }}>|</span>
            <WeatherIcon size={13} />
            <span style={{ fontSize: 10, fontWeight: 700, color: weatherMeta.color }}>
              {weatherMeta.label}
            </span>
          </div>

          {clock.active_world_event && (
            <span className="pc-chip pc-chip-event" title="Sự kiện Thế giới đang diễn ra!">
              <RpgSparkleIcon size={12} /> {clock.active_world_event}
            </span>
          )}

          {profile.catch_combo && profile.catch_combo.count > 0 && (
            <span
              className="pc-chip"
              style={{
                borderColor: 'var(--rpg-ink-cobalt)',
                background: 'var(--rpg-well-soft)',
                color: 'var(--rpg-ink-cobalt)',
                fontWeight: 800,
              }}
              title="Chuỗi PokéRadar: Bắt liên tiếp cùng loài giúp tăng tỷ lệ Shiny/Alpha & IV 31! Gặp loài khác, RUN hoặc đánh gục sẽ đứt chuỗi."
            >
              <RpgSparkleIcon size={12} /> Radar ×{profile.catch_combo.count}
            </span>
          )}
        </div>

        {/* Right: Currencies + Gym Badges + Tactile Menu Buttons + Audio/Logout */}
        <div className="pc-topbar-group pc-topbar-right">
          <div className="pc-chip pc-chip-currency" title="Pokédollar • Battle Points • Huy hiệu Kanto">
            <RpgCoinIcon size={13} />
            <span style={{ fontWeight: 800, color: 'var(--rpg-ink-gold)' }}>
              {profile.pokedollars.toLocaleString('vi-VN')}₽
            </span>
            <span style={{ color: 'var(--rpg-border-soft)' }}>•</span>
            <RpgBpIcon size={13} />
            <span style={{ fontWeight: 800, color: 'var(--rpg-ink-cobalt)' }}>{profile.bp.toLocaleString('vi-VN')} BP</span>
            <span style={{ color: 'var(--rpg-border-soft)' }}>•</span>
            <RpgTrophyIcon size={13} />
            <span style={{ fontWeight: 800, color: 'var(--rpg-ink-emerald)' }}>{profile.badges.length}/8</span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 3, flexShrink: 0 }}>
            {QUICK_MENU.map(({ modal, keyLabel, label, hint, Icon }) => {
              const isOpen = activeModal === modal;
              return (
                <button
                  key={modal}
                  type="button"
                  className={`pc-menu-btn ${isOpen ? 'pc-menu-btn-active' : ''}`}
                  onClick={() => setActiveModal(isOpen ? null : modal)}
                  title={hint}
                >
                  <span className="pc-keycap">{keyLabel}</span>
                  <Icon size={13} />
                  <span>{label}</span>
                </button>
              );
            })}

            <button
              type="button"
              className="pc-icon-btn"
              onClick={toggleUiTheme}
              title={uiTheme === 'light' ? 'Chuyển sang Giao diện Tối (Dark Sci-Fi)' : 'Chuyển về Giao diện Sáng (Warm Parchment)'}
              aria-label="Chuyển giao diện Sáng / Tối"
            >
              {uiTheme === 'light' ? <RpgSunIcon size={14} /> : <RpgMoonIcon size={14} />}
            </button>

            <button
              type="button"
              className="pc-icon-btn"
              onClick={toggleMute}
              title={muted ? 'Bật âm thanh SFX 16-bit' : 'Tắt âm thanh SFX 16-bit'}
              aria-label="Âm thanh"
            >
              {muted ? <RpgSoundOffIcon size={14} /> : <RpgSoundOnIcon size={14} />}
            </button>

            <button
              type="button"
              className="pc-icon-btn"
              onClick={logout}
              title={`Đăng xuất (${profile.display_name})`}
              aria-label="Đăng xuất"
            >
              <RpgLogoutIcon size={14} />
            </button>
          </div>
        </div>
      </header>

      {/* ==================== RIGHT SIDEBAR ==================== */}
      <div className="pc-hud-middle">
        {rightRailCollapsed ? (
          <button
            type="button"
            className="pc-right-rail-collapsed"
            onClick={toggleRightRail}
            title="Mở rộng Đội hình & Nhiệm vụ"
          >
            <RpgBagIcon size={14} />
            <span>Đội ({profile.party.length}/6)</span>
            <ChevronToggleSvg up={false} />
          </button>
        ) : (
        <aside className="pc-right-rail">
          {/* Party Hotbar 6 Pokémon */}
          <section className="pc-rail-card">
            <div className="pc-rail-header pc-rail-header-crimson">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <RpgBagIcon size={15} />
                <span>ĐỘI HÌNH ({profile.party.length}/6)</span>
              </span>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
              {zone?.has_pokecenter ? (
                <button
                  type="button"
                  className="pc-heal-btn"
                  onClick={() => void healParty()}
                  title="Hồi phục 100% HP & PP tại PokéCenter [H]"
                >
                  <RpgHealIcon size={13} /> Hồi máu [H]
                </button>
              ) : (
                <button
                  type="button"
                  className="pc-rail-link-btn"
                  onClick={() => setActiveModal('party')}
                >
                  Mở Box [B]
                </button>
              )}
              <button
                type="button"
                className="pc-rail-link-btn"
                onClick={toggleRightRail}
                title="Thu gọn bảng phải để tránh che mép map"
                aria-label="Thu gọn bảng phải"
              >
                <ChevronToggleSvg up />
              </button>
              </div>
            </div>

            <div className="pc-rail-body">
              {Array.from({ length: 6 }, (_, idx) => {
                const mon = profile.party[idx];
                if (!mon) {
                  return (
                    <div
                      key={`empty-${idx}`}
                      className="pc-party-slot pc-party-slot-empty"
                      onClick={() => setActiveModal('party')}
                      role="button"
                      tabIndex={0}
                    >
                      <span>Ô trống #{idx + 1}</span>
                    </div>
                  );
                }

                const species = POKEMON_BY_ID[mon.species_id];
                const pct =
                  mon.max_hp > 0
                    ? Math.max(0, Math.min(100, Math.round((mon.current_hp / mon.max_hp) * 100)))
                    : 0;
                const hpClass = pct > 50 ? 'high' : pct > 20 ? 'mid' : 'low';
                const activeLeadUid = resolveActiveLeadPokemon(profile.party)?.uid ?? null;
                const isPartner = mon.uid === activeLeadUid;

                return (
                  <div
                    key={mon.uid}
                    className={`pc-party-slot ${isPartner ? 'pc-party-slot-partner' : ''}`}
                    onClick={() => setActiveModal('party')}
                    role="button"
                    tabIndex={0}
                    title={`${mon.nickname ?? species?.display_name ?? `#${mon.species_id}`} Lv.${mon.level} — HP ${mon.current_hp}/${mon.max_hp}`}
                  >
                    <PokemonThumb
                      speciesId={mon.species_id}
                      formId={mon.form_id}
                      size={34}
                      isShiny={mon.is_shiny}
                      isAlpha={mon.is_alpha}
                      cosmeticId={mon.cosmetic_id}
                      showBadges={false}
                    />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 4,
                          fontSize: 11.5,
                          fontWeight: 800,
                        }}
                      >
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 3,
                            color: mon.current_hp <= 0 ? 'var(--rpg-ink-crimson)' : 'var(--rpg-ink)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            minWidth: 0,
                          }}
                        >
                          {isPartner && <RpgStarSealIcon size={12} />}
                          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {mon.nickname ?? species?.display_name ?? `#${mon.species_id}`}
                          </span>
                        </span>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 800,
                            color: 'var(--rpg-ink-gold)',
                            flexShrink: 0,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          Lv.{mon.level}
                        </span>
                      </div>

                      <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginTop: 3 }}>
                        <div className="rpg-hp-track" style={{ height: 7, flex: 1, borderWidth: 1.5 }}>
                          <div className={`rpg-hp-fill ${hpClass}`} style={{ width: `${pct}%` }} />
                        </div>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            color: 'var(--rpg-ink-muted, #94A3B8)',
                            minWidth: 42,
                            textAlign: 'right',
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          {mon.current_hp}/{mon.max_hp}
                        </span>
                      </div>
                    </div>

                    {mon.status !== 'none' && (
                      <span
                        title={`Trạng thái: ${STATUS_COLORS[mon.status]?.label ?? mon.status}`}
                        style={{
                          width: 9,
                          height: 9,
                          borderRadius: '50%',
                          background: STATUS_COLORS[mon.status]?.bg ?? '#6A5A4D',
                          border: '1.5px solid #2A211C',
                          flexShrink: 0,
                        }}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </section>

          {/* Active Quest Tracker Notebook Slip */}
          <section className="pc-rail-card">
            <div className="pc-rail-header pc-rail-header-forest">
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <RpgJournalIcon size={15} />
                <span>THEO DÕI NHIỆM VỤ</span>
              </span>
              <button
                type="button"
                className="pc-rail-link-btn"
                onClick={() => setActiveModal('quests')}
              >
                Tất cả [Q]
              </button>
            </div>

            <div className="pc-rail-body">
              {activeQuests.length === 0 ? (
                <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)', lineHeight: 1.45, padding: '2px 2px' }}>
                  Chưa có nhiệm vụ đang chạy. Nhấn <strong style={{ color: 'var(--rpg-ink-emerald)' }}>[Q]</strong> hoặc trò chuyện với NPC có dấu <strong style={{ color: 'var(--rpg-ink-gold)' }}>!</strong> trên bản đồ.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                  {activeQuests.map((qs) => {
                    const def = QUESTS_BY_ID[qs.quest_id];
                    if (!def) return null;
                    const ready = qs.status === 'READY_TO_CLAIM';
                    return (
                      <div
                        key={qs.quest_id}
                        className={`pc-quest-slip ${ready ? 'pc-quest-slip-ready' : ''}`}
                      >
                        <div
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            color: ready ? 'var(--rpg-ink-gold)' : 'var(--rpg-ink)',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          [{def.id}] {def.title}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                          {def.objectives.slice(0, 2).map((obj) => {
                            const cur = Math.min(obj.count, qs.progress[obj.id] ?? 0);
                            const done = cur >= obj.count;
                            return (
                              <div
                                key={obj.id}
                                style={{
                                  display: 'flex',
                                  justifyContent: 'space-between',
                                  gap: 6,
                                  fontSize: 10,
                                  color: done ? 'var(--rpg-ink-emerald)' : 'var(--rpg-ink-muted)',
                                }}
                              >
                                <span
                                  style={{
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    whiteSpace: 'nowrap',
                                  }}
                                >
                                  • {obj.description}
                                </span>
                                <span
                                  style={{
                                    flexShrink: 0,
                                    fontWeight: 800,
                                    fontVariantNumeric: 'tabular-nums',
                                  }}
                                >
                                  {cur}/{obj.count}
                                </span>
                              </div>
                            );
                          })}
                        </div>
                        {ready && qs.reward_claim_token && (
                          <button
                            type="button"
                            className="rpg-btn rpg-btn-gold rpg-btn-xs rpg-btn-block"
                            style={{ marginTop: 3 }}
                            onClick={() => void claimQuest(qs.quest_id, qs.reward_claim_token!)}
                          >
                            Nhận thưởng ngay!
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Bold Tactile Instant Wild Hunt CTA */}
          {zone && zone.spawns.length > 0 && (
            <button
              type="button"
              className="pc-hunt-btn"
              onClick={() => void triggerWildEncounter()}
              title="Kích hoạt ngay trận gặp Pokémon hoang dã tại khu vực này"
            >
              <RpgSwordIcon size={17} />
              <span>Săn thú hoang dã ngay ({zone.spawns.length} loài)</span>
            </button>
          )}
        </aside>
        )}
      </div>

      {/* ==================== BOTTOM-LEFT: PARCHMENT CHAT + F1-F8 BFS ==================== */}
      <div className="pc-hud-bottom">
        <div className="pc-bottom-left">
          {/* Collapsible Multi-Channel Parchment Chat Drawer */}
          <div className="pc-chat-box">
            <div
              className="pc-chat-header"
              style={{ borderBottom: chatCollapsed ? 'none' : '1px solid rgba(56, 189, 248, 0.25)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <RpgChatIcon size={15} />
                {CHAT_TABS.map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => {
                      setChatTab(t.id);
                      if (chatCollapsed) setChatCollapsed(false);
                    }}
                    className={`pc-chat-tab ${chatTab === t.id ? 'pc-chat-tab-active' : ''}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setChatCollapsed((v) => !v)}
                aria-label={chatCollapsed ? 'Mở rộng chat' : 'Thu gọn chat'}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: '#FAF4E4',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  padding: 3,
                }}
              >
                <ChevronToggleSvg up={chatCollapsed} />
              </button>
            </div>

            {!chatCollapsed && (
              <>
                <div className="pc-chat-messages rpg-scroll">
                  {filteredMessages.length === 0 ? (
                    <div style={{ color: 'var(--rpg-ink-muted)', fontSize: 11 }}>
                      Kênh {CHAT_TABS.find((t) => t.id === chatTab)?.label} sẵn sàng. Gõ tin nhắn để trò chuyện cùng các HLV PC & Mobile!
                    </div>
                  ) : (
                    filteredMessages.map((msg) => {
                      const tabColor =
                        msg.channel === 'system'
                          ? 'var(--rpg-ink-gold)'
                          : CHAT_TABS.find((t) => t.id === msg.channel)?.inkColor ?? 'var(--rpg-ink-cobalt)';
                      return (
                        <div key={msg.id} style={{ wordBreak: 'break-word' }}>
                          <span style={{ color: tabColor, fontWeight: 800 }}>
                            {msg.channel === 'system' ? '[HỆ THỐNG]' : `${msg.sender_name}:`}
                          </span>{' '}
                          <span style={{ color: 'var(--rpg-ink)' }}>{msg.text}</span>
                        </div>
                      );
                    })
                  )}
                  <div ref={chatEndRef} />
                </div>

                <form onSubmit={handleChatSubmit} className="pc-chat-form">
                  <input
                    type="text"
                    className="rpg-input"
                    style={{ minHeight: 28, padding: '3px 8px', fontSize: 11.5 }}
                    placeholder={`Nhắn vào kênh ${CHAT_TABS.find((t) => t.id === chatTab)?.label}...`}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    maxLength={180}
                  />
                  <button
                    type="submit"
                    className="rpg-btn rpg-btn-cobalt rpg-btn-xs"
                    disabled={!chatInput.trim()}
                    aria-label="Gửi tin nhắn"
                  >
                    <SendArrowSvg />
                  </button>
                </form>
              </>
            )}
          </div>

          {/* F1–F8 Buddy Field Skills Hotbar */}
          <div className="pc-bfs-bar" aria-label="Thanh kỹ năng đồng hành BFS F1 đến F8">
            {BFS_LIST.map((bfs, idx) => {
              const unlocked = profile.unlocked_bfs.includes(bfs.id);
              return (
                <button
                  key={bfs.id}
                  type="button"
                  className={`pc-bfs-btn ${unlocked ? '' : 'pc-bfs-btn-locked'}`}
                  onClick={() => handleBfsClick(bfs.id)}
                  title={`${bfs.id} ${bfs.name_vi} [F${idx + 1}] — ${bfs.description}${
                    unlocked ? ' (Đã mở khóa)' : ` (Mở qua ${bfs.unlock_quest})`
                  }`}
                >
                  <span
                    className="pc-keycap"
                    style={{
                      background: unlocked ? '#2C6B4E' : '#8A7866',
                      borderColor: '#2A211C',
                      color: '#FFFDF7',
                    }}
                  >
                    F{idx + 1}
                  </span>
                  <span
                    style={{
                      maxWidth: '100%',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {bfs.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
