import React, { useState } from 'react';
import { ABILITIES_BY_NAME, POKEMON_BY_ID } from '@pokemon/game-data';
import { useGameStore } from '../store';
import { PokemonThumb } from './PokemonThumb';
import {
  RpgBallIcon,
  RpgCheckSealIcon,
  RpgJournalIcon,
  RpgLogoutIcon,
  RpgOnlineIcon,
  RpgPokedexIcon,
  RpgShieldIcon,
  RpgSparkleIcon,
  RpgUserIcon,
} from './RpgIcons';
import { TypeBadge } from './TypeBadge';

type AuthMode = 'login' | 'register';

const RPG_AUTH_VARS = {
  '--rpg-theme-primary': '#2364AA',
  '--rpg-theme-deep': '#154273',
  '--rpg-theme-accent': '#D99B26',
  '--rpg-theme-soft': 'rgba(35, 100, 170, 0.14)',
  '--rpg-theme-text': '#FFFDF7',
} as React.CSSProperties;

const RPG_STARTER_VARS = {
  '--rpg-theme-primary': '#2C6B4E',
  '--rpg-theme-deep': '#1B4733',
  '--rpg-theme-accent': '#D99B26',
  '--rpg-theme-soft': 'rgba(44, 107, 78, 0.14)',
  '--rpg-theme-text': '#FFFDF7',
} as React.CSSProperties;

const STARTER_OPTIONS: ReadonlyArray<{
  key: 'bulbasaur' | 'charmander' | 'squirtle';
  speciesId: number;
  elementClass: 'grass' | 'fire' | 'water';
  ballId: string;
  tagline: string;
  accent: string;
  pedestalBg: string;
  pedestalBorder: string;
}> = [
  {
    key: 'bulbasaur',
    speciesId: 1,
    elementClass: 'grass',
    ballId: 'nest-ball',
    tagline: 'Bền bỉ vượt ải đầu game, khắc chế Brock & Misty dễ dàng.',
    accent: '#2C6B4E',
    pedestalBg: 'radial-gradient(ellipse at 50% 78%, rgba(52, 211, 153, 0.18) 0%, var(--rpg-well) 72%, var(--rpg-paper-2) 100%)',
    pedestalBorder: 'rgba(44, 107, 78, 0.35)',
  },
  {
    key: 'charmander',
    speciesId: 4,
    elementClass: 'fire',
    ballId: 'repeat-ball',
    tagline: 'Tốc độ & Hỏa lực bùng nổ, sở hữu 2 dạng Mega Charizard X/Y.',
    accent: '#C23B3B',
    pedestalBg: 'radial-gradient(ellipse at 50% 78%, rgba(251, 113, 133, 0.18) 0%, var(--rpg-well) 72%, var(--rpg-paper-2) 100%)',
    pedestalBorder: 'rgba(194, 59, 59, 0.35)',
  },
  {
    key: 'squirtle',
    speciesId: 7,
    elementClass: 'water',
    ballId: 'dive-ball',
    tagline: 'Phòng thủ toàn diện, dẫn dắt đội hình Thủy vượt mọi hang động.',
    accent: '#2364AA',
    pedestalBg: 'radial-gradient(ellipse at 50% 78%, rgba(56, 189, 248, 0.18) 0%, var(--rpg-well) 72%, var(--rpg-paper-2) 100%)',
    pedestalBorder: 'rgba(35, 100, 170, 0.35)',
  },
];

const STAT_ROWS: ReadonlyArray<{
  key: 'hp' | 'atk' | 'def' | 'spa' | 'spd' | 'spe';
  label: string;
  color: string;
}> = [
  { key: 'hp', label: 'HP', color: '#36A85C' },
  { key: 'atk', label: 'ATK', color: '#D95C32' },
  { key: 'def', label: 'DEF', color: '#D4982A' },
  { key: 'spa', label: 'SpA', color: '#2D74C4' },
  { key: 'spd', label: 'SpD', color: '#7B4B9E' },
  { key: 'spe', label: 'SPE', color: '#C9487A' },
];

