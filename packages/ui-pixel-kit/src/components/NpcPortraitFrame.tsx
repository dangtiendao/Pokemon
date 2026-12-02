import React, { useEffect, useRef } from 'react';
import { NPCS_BY_ID } from '@pokemon/game-data';
import { resolveHdCharacterKey, type PixelAssetManager } from '@pokemon/pixel-engine';
import { getSharedAssetManager, subscribeAssetReady } from '../assetBridge';

export interface NpcPortraitFrameProps {
  npcId?: string;
  npcName: string;
  npcRole?: string;
  size?: number;
  assets?: PixelAssetManager | null;
  accentColor?: string;
}

export const NpcPortraitFrame: React.FC<NpcPortraitFrameProps> = ({
  npcId,
  npcName,
  npcRole,
  size = 68,
  assets,
  accentColor = '#22D3EE',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resolvedAssets = assets ?? getSharedAssetManager();

  useEffect(() => {
    const draw = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(size * dpr);
      canvas.height = Math.round(size * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      const npcDef = npcId ? NPCS_BY_ID[npcId] : undefined;
      const role = (npcRole ?? npcDef?.role) as
        | 'NPC'
        | 'GYM_LEADER'
        | 'ELITE_FOUR'
        | 'CHAMPION'
        | 'RIVAL'
        | 'ROCKET'
        | 'NURSE'
        | 'MART'
        | 'TUTOR'
        | 'LEGENDARY'
        | 'NPC_QUEST'
        | 'BOSS'
        | undefined;

      // 1. Check custom Gemini Chrome portrait first
      const portraitImg =
        (npcId ? resolvedAssets.getPortraitImage(npcId) : null) ??
        resolvedAssets.getPortraitImage(npcName) ??
        (role ? resolvedAssets.getPortraitImage(role.toLowerCase()) : null);

      if (portraitImg) {
        const iw = portraitImg.naturalWidth || portraitImg.width;
        const ih = portraitImg.naturalHeight || portraitImg.height;
        const scale = Math.min(size / Math.max(1, iw), size / Math.max(1, ih));
        const dw = Math.round(iw * scale);
        const dh = Math.round(ih * scale);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(portraitImg, Math.round((size - dw) / 2), Math.round((size - dh) / 2), dw, dh);
      } else {
        // 2. Crisp bust crop fallback from characterSheets
        const charKey = resolveHdCharacterKey({
          x: 0,
          y: 0,
          facing: 'down',
          npcName,
          npcRole: role,
        });
        const lookup = charKey ? resolvedAssets.getCharacterSpriteRect(charKey, 'down', 0, true) : null;
        if (lookup) {
          const r = lookup.rect;
          // Crop top 72% (head + torso bust) cleanly
          const cropH = Math.round(r.sh * 0.72);
          const cropW = Math.round(r.sw * 0.84);
          const sx = r.sx + Math.round((r.sw - cropW) / 2);
          const sy = r.sy + Math.round(r.sh * 0.04);
          const fit = Math.min((size - 6) / Math.max(1, cropW), (size - 6) / Math.max(1, cropH));
          const dw = Math.round(cropW * fit);
          const dh = Math.round(cropH * fit);
          ctx.imageSmoothingEnabled = true;
          ctx.drawImage(r.image, sx, sy, cropW, cropH, Math.round((size - dw) / 2), size - dh - 2, dw, dh);
        } else {
          // Minimal hologram silhouette fallback
          ctx.fillStyle = 'rgba(34, 211, 238, 0.25)';
          ctx.beginPath();
          ctx.arc(size / 2, size * 0.38, size * 0.18, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(size / 2, size * 0.85, size * 0.3, Math.PI, 0);
          ctx.fill();
        }
      }

      // Subtle holographic scanlines
      ctx.fillStyle = 'rgba(34, 211, 238, 0.09)';
      for (let y = 2; y < size; y += 4) {
        ctx.fillRect(0, y, size, 1);
      }
    };

    draw();
    return subscribeAssetReady(draw);
  }, [npcId, npcName, npcRole, size, resolvedAssets]);

  return (
    <div
      className="scifi-portrait-frame"
      style={{
        width: size,
        height: size,
        flexShrink: 0,
        borderColor: accentColor,
      }}
    >
      <canvas
        ref={canvasRef}
        style={{ width: size, height: size, display: 'block' }}
        aria-label={`Chân dung ${npcName}`}
      />
    </div>
  );
};
