import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ZONES_BY_ID, type WeatherType } from '@pokemon/game-data';
import { getWorldClock, resolveZoneOrInteriorDef } from '@pokemon/shared';
import {
  RpgBagIcon,
  RpgBatteryIcon,
  RpgBpIcon,
  RpgChatIcon,
  RpgCloseIcon,
  RpgCloudIcon,
  RpgCoinIcon,
  RpgDawnIcon,
  RpgDuskIcon,
  RpgFogIcon,
  RpgJournalIcon,
  RpgMartIcon,
  RpgMoonIcon,
  RpgOnlineIcon,
  RpgPinIcon,
  RpgPokedexIcon,
  RpgRainIcon,
  RpgSnowIcon,
  RpgSoundOffIcon,
  RpgSoundOnIcon,
  RpgSunIcon,
  RpgVibrateIcon,
  RpgWardrobeIcon,
  RpgWindIcon,
  useGameStore,
  useUiTheme,
  type ActiveModal,
  type RpgIconProps,
} from '@pokemon/ui-pixel-kit';
import {
  hapticTap,
  isHapticsEnabled,
  subscribeHaptics,
  toggleHaptics,
} from '../utils/haptics';

type ChatChannel = 'zone' | 'global' | 'raid' | 'guild';

const WEATHER_INFO: Record<
  WeatherType,
  { label: string; Icon: React.FC<RpgIconProps>; color: string }
> = {
  clear: { label: 'Quang', Icon: RpgCloudIcon, color: '#5C4D40' },
  sun: { label: 'Nắng', Icon: RpgSunIcon, color: '#A35C0E' },
  rain: { label: 'Mưa', Icon: RpgRainIcon, color: '#1B5B99' },
  sandstorm: { label: 'Cát', Icon: RpgWindIcon, color: '#8F5812' },
  snow: { label: 'Tuyết', Icon: RpgSnowIcon, color: '#2B6E94' },
  heavy_fog: { label: 'Sương', Icon: RpgFogIcon, color: '#52606B' },
};

const QUICK_CHAT_CHIPS: readonly string[] = [
  'Xin chào!',
  'Đánh Raid không?',
  'Trao đổi Pokémon!',
  'GG!',
  'Phá khiên!',
];

const DOCK_BUTTONS: ReadonlyArray<{
  modal: Exclude<ActiveModal, null>;
  label: string;
  Icon: React.FC<RpgIconProps>;
  accent: string;
}> = [
  { modal: 'pokedex', label: 'Pokédex', Icon: RpgPokedexIcon, accent: '#B8252A' },
  { modal: 'party', label: 'Đội', Icon: RpgBagIcon, accent: '#C23B3B' },
  { modal: 'quests', label: 'N.Vụ', Icon: RpgJournalIcon, accent: '#2C6B4E' },
  { modal: 'wardrobe', label: 'Đồ Hệ', Icon: RpgWardrobeIcon, accent: '#6E2C47' },
  { modal: 'shop', label: 'Shop', Icon: RpgMartIcon, accent: '#2364AA' },
  { modal: 'online', label: 'Online', Icon: RpgOnlineIcon, accent: '#264063' },
];

const SendArrowSvg: React.FC = () => (
  <svg width={14} height={14} viewBox="0 0 16 16" fill="none" aria-hidden="true">
    <path
      d="M2.5 8 L13.5 3 L10.5 13.5 L7.8 9.2 Z"
      fill="currentColor"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString('vi-VN');
}