export const AuthStarterScreen: React.FC = () => {
  const profile = useGameStore((s) => s.profile);
  const loading = useGameStore((s) => s.loading);
  const error = useGameStore((s) => s.error);
  const selectedStarter = useGameStore((s) => s.selectedStarter);
  const setSelectedStarter = useGameStore((s) => s.setSelectedStarter);
  const login = useGameStore((s) => s.login);
  const register = useGameStore((s) => s.register);
  const loginGuest = useGameStore((s) => s.loginGuest);
  const chooseStarter = useGameStore((s) => s.chooseStarter);
  const logout = useGameStore((s) => s.logout);
  const clearError = useGameStore((s) => s.clearError);
  const offlineMode = useGameStore((s) => s.offlineMode);
  const isOfflineBuild = useGameStore((s) => s.isOfflineBuild);
  const setOfflineMode = useGameStore((s) => s.setOfflineMode);

  const [authMode, setAuthMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [guestName, setGuestName] = useState('');

  // If authenticated and already chose starter, screen is no longer needed
  if (profile && profile.starter_choice) {
    return null;
  }

  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) return;
    if (authMode === 'login') {
      void login(username.trim(), password);
    } else {
      void register(username.trim(), password, displayName.trim() || username.trim());
    }
  };

  // ==========================================================================
  // STAGE 2: PROFESSOR OAK LAB STARTER SELECTION
  // ==========================================================================
  if (profile && !profile.starter_choice) {
    const activeStarter =
      STARTER_OPTIONS.find((s) => s.key === selectedStarter) ?? STARTER_OPTIONS[1];
    const activeSpecies = POKEMON_BY_ID[activeStarter.speciesId];

    return (
      <div
        className="rpg-auth-screen"
        style={{ ...RPG_STARTER_VARS, alignItems: 'flex-start' }}
      >
        <div className="rpg-starter-stage" style={{ margin: 'auto' }}>
          {/* Forest Matte-Enamel Oak Lab Header */}
          <div className="rpg-starter-header">
            <div className="rpg-header-main">
              <div className="rpg-header-emblem">
                <RpgBallIcon ballId="poke-ball" size={26} />
              </div>
              <div style={{ minWidth: 0 }}>
                <h1 className="rpg-header-title" style={{ whiteSpace: 'normal' }}>
                  Bàn Thí Nghiệm Giáo Sư Oak
                </h1>
                <div className="rpg-header-sub" style={{ display: 'block', whiteSpace: 'normal' }}>
                  Thị Trấn Pallet • Huấn luyện viên{' '}
                  <strong style={{ color: '#FFF4C2' }}>{profile.display_name}</strong>
                </div>
              </div>
            </div>

            <button
              type="button"
              className="rpg-btn rpg-btn-sm"
              onClick={logout}
              title="Đăng xuất để chọn tài khoản khác"
            >
              <RpgLogoutIcon size={15} />
              <span>Đổi tài khoản</span>
            </button>
          </div>

          <div className="rpg-starter-body">
            {/* Professor Oak Lab Note Ribbon */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '10px 13px',
                background: 'var(--rpg-card)',
                border: '1.5px solid var(--rpg-border)',
                borderLeft: '4px solid #22D3EE',
                borderRadius: 10,
                boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 4px 16px rgba(2, 6, 23, 0.45)',
              }}
            >
              <div
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '4px 9px',
                  borderRadius: 6,
                  background: 'linear-gradient(135deg, #0891B2, #0E7490)',
                  color: '#F8FAFC',
                  border: '1px solid rgba(34, 211, 238, 0.6)',
                  fontSize: 11,
                  fontWeight: 800,
                  letterSpacing: '0.03em',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                }}
              >
                <RpgUserIcon size={14} />
                <span>GS. OAK</span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: 12.5,
                  lineHeight: 1.48,
                  color: 'var(--rpg-ink)',
                  fontWeight: 500,
                }}
              >
                “Trên bàn là 3 quả Poké Ball chứa 3 Pokémon khởi đầu vùng Kanto. Hãy chọn người bạn
                đồng hành đầu tiên — mọi Pokémon đều có thể tiến hóa tối đa &amp; đấu công bằng ở
                Đấu Trường PvP Zero-P2W!”
              </p>
            </div>

            {/* 3 Tactile Starter Pedestals */}
            <div className="rpg-starter-grid">
              {STARTER_OPTIONS.map((opt) => {
                const sp = POKEMON_BY_ID[opt.speciesId];
                if (!sp) return null;
                const isSelected = selectedStarter === opt.key;

                const handleSelectKeyDown = (e: React.KeyboardEvent) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedStarter(opt.key);
                  }
                };

                return (
                  <div
                    key={opt.key}
                    role="button"
                    tabIndex={0}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedStarter(opt.key)}
                    onKeyDown={handleSelectKeyDown}
                    className={`rpg-starter-card ${opt.elementClass} ${isSelected ? 'selected' : ''}`}
                    style={{ textAlign: 'left', alignItems: 'stretch' }}
                  >
                    {/* Card Top Metadata: Poké Ball + Dex # & Official Circular TypeBadge */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                      }}
                    >
                      <span
                        className="rpg-pill"
                        style={{
                          background: isSelected ? 'var(--rpg-theme-soft)' : 'var(--rpg-paper-2)',
                          borderColor: isSelected ? 'var(--rpg-theme-primary)' : 'var(--rpg-border-soft)',
                          color: isSelected ? 'var(--rpg-ink-cobalt)' : 'var(--rpg-ink)',
                          padding: '2px 7px 2px 5px',
                        }}
                      >
                        <RpgBallIcon ballId={opt.ballId} size={14} />
                        <span>#{String(sp.id).padStart(3, '0')}</span>
                      </span>

                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        {sp.types.map((t) => (
                          <TypeBadge key={t} type={t} size="xs" />
                        ))}
                      </div>
                    </div>

                    {/* Specimen Pedestal Stage */}
                    <div
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        padding: '10px 8px 9px',
                        borderRadius: 9,
                        background: opt.pedestalBg,
                        border: `1.5px solid ${isSelected ? '#22D3EE' : opt.pedestalBorder}`,
                        boxShadow: 'inset 0 -3px 0 rgba(2, 6, 23, 0.35)',
                      }}
                    >
                      <PokemonThumb
                        speciesId={sp.id}
                        size={86}
                        spriteSize={96}
                        animate={isSelected}
                        showBadges={false}
                      />
                      <div
                        style={{
                          fontWeight: 800,
                          fontSize: 16,
                          marginTop: 2,
                          color: 'var(--rpg-ink)',
                          lineHeight: 1.2,
                        }}
                      >
                        {sp.display_name}
                      </div>
                      <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--rpg-ink-muted)', marginTop: 1 }}>
                        {sp.genus_en}
                      </div>
                    </div>

                    {/* Concise Tagline */}
                    <p
                      style={{
                        margin: 0,
                        fontSize: 12,
                        lineHeight: 1.42,
                        color: 'var(--rpg-ink-muted)',
                        minHeight: 34,
                      }}
                    >
                      {opt.tagline}
                    </p>

                    {/* 6 Color-Coded Base Stat Bars */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                      {STAT_ROWS.map((row) => {
                        const val = sp.base_stats[row.key];
                        const pct = Math.min(100, Math.round((val / 100) * 100));
                        return (
                          <div
                            key={row.key}
                            className="rpg-stat-bar-row"
                            style={{ gridTemplateColumns: '30px 26px minmax(0, 1fr)', gap: 6, fontSize: 11 }}
                          >
                            <span style={{ color: 'var(--rpg-ink-muted)', fontWeight: 800 }}>{row.label}</span>
                            <span style={{ textAlign: 'right', fontWeight: 800, color: 'var(--rpg-ink)' }}>
                              {val}
                            </span>
                            <div className="rpg-stat-bar-track" style={{ height: 8 }}>
                              <div
                                className="rpg-stat-bar-fill"
                                style={{ width: `${pct}%`, backgroundColor: row.color }}
                              />
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Ability & Selection Footer */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 6,
                        paddingTop: 6,
                        marginTop: 'auto',
                        borderTop: '1px dashed var(--rpg-border-soft)',
                        fontSize: 11,
                      }}
                    >
                      <span
                        style={{
                          color: 'var(--rpg-ink-muted)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                        title={sp.abilities
                          .map((a) => ABILITIES_BY_NAME[a.name]?.display_name ?? a.name)
                          .join(' / ')}
                      >
                        Đặc tính:{' '}
                        <strong style={{ color: 'var(--rpg-ink)' }}>
                          {sp.abilities
                            .map((a) => ABILITIES_BY_NAME[a.name]?.display_name ?? a.name)
                            .join(' / ')}
                        </strong>
                      </span>

                      {isSelected && (
                        <span
                          className="rpg-pill rpg-pill-forest"
                          style={{ padding: '1px 6px', fontSize: 10, flexShrink: 0 }}
                        >
                          <RpgCheckSealIcon size={11} /> Đã chọn
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {error && (
              <div className="rpg-auth-error" role="alert">
                <RpgShieldIcon size={16} style={{ marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            {/* Confirmation Strip */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 10,
                padding: '10px 13px',
                background: 'var(--rpg-paper-2)',
                border: '1.5px solid var(--rpg-border)',
                borderRadius: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                  fontSize: 13,
                  color: 'var(--rpg-ink)',
                }}
              >
                <RpgBallIcon ballId={activeStarter.ballId} size={20} />
                <span>
                  Đồng hành:{' '}
                  <strong style={{ color: activeStarter.accent }}>
                    {activeSpecies?.display_name ?? selectedStarter}
                  </strong>{' '}
                  <span style={{ color: 'var(--rpg-ink-muted)', fontSize: 12 }}>
                    (BST {activeSpecies?.base_stats.bst})
                  </span>
                </span>
              </div>

              <button
                type="button"
                className="rpg-btn rpg-btn-crimson"
                disabled={loading}
                onClick={() => void chooseStarter(selectedStarter)}
                style={{ minWidth: 220, fontSize: 14 }}
              >
                <RpgSparkleIcon size={16} />
                <span>{loading ? 'Đang trao Poké Ball...' : 'Bắt đầu hành trình!'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================================================
  // STAGE 1: TRAINER PASS — LOGIN / REGISTER / GUEST CROSS-SAVE
  // ==========================================================================
  return (
    <div
      className="rpg-auth-screen"
      style={{ ...RPG_AUTH_VARS, alignItems: 'flex-start' }}
    >
      <div className="rpg-auth-card" style={{ margin: 'auto' }}>
        {/* Matte Crimson Trainer Pass Header */}
        <div className="rpg-auth-header">
          <div className="rpg-header-emblem">
            <RpgBallIcon ballId="poke-ball" size={26} />
          </div>
          <div style={{ minWidth: 0, flex: 1 }}>
            <h1 className="rpg-header-title" style={{ fontSize: 16.5, whiteSpace: 'normal' }}>
              Hộ Chiếu Huấn Luyện Viên
            </h1>
            <div className="rpg-header-sub" style={{ display: 'block', whiteSpace: 'normal' }}>
              {offlineMode
                ? 'Pokémon Adventure • Chế Độ Offline (AI + Save Local)'
                : 'Pokémon Online Adventure • Cross-Save PC & Mobile'}
            </div>
          </div>
          {!isOfflineBuild && (
            <button
              type="button"
              className="rpg-btn rpg-btn-sm"
              disabled={loading}
              onClick={() => void setOfflineMode(!offlineMode)}
              title={offlineMode ? 'Chuyển sang chế độ Online Server' : 'Chơi Offline không cần Server'}
            >
              <span>{offlineMode ? 'Sang Online' : 'Chơi Offline'}</span>
            </button>
          )}
        </div>

        <div className="rpg-auth-body">
          {/* Compact Kanto Partner Stamp Strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-around',
              padding: '6px 8px',
              background: 'var(--rpg-paper-2)',
              border: '1px solid var(--rpg-border-soft)',
              borderRadius: 10,
              boxShadow: 'inset 0 2px 8px rgba(2, 6, 23, 0.4)',
            }}
            aria-hidden="true"
          >
            <PokemonThumb speciesId={1} size={46} spriteSize={64} animate showBadges={false} />
            <PokemonThumb speciesId={25} size={48} spriteSize={64} isShiny animate showBadges={false} />
            <PokemonThumb speciesId={4} size={46} spriteSize={64} animate showBadges={false} />
            <PokemonThumb speciesId={7} size={46} spriteSize={64} animate showBadges={false} />
          </div>

          {/* Quick Play Guest CTA (Prominent Gold Sci-Fi Rim) */}
          <div
            style={{
              padding: '11px 12px',
              background: 'rgba(245, 158, 11, 0.12)',
              border: '1.5px solid rgba(251, 191, 36, 0.45)',
              borderLeft: '4px solid #FBBF24',
              borderRadius: 10,
              boxShadow: 'inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 4px 14px rgba(2, 6, 23, 0.4)',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 6,
                fontSize: 12,
                fontWeight: 800,
                color: 'var(--rpg-ink-gold)',
              }}
            >
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                <RpgSparkleIcon size={15} />
                <span>Vào nhanh không cần mật khẩu</span>
              </span>
              <span className="rpg-pill rpg-pill-gold" style={{ fontSize: 10, padding: '1px 6px' }}>
                Cross-Save
              </span>
            </div>

            <input
              type="text"
              className="rpg-input"
              placeholder="Tên Huấn Luyện Viên (tùy chọn, VD: Ash Kanto)"
              aria-label="Tên Huấn Luyện Viên khách"
              value={guestName}
              onChange={(e) => setGuestName(e.target.value)}
              maxLength={24}
            />

            <button
              type="button"
              className="rpg-btn rpg-btn-gold rpg-btn-block"
              disabled={loading}
              onClick={() => void loginGuest(guestName)}
              style={{ fontSize: 14 }}
            >
              <RpgBallIcon ballId="poke-ball" size={17} />
              <span>{loading ? 'Đang kết nối...' : 'Chơi Ngay (Khách)'}</span>
            </button>
          </div>

          <div className="rpg-auth-divider">Hoặc tài khoản Huấn Luyện Viên</div>

          {/* Stitched Đăng nhập / Đăng ký Tabs */}
          <div className="rpg-auth-tabs" role="tablist" aria-label="Chế độ xác thực">
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'login'}
              className={`rpg-auth-tab ${authMode === 'login' ? 'active' : ''}`}
              onClick={() => {
                setAuthMode('login');
                clearError();
              }}
            >
              <RpgUserIcon size={16} />
              <span>Đăng nhập</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={authMode === 'register'}
              className={`rpg-auth-tab ${authMode === 'register' ? 'active' : ''}`}
              onClick={() => {
                setAuthMode('register');
                clearError();
              }}
            >
              <RpgJournalIcon size={16} />
              <span>Đăng ký</span>
            </button>
          </div>

          {/* Credentials Form */}
          <form
            onSubmit={handleAuthSubmit}
            style={{ display: 'flex', flexDirection: 'column', gap: 10 }}
          >
            <div className="rpg-auth-field">
              <label className="rpg-auth-label" htmlFor="rpg-auth-username">
                Tên đăng nhập
              </label>
              <input
                id="rpg-auth-username"
                type="text"
                className="rpg-input"
                placeholder="trainer_red"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                autoComplete="username"
              />
            </div>

            {authMode === 'register' && (
              <div className="rpg-auth-field">
                <label className="rpg-auth-label" htmlFor="rpg-auth-displayname">
                  Tên hiển thị trong game
                </label>
                <input
                  id="rpg-auth-displayname"
                  type="text"
                  className="rpg-input"
                  placeholder="Red Kanto"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={24}
                />
              </div>
            )}

            <div className="rpg-auth-field">
              <label className="rpg-auth-label" htmlFor="rpg-auth-password">
                Mật khẩu
              </label>
              <input
                id="rpg-auth-password"
                type="password"
                className="rpg-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
              />
            </div>

            {error && (
              <div className="rpg-auth-error" role="alert">
                <RpgShieldIcon size={16} style={{ marginTop: 1 }} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="rpg-btn rpg-btn-crimson rpg-btn-block"
              disabled={loading}
              style={{ marginTop: 2, fontSize: 13.5 }}
            >
              {authMode === 'login' ? <RpgUserIcon size={16} /> : <RpgJournalIcon size={16} />}
              <span>
                {loading
                  ? 'Đang xử lý...'
                  : authMode === 'login'
                    ? 'Đăng nhập & Đồng bộ'
                    : 'Tạo tài khoản mới'}
              </span>
            </button>
          </form>

          {/* Compact Official World & Fairplay Seals */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 6,
              paddingTop: 8,
              borderTop: '1px dashed #CBB999',
            }}
          >
            <span className="rpg-pill rpg-pill-crimson" style={{ fontSize: 10.5 }}>
              <RpgPokedexIcon size={12} /> 181 Kanto • 1.025 Quốc Gia
            </span>
            <span className="rpg-pill rpg-pill-forest" style={{ fontSize: 10.5 }}>
              <RpgShieldIcon size={12} /> Zero-P2W PvP
            </span>
            <span className="rpg-pill rpg-pill-cobalt" style={{ fontSize: 10.5 }}>
              <RpgOnlineIcon size={12} /> 29 Khu vực MMO
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
