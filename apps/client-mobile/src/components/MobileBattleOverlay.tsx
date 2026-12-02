import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MOVES_BY_NAME,
  POKEBALLS_LIST,
  POKEMON_BY_ID,
  SHOP_CATALOG,
  TYPE_CHART,
  ZONES_BY_ID,
  getTypeEffectiveness,
  type MoveDef,
  type PokemonType,
  type PrimaryStatus,
} from '@pokemon/game-data';
import {
  PixelBattleRenderer,
  type PixelAssetManager,
} from '@pokemon/pixel-engine';
import { resolveZoneOrInteriorDef } from '@pokemon/shared';
import {
  EffectivenessBadge,
  PokemonThumb,
  RpgBagIcon,
  RpgBallIcon,
  RpgCloseIcon,
  RpgPotionIcon,
  RpgRaidIcon,
  RpgRunIcon,
  RpgShieldIcon,
  RpgSparkleIcon,
  RpgSwapIcon,
  RpgSwordIcon,
  RpgTrophyIcon,
  TypeBadge,
  VsBossSplashBanner,
  pixelSfx,
  subscribeAssetReady,
  useGameStore,
} from '@pokemon/ui-pixel-kit';
import {
  hapticAction,
  hapticCelebrate,
  hapticError,
  hapticTap,
} from '../utils/haptics';

export interface MobileBattleOverlayProps {
  assets: PixelAssetManager;
}

type BattleTab = 'moves' | 'balls' | 'party' | 'bag';

const MODE_LABELS: Record<string, { label: string; bg: string; text: string }> = {
  WILD: { label: 'HOANG DÃ', bg: '#2C6B4E', text: '#FFFDF7' },
  TRAINER: { label: 'HLV', bg: '#2364AA', text: '#FFFDF7' },
  GYM: { label: 'GYM LEADER', bg: '#D99B26', text: '#2A211C' },
  ELITE_FOUR: { label: 'TỨ ĐẠI', bg: '#6E2C47', text: '#FFFDF7' },
  LEGENDARY: { label: 'HUYỀN THOẠI', bg: '#B8252A', text: '#FFFDF7' },
  PVP_RANKED: { label: 'PVP RANKED', bg: '#264063', text: '#FFFDF7' },
  PVP_DRAFT: { label: 'PVP DRAFT', bg: '#2364AA', text: '#FFFDF7' },
  PVP_CUSTOM: { label: 'PVP TỰ DO', bg: '#7E22CE', text: '#FFFDF7' },
  RAID_4P: { label: 'CO-OP RAID 4P', bg: '#B8252A', text: '#FFFDF7' },
  BATTLE_TOWER: { label: 'THÁP CHIẾN ĐẤU', bg: '#9C5A0E', text: '#FFFDF7' },
};

const WEATHER_LABELS: Record<string, string> = {
  clear: 'Quang',
  sun: 'Nắng gắt',
  rain: 'Mưa',
  sandstorm: 'Bão cát',
  snow: 'Tuyết',
  heavy_fog: 'Sương mù',
};

const STATUS_LABELS: Record<PrimaryStatus, { text: string; bg: string }> = {
  none: { text: '', bg: 'transparent' },
  burn: { text: 'BRN', bg: '#C23B3B' },
  paralysis: { text: 'PAR', bg: '#B87E14' },
  poison: { text: 'PSN', bg: '#6E2C47' },
  bad_poison: { text: 'TOX', bg: '#4A1A2E' },
  sleep: { text: 'SLP', bg: '#5C4D40' },
  freeze: { text: 'FRZ', bg: '#2364AA' },
};

const RAID_QUICK_MESSAGES: readonly string[] = [
  'Phá khiên!',
  'Dùng khắc hệ!',
  'Hồi máu!',
  'Bật Mega ngay!',
];

function getLogInkColor(kind: string): string {
  switch (kind) {
    case 'super':
      return 'var(--rpg-ink-gold)';
    case 'damage':
      return 'var(--rpg-ink-crimson)';
    case 'heal':
      return 'var(--rpg-ink-emerald)';
    case 'catch':
    case 'system':
      return 'var(--rpg-ink-cobalt)';
    case 'status':
      return 'var(--rpg-ink-crimson)';
    case 'resist':
    case 'immune':
      return 'var(--rpg-ink-muted)';
    default:
      return 'var(--rpg-ink)';
  }
}