export const MobileHud: React.FC = () => {
  const profile = useGameStore((s) => s.profile);
  const worldClock = useGameStore((s) => s.worldClock);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const activeModal = useGameStore((s) => s.activeModal);
  const connected = useGameStore((s) => s.connected);
  const batterySaver = useGameStore((s) => s.batterySaver);
  const muted = useGameStore((s) => s.muted);
  const chatMessages = useGameStore((s) => s.chatMessages);

  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const toggleBatterySaver = useGameStore((s) => s.toggleBatterySaver);
  const toggleMute = useGameStore((s) => s.toggleMute);
  const [uiTheme, toggleUiTheme] = useUiTheme();
  const switchChannel = useGameStore((s) => s.switchChannel);
  const sendChat = useGameStore((s) => s.sendChat);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatChannel, setChatChannel] = useState<ChatChannel>('zone');
  const [chatInput, setChatInput] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [hapticsOn, setHapticsOn] = useState(() => isHapticsEnabled());

  const seenChatLenRef = useRef(chatMessages.length);
  const chatEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => subscribeHaptics(setHapticsOn), []);

  useEffect(() => {
    if (chatOpen) {
      seenChatLenRef.current = chatMessages.length;
      setUnreadCount(0);
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    } else if (chatMessages.length > seenChatLenRef.current) {
      setUnreadCount((c) => c + (chatMessages.length - seenChatLenRef.current));
      seenChatLenRef.current = chatMessages.length;
    }
  }, [chatMessages.length, chatOpen]);

  const filteredChats = useMemo(() => {
    return chatMessages
      .filter((m) => m.channel === chatChannel || m.channel === 'system')
      .slice(-40);
  }, [chatMessages, chatChannel]);

  if (!profile || activeBattle) return null;

  const zone = resolveZoneOrInteriorDef(profile.zone_id);
  const clock = worldClock ?? getWorldClock();
  const hh = String(clock.game_hour).padStart(2, '0');
  const mm = String(clock.game_minute).padStart(2, '0');

  const PeriodIcon =
    clock.period === 'MORNING_06_10'
      ? RpgDawnIcon
      : clock.period === 'DAY_10_18'
        ? RpgSunIcon
        : clock.period === 'DUSK_18_20'
          ? RpgDuskIcon
          : RpgMoonIcon;

  const weatherMeta = WEATHER_INFO[clock.weather] ?? WEATHER_INFO.clear;
  const WeatherIcon = weatherMeta.Icon;

  const handleCycleChannel = () => {
    hapticTap();
    const nextCh = (profile.channel % 5) + 1;
    switchChannel(nextCh);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    const text = chatInput.trim();
    if (!text) return;
    hapticTap();
    sendChat(chatChannel, text);
    setChatInput('');
  };

  return (
    <>
      {/* TOP SAFE-AREA HANDHELD BAR (Compact <= 64px height, clear of top:78px Minimap!) */}
      <header className="mob-hud-top" aria-label="Thông tin khu vực và đồng hồ">
        {/* Left: Zone + Channel + 12x Clock + Weather */}
        <div className="mob-hud-group">
          <button
            type="button"
            className="mob-hud-btn mob-hud-zone-btn"
            onClick={handleCycleChannel}
            title="Chạm để đổi kênh MMO (#1–#5)"
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: 999,
                background: connected ? '#2C8C5B' : '#C23B3B',
                border: '1px solid #2A211C',
                flexShrink: 0,
              }}
            />
            <RpgPinIcon size={13} />
            <span
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {zone?.name_vi ?? profile.zone_id}
            </span>
            <span
              style={{
                background: '#2364AA',
                color: '#FFFDF7',
                fontSize: 9,
                fontWeight: 800,
                padding: '1px 4px',
                borderRadius: 4,
              }}
            >
              CH{profile.channel}
            </span>
          </button>

          <div className="mob-hud-pill" title="Đồng hồ Thế giới 12× & Thời tiết">
            <PeriodIcon size={13} />
            <span style={{ fontSize: 10.5, fontWeight: 800 }}>
              {hh}:{mm}
            </span>
            <span style={{ color: '#CBB999' }}>|</span>
            <WeatherIcon size={13} />
            <span style={{ color: weatherMeta.color }}>{weatherMeta.label}</span>
          </div>

          {profile.catch_combo && profile.catch_combo.count > 0 && (
            <div
              className="mob-hud-pill"
              style={{ borderColor: 'var(--rpg-ink-cobalt)', color: 'var(--rpg-ink-cobalt)' }}
              title="Chuỗi PokéRadar"
            >
              Radar ×{profile.catch_combo.count}
            </div>
          )}
        </div>

        {/* Right: Pokédollar + BP + Battery Saver + Theme + Audio + Haptics + Chat */}
        <div className="mob-hud-group mob-hud-group-right">
          <div className="mob-hud-pill mob-hud-pill-gold" title="Pokédollar & Battle Points">
            <RpgCoinIcon size={13} />
            <span style={{ color: 'var(--rpg-ink-gold)' }}>{formatCompact(profile.pokedollars)}₽</span>
            <span style={{ color: 'var(--rpg-border-soft)' }}>•</span>
            <RpgBpIcon size={13} />
            <span style={{ color: 'var(--rpg-ink-cobalt)' }}>{formatCompact(profile.bp)} BP</span>
          </div>

          <div className="mob-hud-actions">
            <button
              type="button"
              className="mob-hud-btn"
              onClick={() => {
                hapticTap();
                toggleUiTheme();
              }}
              aria-label="Chuyển giao diện Sáng / Tối"
              title={uiTheme === 'light' ? 'Chuyển sang Giao diện Tối' : 'Chuyển về Giao diện Sáng'}
            >
              {uiTheme === 'light' ? <RpgSunIcon size={14} /> : <RpgMoonIcon size={14} />}
            </button>
            <button
              type="button"
              className={`mob-hud-btn ${batterySaver ? 'mob-hud-btn-active' : ''}`}
              onClick={() => {
                hapticTap();
                toggleBatterySaver();
              }}
              aria-label={batterySaver ? 'Tiết kiệm pin 30 FPS' : 'Hiệu suất 60 FPS'}
              title="Chuyển chế độ 60 FPS / Tiết kiệm pin 30 FPS"
            >
              <RpgBatteryIcon size={14} />
              <span>{batterySaver ? '30' : '60'}</span>
            </button>

            <button
              type="button"
              className="mob-hud-btn"
              onClick={() => {
                hapticTap();
                toggleMute();
              }}
              aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
              title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
            >
              {muted ? <RpgSoundOffIcon size={14} /> : <RpgSoundOnIcon size={14} />}
            </button>

            <button
              type="button"
              className={`mob-hud-btn ${hapticsOn ? 'mob-hud-btn-warn' : ''}`}
              onClick={() => toggleHaptics()}
              aria-label={hapticsOn ? 'Tắt rung phản hồi' : 'Bật rung phản hồi'}
              title={hapticsOn ? 'Rung phản hồi: Bật' : 'Rung phản hồi: Tắt'}
              style={{ opacity: hapticsOn ? 1 : 0.65 }}
            >
              <RpgVibrateIcon size={14} />
            </button>

            <button
              type="button"
              className={`mob-hud-btn ${chatOpen ? 'mob-hud-btn-active' : ''}`}
              onClick={() => {
                hapticTap();
                setChatOpen((v) => !v);
              }}
              aria-label="Mở ngăn Chat nhanh"
              title="Chat MMO"
            >
              <RpgChatIcon size={14} />
              {unreadCount > 0 && !chatOpen && <span className="mob-dot-unread" />}
            </button>
          </div>
        </div>
      </header>

      {/* BOTTOM HANDHELD DOCK + 6-DOT PARTY HP STRIP */}
      {!activeModal && (
        <nav className="mob-hud-dock-wrap" aria-label="Thanh công cụ nhanh và trạng thái đội hình">
          {/* 6-Dot Party HP Status Strip */}
          <button
            type="button"
            className="mob-party-strip"
            onClick={() => {
              hapticTap();
              setActiveModal('party');
            }}
            aria-label="Trạng thái HP 6 Pokémon trong đội hình — chạm để mở Đội hình"
          >
            <span style={{ fontSize: 9.5, fontWeight: 800, color: '#94A3B8' }}>ĐỘI</span>
            {Array.from({ length: 6 }).map((_, idx) => {
              const mon = profile.party[idx];
              if (!mon) {
                return <span key={idx} className="mob-party-dot mob-party-dot-empty" />;
              }
              const pct = mon.max_hp > 0 ? mon.current_hp / mon.max_hp : 0;
              const color =
                mon.current_hp <= 0
                  ? '#7D6B59'
                  : pct > 0.5
                    ? '#36A85C'
                    : pct > 0.2
                      ? '#E5B030'
                      : '#D43D3D';
              return (
                <span
                  key={mon.uid}
                  className="mob-party-dot"
                  style={{ backgroundColor: color }}
                  title={`${mon.nickname ?? `#${mon.species_id}`} Lv.${mon.level} (${mon.current_hp}/${mon.max_hp} HP)`}
                />
              );
            })}
          </button>

          {/* 6 Handcrafted Thumb Quick-Access Menu Buttons */}
          <div className="mob-dock-bar">
            {DOCK_BUTTONS.map((btn) => (
              <button
                key={btn.modal}
                type="button"
                className="mob-dock-item"
                style={{ borderTop: `3px solid ${btn.accent}` }}
                onClick={() => {
                  hapticTap();
                  setActiveModal(btn.modal);
                }}
              >
                <btn.Icon size={18} />
                <span>{btn.label}</span>
              </button>
            ))}
          </div>
        </nav>
      )}

      {/* COLLAPSIBLE PARCHMENT QUICK MOBILE CHAT DRAWER */}
      {chatOpen && (
        <div
          className="mob-chat-backdrop"
          onClick={() => setChatOpen(false)}
          role="dialog"
          aria-label="Ngăn Chat nhanh MMO"
        >
          <div className="mob-chat-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="mob-chat-tabs-row">
              <div style={{ display: 'flex', gap: 5, overflowX: 'auto', paddingBottom: 3, minWidth: 0, flex: 1 }}>
                {(['zone', 'global', 'raid', 'guild'] as const).map((ch) => (
                  <button
                    key={ch}
                    type="button"
                    className={`mob-chat-tab ${chatChannel === ch ? 'mob-chat-tab-active' : ''}`}
                    onClick={() => {
                      hapticTap();
                      setChatChannel(ch);
                    }}
                  >
                    {ch === 'zone'
                      ? 'Khu vực'
                      : ch === 'global'
                        ? 'Thế giới'
                        : ch === 'raid'
                          ? 'Raid'
                          : 'Bang'}
                  </button>
                ))}
              </div>
              <button
                type="button"
                className="rpg-close-btn"
                style={{ width: 30, height: 30 }}
                onClick={() => setChatOpen(false)}
                aria-label="Đóng Chat"
              >
                <RpgCloseIcon size={14} />
              </button>
            </div>

            {/* Quick 1-Tap Emote / Callout Chips */}
            <div className="mob-chat-chips-row">
              {QUICK_CHAT_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  className="rpg-btn rpg-btn-xs"
                  style={{ whiteSpace: 'nowrap', flexShrink: 0 }}
                  onClick={() => {
                    hapticTap();
                    sendChat(chatChannel, chip);
                  }}
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Messages Feed */}
            <div
              className="rpg-well rpg-scroll mob-chat-feed"
              style={{
                flex: 1,
                padding: 8,
                background: 'var(--rpg-well, rgba(10, 17, 32, 0.85))',
                borderColor: 'var(--rpg-border, rgba(56, 189, 248, 0.32))',
                display: 'flex',
                flexDirection: 'column',
                gap: 5,
              }}
            >
              {filteredChats.length === 0 ? (
                <div style={{ fontSize: 12, color: 'var(--rpg-ink-muted, #94A3B8)', textAlign: 'center', marginTop: 24 }}>
                  Chưa có tin nhắn nào trong kênh này. Hãy gửi lời chào tới các HLV!
                </div>
              ) : (
                filteredChats.map((msg) => (
                  <div key={msg.id} style={{ fontSize: 12, lineHeight: 1.38 }}>
                    <strong
                      style={{
                        color:
                          msg.channel === 'system'
                            ? 'var(--rpg-ink-gold)'
                            : msg.sender_id === profile.id
                              ? 'var(--rpg-ink-emerald)'
                              : 'var(--rpg-ink-cobalt)',
                        marginRight: 5,
                      }}
                    >
                      [{msg.sender_name}]
                    </strong>
                    <span style={{ color: 'var(--rpg-ink)' }}>{msg.text}</span>
                  </div>
                ))
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Input Form */}
            <form onSubmit={handleSendChat} style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                className="rpg-input"
                placeholder={`Nhắn vào kênh ${chatChannel}...`}
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                maxLength={140}
                style={{ flex: 1 }}
              />
              <button type="submit" className="rpg-btn rpg-btn-cobalt" aria-label="Gửi tin nhắn">
                <SendArrowSvg />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
