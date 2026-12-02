import React, { useState } from 'react';
import { useGameStore } from '../store';
import { RpgCheckSealIcon, RpgCloseIcon, RpgCompassIcon } from './RpgIcons';

export const OnboardingChecklist: React.FC = () => {
  const profile = useGameStore((s) => s.profile);
  const onboardingDismissed = useGameStore((s) => s.onboardingDismissed);
  const dismissOnboarding = useGameStore((s) => s.dismissOnboarding);
  const setActiveModal = useGameStore((s) => s.setActiveModal);
  const [collapsed, setCollapsed] = useState(false);

  if (!profile || onboardingDismissed) return null;

  const step1Done = Boolean(profile.starter_choice);
  const step2Done = profile.zone_id !== 'pallet_town' || profile.pokedex_seen.length >= 2;
  const step3Done = profile.pokedex_caught.length >= 2;
  const step4Done =
    Object.values(profile.quests).some((q) => q.status === 'CLAIMED') ||
    profile.badges.length > 0;

  if (step1Done && step2Done && step3Done && step4Done) {
    return null;
  }

  const steps = [
    { label: 'Chọn Starter & nhận Pokédex từ GS. Oak', done: step1Done },
    { label: 'Di chuyển lên Tuyến Đường 1 & bước vào cỏ cao', done: step2Done },
    { label: 'Bắt Pokémon Hoang dã đầu tiên của bạn', done: step3Done },
    { label: 'Nhận thưởng Nhiệm vụ [Q] hoặc chinh phục Gym 1', done: step4Done },
  ];

  const completedCount = steps.filter((s) => s.done).length;

  return (
    <div className="scifi-onboarding-box" role="region" aria-label="Hướng dẫn tân thủ">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 6,
        }}
      >
        <button
          type="button"
          className="scifi-onboarding-toggle"
          onClick={() => setCollapsed((v) => !v)}
        >
          <RpgCompassIcon size={14} />
          <span>Khởi Đầu ({completedCount}/4)</span>
        </button>
        <button
          type="button"
          className="scifi-icon-close"
          onClick={dismissOnboarding}
          title="Ẩn hướng dẫn tân thủ"
          aria-label="Ẩn hướng dẫn tân thủ"
        >
          <RpgCloseIcon size={12} />
        </button>
      </div>

      {!collapsed && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 6 }}>
          {steps.map((st, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: 11,
                color: st.done ? 'var(--rpg-ink-emerald)' : 'var(--rpg-ink)',
                textDecoration: st.done ? 'line-through' : 'none',
                opacity: st.done ? 0.72 : 1,
              }}
            >
              <span style={{ color: st.done ? 'var(--rpg-ink-emerald)' : 'var(--rpg-ink-cobalt)', fontWeight: 800 }}>
                {st.done ? <RpgCheckSealIcon size={12} /> : `${idx + 1}.`}
              </span>
              <span>{st.label}</span>
            </div>
          ))}
          <button
            type="button"
            className="rpg-btn rpg-btn-cobalt rpg-btn-xs"
            style={{ marginTop: 4 }}
            onClick={() => setActiveModal('quests')}
          >
            Mở Nhật Ký Quest [Q]
          </button>
        </div>
      )}
    </div>
  );
};
