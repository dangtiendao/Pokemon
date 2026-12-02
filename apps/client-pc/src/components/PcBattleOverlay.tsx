import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MOVES_BY_NAME,
  POKEBALLS_LIST,
  POKEMON_BY_ID,
  SHOP_CATALOG,
  TYPE_CHART,
  ZONES_BY_ID,
  type PokemonType,
} from '@pokemon/game-data';
import {
  PixelBattleRenderer,
  STATUS_COLORS,
  type PixelAssetManager,
} from '@pokemon/pixel-engine';
import {
  evaluateMovePreview,
  isPvPFirewallMode,
  resolveZoneOrInteriorDef,
  type BattleLogEntry,
  type BattleMode,
  type MovePreview,
} from '@pokemon/shared';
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
  getSharedAssetManager,
  pixelSfx,
  useGameStore,
} from '@pokemon/ui-pixel-kit';

export interface PcBattleOverlayProps {
  assets?: PixelAssetManager | null;
}

type BattleSubPanel = null | 'balls' | 'switch' | 'items';

const MODE_LABELS: Record<BattleMode, { label: string; bg: string; text: string }> = {
  WILD: { label: 'HOANG DÃ', bg: '#2C6B4E', text: '#FFFDF7' },
  TRAINER: { label: 'HUẤN LUYỆN VIÊN', bg: '#2364AA', text: '#FFFDF7' },
  GYM: { label: 'HỘI QUÁN GYM', bg: '#D99B26', text: '#2A211C' },
  ELITE_FOUR: { label: 'TỨ ĐẠI THIÊN VƯƠNG', bg: '#6E2C47', text: '#FFFDF7' },
  LEGENDARY: { label: 'HUYỀN THOẠI', bg: '#B8252A', text: '#FFFDF7' },
  PVP_RANKED: { label: 'PVP XẾP HẠNG', bg: '#264063', text: '#FFFDF7' },
  PVP_DRAFT: { label: 'PVP DRAFT', bg: '#2364AA', text: '#FFFDF7' },
  PVP_CUSTOM: { label: 'PVP TỰ DO (4 GIMMICK)', bg: '#7E22CE', text: '#FFFDF7' },
  RAID_4P: { label: 'CO-OP RAID BOSS', bg: '#B8252A', text: '#FFFDF7' },
  BATTLE_TOWER: { label: 'THÁP BÍ CẢNH', bg: '#9C5A0E', text: '#FFFDF7' },
};

const CATEGORY_META: Record<
  'physical' | 'special' | 'status',
  { label: string; short: string; color: string; bg: string }
> = {
  physical: { label: 'Vật lý (Physical)', short: 'VL', color: '#FB7185', bg: 'rgba(244, 63, 94, 0.16)' },
  special: { label: 'Đặc biệt (Special)', short: 'ĐB', color: '#38BDF8', bg: 'rgba(14, 165, 233, 0.16)' },
  status: { label: 'Trạng thái (Status)', short: 'TT', color: '#E879F9', bg: 'rgba(192, 132, 252, 0.16)' },
};

const LOG_KIND_STYLE: Record<
  BattleLogEntry['kind'],
  { color: string; border: string; bg: string }
> = {
  info: { color: 'var(--rpg-ink)', border: 'transparent', bg: 'transparent' },
  damage: { color: 'var(--rpg-ink-crimson)', border: '#C23B3B', bg: 'rgba(194, 59, 59, 0.10)' },
  super: { color: 'var(--rpg-ink-gold)', border: '#D99B26', bg: 'rgba(217, 155, 38, 0.14)' },
  resist: { color: 'var(--rpg-ink-muted)', border: '#847261', bg: 'rgba(132, 114, 97, 0.10)' },
  immune: { color: 'var(--rpg-ink-muted)', border: '#847261', bg: 'rgba(132, 114, 97, 0.14)' },
  status: { color: 'var(--rpg-ink-crimson)', border: '#9E3C76', bg: 'rgba(158, 60, 118, 0.10)' },
  catch: { color: 'var(--rpg-ink-cobalt)', border: '#2364AA', bg: 'rgba(35, 100, 170, 0.10)' },
  heal: { color: 'var(--rpg-ink-emerald)', border: '#2C6B4E', bg: 'rgba(44, 107, 78, 0.10)' },
  system: { color: 'var(--rpg-ink-cobalt)', border: '#2364AA', bg: 'rgba(35, 100, 170, 0.10)' },
};

const WEATHER_VI: Record<string, string> = {
  sun: 'Nắng gắt',
  rain: 'Mưa rào',
  sandstorm: 'Bão cát',
  snow: 'Tuyết rơi',
  heavy_fog: 'Sương mù dày',
};

const TERRAIN_VI: Record<string, string> = {
  electric: 'Địa hình Điện',
  grassy: 'Địa hình Cỏ',
  psychic: 'Địa hình Tâm linh',
  misty: 'Địa hình Sương tiên',
};

const MEDICINE_ITEMS = SHOP_CATALOG.filter((item) => item.category === 'medicine');

function safeEvaluateMove(
  moveName: string,
  attackerTypes: readonly PokemonType[],
  defenderTypes: readonly PokemonType[],
  attackerAbility?: string,
  defenderAbility?: string,
): MovePreview {
  try {
    return evaluateMovePreview(
      moveName,
      attackerTypes,
      defenderTypes,
      attackerAbility,
      defenderAbility,
    );
  } catch {
    return {
      moveName,
      displayName: moveName,
      effectiveType: 'normal',
      category: 'physical',
      power: 40,
      accuracy: 100,
      pp: 35,
      effectiveness: 1,
      stabMultiplier: 1,
      isStab: false,
      badge: null,
      effectivenessCategory: 'neutral',
      label: 'Trung tính',
      typeColor: TYPE_CHART.types.normal.color,
    };
  }
}

