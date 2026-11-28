import React from 'react';
import { useGameStore } from '../store';
import {
  RpgCheckSealIcon,
  RpgCloseIcon,
  RpgShieldIcon,
  RpgSparkleIcon,
  RpgStarSealIcon,
} from './RpgIcons';

export const ToastStack: React.FC = () => {
  const toasts = useGameStore((s) => s.toasts);
  const dismissToast = useGameStore((s) => s.dismissToast);

  if (toasts.length === 0) return null;

  return (
    <div
      className="rpg-toast-stack"
      aria-live="polite"
      role="region"
      aria-label="Thông báo hệ thống"
    >
      {toasts.map((t) => {
        const Icon =
          t.level === 'success'
            ? RpgCheckSealIcon
            : t.level === 'warning'
              ? RpgStarSealIcon
              : t.level === 'error'
                ? RpgShieldIcon
                : RpgSparkleIcon;

        return (
          <div key={t.id} className={`rpg-toast rpg-toast-${t.level}`} role="status">
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 9, minWidth: 0 }}>
              <Icon size={18} style={{ flexShrink: 0, marginTop: 1 }} />
              <span style={{ lineHeight: 1.42, color: '#2A211C', wordBreak: 'break-word' }}>
                {t.text}
              </span>
            </div>
            <button
              type="button"
              className="rpg-toast-close"
              onClick={() => dismissToast(t.id)}
              aria-label="Đóng thông báo"
            >
              <RpgCloseIcon size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
