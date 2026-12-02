import React from 'react';
import { MOVES_BY_NAME, POKEMON_BY_ID } from '@pokemon/game-data';
import { useGameStore } from '../store';
import { PokemonThumb } from './PokemonThumb';
import { RpgCloseIcon, RpgSparkleIcon } from './RpgIcons';
import { TypeBadge } from './TypeBadge';

export const MoveLearnAndEvolutionModal: React.FC = () => {
  const profile = useGameStore((s) => s.profile);
  const activeBattle = useGameStore((s) => s.activeBattle);
  const evolutionCeremony = useGameStore((s) => s.evolutionCeremony);
  const dismissEvolutionCeremony = useGameStore((s) => s.dismissEvolutionCeremony);
  const resolvePendingMoveLearn = useGameStore((s) => s.resolvePendingMoveLearn);

  // 1. Evolution Ceremony Overlay (Success or Shattered Item + Pity)
  if (evolutionCeremony) {
    const fromSp = POKEMON_BY_ID[evolutionCeremony.fromSpeciesId];
    const toSp = POKEMON_BY_ID[evolutionCeremony.toSpeciesId];
    const pct = Math.round(evolutionCeremony.chance * 100);

    return (
      <div
        className="px-modal-backdrop rpg-backdrop"
        style={{ zIndex: 80 }}
        onClick={dismissEvolutionCeremony}
        role="dialog"
        aria-modal="true"
        aria-label="Kết quả Tiến hóa"
      >
        <div
          className="scifi-ceremony-card"
          onClick={(e) => e.stopPropagation()}
          style={{
            borderColor: evolutionCeremony.success ? '#22D3EE' : '#F87171',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <RpgSparkleIcon size={20} />
              <strong style={{ fontSize: 16, color: evolutionCeremony.success ? '#22D3EE' : '#F87171' }}>
                {evolutionCeremony.success ? 'TIẾN HÓA THÀNH CÔNG!' : 'TIẾN HÓA THẤT BẠI!'}
              </strong>
            </div>
            <button
              type="button"
              className="rpg-btn rpg-btn-ghost rpg-btn-xs"
              onClick={dismissEvolutionCeremony}
              aria-label="Đóng"
            >
              <RpgCloseIcon size={14} />
            </button>
          </div>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 18,
              padding: '16px 8px',
            }}
          >
            <div className="scifi-evo-stage">
              <PokemonThumb speciesId={evolutionCeremony.fromSpeciesId} size={76} showBadges={false} />
              <span style={{ fontSize: 11, color: 'var(--rpg-ink-muted)' }}>{fromSp?.display_name ?? `#${evolutionCeremony.fromSpeciesId}`}</span>
            </div>
            <div style={{ fontSize: 22, fontWeight: 900, color: evolutionCeremony.success ? 'var(--rpg-ink-gold)' : 'var(--rpg-ink-crimson)' }}>
              {evolutionCeremony.success ? '⟶' : '✕'}
            </div>
            <div className="scifi-evo-stage">
              <PokemonThumb speciesId={evolutionCeremony.toSpeciesId} size={86} showBadges={false} />
              <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--rpg-ink)' }}>
                {toSp?.display_name ?? `#${evolutionCeremony.toSpeciesId}`}
              </span>
            </div>
          </div>

          <p style={{ margin: 0, fontSize: 13, lineHeight: 1.5, color: 'var(--rpg-ink-muted)', textAlign: 'center' }}>
            {evolutionCeremony.success
              ? `${fromSp?.display_name ?? 'Pokémon'} đã đột phá giới hạn (tỷ lệ ${pct}%) và tiến hóa thành ${toSp?.display_name ?? 'dạng mới'}!`
              : `Vật phẩm tiến hóa đã bị tiêu hao ở mức tỷ lệ ${pct}%. Pokémon được tích lũy +4% Pity cho lần thử tiếp theo (hiện tại: ${evolutionCeremony.pityCount} lần).`}
          </p>

          <button
            type="button"
            className={`rpg-btn ${evolutionCeremony.success ? 'rpg-btn-gold' : 'rpg-btn-cobalt'}`}
            style={{ marginTop: 14, width: '100%', justifyContent: 'center' }}
            onClick={dismissEvolutionCeremony}
          >
            Tiếp Tục Hành Trình
          </button>
        </div>
      </div>
    );
  }

  // 2. Pending Level-up Move Learn Prompt (outside active battle)
  if (!activeBattle && profile?.pending_move_learns && profile.pending_move_learns.length > 0) {
    const pending = profile.pending_move_learns[0]!;
    const mon =
      profile.party.find((p) => p.uid === pending.pokemon_uid) ??
      profile.pc_box.find((p) => p.uid === pending.pokemon_uid);
    const moveDef = MOVES_BY_NAME[pending.move_name];
    const sp = mon ? POKEMON_BY_ID[mon.species_id] : undefined;

    if (!mon || !moveDef) {
      return null;
    }

    return (
      <div
        className="px-modal-backdrop rpg-backdrop"
        style={{ zIndex: 78 }}
        role="dialog"
        aria-modal="true"
        aria-label="Học chiêu mới"
      >
        <div className="scifi-ceremony-card" style={{ maxWidth: 460 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <PokemonThumb speciesId={mon.species_id} size={54} isShiny={mon.is_shiny} isAlpha={mon.is_alpha} />
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11, color: 'var(--rpg-ink-cobalt)', fontWeight: 700, textTransform: 'uppercase' }}>
                Chiêu Thức Mới Mở Khóa ({profile.pending_move_learns.length} chờ)
              </div>
              <strong style={{ fontSize: 15, color: 'var(--rpg-ink)' }}>
                {mon.nickname ?? sp?.display_name ?? `#${mon.species_id}`} muốn học{' '}
                <span style={{ color: 'var(--rpg-ink-gold)' }}>{moveDef.name_vi ?? moveDef.display_name}</span>
              </strong>
            </div>
          </div>

          <div
            className="rpg-card"
            style={{ marginTop: 10, padding: '8px 10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}
          >
            <div>
              <strong style={{ fontSize: 13 }}>{moveDef.name_vi ?? moveDef.display_name}</strong>
              <div style={{ fontSize: 11, color: 'var(--rpg-ink-muted)' }}>
                {moveDef.category.toUpperCase()} • Pow {moveDef.power ?? '—'} • Acc {moveDef.accuracy ?? '—'} • PP {moveDef.pp}
              </div>
            </div>
            <TypeBadge type={moveDef.type} size="sm" />
          </div>

          <div style={{ fontSize: 12, color: '#94A3B8', marginTop: 10, marginBottom: 6 }}>
            Chọn 1 chiêu hiện tại để thay thế (chiêu cũ vẫn lưu trong Nhớ Lại Chiêu):
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            {mon.moves.map((slot, idx) => {
              const sDef = MOVES_BY_NAME[slot.move_name];
              return (
                <button
                  key={`${slot.move_name}_${idx}`}
                  type="button"
                  className="rpg-card"
                  style={{ padding: '8px 10px', textAlign: 'left', cursor: 'pointer', display: 'flex', flexDirection: 'column', gap: 4 }}
                  onClick={() => void resolvePendingMoveLearn(mon.uid, pending.move_name, idx)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 4 }}>
                    <strong style={{ fontSize: 12.5 }}>{sDef?.name_vi ?? sDef?.display_name ?? slot.move_name}</strong>
                    {sDef && <TypeBadge type={sDef.type} size="xs" />}
                  </div>
                  <span style={{ fontSize: 10.5, color: '#94A3B8' }}>
                    Pow {sDef?.power ?? '—'} • PP {slot.max_pp}
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="rpg-btn rpg-btn-ghost rpg-btn-sm"
            style={{ marginTop: 10, width: '100%', justifyContent: 'center' }}
            onClick={() => void resolvePendingMoveLearn(mon.uid, pending.move_name, null)}
          >
            Bỏ qua lúc này (vẫn lưu vào Move Relearner)
          </button>
        </div>
      </div>
    );
  }

  return null;
};