export const PcBattleOverlay: React.FC<PcBattleOverlayProps> = ({ assets }) => {
  const battle = useGameStore((s) => s.activeBattle);
  const profile = useGameStore((s) => s.profile);
  const worldClock = useGameStore((s) => s.worldClock);
  const battleSpriteScale = useGameStore((s) => s.battleSpriteScale);
  const toggleBattleSpriteScale = useGameStore((s) => s.toggleBattleSpriteScale);
  const battleSpeed = useGameStore((s) => s.battleSpeed);
  const setBattleSpeed = useGameStore((s) => s.setBattleSpeed);
  const sendBattleAction = useGameStore((s) => s.sendBattleAction);
  const closeBattle = useGameStore((s) => s.closeBattle);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<PixelBattleRenderer | null>(null);
  const logEndRef = useRef<HTMLDivElement | null>(null);

  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [megaArmed, setMegaArmed] = useState(false);
  const [zMoveArmed, setZMoveArmed] = useState(false);
  const [dynamaxArmed, setDynamaxArmed] = useState(false);
  const [teraArmed, setTeraArmed] = useState(false);
  const [subPanel, setSubPanel] = useState<BattleSubPanel>(null);
  const [selectedMedicineTarget, setSelectedMedicineTarget] = useState<string>('');
  const [busy, setBusy] = useState(false);

  const resolvedAssets = assets ?? getSharedAssetManager();
  const currentZone = profile ? resolveZoneOrInteriorDef(profile.zone_id) : undefined;

  // Mount PixelBattleRenderer (480x270 crisp 16:9 canvas rendered at 2x HD)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const renderer = new PixelBattleRenderer({
      assets: resolvedAssets,
      biome: currentZone?.biome ?? 'route',
      timePeriod: worldClock?.period ?? 'DAY_10_18',
      targetFps: 60,
      lowPowerMode: false,
      showHud: true,
      playerScaleMode: useGameStore.getState().battleSpriteScale,
    });
    renderer.attach(canvas);
    renderer.start();
    rendererRef.current = renderer;

    const latest = useGameStore.getState().activeBattle;
    if (latest) {
      renderer.setSnapshot(latest);
    }

    return () => {
      renderer.stop();
      rendererRef.current = null;
    };
  }, [resolvedAssets, currentZone?.biome, worldClock?.period]);

  useEffect(() => {
    rendererRef.current?.setPlayerScaleMode(battleSpriteScale);
  }, [battleSpriteScale]);

  useEffect(() => {
    rendererRef.current?.setBattleSpeed(battleSpeed);
  }, [battleSpeed]);

  // Play Battle BGM & Opponent Pokémon Cry when battle starts/ends
  const lastCryBattleIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (!battle) return;
    const isBoss =
      battle.mode === 'GYM' ||
      battle.mode === 'ELITE_FOUR' ||
      battle.mode === 'LEGENDARY' ||
      battle.mode === 'RAID_4P' ||
      battle.mode === 'PVP_RANKED';
    if (battle.status === 'VICTORY' || battle.status === 'CAUGHT') {
      pixelSfx.playBgm('victory');
    } else if (battle.status === 'ACTIVE') {
      pixelSfx.playBgm(isBoss ? 'battle_boss' : 'battle_wild');
    }
    if (lastCryBattleIdRef.current !== battle.battle_id) {
      lastCryBattleIdRef.current = battle.battle_id;
      const oppSp = POKEMON_BY_ID[battle.opponent_active.species_id];
      pixelSfx.playPokemonCry(
        battle.opponent_active.species_id,
        battle.opponent_active.types[0],
        oppSp?.base_stats.spe ?? 65,
      );
    }
  }, [battle?.battle_id, battle?.status, battle?.mode, battle?.opponent_active.species_id, battle?.opponent_active.types]);

  // Feed authoritative BattleSnapshot updates into PixelBattleRenderer
  useEffect(() => {
    if (!battle) return;
    rendererRef.current?.setSnapshot(battle);
    setBusy(false);

    if (battle.mega_used) {
      setMegaArmed(false);
    }

    setSelectedMedicineTarget((prev) => {
      if (prev && battle.player_party_summary.some((p) => p.uid === prev)) return prev;
      return battle.player_active.uid;
    });

    if (battle.status === 'ACTIVE' && battle.player_active.current_hp <= 0) {
      setSubPanel('switch');
    }
  }, [battle]);

  useEffect(() => {
    logEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [battle?.logs.length]);

  const movePreviews = useMemo(() => {
    if (!battle) return [];
    const slots = battle.player_active.moves ?? [];
    return slots.map((slot) => ({
      slot,
      def: MOVES_BY_NAME[slot.move_name],
      preview: safeEvaluateMove(
        slot.move_name,
        battle.player_active.types,
        battle.opponent_active.types,
        battle.player_active.ability,
        battle.opponent_active.ability,
      ),
    }));
  }, [battle]);

  const executeMove = useCallback(
    async (index: number) => {
      if (!battle || battle.status !== 'ACTIVE' || busy) return;
      if (battle.player_active.current_hp <= 0) {
        setSubPanel('switch');
        return;
      }
      const slot = battle.player_active.moves?.[index];
      if (!slot || slot.pp <= 0) return;

      const useMega = megaArmed && battle.can_mega && !battle.mega_used;
      const useZ = zMoveArmed && Boolean(battle.can_z_move) && !battle.z_move_used;
      const useDmax = dynamaxArmed && Boolean(battle.can_dynamax) && !battle.dynamax_used;
      const useTera = teraArmed && Boolean(battle.can_tera) && !battle.tera_used;
      setBusy(true);
      setSubPanel(null);
      if (useMega) setMegaArmed(false);
      if (useZ) setZMoveArmed(false);
      if (useDmax) setDynamaxArmed(false);
      if (useTera) setTeraArmed(false);
      await sendBattleAction({
        type: 'MOVE',
        move_index: index,
        ...(useMega ? { mega_evolve: true } : {}),
        ...(useZ ? { z_move: true } : {}),
        ...(useDmax ? { dynamax: true } : {}),
        ...(useTera ? { terastallize: true } : {}),
      });
    },
    [battle, busy, megaArmed, zMoveArmed, dynamaxArmed, teraArmed, sendBattleAction],
  );

  // PC Battle Keyboard Shortcuts: [1]-[4] moves, [M] Mega toggle, [Enter]/[Esc] close finished or subpanel
  useEffect(() => {
    if (!battle) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const target = e.target as { tagName?: string } | null;
      const tag = target?.tagName?.toUpperCase();
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (battle.status !== 'ACTIVE') {
        if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
          e.preventDefault();
          closeBattle();
        }
        return;
      }

      if (e.code === 'Escape' && subPanel !== null) {
        e.preventDefault();
        setSubPanel(null);
        return;
      }

      if (subPanel === null) {
        if (e.code === 'Digit1') {
          e.preventDefault();
          void executeMove(0);
        } else if (e.code === 'Digit2') {
          e.preventDefault();
          void executeMove(1);
        } else if (e.code === 'Digit3') {
          e.preventDefault();
          void executeMove(2);
        } else if (e.code === 'Digit4') {
          e.preventDefault();
          void executeMove(3);
        } else if (e.code === 'KeyM' && battle.can_mega && !battle.mega_used) {
          e.preventDefault();
          setMegaArmed((prev) => !prev);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [battle, subPanel, executeMove, closeBattle]);

  if (!battle) return null;

  const isFinished = battle.status !== 'ACTIVE';
  const pvpFirewall = battle.pvp_firewall_active || isPvPFirewallMode(battle.mode);
  const isRaid = battle.mode === 'RAID_4P';
  const modeMeta = MODE_LABELS[battle.mode] ?? { label: battle.mode, bg: '#2364AA', text: '#FFFDF7' };
  const inventory = profile?.inventory ?? {};

  const shieldMax = battle.opponent_active.max_shield_bars ?? 0;
  const shieldCur = battle.opponent_active.shield_bars ?? 0;

  const handleThrowBall = async (ballId: string) => {
    if (busy || isFinished) return;
    setBusy(true);
    setSubPanel(null);
    await sendBattleAction({ type: 'BALL', ball_id: ballId });
  };

  const handleSwitchPokemon = async (uid: string) => {
    if (busy || isFinished) return;
    setBusy(true);
    setSubPanel(null);
    await sendBattleAction({ type: 'SWITCH', pokemon_uid: uid });
  };

  const handleUseMedicine = async (itemId: string) => {
    if (busy || isFinished || pvpFirewall) return;
    setBusy(true);
    setSubPanel(null);
    await sendBattleAction({
      type: 'ITEM',
      item_id: itemId,
      target_uid: selectedMedicineTarget || battle.player_active.uid,
    });
  };

  const handleRun = async () => {
    if (busy || isFinished || !battle.can_run) return;
    setBusy(true);
    setSubPanel(null);
    await sendBattleAction({ type: 'RUN' });
  };

  const renderStatusBanner = () => {
    if (battle.status === 'ACTIVE') return null;

    const statusConfig: Record<
      Exclude<typeof battle.status, 'ACTIVE'>,
      { title: string; accent: string; desc: string }
    > = {
      VICTORY: {
        title: 'CHIẾN THẮNG!',
        accent: '#D99B26',
        desc: `Bạn đã đánh bại ${battle.opponent_name}!`,
      },
      CAUGHT: {
        title: 'BẮT THÀNH CÔNG!',
        accent: '#2364AA',
        desc: `${battle.opponent_active.name} đã gia nhập đội hình / PC Box của bạn!`,
      },
      DEFEAT: {
        title: 'THẤT BẠI',
        accent: '#C23B3B',
        desc: 'Đội hình của bạn đã kiệt sức và được đưa về PokéCenter gần nhất.',
      },
      ESCAPED: {
        title: 'ĐÃ RÚT LUI AN TOÀN',
        accent: '#5C4D40',
        desc: 'Bạn đã thoát khỏi trận đấu hoang dã.',
      },
    };

    const cfg = statusConfig[battle.status];
    const rw = battle.rewards_summary;

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: 'rgba(20, 14, 10, 0.78)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: 16,
          zIndex: 15,
        }}
      >
        <div
          style={{
            width: 'min(440px, 94%)',
            padding: 18,
            background: 'var(--rpg-paper)',
            color: 'var(--rpg-ink)',
            border: '2px solid var(--rpg-border)',
            borderTop: `5px solid ${cfg.accent}`,
            borderRadius: 12,
            boxShadow: '0 20px 50px rgba(2, 6, 23, 0.45)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            textAlign: 'center',
          }}
        >
          {battle.status === 'CAUGHT' ? (
            <RpgBallIcon size={34} />
          ) : battle.status === 'ESCAPED' ? (
            <RpgRunIcon size={32} />
          ) : (
            <RpgTrophyIcon size={34} />
          )}
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: 'var(--rpg-ink)', letterSpacing: '0.03em' }}>
            {cfg.title}
          </h2>
          <p style={{ margin: 0, fontSize: 13, color: 'var(--rpg-ink-muted)', lineHeight: 1.45 }}>{cfg.desc}</p>

          {rw && (
            <div
              style={{
                width: '100%',
                padding: 10,
                background: 'rgba(23, 35, 58, 0.85)',
                border: '1px solid rgba(148, 163, 184, 0.25)',
                borderRadius: 8,
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              {rw.exp_gained ? (
                <span className="rpg-pill rpg-pill-cobalt">
                  +{rw.exp_gained.toLocaleString('vi-VN')} EXP
                </span>
              ) : null}
              {rw.pokedollars ? (
                <span className="rpg-pill rpg-pill-gold">
                  +{rw.pokedollars.toLocaleString('vi-VN')} ₽
                </span>
              ) : null}
              {rw.bp ? <span className="rpg-pill rpg-pill-forest">+{rw.bp.toLocaleString('vi-VN')} BP</span> : null}
              {rw.raid_emblems ? (
                <span className="rpg-pill rpg-pill-crimson">+{rw.raid_emblems} Ấn Raid</span>
              ) : null}
              {rw.badge ? (
                <span className="rpg-pill rpg-pill-gold">Huy hiệu: {rw.badge}</span>
              ) : null}
              {rw.tm_unlocked ? (
                <span className="rpg-pill rpg-pill-cobalt">Mở khóa {rw.tm_unlocked}</span>
              ) : null}
              {rw.caught_species_id ? (
                <span className="rpg-pill rpg-pill-forest">
                  Đăng ký #{String(rw.caught_species_id).padStart(3, '0')}{' '}
                  {POKEMON_BY_ID[rw.caught_species_id]?.display_name ?? ''}
                </span>
              ) : null}
              {rw.evolved_to && rw.evolved_to.length > 0 ? (
                <span className="rpg-pill rpg-pill-gold">
                  Tiến hóa:{' '}
                  {rw.evolved_to.map((id) => POKEMON_BY_ID[id]?.display_name ?? `#${id}`).join(', ')}
                </span>
              ) : null}
            </div>
          )}

          <button
            type="button"
            className="rpg-btn rpg-btn-gold rpg-btn-block"
            onClick={closeBattle}
            style={{ marginTop: 4 }}
          >
            Tiếp tục phiêu lưu (Enter / Esc)
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="pc-battle-backdrop" role="dialog" aria-modal="true" aria-label="Đấu trường chiến thuật HD-Pixel">
      <div className="pc-battle-shell">
        {/* Top Battle Status & Mode Header */}
        <header className="pc-battle-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '3px 9px',
                borderRadius: 6,
                background: modeMeta.bg,
                color: modeMeta.text,
                border: '1.5px solid #1A130F',
                fontSize: 11,
                fontWeight: 800,
                letterSpacing: '0.03em',
              }}
            >
              <RpgSwordIcon size={14} /> {modeMeta.label}
            </span>
            <strong style={{ fontSize: 15, color: '#FFFDF7', fontWeight: 800 }}>
              {battle.opponent_title ? `${battle.opponent_title} ` : ''}
              {battle.opponent_name}
            </strong>
            <span
              className="rpg-pill"
              style={{
                background: '#3F332C',
                color: '#FAF4E4',
                borderColor: '#5B4B40',
                fontVariantNumeric: 'tabular-nums',
              }}
            >
              Lượt #{battle.turn}
            </span>
            {battle.opponent_party_remaining > 1 && (
              <span
                className="rpg-pill"
                style={{ background: '#3F332C', color: '#E8DAC0', borderColor: '#5B4B40' }}
              >
                Đối thủ còn {battle.opponent_party_remaining} Pokémon
              </span>
            )}
            {battle.weather !== 'clear' && (
              <span className="rpg-pill rpg-pill-cobalt">
                Thời tiết: {WEATHER_VI[battle.weather] ?? battle.weather} ({battle.weather_turns}L)
              </span>
            )}
            {battle.terrain !== 'none' && (
              <span className="rpg-pill rpg-pill-gold">
                {TERRAIN_VI[battle.terrain] ?? battle.terrain} ({battle.terrain_turns}L)
              </span>
            )}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            {pvpFirewall && (
              <span
                className="rpg-pill rpg-pill-forest"
                style={{ borderWidth: 1.5, borderColor: '#2A211C', padding: '3px 9px' }}
                title="Trang phục 0% chỉ số PvP • Chuẩn hóa công bằng Lv.50 • Chỉ Cổ vật Nhóm A (RLC-*)"
              >
                <RpgShieldIcon size={14} /> ZERO-P2W PVP FIREWALL (Lv.50)
              </span>
            )}

            {isRaid && (
              <span
                className="rpg-pill rpg-pill-crimson"
                style={{ borderWidth: 1.5, borderColor: '#2A211C', padding: '3px 9px' }}
                title="Dùng chiêu khắc hệ (2× / 4×) để phá thanh Khiên Raid Boss nhanh gấp đôi!"
              >
                <RpgRaidIcon size={14} /> CO-OP RAID SHIELD ({shieldCur}/{shieldMax || 6})
              </span>
            )}

            <button
              type="button"
              className="rpg-pill"
              onClick={() => setBattleSpeed(battleSpeed === 1 ? 2 : battleSpeed === 2 ? 'skip' : 1)}
              title="Đổi tốc độ hiệu ứng trận đấu: 1× (Chuẩn) → 2× (Nhanh) → Skip VFX"
              style={{
                cursor: 'pointer',
                background: battleSpeed !== 1 ? '#0E7490' : '#3F332C',
                color: '#FAF4E4',
                borderColor: battleSpeed !== 1 ? '#22D3EE' : '#5B4B40',
              }}
            >
              {battleSpeed === 1 ? 'Tốc độ: 1×' : battleSpeed === 2 ? 'Tốc độ: 2×' : 'Skip VFX'}
            </button>

            <button
              type="button"
              className="rpg-pill"
              onClick={toggleBattleSpriteScale}
              title="Chuyển tỷ lệ kích thước Pokémon phe mình: 1:1 Bằng nhau (Mặc định) hoặc 1.18× Gần camera"
              style={{
                cursor: 'pointer',
                background: battleSpriteScale === 'perspective' ? '#2364AA' : '#3F332C',
                color: '#FAF4E4',
                borderColor: battleSpriteScale === 'perspective' ? '#7DD3FC' : '#5B4B40',
              }}
            >
              {battleSpriteScale === 'equal' ? 'Tỷ lệ: 1:1' : 'Tỷ lệ: 1.18×'}
            </button>

            {isFinished && (
              <button
                type="button"
                className="rpg-btn rpg-btn-gold rpg-btn-sm"
                onClick={closeBattle}
              >
                Đóng trận đấu
              </button>
            )}
          </div>
        </header>

        <div className="pc-battle-body">
          {/* Center Main Grid: 16:9 HD-Pixel Console Bezel + Archival Parchment Battle Log */}
          <div className="pc-battle-main">
            <div className="pc-battle-stage-wrap">
              <canvas
                ref={canvasRef}
                width={960}
                height={540}
                className={`pc-battle-canvas ${resolvedAssets.isPixelCrisp ? 'pixelated' : ''}`}
              />
              <div key={battle.battle_id} className="pc-battle-enter-flash" aria-hidden="true" />
              <VsBossSplashBanner
                battleId={battle.battle_id}
                mode={battle.mode}
                opponentName={battle.opponent_name}
                opponentTitle={battle.opponent_title}
                skip={battleSpeed === 'skip'}
                assets={resolvedAssets}
              />
              {renderStatusBanner()}
            </div>

            {/* Right Column: Archival Parchment Battle Chronicle */}
            <div className="pc-battle-log-col">
              <div className="pc-battle-log-head">
                <span>NHẬT KÝ TRẬN ĐẤU</span>
                <span style={{ fontSize: 10.5, color: '#D9C7AE', fontVariantNumeric: 'tabular-nums' }}>
                  {battle.logs.length} dòng
                </span>
              </div>
              <div className="pc-battle-log-list rpg-scroll">
                {battle.logs.length === 0 ? (
                  <div style={{ color: '#7A6856', fontStyle: 'italic' }}>
                    Trận đấu bắt đầu! Chọn chiêu thức [1]–[4] hoặc hành động bên dưới.
                  </div>
                ) : (
                  battle.logs.map((entry, i) => {
                    const st = LOG_KIND_STYLE[entry.kind] ?? LOG_KIND_STYLE.info;
                    return (
                      <div
                        key={`${entry.turn}-${i}`}
                        style={{
                          color: st.color,
                          padding: '4px 7px',
                          borderRadius: 5,
                          background: st.bg !== 'transparent' ? st.bg : i % 2 === 0 ? 'rgba(30, 41, 59, 0.45)' : 'transparent',
                          borderLeft: `3px solid ${st.border}`,
                          fontWeight: entry.kind === 'super' || entry.kind === 'catch' ? 700 : 500,
                        }}
                      >
                        <span
                          style={{
                            color: '#7A6856',
                            fontWeight: 800,
                            marginRight: 5,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          [L{entry.turn}]
                        </span>
                        {entry.text}
                      </div>
                    );
                  })
                )}
                <div ref={logEndRef} />
              </div>
            </div>
          </div>

          {/* Bottom Parchment Tactical Command Deck */}
          <div className="pc-battle-deck">
            {/* Expandable Sub-Panel (16 Poké Balls / Switch Party / Medicine Bag) */}
            {subPanel === 'balls' && battle.can_catch && (
              <div className="pc-subpanel rpg-scroll">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 7,
                  }}
                >
                  <strong
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      color: '#7DD3FC',
                    }}
                  >
                    <RpgBallIcon size={16} /> CHỌN NHANH 16 LOẠI POKÉ BALL (Nhấn để ném ngay!)
                  </strong>
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-ghost rpg-btn-xs"
                    onClick={() => setSubPanel(null)}
                  >
                    <RpgCloseIcon size={11} /> Đóng (Esc)
                  </button>
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(185px, 1fr))',
                    gap: 6,
                  }}
                >
                  {POKEBALLS_LIST.map((ball) => {
                    const qty = inventory[ball.id] ?? 0;
                    return (
                      <button
                        key={ball.id}
                        type="button"
                        className="pc-subcard"
                        disabled={qty <= 0 || busy || isFinished}
                        onClick={() => void handleThrowBall(ball.id)}
                        title={`${ball.name_vi}: ${ball.condition_desc}`}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                          <RpgBallIcon ballId={ball.id} size={22} />
                          <div style={{ minWidth: 0 }}>
                            <div
                              style={{
                                fontSize: 12,
                                fontWeight: 800,
                                color: 'var(--rpg-ink, #F1F5F9)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {ball.name_vi}
                            </div>
                            <div
                              style={{
                                fontSize: 10,
                                color: 'var(--rpg-ink-muted, #94A3B8)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              ×{ball.base_multiplier} • {ball.condition_desc}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`rpg-pill ${qty > 0 ? 'rpg-pill-gold' : 'rpg-pill-muted'}`}
                          style={{ fontSize: 10 }}
                        >
                          ×{qty}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {subPanel === 'switch' && (
              <div className="pc-subpanel rpg-scroll">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 7,
                  }}
                >
                  <strong
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: 12,
                      color: battle.player_active.current_hp <= 0 ? '#B8252A' : '#8F5B08',
                    }}
                  >
                    <RpgSwapIcon size={15} />
                    {battle.player_active.current_hp <= 0
                      ? 'POKÉMON HIỆN TẠI ĐÃ GỤC — CHỌN POKÉMON TIẾP THEO RA TRẬN!'
                      : 'ĐỔI POKÉMON TRONG ĐỘI HÌNH'}
                  </strong>
                  {battle.player_active.current_hp > 0 && (
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-ghost rpg-btn-xs"
                      onClick={() => setSubPanel(null)}
                    >
                      <RpgCloseIcon size={11} /> Đóng (Esc)
                    </button>
                  )}
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
                    gap: 6,
                  }}
                >
                  {battle.player_party_summary.map((mon) => {
                    const isCurrent = mon.uid === battle.player_active.uid;
                    const pct = mon.max_hp > 0 ? Math.round((mon.hp / mon.max_hp) * 100) : 0;
                    const hpClass = pct > 50 ? 'high' : pct > 20 ? 'mid' : 'low';
                    const canSwitch = !isCurrent && !mon.fainted && !busy && !isFinished;
                    return (
                      <button
                        key={mon.uid}
                        type="button"
                        className={`pc-subcard ${isCurrent ? 'pc-subcard-active' : ''}`}
                        disabled={!canSwitch}
                        onClick={() => void handleSwitchPokemon(mon.uid)}
                        style={{ justifyContent: 'flex-start', gap: 8 }}
                      >
                        <PokemonThumb speciesId={mon.species_id} size={38} showBadges={false} />
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              display: 'flex',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                              gap: 4,
                              fontSize: 12,
                              fontWeight: 800,
                              color: 'var(--rpg-ink, #F1F5F9)',
                            }}
                          >
                            <span
                              style={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {mon.name}
                            </span>
                            {isCurrent && (
                              <span className="rpg-pill rpg-pill-gold" style={{ fontSize: 9, padding: '1px 5px' }}>
                                ĐANG ĐẤU
                              </span>
                            )}
                            {mon.fainted && (
                              <span className="rpg-pill rpg-pill-crimson" style={{ fontSize: 9, padding: '1px 5px' }}>
                                GỤC
                              </span>
                            )}
                          </div>
                          <div className="rpg-hp-track" style={{ height: 7, marginTop: 4, borderWidth: 1.5 }}>
                            <div className={`rpg-hp-fill ${hpClass}`} style={{ width: `${pct}%` }} />
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              fontWeight: 700,
                              color: '#94A3B8',
                              marginTop: 2,
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            HP {mon.hp}/{mon.max_hp}
                            {mon.status !== 'none' ? ` • ${mon.status.toUpperCase()}` : ''}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {subPanel === 'items' && !pvpFirewall && (
              <div className="pc-subpanel rpg-scroll">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 8,
                    marginBottom: 7,
                    flexWrap: 'wrap',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <strong
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 12,
                        color: '#1E5A3D',
                      }}
                    >
                      <RpgPotionIcon size={16} /> TÚI THUỐC HỒI MÁU & GIẢI TRẠNG THÁI
                    </strong>
                    <select
                      className="rpg-select"
                      style={{ width: 'auto', minHeight: 28, padding: '2px 8px', fontSize: 11.5 }}
                      value={selectedMedicineTarget}
                      onChange={(e) => setSelectedMedicineTarget(e.target.value)}
                      aria-label="Chọn Pokémon nhận thuốc"
                    >
                      {battle.player_party_summary.map((mon) => (
                        <option key={mon.uid} value={mon.uid}>
                          Mục tiêu: {mon.name} ({mon.hp}/{mon.max_hp} HP
                          {mon.fainted ? ' — GỤC' : ''})
                        </option>
                      ))}
                    </select>
                  </div>
                  <button
                    type="button"
                    className="rpg-btn rpg-btn-ghost rpg-btn-xs"
                    onClick={() => setSubPanel(null)}
                  >
                    <RpgCloseIcon size={11} /> Đóng (Esc)
                  </button>
                </div>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
                    gap: 6,
                  }}
                >
                  {MEDICINE_ITEMS.map((item) => {
                    const qty = inventory[item.item_id] ?? 0;
                    return (
                      <button
                        key={item.item_id}
                        type="button"
                        className="pc-subcard"
                        disabled={qty <= 0 || busy || isFinished}
                        onClick={() => void handleUseMedicine(item.item_id)}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                          <RpgPotionIcon itemId={item.item_id} size={22} />
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--rpg-ink, #F1F5F9)' }}>
                              {item.name_vi}
                            </div>
                            <div
                              style={{
                                fontSize: 10,
                                color: 'var(--rpg-ink-muted, #94A3B8)',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {item.description}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`rpg-pill ${qty > 0 ? 'rpg-pill-forest' : 'rpg-pill-muted'}`}
                          style={{ fontSize: 10 }}
                        >
                          ×{qty}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 4 Authentic Nintendo Parchment Move Cards ([1] [2] [3] [4]) */}
            <div className="pc-moves-row">
              {[0, 1, 2, 3].map((idx) => {
                const entry = movePreviews[idx];
                if (!entry) {
                  return (
                    <div key={idx} className="pc-move-wrap">
                      <button
                        type="button"
                        className="pc-move-btn"
                        disabled
                        style={{ borderTopColor: '#CBB999', borderLeftColor: '#CBB999' }}
                      >
                        <span style={{ color: '#8A7866', fontSize: 12, fontWeight: 700 }}>
                          — Ô chiêu trống —
                        </span>
                      </button>
                    </div>
                  );
                }

                const { slot, def, preview } = entry;
                const catMeta = CATEGORY_META[preview.category];
                const isHovered = hoveredIdx === idx;
                const disabled =
                  isFinished ||
                  busy ||
                  slot.pp <= 0 ||
                  battle.player_active.current_hp <= 0;

                return (
                  <div
                    key={`${slot.move_name}-${idx}`}
                    className="pc-move-wrap"
                    onMouseEnter={() => setHoveredIdx(idx)}
                    onMouseLeave={() => setHoveredIdx((cur) => (cur === idx ? null : cur))}
                  >
                    {/* Archival Field-Guide Hover Tooltip above Move Card */}
                    {isHovered && (
                      <div
                        className="pc-move-tooltip"
                        role="tooltip"
                        style={{ borderTopColor: preview.typeColor }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            gap: 6,
                            marginBottom: 6,
                            paddingBottom: 6,
                            borderBottom: '1.5px dashed rgba(148, 163, 184, 0.25)',
                          }}
                        >
                          <div>
                            <div style={{ fontSize: 13.5, fontWeight: 800, color: 'var(--rpg-ink)' }}>
                              {preview.displayName}
                            </div>
                            {def && def.display_name !== preview.displayName && (
                              <div style={{ fontSize: 10.5, color: 'var(--rpg-ink-muted)' }}>{def.display_name}</div>
                            )}
                          </div>
                          <TypeBadge type={preview.effectiveType} size="sm" />
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '4px 10px',
                            fontSize: 11,
                            marginBottom: 7,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          <div>
                            <span style={{ color: 'var(--rpg-ink-muted)' }}>Uy lực: </span>
                            <strong style={{ color: 'var(--rpg-ink)' }}>{preview.power ?? '—'}</strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--rpg-ink-muted)' }}>Chính xác: </span>
                            <strong style={{ color: 'var(--rpg-ink)' }}>
                              {preview.accuracy ? `${preview.accuracy}%` : 'Tất trúng'}
                            </strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--rpg-ink-muted)' }}>PP: </span>
                            <strong style={{ color: 'var(--rpg-ink)' }}>
                              {slot.pp}/{slot.max_pp}
                            </strong>
                          </div>
                          <div>
                            <span style={{ color: 'var(--rpg-ink-muted)' }}>Loại: </span>
                            <strong style={{ color: catMeta.color }}>{catMeta.label}</strong>
                          </div>
                        </div>

                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: 5,
                            marginBottom: def?.effect_en ? 6 : 0,
                          }}
                        >
                          {preview.isStab && (
                            <span className="rpg-pill rpg-pill-gold" style={{ fontSize: 10 }}>
                              STAB {preview.stabMultiplier}×
                            </span>
                          )}
                          {preview.category !== 'status' ? (
                            preview.effectiveness === 1 ? (
                              <span className="rpg-pill rpg-pill-muted" style={{ fontSize: 10 }}>
                                1× TRUNG TÍNH
                              </span>
                            ) : (
                              <EffectivenessBadge effectiveness={preview.effectiveness} />
                            )
                          ) : (
                            <span className="rpg-pill rpg-pill-plum" style={{ fontSize: 10 }}>
                              CHIÊU TRẠNG THÁI
                            </span>
                          )}
                          {def && def.priority !== 0 && (
                            <span className="rpg-pill rpg-pill-cobalt" style={{ fontSize: 10 }}>
                              Ưu tiên {def.priority > 0 ? `+${def.priority}` : def.priority}
                            </span>
                          )}
                        </div>

                        {def?.effect_en && (
                          <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)', lineHeight: 1.4 }}>
                            {def.effect_en}
                          </div>
                        )}
                      </div>
                    )}

                    <button
                      type="button"
                      className="pc-move-btn"
                      disabled={disabled}
                      onClick={() => void executeMove(idx)}
                      onFocus={() => setHoveredIdx(idx)}
                      onBlur={() => setHoveredIdx((cur) => (cur === idx ? null : cur))}
                      style={{
                        borderTopColor: preview.typeColor,
                        borderLeftColor: preview.typeColor,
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
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, minWidth: 0 }}>
                          <span className="pc-keycap">{idx + 1}</span>
                          <span
                            style={{
                              fontSize: 13,
                              fontWeight: 800,
                              color: 'var(--rpg-ink)',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                            }}
                          >
                            {preview.displayName}
                          </span>
                        </div>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 800,
                            color: slot.pp <= 3 ? 'var(--rpg-ink-crimson)' : 'var(--rpg-ink-muted)',
                            flexShrink: 0,
                            fontVariantNumeric: 'tabular-nums',
                          }}
                        >
                          PP {slot.pp}/{slot.max_pp}
                        </span>
                      </div>

                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 4,
                          flexWrap: 'wrap',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <TypeBadge type={preview.effectiveType} size="xs" />
                          <span
                            style={{
                              fontSize: 10,
                              fontWeight: 800,
                              color: catMeta.color,
                              background: catMeta.bg,
                              padding: '1px 5px',
                              borderRadius: 4,
                              border: '1px solid rgba(42, 33, 28, 0.18)',
                              fontVariantNumeric: 'tabular-nums',
                            }}
                          >
                            {preview.power ? `${catMeta.short} ${preview.power}` : catMeta.short}
                          </span>
                          {preview.isStab && (
                            <span
                              style={{
                                fontSize: 9.5,
                                fontWeight: 800,
                                color: 'var(--rpg-ink-gold)',
                                background: 'rgba(245, 158, 11, 0.16)',
                                border: '1px solid rgba(217, 155, 38, 0.45)',
                                padding: '1px 5px',
                                borderRadius: 4,
                              }}
                            >
                              STAB {preview.stabMultiplier}×
                            </span>
                          )}
                        </div>

                        {preview.category !== 'status' && preview.effectiveness !== 1 && (
                          <EffectivenessBadge effectiveness={preview.effectiveness} />
                        )}
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Secondary Desktop Tactile Action Bar */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
                flexWrap: 'wrap',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                {battle.can_mega && !battle.mega_used && (
                  <button
                    type="button"
                    className={`rpg-btn rpg-btn-plum rpg-btn-sm ${megaArmed ? 'pc-mega-armed' : ''}`}
                    disabled={isFinished || busy}
                    onClick={() => {
                      setMegaArmed((v) => !v);
                      setZMoveArmed(false);
                      setDynamaxArmed(false);
                    }}
                    title="Kích hoạt Tiến hóa Mega cùng lượt tung chiêu tiếp theo [M]"
                  >
                    <RpgSparkleIcon size={15} />
                    {megaArmed ? 'MEGA ĐÃ BẬT! Chọn chiêu' : 'Mega [M]'}
                  </button>
                )}

                {battle.can_z_move && !battle.z_move_used && (
                  <button
                    type="button"
                    className={`rpg-btn rpg-btn-sm ${zMoveArmed ? 'rpg-btn-gold' : 'rpg-btn-plum'}`}
                    disabled={isFinished || busy}
                    onClick={() => {
                      setZMoveArmed((v) => !v);
                      setMegaArmed(false);
                      setDynamaxArmed(false);
                    }}
                    title="Kích hoạt Tuyệt Kỹ Z-Move (1 lần/trận, tất trúng, xuyên Protect)"
                  >
                    <RpgSparkleIcon size={15} />
                    {zMoveArmed ? 'Z-MOVE BẬT!' : 'Z-Move'}
                  </button>
                )}

                {battle.can_dynamax && !battle.dynamax_used && (
                  <button
                    type="button"
                    className={`rpg-btn rpg-btn-sm ${dynamaxArmed ? 'rpg-btn-crimson' : 'rpg-btn-plum'}`}
                    disabled={isFinished || busy}
                    onClick={() => {
                      setDynamaxArmed((v) => !v);
                      setMegaArmed(false);
                      setZMoveArmed(false);
                    }}
                    title="Hóa khổng lồ Dynamax / G-Max (×2 HP & Max Moves trong 3 lượt)"
                  >
                    <RpgSparkleIcon size={15} />
                    {dynamaxArmed ? 'DYNAMAX BẬT!' : 'Dynamax'}
                  </button>
                )}

                {battle.can_tera && !battle.tera_used && (
                  <button
                    type="button"
                    className={`rpg-btn rpg-btn-sm ${teraArmed ? 'rpg-btn-cobalt' : 'rpg-btn-plum'}`}
                    disabled={isFinished || busy}
                    onClick={() => setTeraArmed((v) => !v)}
                    title={`Kích hoạt Terastallize (Đổi sang Tera ${(battle.player_active.tera_type ?? battle.player_active.types[0]).toUpperCase()})`}
                  >
                    <RpgSparkleIcon size={15} />
                    {teraArmed ? 'TERA BẬT!' : 'Tera'}
                  </button>
                )}

                {battle.can_catch && (
                  <button
                    type="button"
                    className={`rpg-btn rpg-btn-sm ${subPanel === 'balls' ? 'rpg-btn-cobalt' : ''}`}
                    disabled={isFinished || busy}
                    onClick={() => setSubPanel((p) => (p === 'balls' ? null : 'balls'))}
                  >
                    <RpgBallIcon size={16} /> Ném Poké Ball (16 loại)
                  </button>
                )}

                <button
                  type="button"
                  className={`rpg-btn rpg-btn-sm ${subPanel === 'switch' ? 'rpg-btn-gold' : ''}`}
                  disabled={isFinished || busy}
                  onClick={() => setSubPanel((p) => (p === 'switch' ? null : 'switch'))}
                >
                  <RpgSwapIcon size={15} /> Đổi Pokémon (
                  {battle.player_party_summary.filter((p) => !p.fainted).length})
                </button>

                <button
                  type="button"
                  className={`rpg-btn rpg-btn-sm ${subPanel === 'items' ? 'rpg-btn-forest' : ''}`}
                  disabled={isFinished || busy || pvpFirewall}
                  onClick={() => setSubPanel((p) => (p === 'items' ? null : 'items'))}
                  title={
                    pvpFirewall
                      ? 'Tường lửa Zero-P2W PvP cấm dùng vật phẩm túi trong Đấu Xếp Hạng'
                      : 'Mở túi thuốc hồi máu & giải trạng thái'
                  }
                >
                  {pvpFirewall ? <RpgBagIcon size={15} /> : <RpgPotionIcon size={16} />}
                  {pvpFirewall ? 'Túi Thuốc (Khóa PvP)' : 'Thuốc Hồi Máu'}
                </button>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: 11, color: '#94A3B8', fontWeight: 600 }}>
                  Di chuột vào chiêu để xem STAB & Khắc hệ • Phím [1]–[4] ra đòn nhanh
                </span>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-crimson rpg-btn-sm"
                  disabled={isFinished || busy || !battle.can_run}
                  onClick={() => void handleRun()}
                  title={battle.can_run ? 'Chạy khỏi trận hoang dã' : 'Không thể chạy khỏi trận đấu này'}
                >
                  <RpgRunIcon size={15} /> Chạy trốn
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
