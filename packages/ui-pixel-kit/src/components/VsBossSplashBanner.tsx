import React, { useEffect, useState } from 'react';
import type { PixelAssetManager } from '@pokemon/pixel-engine';
import type { BattleMode } from '@pokemon/shared';
import { NpcPortraitFrame } from './NpcPortraitFrame';

export interface VsBossSplashBannerProps {
  battleId: string;
  mode: BattleMode;
  opponentName: string;
  opponentTitle?: string;
  skip?: boolean;
  assets?: PixelAssetManager | null;
}

const SPLASH_MODES = new Set<BattleMode>([
  'TRAINER',
  'GYM',
  'ELITE_FOUR',
  'LEGENDARY',
  'RAID_4P',
  'PVP_RANKED',
  'PVP_CUSTOM',
  'BATTLE_TOWER',
]);

export const VsBossSplashBanner: React.FC<VsBossSplashBannerProps> = ({
  battleId,
  mode,
  opponentName,
  opponentTitle,
  skip = false,
  assets,
}) => {
  const shouldShow = SPLASH_MODES.has(mode) && !skip;
  const [visible, setVisible] = useState(shouldShow);

  useEffect(() => {
    if (!shouldShow) {
      setVisible(false);
      return;
    }
    setVisible(true);
    const timer = setTimeout(() => setVisible(false), 1450);
    return () => clearTimeout(timer);
  }, [battleId, shouldShow]);

  if (!visible) return null;

  const isBoss =
    mode === 'GYM' ||
    mode === 'ELITE_FOUR' ||
    mode === 'LEGENDARY' ||
    mode === 'RAID_4P';

  return (
    <div
      className="scifi-vs-splash"
      onClick={() => setVisible(false)}
      role="status"
      aria-label={`Đối đầu ${opponentName}`}
    >
      <div className="scifi-vs-card" style={{ borderColor: isBoss ? '#FBBF24' : '#22D3EE' }}>
        <NpcPortraitFrame
          npcName={opponentName}
          npcRole={
            mode === 'GYM'
              ? 'GYM_LEADER'
              : mode === 'ELITE_FOUR'
                ? 'ELITE_FOUR'
                : mode === 'LEGENDARY' || mode === 'RAID_4P'
                  ? 'BOSS'
                  : undefined
          }
          size={72}
          assets={assets}
          accentColor={isBoss ? '#FBBF24' : '#22D3EE'}
        />
        <div className="scifi-vs-badge">VS</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 10.5, fontWeight: 800, letterSpacing: '0.08em', color: isBoss ? '#FBBF24' : '#22D3EE' }}>
            {opponentTitle || mode.replace('_', ' ')}
          </div>
          <div style={{ fontSize: 18, fontWeight: 900, color: '#F8FAFC', marginTop: 2 }}>
            {opponentName}
          </div>
          <div style={{ fontSize: 10, color: '#94A3B8', marginTop: 4 }}>
            Chạm để bỏ qua
          </div>
        </div>
      </div>
    </div>
  );
};
