import React, { useEffect, useState } from 'react';
import { POKEMON_BY_ID } from '@pokemon/game-data';
import { P2pTradeService } from '@pokemon/shared';
import { useGameStore } from '../store';
import { PokemonThumb } from './PokemonThumb';
import {
  RpgCheckSealIcon,
  RpgCloseIcon,
  RpgLockIcon,
  RpgRaidIcon,
  RpgSparkleIcon,
  RpgSwordIcon,
  RpgUserIcon,
} from './RpgIcons';

export const MultiplayerOverlay: React.FC = () => {
  const profile = useGameStore((s) => s.profile);
  const pvpQueue = useGameStore((s) => s.pvpQueue);
  const incomingChallenge = useGameStore((s) => s.incomingChallenge);
  const activeRaidLobby = useGameStore((s) => s.activeRaidLobby);
  const p2pTrade = useGameStore((s) => s.p2pTrade);
  const selectedOverworldPlayer = useGameStore((s) => s.selectedOverworldPlayer);
  const inspectedPlayer = useGameStore((s) => s.inspectedPlayer);

  const leavePvpQueue = useGameStore((s) => s.leavePvpQueue);
  const respondPvpChallenge = useGameStore((s) => s.respondPvpChallenge);
  const sendPvpChallenge = useGameStore((s) => s.sendPvpChallenge);
  const toggleRaidLobbyReady = useGameStore((s) => s.toggleRaidLobbyReady);
  const startRaidLobbyNow = useGameStore((s) => s.startRaidLobbyNow);
  const clearRaidLobby = useGameStore((s) => s.clearRaidLobby);
  const inviteP2pTrade = useGameStore((s) => s.inviteP2pTrade);
  const respondP2pTrade = useGameStore((s) => s.respondP2pTrade);
  const offerP2pTrade = useGameStore((s) => s.offerP2pTrade);
  const lockP2pTrade = useGameStore((s) => s.lockP2pTrade);
  const confirmP2pTrade = useGameStore((s) => s.confirmP2pTrade);
  const cancelP2pTrade = useGameStore((s) => s.cancelP2pTrade);
  const selectOverworldPlayer = useGameStore((s) => s.selectOverworldPlayer);

  const [nowMs, setNowMs] = useState(() => Date.now());
  useEffect(() => {
    if (!pvpQueue && !activeRaidLobby) return;
    const t = setInterval(() => setNowMs(Date.now()), 500);
    return () => clearInterval(t);
  }, [pvpQueue, activeRaidLobby]);

  if (!profile) return null;

  return (
    <>
      {/* 1. Live PvP Matchmaking Queue Floating Banner */}
      {pvpQueue && (
        <div
          className="rpg-card"
          style={{
            position: 'fixed',
            top: 64,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 85,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '8px 14px',
            borderColor: '#22D3EE',
          }}
        >
          <RpgSwordIcon size={16} />
          <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--rpg-ink)' }}>
            Đang tìm đối thủ {pvpQueue.mode} ({Math.max(0, Math.floor((nowMs - pvpQueue.startedAt) / 1000))}s / 16s ghép AI)
          </div>
          <button
            type="button"
            className="rpg-btn rpg-btn-xs rpg-btn-crimson"
            onClick={leavePvpQueue}
          >
            Hủy
          </button>
        </div>
      )}

      {/* 2. Incoming Direct PvP Duel Offer */}
      {incomingChallenge && (
        <div
          className="rpg-card"
          style={{
            position: 'fixed',
            top: 112,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 86,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '10px 14px',
            borderColor: '#FBBF24',
          }}
        >
          <RpgSwordIcon size={18} />
          <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--rpg-ink)' }}>
            {incomingChallenge.fromName} thách đấu {incomingChallenge.mode}!
          </div>
          <button
            type="button"
            className="rpg-btn rpg-btn-xs rpg-btn-forest"
            onClick={() => respondPvpChallenge(incomingChallenge.challengeId, true)}
          >
            Nhận Lời
          </button>
          <button
            type="button"
            className="rpg-btn rpg-btn-xs rpg-btn-ghost"
            onClick={() => respondPvpChallenge(incomingChallenge.challengeId, false)}
          >
            Từ Chối
          </button>
        </div>
      )}

      {/* 3. Clicked Overworld Player Quick-Action & Inspect Modal */}
      {selectedOverworldPlayer && (
        <div
          className="rpg-backdrop"
          style={{ zIndex: 92 }}
          onClick={() => selectOverworldPlayer(null)}
        >
          <div
            className="rpg-modal"
            style={{ width: 'min(420px, 94vw)', height: 'auto', maxHeight: '80vh' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="rpg-header">
              <div className="rpg-header-brand">
                <div className="rpg-header-emblem">
                  <RpgUserIcon size={18} />
                </div>
                <div>
                  <h2 className="rpg-header-title">{selectedOverworldPlayer.display_name}</h2>
                  <div className="rpg-header-sub">
                    {inspectedPlayer
                      ? `ELO ${inspectedPlayer.pvp_elo} • ${inspectedPlayer.badges_count}/8 Badges • Dex ${inspectedPlayer.pokedex_caught}`
                      : 'Đang tải thông tin Huấn Luyện Viên...'}
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="rpg-close-btn"
                onClick={() => selectOverworldPlayer(null)}
                aria-label="Đóng"
              >
                <RpgCloseIcon size={14} />
              </button>
            </div>

            <div className="rpg-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {inspectedPlayer && (
                <div className="rpg-well" style={{ display: 'flex', gap: 6, flexWrap: 'wrap', padding: 8 }}>
                  {inspectedPlayer.party_preview.map((m, idx) => (
                    <div
                      key={`${m.species_id}-${idx}`}
                      style={{
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        fontSize: 10,
                        color: 'var(--rpg-ink-muted)',
                      }}
                    >
                      <PokemonThumb speciesId={m.species_id} isShiny={m.is_shiny} size={42} showBadges={false} />
                      <span>Lv.{m.level}</span>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-gold rpg-btn-sm"
                  onClick={() => sendPvpChallenge(selectedOverworldPlayer.player_id, 'PVP_RANKED')}
                >
                  <RpgSwordIcon size={14} /> Đấu Ranked Lv.50
                </button>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-plum rpg-btn-sm"
                  onClick={() => sendPvpChallenge(selectedOverworldPlayer.player_id, 'PVP_CUSTOM')}
                >
                  <RpgSparkleIcon size={14} /> Đấu Tự Do
                </button>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-cobalt rpg-btn-sm"
                  disabled={profile.badges.length < 1}
                  title={profile.badges.length < 1 ? 'Cần Badge #1 để mở khóa Giao dịch P2P' : undefined}
                  onClick={() => inviteP2pTrade(selectedOverworldPlayer.player_id)}
                >
                  Giao Dịch P2P {profile.badges.length < 1 ? '(Cần Badge #1)' : ''}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. 20s Turn-Synced Co-op Raid Waiting Lobby */}
      {activeRaidLobby && activeRaidLobby.status === 'OPEN' && (
        <div className="rpg-backdrop" style={{ zIndex: 93 }}>
          <div
            className="rpg-modal"
            style={{ width: 'min(480px, 94vw)', height: 'auto' }}
          >
            <div className="rpg-header">
              <div className="rpg-header-brand">
                <div className="rpg-header-emblem">
                  <RpgRaidIcon size={18} />
                </div>
                <div>
                  <h2 className="rpg-header-title">
                    Phòng Chờ Raid {activeRaidLobby.mode} — {activeRaidLobby.boss_name}
                  </h2>
                  <div className="rpg-header-sub">
                    Tự động xuất phát (lấp AI nếu thiếu) sau{' '}
                    {activeRaidLobby.countdown_ends_at
                      ? Math.max(0, Math.ceil((activeRaidLobby.countdown_ends_at - nowMs) / 1000))
                      : 20}
                    s
                  </div>
                </div>
              </div>
              <button type="button" className="rpg-close-btn" onClick={clearRaidLobby}>
                <RpgCloseIcon size={14} />
              </button>
            </div>
            <div className="rpg-body" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <div className="rpg-well" style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 10 }}>
                {activeRaidLobby.members.map((m) => (
                  <div
                    key={m.id}
                    style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12.5 }}
                  >
                    <span style={{ fontWeight: 700, color: 'var(--rpg-ink)' }}>{m.display_name}</span>
                    <span className={`rpg-pill ${m.ready ? 'rpg-pill-forest' : 'rpg-pill-muted'}`}>
                      {m.ready ? 'Sẵn Sàng' : 'Đang Chuẩn Bị'}
                    </span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-cobalt rpg-btn-sm"
                  onClick={() => toggleRaidLobbyReady(activeRaidLobby.lobby_id)}
                >
                  <RpgCheckSealIcon size={14} /> Đổi Trạng Thái Sẵn Sàng
                </button>
                <button
                  type="button"
                  className="rpg-btn rpg-btn-crimson rpg-btn-sm"
                  onClick={() => startRaidLobbyNow(activeRaidLobby.lobby_id)}
                >
                  <RpgRaidIcon size={14} /> Vào Trận Ngay
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. 2-Step P2P Direct Trade Drawer */}
      {p2pTrade && (() => {
        const amLeft = p2pTrade.left.player_id === profile.id;
        const mySlot = amLeft ? p2pTrade.left : p2pTrade.right;
        const oppSlot = amLeft ? p2pTrade.right : p2pTrade.left;
        const bothLocked = p2pTrade.left.locked && p2pTrade.right.locked;

        return (
          <div className="rpg-backdrop" style={{ zIndex: 94 }}>
            <div
              className="rpg-modal"
              style={{ width: 'min(640px, 95vw)', height: 'auto', maxHeight: '88vh' }}
            >
              <div className="rpg-header">
                <div className="rpg-header-brand">
                  <div className="rpg-header-emblem">
                    <RpgSparkleIcon size={18} />
                  </div>
                  <div>
                    <h2 className="rpg-header-title">Giao Dịch P2P Trực Tiếp</h2>
                    <div className="rpg-header-sub">
                      Khóa Starter/Mythical • Xác nhận 2 bước (Khóa → Xác Nhận) • Kích hoạt Tiến hóa Trao đổi
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  className="rpg-close-btn"
                  onClick={() => cancelP2pTrade(p2pTrade.trade_id)}
                >
                  <RpgCloseIcon size={14} />
                </button>
              </div>

              <div className="rpg-body" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                  {[
                    { title: `Bạn (${mySlot.display_name})`, slot: mySlot },
                    { title: `Đối Tác (${oppSlot.display_name})`, slot: oppSlot },
                  ].map(({ title, slot }) => {
                    const sp = slot.offer_pokemon ? POKEMON_BY_ID[slot.offer_pokemon.species_id] : null;
                    return (
                      <div
                        key={slot.player_id}
                        className="rpg-well"
                        style={{
                          padding: 10,
                          borderColor: slot.locked ? '#22D3EE' : undefined,
                          display: 'flex',
                          flexDirection: 'column',
                          gap: 6,
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <strong style={{ fontSize: 12 }}>{title}</strong>
                          <span className={`rpg-pill ${slot.confirmed ? 'rpg-pill-gold' : slot.locked ? 'rpg-pill-forest' : 'rpg-pill-muted'}`}>
                            {slot.confirmed ? 'Đã Xác Nhận' : slot.locked ? 'Đã Khóa' : 'Đang Chọn'}
                          </span>
                        </div>
                        {slot.offer_pokemon ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <PokemonThumb
                              speciesId={slot.offer_pokemon.species_id}
                              isShiny={slot.offer_pokemon.is_shiny}
                              size={54}
                            />
                            <div style={{ fontSize: 11.5 }}>
                              <div style={{ fontWeight: 800 }}>
                                {slot.offer_pokemon.nickname ?? sp?.display_name} (Lv.{slot.offer_pokemon.level})
                              </div>
                              <div style={{ color: 'var(--rpg-ink-muted)' }}>
                                {slot.offer_pokemon.is_shiny ? '★ Shiny ' : ''}
                                {slot.offer_pokemon.held_item_id ? `Cầm: ${slot.offer_pokemon.held_item_id}` : 'Không vật phẩm'}
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div style={{ fontSize: 11.5, color: 'var(--rpg-ink-muted)', padding: '14px 0', textAlign: 'center' }}>
                            Chưa đặt Pokémon
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Pick Pokemon from Party/Box */}
                <div className="rpg-card" style={{ padding: 10 }}>
                  <div style={{ fontSize: 11.5, fontWeight: 700, marginBottom: 6, color: 'var(--rpg-ink-muted)' }}>
                    Chọn Pokémon để đưa lên bàn giao dịch:
                  </div>
                  <div className="rpg-scroll" style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
                    {[...profile.party, ...profile.pc_box].slice(0, 24).map((mon) => {
                      const lockReason = P2pTradeService.isPokemonTradeLocked(profile, mon);
                      const isOffered = mySlot.offer_pokemon?.uid === mon.uid;
                      return (
                        <button
                          key={mon.uid}
                          type="button"
                          disabled={Boolean(lockReason)}
                          title={lockReason ?? POKEMON_BY_ID[mon.species_id]?.display_name}
                          onClick={() => offerP2pTrade(p2pTrade.trade_id, isOffered ? null : mon.uid)}
                          className={`rpg-btn rpg-btn-xs ${isOffered ? 'rpg-btn-gold' : 'rpg-btn-ghost'}`}
                          style={{ flexDirection: 'column', minWidth: 62, padding: 4, opacity: lockReason ? 0.45 : 1 }}
                        >
                          <PokemonThumb speciesId={mon.species_id} isShiny={mon.is_shiny} size={36} showBadges={false} />
                          <span style={{ fontSize: 9.5 }}>
                            {lockReason ? <RpgLockIcon size={10} /> : `Lv.${mon.level}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  {!amLeft && !mySlot.locked && !mySlot.offer_pokemon && !oppSlot.offer_pokemon && (
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-forest rpg-btn-sm"
                      onClick={() => respondP2pTrade(p2pTrade.trade_id, true)}
                    >
                      Chấp Nhận Bàn Giao Dịch
                    </button>
                  )}
                  <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-crimson rpg-btn-sm"
                      onClick={() => cancelP2pTrade(p2pTrade.trade_id)}
                    >
                      Hủy
                    </button>
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-cobalt rpg-btn-sm"
                      disabled={mySlot.locked || (!mySlot.offer_pokemon && !oppSlot.offer_pokemon)}
                      onClick={() => lockP2pTrade(p2pTrade.trade_id)}
                    >
                      {mySlot.locked ? 'Đã Khóa' : '1. Khóa (Lock)'}
                    </button>
                    <button
                      type="button"
                      className="rpg-btn rpg-btn-gold rpg-btn-sm"
                      disabled={!bothLocked || mySlot.confirmed}
                      onClick={() => confirmP2pTrade(p2pTrade.trade_id)}
                    >
                      {mySlot.confirmed ? 'Chờ Đối Tác...' : '2. Xác Nhận (Confirm)'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </>
  );
};