export const MobileBattleOverlay: React.FC<MobileBattleOverlayProps> = ({ assets }) => {
  const activeBattle = useGameStore((s) => s.activeBattle);
  const profile = useGameStore((s) => s.profile);
  const worldClock = useGameStore((s) => s.worldClock);
  const batterySaver = useGameStore((s) => s.batterySaver);
  const battleSpriteScale = useGameStore((s) => s.battleSpriteScale);
  const toggleBattleSpriteScale = useGameStore((s) => s.toggleBattleSpriteScale);
  const battleSpeed = useGameStore((s) => s.battleSpeed);
  const setBattleSpeed = useGameStore((s) => s.setBattleSpeed);
  const sendBattleAction = useGameStore((s) => s.sendBattleAction);
  const closeBattle = useGameStore((s) => s.closeBattle);
  const sendChat = useGameStore((s) => s.sendChat);
  const pushToast = useGameStore((s) => s.pushToast);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<PixelBattleRenderer | null>(null);
  const prevBattleIdRef = useRef<string | null>(null);
  const prevLogLenRef = useRef<number>(0);
  const prevShieldsRef = useRef<number | null>(null);
  const longPressTimerRef = useRef<number | null>(null);

  const [tab, setTab] = useState<BattleTab>('moves');
  const [megaArmed, setMegaArmed] = useState(false);
  const [zMoveArmed, setZMoveArmed] = useState(false);
  const [dynamaxArmed, setDynamaxArmed] = useState(false);
  const [teraArmed, setTeraArmed] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showFullLog, setShowFullLog] = useState(false);
  const [inspectMove, setInspectMove] = useState<{
    move: MoveDef;
    eff: number;
    stab: boolean;
    pp: number;
    maxPp: number;
  } | null>(null);

  const zoneBiome = useMemo(() => {
    const z = profile ? resolveZoneOrInteriorDef(profile.zone_id) : undefined;
    return z?.biome ?? 'route';
  }, [profile]);

  // Mount PixelBattleRenderer
  useEffect(() => {
    if (!activeBattle) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new PixelBattleRenderer({
      assets,
      biome: zoneBiome,
      timePeriod: worldClock?.period ?? 'DAY_10_18',
      targetFps: batterySaver ? 30 : 60,
      lowPowerMode: batterySaver,
      showHud: true,
      playerScaleMode: battleSpriteScale,
    });
    rendererRef.current = renderer;
    renderer.attach(canvas);
    renderer.setSnapshot(activeBattle);
    renderer.start();

    const unsubAssets = subscribeAssetReady(() => {
      renderer.setAssets(assets);
    });

    return () => {
      unsubAssets();
      renderer.stop();
      rendererRef.current = null;
    };
    // Recreate only when battle_id mounts/unmounts
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeBattle?.battle_id, assets]);

  // Sync biome, battery saver, battle sprite scale & battle speed dynamically
  useEffect(() => {
    const r = rendererRef.current;
    if (!r) return;
    r.setBiome(zoneBiome);
    r.setLowPowerMode(batterySaver);
    r.setTargetFps(batterySaver ? 30 : 60);
    r.setPlayerScaleMode(battleSpriteScale);
    r.setBattleSpeed(battleSpeed);
  }, [zoneBiome, batterySaver, battleSpriteScale, battleSpeed]);

  // Play Battle BGM & Opponent Cry
  useEffect(() => {
    if (!activeBattle) return;
    const isBoss =
      activeBattle.mode === 'GYM' ||
      activeBattle.mode === 'ELITE_FOUR' ||
      activeBattle.mode === 'LEGENDARY' ||
      activeBattle.mode === 'RAID_4P' ||
      activeBattle.mode === 'PVP_RANKED';
    if (activeBattle.status === 'VICTORY' || activeBattle.status === 'CAUGHT') {
      pixelSfx.playBgm('victory');
    } else if (activeBattle.status === 'ACTIVE') {
      pixelSfx.playBgm(isBoss ? 'battle_boss' : 'battle_wild');
    }
  }, [activeBattle?.battle_id, activeBattle?.status, activeBattle?.mode]);

  // Feed snapshots & trigger Haptics on Shiny / Catch / Crit / Super Effective / Shield Break
  useEffect(() => {
    if (!activeBattle) {
      prevBattleIdRef.current = null;
      prevLogLenRef.current = 0;
      prevShieldsRef.current = null;
      return;
    }

    rendererRef.current?.setSnapshot(activeBattle);
    setBusy(false);

    const isNew = prevBattleIdRef.current !== activeBattle.battle_id;
    if (isNew) {
      prevBattleIdRef.current = activeBattle.battle_id;
      prevLogLenRef.current = activeBattle.logs.length;
      prevShieldsRef.current = activeBattle.opponent_active.shield_bars ?? null;
      setTab('moves');
      setMegaArmed(false);
      setInspectMove(null);
      setShowFullLog(false);
      if (activeBattle.opponent_active.is_shiny) {
        hapticCelebrate();
      } else {
        hapticAction();
      }
      const oppSp = POKEMON_BY_ID[activeBattle.opponent_active.species_id];
      pixelSfx.playPokemonCry(
        activeBattle.opponent_active.species_id,
        activeBattle.opponent_active.types[0],
        oppSp?.base_stats.spe ?? 65,
      );
      return;
    }

    // Auto-switch to Party tab if active Pokémon fainted while battle continues
    if (activeBattle.status === 'ACTIVE' && activeBattle.player_active.current_hp <= 0) {
      setTab('party');
    }

    if (activeBattle.mega_used) {
      setMegaArmed(false);
    }

    const newShields = activeBattle.opponent_active.shield_bars ?? null;
    const shieldBroke =
      prevShieldsRef.current !== null &&
      newShields !== null &&
      newShields < prevShieldsRef.current;
    const newLogs = activeBattle.logs.slice(prevLogLenRef.current);
    const hitHighlight = newLogs.some(
      (l) =>
        l.kind === 'super' ||
        l.text.toLowerCase().includes('chí mạng') ||
        l.text.toLowerCase().includes('critical'),
    );

    if (
      activeBattle.status === 'CAUGHT' ||
      activeBattle.status === 'VICTORY' ||
      shieldBroke ||
      hitHighlight
    ) {
      hapticCelebrate();
    }

    prevLogLenRef.current = activeBattle.logs.length;
    prevShieldsRef.current = newShields;
  }, [activeBattle]);

  const ownedBalls = useMemo(() => {
    const inv = profile?.inventory ?? {};
    return POKEBALLS_LIST.map((b) => ({ ball: b, qty: inv[b.id] ?? 0 })).filter(
      (x) => x.qty > 0,
    );
  }, [profile?.inventory]);

  const ownedMedicines = useMemo(() => {
    const inv = profile?.inventory ?? {};
    return SHOP_CATALOG.filter((item) => item.category === 'medicine')
      .map((item) => ({ item, qty: inv[item.item_id] ?? 0 }))
      .filter((x) => x.qty > 0);
  }, [profile?.inventory]);

  if (!activeBattle) return null;

  const isEnded = activeBattle.status !== 'ACTIVE';
  const playerActive = activeBattle.player_active;
  const oppActive = activeBattle.opponent_active;
  const moves = playerActive.moves ?? [];
  const latestTwoLogs = activeBattle.logs.slice(-2);
  const modeMeta = MODE_LABELS[activeBattle.mode] ?? {
    label: activeBattle.mode,
    bg: '#2364AA',
    text: '#FFFDF7',
  };

  const runAction = async (action: Parameters<typeof sendBattleAction>[0]) => {
    if (busy || isEnded) return;
    setBusy(true);
    setInspectMove(null);
    await sendBattleAction(action);
  };

  const handleUseMove = (idx: number) => {
    if (busy || isEnded) return;
    if (megaArmed) {
      hapticCelebrate();
    } else {
      hapticAction();
    }
    const useMega = megaArmed && activeBattle.can_mega && !activeBattle.mega_used;
    const useZ = zMoveArmed && Boolean(activeBattle.can_z_move) && !activeBattle.z_move_used;
    const useDmax = dynamaxArmed && Boolean(activeBattle.can_dynamax) && !activeBattle.dynamax_used;
    const useTera = teraArmed && Boolean(activeBattle.can_tera) && !activeBattle.tera_used;
    setMegaArmed(false);
    setZMoveArmed(false);
    setDynamaxArmed(false);
    setTeraArmed(false);
    void runAction({
      type: 'MOVE',
      move_index: idx,
      ...(useMega ? { mega_evolve: true } : {}),
      ...(useZ ? { z_move: true } : {}),
      ...(useDmax ? { dynamax: true } : {}),
      ...(useTera ? { terastallize: true } : {}),
    });
  };

  const handleRaidCallout = (msg: string) => {
    hapticTap();
    sendChat('raid', msg);
    pushToast('info', `[Raid] ${msg}`);
  };

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  return (
    <div className="mob-battle-root" role="dialog" aria-label="Trận chiến Pokémon">
      {/* TOP / LEFT HALF: Dark Walnut Console Bezel + HD-Pixel Arena + Parchment Log Strip */}
      <div className="mob-battle-arena-col">
        <div className="mob-battle-topbar">
          <div style={{ display: 'flex', alignItems: 'center', gap: 5, minWidth: 0, overflow: 'hidden' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                padding: '2px 7px',
                borderRadius: 5,
                background: modeMeta.bg,
                color: modeMeta.text,
                fontSize: 10,
                fontWeight: 800,
                flexShrink: 0,
              }}
            >
              {modeMeta.label}
            </span>
            <span
              style={{
                fontSize: 10.5,
                fontWeight: 800,
                color: '#E8DAC0',
                fontVariantNumeric: 'tabular-nums',
                flexShrink: 0,
              }}
            >
              Lượt {activeBattle.turn}
            </span>
            {activeBattle.weather !== 'clear' && (
              <span className="rpg-pill rpg-pill-cobalt" style={{ fontSize: 9.5, padding: '1px 6px' }}>
                {WEATHER_LABELS[activeBattle.weather] ?? activeBattle.weather}
              </span>
            )}
            {activeBattle.pvp_firewall_active && (
              <span className="rpg-pill rpg-pill-forest" style={{ fontSize: 9.5, padding: '1px 6px' }}>
                <RpgShieldIcon size={11} /> Zero-P2W
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
            <button
              type="button"
              className="rpg-pill"
              onClick={() => {
                hapticTap();
                setBattleSpeed(battleSpeed === 1 ? 2 : battleSpeed === 2 ? 'skip' : 1);
              }}
              title="Đổi tốc độ hiệu ứng: 1× → 2× → Skip"
              style={{
                cursor: 'pointer',
                fontSize: 9.5,
                padding: '1px 6px',
                background: battleSpeed !== 1 ? '#0E7490' : '#3F332C',
                color: '#FAF4E4',
                borderColor: battleSpeed !== 1 ? '#22D3EE' : '#5B4B40',
              }}
            >
              {battleSpeed === 1 ? '1×' : battleSpeed === 2 ? '2×' : 'Skip'}
            </button>

            <button
              type="button"
              className="rpg-pill"
              onClick={() => {
                hapticTap();
                toggleBattleSpriteScale();
              }}
              title="Chuyển tỷ lệ kích thước phe mình: 1:1 Bằng nhau (Mặc định) / 1.18× Phối cảnh"
              style={{
                cursor: 'pointer',
                fontSize: 9.5,
                padding: '1px 6px',
                background: battleSpriteScale === 'perspective' ? '#2364AA' : '#3F332C',
                color: '#FAF4E4',
                borderColor: battleSpriteScale === 'perspective' ? '#7DD3FC' : '#5B4B40',
              }}
            >
              {battleSpriteScale === 'equal' ? '1:1' : '1.18×'}
            </button>
            {activeBattle.mode === 'RAID_4P' &&
              (oppActive.max_shield_bars ?? 0) > 0 && (
                <span className="rpg-pill rpg-pill-gold" style={{ fontSize: 9.5, padding: '1px 6px' }}>
                  <RpgRaidIcon size={11} /> {oppActive.shield_bars ?? 0}/
                  {oppActive.max_shield_bars}
                </span>
              )}
            {oppActive.is_shiny && (
              <span className="rpg-pill rpg-pill-gold" style={{ fontSize: 9.5, padding: '1px 5px' }}>
                <RpgSparkleIcon size={10} /> SHINY
              </span>
            )}
            {oppActive.is_alpha && (
              <span className="rpg-pill rpg-pill-crimson" style={{ fontSize: 9.5, padding: '1px 5px' }}>
                ALPHA
              </span>
            )}
          </div>
        </div>

        {/* Crisp 960x540 PixelBattleRenderer Canvas */}
        <div className="mob-battle-canvas-box">
          <canvas
            ref={canvasRef}
            className={`mob-battle-canvas ${assets.isPixelCrisp ? 'pixelated' : ''}`}
            aria-label="Sân đấu Pokémon HD-Pixel"
          />
          <div key={activeBattle.battle_id} className="mob-battle-enter-flash" aria-hidden="true" />
          <VsBossSplashBanner
            battleId={activeBattle.battle_id}
            mode={activeBattle.mode}
            opponentName={activeBattle.opponent_name}
            opponentTitle={activeBattle.opponent_title}
            skip={battleSpeed === 'skip'}
            assets={assets}
          />
        </div>

        {/* Concise 2-Line Latest Parchment Battle Log (Tap to toggle full history) */}
        <div
          className="mob-battle-log-strip"
          role="button"
          tabIndex={0}
          onClick={() => {
            hapticTap();
            setShowFullLog((v) => !v);
          }}
        >
          {latestTwoLogs.length === 0 ? (
            <div className="mob-battle-log-line" style={{ color: '#94A3B8' }}>
              Trận chiến với <strong>{activeBattle.opponent_name}</strong> bắt đầu!
            </div>
          ) : (
            latestTwoLogs.map((entry, i) => (
              <div
                key={`${entry.turn}_${activeBattle.logs.length - latestTwoLogs.length + i}`}
                className="mob-battle-log-line"
                style={{
                  color: getLogInkColor(entry.kind),
                  fontWeight: i === latestTwoLogs.length - 1 ? 800 : 500,
                }}
              >
                <span style={{ color: '#7A6856', marginRight: 5, fontWeight: 800 }}>
                  [L{entry.turn}]
                </span>
                {entry.text}
              </div>
            ))
          )}
        </div>

        {showFullLog && (
          <div
            className="rpg-scroll"
            style={{
              maxHeight: 105,
              padding: '6px 10px',
              background: 'var(--rpg-paper-2)',
              borderTop: '1px solid var(--rpg-border-soft)',
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
            }}
          >
            {activeBattle.logs.slice(-12).map((entry, i) => (
              <div key={i} style={{ fontSize: 11, color: getLogInkColor(entry.kind) }}>
                <span style={{ color: 'var(--rpg-ink-muted)', marginRight: 4, fontWeight: 700 }}>
                  [L{entry.turn}]
                </span>
                {entry.text}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* BOTTOM / RIGHT HALF: Parchment Thumb-Zone Command Deck */}
      <div className="mob-battle-deck-col">
        {/* Raid 4P 1-Tap Quick Callouts Bar */}
        {activeBattle.mode === 'RAID_4P' && !isEnded && (
          <div className="mob-raid-callouts" aria-label="Tin nhắn nhanh Raid 4P">
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 4,
                fontSize: 10,
                fontWeight: 800,
                color: '#FFF7DF',
                whiteSpace: 'nowrap',
              }}
            >
              <RpgRaidIcon size={13} /> RAID:
            </span>
            {RAID_QUICK_MESSAGES.map((msg) => (
              <button
                key={msg}
                type="button"
                className="rpg-btn rpg-btn-xs"
                style={{ whiteSpace: 'nowrap', minHeight: 28 }}
                onClick={() => handleRaidCallout(msg)}
              >
                {msg}
              </button>
            ))}
          </div>
        )}

        {/* Battle Finished Summary vs Active 4-Tab Thumb Deck */}
        {isEnded ? (
          <div
            className="mob-battle-panel"
            style={{ justifyContent: 'center', alignItems: 'center', textAlign: 'center', padding: 12 }}
          >
            <div
              style={{
                width: '100%',
                maxWidth: 400,
                padding: 14,
                background: 'var(--rpg-paper)',
                color: 'var(--rpg-ink)',
                border: '2px solid var(--rpg-border)',
                borderRadius: 12,
                boxShadow: '0 14px 36px rgba(2, 6, 23, 0.35)',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {activeBattle.status === 'CAUGHT' ? (
                  <RpgBallIcon size={24} />
                ) : activeBattle.status === 'ESCAPED' ? (
                  <RpgRunIcon size={22} />
                ) : (
                  <RpgTrophyIcon size={24} />
                )}
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--rpg-ink)' }}>
                  {activeBattle.status === 'VICTORY' && 'CHIẾN THẮNG!'}
                  {activeBattle.status === 'CAUGHT' && 'BẮT POKÉMON THÀNH CÔNG!'}
                  {activeBattle.status === 'DEFEAT' && 'ĐỘI HÌNH ĐÃ KIỆT SỨC'}
                  {activeBattle.status === 'ESCAPED' && 'ĐÃ RÚT LUI AN TOÀN'}
                </h3>
              </div>

              {activeBattle.rewards_summary && (
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 6 }}>
                  {activeBattle.rewards_summary.pokedollars ? (
                    <span className="rpg-pill rpg-pill-gold">
                      +{activeBattle.rewards_summary.pokedollars.toLocaleString('vi-VN')} ₽
                    </span>
                  ) : null}
                  {activeBattle.rewards_summary.bp ? (
                    <span className="rpg-pill rpg-pill-cobalt">
                      +{activeBattle.rewards_summary.bp.toLocaleString('vi-VN')} BP
                    </span>
                  ) : null}
                  {activeBattle.rewards_summary.raid_emblems ? (
                    <span className="rpg-pill rpg-pill-crimson">
                      +{activeBattle.rewards_summary.raid_emblems} Ấn Raid
                    </span>
                  ) : null}
                  {activeBattle.rewards_summary.exp_gained ? (
                    <span className="rpg-pill rpg-pill-forest">
                      +{activeBattle.rewards_summary.exp_gained} EXP
                    </span>
                  ) : null}
                  {activeBattle.rewards_summary.badge ? (
                    <span className="rpg-pill rpg-pill-gold">
                      Huy hiệu: {activeBattle.rewards_summary.badge}
                    </span>
                  ) : null}
                  {activeBattle.rewards_summary.tm_unlocked ? (
                    <span className="rpg-pill rpg-pill-cobalt">
                      Mở khóa {activeBattle.rewards_summary.tm_unlocked}
                    </span>
                  ) : null}
                  {activeBattle.rewards_summary.caught_species_id ? (
                    <span className="rpg-pill rpg-pill-forest">
                      Đã bắt{' '}
                      {POKEMON_BY_ID[activeBattle.rewards_summary.caught_species_id]
                        ?.display_name ?? `#${activeBattle.rewards_summary.caught_species_id}`}
                    </span>
                  ) : null}
                </div>
              )}

              <button
                type="button"
                className="rpg-btn rpg-btn-gold rpg-btn-block"
                style={{ minHeight: 44, fontSize: 14 }}
                onClick={() => {
                  hapticTap();
                  closeBattle();
                }}
              >
                Tiếp tục phiêu lưu
              </button>
            </div>
          </div>
        ) : (
          <>
            {/* 4 Quick-Touch Parchment Folder Tabs */}
            <div className="mob-battle-tabs" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'moves'}
                className={`mob-battle-tab-btn ${tab === 'moves' ? 'mob-battle-tab-btn-active' : ''}`}
                onClick={() => {
                  hapticTap();
                  setTab('moves');
                }}
              >
                <RpgSwordIcon size={14} /> <span>Chiêu</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'balls'}
                className={`mob-battle-tab-btn ${tab === 'balls' ? 'mob-battle-tab-btn-active' : ''}`}
                onClick={() => {
                  hapticTap();
                  setTab('balls');
                }}
              >
                <RpgBallIcon size={14} /> <span>Bắt bóng</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'party'}
                className={`mob-battle-tab-btn ${tab === 'party' ? 'mob-battle-tab-btn-active' : ''}`}
                onClick={() => {
                  hapticTap();
                  setTab('party');
                }}
              >
                <RpgSwapIcon size={14} /> <span>Đổi thú</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'bag'}
                className={`mob-battle-tab-btn ${tab === 'bag' ? 'mob-battle-tab-btn-active' : ''}`}
                onClick={() => {
                  hapticTap();
                  setTab('bag');
                }}
              >
                <RpgBagIcon size={14} /> <span>Túi đồ</span>
              </button>
            </div>

            {/* Active Tab Body */}
            <div className="mob-battle-panel rpg-scroll">
              {/* TAB 1: MOVES (2x2 Parchment Type-Accented Move Cards + Mega + Run) */}
              {tab === 'moves' && (
                <>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 6,
                      flexWrap: 'wrap',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                      <span style={{ fontSize: 10.5, color: '#94A3B8', fontWeight: 800 }}>
                        Hệ địch:
                      </span>
                      {oppActive.types.map((t) => (
                        <TypeBadge key={t} type={t} size="xs" />
                      ))}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                      {activeBattle.can_mega && !activeBattle.mega_used && (
                        <button
                          type="button"
                          className={`rpg-btn rpg-btn-xs ${megaArmed ? 'rpg-btn-gold' : 'rpg-btn-plum'}`}
                          style={{ minHeight: 30 }}
                          onClick={() => {
                            hapticCelebrate();
                            setMegaArmed((v) => !v);
                            setZMoveArmed(false);
                            setDynamaxArmed(false);
                          }}
                        >
                          <RpgSparkleIcon size={13} />
                          {megaArmed ? 'MEGA!' : 'Mega'}
                        </button>
                      )}

                      {activeBattle.can_z_move && !activeBattle.z_move_used && (
                        <button
                          type="button"
                          className={`rpg-btn rpg-btn-xs ${zMoveArmed ? 'rpg-btn-gold' : 'rpg-btn-plum'}`}
                          style={{ minHeight: 30 }}
                          onClick={() => {
                            hapticCelebrate();
                            setZMoveArmed((v) => !v);
                            setMegaArmed(false);
                            setDynamaxArmed(false);
                          }}
                        >
                          <RpgSparkleIcon size={13} />
                          {zMoveArmed ? 'Z!' : 'Z-Move'}
                        </button>
                      )}

                      {activeBattle.can_dynamax && !activeBattle.dynamax_used && (
                        <button
                          type="button"
                          className={`rpg-btn rpg-btn-xs ${dynamaxArmed ? 'rpg-btn-crimson' : 'rpg-btn-plum'}`}
                          style={{ minHeight: 30 }}
                          onClick={() => {
                            hapticCelebrate();
                            setDynamaxArmed((v) => !v);
                            setMegaArmed(false);
                            setZMoveArmed(false);
                          }}
                        >
                          <RpgSparkleIcon size={13} />
                          {dynamaxArmed ? 'DMAX!' : 'Dmax'}
                        </button>
                      )}

                      {activeBattle.can_tera && !activeBattle.tera_used && (
                        <button
                          type="button"
                          className={`rpg-btn rpg-btn-xs ${teraArmed ? 'rpg-btn-cobalt' : 'rpg-btn-plum'}`}
                          style={{ minHeight: 30 }}
                          onClick={() => {
                            hapticCelebrate();
                            setTeraArmed((v) => !v);
                          }}
                        >
                          <RpgSparkleIcon size={13} />
                          {teraArmed ? 'TERA!' : 'Tera'}
                        </button>
                      )}

                      {activeBattle.can_run && (
                        <button
                          type="button"
                          className="rpg-btn rpg-btn-crimson rpg-btn-xs"
                          style={{ minHeight: 30 }}
                          disabled={busy}
                          onClick={() => {
                            hapticTap();
                            void runAction({ type: 'RUN' });
                          }}
                        >
                          <RpgRunIcon size={13} /> Chạy
                        </button>
                      )}
                    </div>
                  </div>

                  {/* 2x2 Parchment Move Cards with Circular Type SVG Icons */}
                  <div className="mob-moves-grid">
                    {moves.map((slot, idx) => {
                      const def = MOVES_BY_NAME[slot.move_name];
                      const moveType: PokemonType = def?.type ?? 'normal';
                      const typeInfo = TYPE_CHART.types[moveType];
                      const accentColor = typeInfo?.color ?? '#6A5A4D';
                      const isStatus = def?.category === 'status';
                      const eff = isStatus
                        ? 1
                        : getTypeEffectiveness(moveType, oppActive.types);
                      const isStab =
                        !isStatus && playerActive.types.includes(moveType);
                      const disabled = busy || slot.pp <= 0 || playerActive.current_hp <= 0;

                      return (
                        <div key={`${slot.move_name}_${idx}`} className="mob-move-slot">
                          <button
                            type="button"
                            className="mob-move-card"
                            disabled={disabled}
                            style={{
                              borderTopColor: accentColor,
                              borderLeftColor: accentColor,
                            }}
                            onClick={() => handleUseMove(idx)}
                            onPointerDown={() => {
                              if (!def) return;
                              clearLongPress();
                              longPressTimerRef.current = window.setTimeout(() => {
                                hapticTap();
                                setInspectMove({
                                  move: def,
                                  eff,
                                  stab: isStab,
                                  pp: slot.pp,
                                  maxPp: slot.max_pp,
                                });
                              }, 450);
                            }}
                            onPointerUp={clearLongPress}
                            onPointerCancel={clearLongPress}
                            onPointerLeave={clearLongPress}
                          >
                            {/* Top Row: Move Name + Corner Effectiveness / STAB Stamps */}
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'flex-start',
                                justifyContent: 'space-between',
                                gap: 3,
                                width: '100%',
                              }}
                            >
                              <span
                                style={{
                                  fontWeight: 800,
                                  fontSize: 12.5,
                                  lineHeight: 1.15,
                                  color: 'var(--rpg-ink, #F1F5F9)',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                  display: '-webkit-box',
                                  WebkitLineClamp: 2,
                                  WebkitBoxOrient: 'vertical',
                                }}
                              >
                                {def?.name_vi ?? def?.display_name ?? slot.move_name}
                              </span>

                              <div
                                style={{
                                  display: 'flex',
                                  flexDirection: 'column',
                                  alignItems: 'flex-end',
                                  gap: 2,
                                  flexShrink: 0,
                                }}
                              >
                                {!isStatus && eff !== 1 && (
                                  <EffectivenessBadge effectiveness={eff} compact />
                                )}
                                {isStab && (
                                  <span
                                    style={{
                                      fontSize: 8.5,
                                      fontWeight: 800,
                                      padding: '1px 4px',
                                      borderRadius: 4,
                                      background: 'rgba(245, 158, 11, 0.16)',
                                      color: 'var(--rpg-ink-gold)',
                                      border: '1px solid rgba(217, 155, 38, 0.45)',
                                    }}
                                  >
                                    STAB
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Bottom Row: Official Circular TypeBadge + Power + PP */}
                            <div
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                gap: 3,
                                paddingRight: 24,
                              }}
                            >
                              <div style={{ display: 'flex', alignItems: 'center', gap: 3, minWidth: 0 }}>
                                <TypeBadge type={moveType} size="xs" />
                                <span
                                  style={{
                                    fontSize: 9.5,
                                    fontWeight: 800,
                                    color: 'var(--rpg-ink-muted)',
                                    fontVariantNumeric: 'tabular-nums',
                                  }}
                                >
                                  {def?.power ? `${def.power}` : 'TT'}
                                </span>
                              </div>
                              <span
                                style={{
                                  fontSize: 10,
                                  fontWeight: 800,
                                  color: slot.pp <= 3 ? 'var(--rpg-ink-crimson)' : 'var(--rpg-ink-muted)',
                                  fontVariantNumeric: 'tabular-nums',
                                  flexShrink: 0,
                                }}
                              >
                                {slot.pp}/{slot.max_pp}
                              </span>
                            </div>
                          </button>

                          {/* Dedicated (i) Info Button */}
                          {def && (
                            <button
                              type="button"
                              className="mob-move-info-btn"
                              aria-label={`Xem chi tiết chiêu ${def.display_name}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                hapticTap();
                                setInspectMove({
                                  move: def,
                                  eff,
                                  stab: isStab,
                                  pp: slot.pp,
                                  maxPp: slot.max_pp,
                                });
                              }}
                            >
                              i
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Archival Move Detail Inspector Card */}
                  {inspectMove && (
                    <div
                      style={{
                        padding: 10,
                        background: 'var(--rpg-paper)',
                        border: '1.5px solid var(--rpg-border-soft)',
                        borderLeft: '4px solid #D99B26',
                        borderRadius: 10,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 5, flexWrap: 'wrap' }}>
                          <strong style={{ fontSize: 13, color: 'var(--rpg-ink)' }}>
                            {inspectMove.move.name_vi ?? inspectMove.move.display_name}
                          </strong>
                          <TypeBadge type={inspectMove.move.type} size="xs" />
                          {inspectMove.stab && (
                            <span className="rpg-pill rpg-pill-gold" style={{ fontSize: 9.5 }}>
                              STAB ×1.5
                            </span>
                          )}
                          {inspectMove.move.category !== 'status' && inspectMove.eff !== 1 && (
                            <EffectivenessBadge effectiveness={inspectMove.eff} />
                          )}
                        </div>
                        <button
                          type="button"
                          className="rpg-close-btn"
                          style={{ width: 26, height: 26 }}
                          onClick={() => setInspectMove(null)}
                          aria-label="Đóng chi tiết chiêu"
                        >
                          <RpgCloseIcon size={12} />
                        </button>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: 9,
                          fontSize: 11,
                          color: 'var(--rpg-ink-muted)',
                          fontVariantNumeric: 'tabular-nums',
                        }}
                      >
                        <span>
                          Loại:{' '}
                          <strong style={{ color: 'var(--rpg-ink)' }}>
                            {inspectMove.move.category === 'physical'
                              ? 'Vật lý'
                              : inspectMove.move.category === 'special'
                                ? 'Đặc biệt'
                                : 'Trạng thái'}
                          </strong>
                        </span>
                        <span>
                          Sức mạnh: <strong style={{ color: 'var(--rpg-ink)' }}>{inspectMove.move.power ?? '—'}</strong>
                        </span>
                        <span>
                          Chính xác:{' '}
                          <strong style={{ color: 'var(--rpg-ink)' }}>
                            {inspectMove.move.accuracy ? `${inspectMove.move.accuracy}%` : 'Luôn trúng'}
                          </strong>
                        </span>
                        <span>
                          Ưu tiên:{' '}
                          <strong style={{ color: 'var(--rpg-ink)' }}>
                            {inspectMove.move.priority >= 0 ? `+${inspectMove.move.priority}` : inspectMove.move.priority}
                          </strong>
                        </span>
                        <span>
                          PP: <strong style={{ color: 'var(--rpg-ink)' }}>{inspectMove.pp}/{inspectMove.maxPp}</strong>
                        </span>
                      </div>

                      <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)', lineHeight: 1.4 }}>
                        {inspectMove.move.effect_en}
                      </div>
                    </div>
                  )}
                </>
              )}

              {/* TAB 2: POKÉ BALLS */}
              {tab === 'balls' && (
                <>
                  {!activeBattle.can_catch ? (
                    <div className="rpg-card" style={{ textAlign: 'center', color: '#94A3B8', fontSize: 12 }}>
                      Không thể ném Poké Ball trong trận đấu Huấn Luyện Viên / PvP / Raid này!
                    </div>
                  ) : ownedBalls.length === 0 ? (
                    <div className="rpg-card" style={{ textAlign: 'center', color: '#94A3B8', fontSize: 12 }}>
                      Túi hết Poké Ball! Hãy ghé PokéMart để mua thêm bóng bắt thú.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
                      {ownedBalls.map(({ ball, qty }) => (
                        <button
                          key={ball.id}
                          type="button"
                          className="mob-battle-card"
                          disabled={busy}
                          onClick={() => {
                            hapticAction();
                            void runAction({ type: 'BALL', ball_id: ball.id });
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4, width: '100%' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 12, minWidth: 0 }}>
                              <RpgBallIcon ballId={ball.id} size={18} />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {ball.name_vi}
                              </span>
                            </span>
                            <span className="rpg-pill rpg-pill-gold" style={{ fontSize: 10 }}>
                              ×{qty}
                            </span>
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--rpg-ink-muted, #94A3B8)', lineHeight: 1.3 }}>
                            {ball.condition_desc}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}

              {/* TAB 3: SWITCH PARTY */}
              {tab === 'party' && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
                  {activeBattle.player_party_summary.map((mon) => {
                    const isCurrent = mon.uid === playerActive.uid;
                    const hpPct =
                      mon.max_hp > 0
                        ? Math.max(0, Math.min(100, Math.round((mon.hp / mon.max_hp) * 100)))
                        : 0;
                    const hpClass = hpPct > 50 ? 'high' : hpPct > 20 ? 'mid' : 'low';
                    const disabled = busy || isCurrent || mon.fainted;
                    const stMeta = STATUS_LABELS[mon.status];

                    return (
                      <button
                        key={mon.uid}
                        type="button"
                        className={`mob-battle-card ${isCurrent ? 'mob-battle-card-selected' : ''}`}
                        disabled={disabled}
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          gap: 7,
                        }}
                        onClick={() => {
                          if (disabled) {
                            hapticError();
                            return;
                          }
                          hapticAction();
                          void runAction({ type: 'SWITCH', pokemon_uid: mon.uid });
                        }}
                      >
                        <PokemonThumb speciesId={mon.species_id} size={38} showBadges={false} />
                        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 3 }}>
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 3, minWidth: 0 }}>
                            <strong
                              style={{
                                fontSize: 11.5,
                                color: 'var(--rpg-ink, #F1F5F9)',
                                flex: 1,
                                minWidth: 0,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {mon.name}
                            </strong>
                            {isCurrent && (
                              <span className="rpg-pill rpg-pill-gold" style={{ fontSize: 8.5, padding: '1px 4px', flexShrink: 0 }}>
                                ĐẤU
                              </span>
                            )}
                            {mon.fainted && (
                              <span className="rpg-pill rpg-pill-crimson" style={{ fontSize: 8.5, padding: '1px 4px', flexShrink: 0 }}>
                                NGẤT
                              </span>
                            )}
                            {!mon.fainted && stMeta.text && (
                              <span
                                className="rpg-pill"
                                style={{
                                  background: stMeta.bg,
                                  color: '#FFFDF7',
                                  borderColor: '#2A211C',
                                  fontSize: 8.5,
                                  padding: '1px 4px',
                                  flexShrink: 0,
                                }}
                              >
                                {stMeta.text}
                              </span>
                            )}
                          </div>
                          <div className="rpg-hp-track" style={{ height: 7, borderWidth: 1.5 }}>
                            <div className={`rpg-hp-fill ${hpClass}`} style={{ width: `${hpPct}%` }} />
                          </div>
                          <div style={{ fontSize: 9.5, fontWeight: 700, color: '#5C4D40', fontVariantNumeric: 'tabular-nums' }}>
                            HP {mon.hp}/{mon.max_hp}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* TAB 4: BAG / MEDICINE */}
              {tab === 'bag' && (
                <>
                  {activeBattle.pvp_firewall_active ? (
                    <div className="rpg-banner" style={{ borderColor: 'rgba(52, 211, 153, 0.5)', background: 'rgba(16, 185, 129, 0.16)' }}>
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 7, fontSize: 12 }}>
                        <RpgShieldIcon size={18} />
                        <span>
                          <strong>Tường Lửa Zero-P2W:</strong> Không dùng thuốc hồi máu trong Đấu Trường PvP Xếp Hạng / Draft!
                        </span>
                      </span>
                    </div>
                  ) : ownedMedicines.length === 0 ? (
                    <div className="rpg-card" style={{ textAlign: 'center', color: '#94A3B8', fontSize: 12 }}>
                      Túi đồ chưa có vật phẩm hồi phục. Mua Potion / Full Restore tại PokéMart!
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 7 }}>
                      {ownedMedicines.map(({ item, qty }) => (
                        <button
                          key={item.item_id}
                          type="button"
                          className="mob-battle-card"
                          disabled={busy}
                          onClick={() => {
                            hapticAction();
                            void runAction({
                              type: 'ITEM',
                              item_id: item.item_id,
                              target_uid: playerActive.uid,
                            });
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4, width: '100%' }}>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, fontWeight: 800, fontSize: 12, minWidth: 0 }}>
                              <RpgPotionIcon itemId={item.item_id} size={18} />
                              <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {item.name_vi}
                              </span>
                            </span>
                            <span className="rpg-pill rpg-pill-forest" style={{ fontSize: 10 }}>
                              ×{qty}
                            </span>
                          </div>
                          <div style={{ fontSize: 10, color: 'var(--rpg-ink-muted, #94A3B8)', lineHeight: 1.3 }}>
                            {item.description}
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
