import React, { useEffect, useRef, useState } from 'react';
import { COSMETICS_BY_ID, NATIONAL_POKEDEX_BY_ID, POKEMON_BY_ID } from '@pokemon/game-data';
import { drawPokemonBattle, type PixelAssetManager } from '@pokemon/pixel-engine';
import { getSharedAssetManager, subscribeAssetReady } from '../assetBridge';
import { useGameStore } from '../store';

export interface PokemonThumbProps {
  speciesId: number;
  formId?: string | null;
  size?: number;
  spriteSize?: 64 | 96 | 128;
  isShiny?: boolean;
  isAlpha?: boolean;
  isMega?: boolean;
  cosmeticId?: string | null;
  side?: 'front' | 'back';
  animate?: boolean;
  showBadges?: boolean;
  assets?: PixelAssetManager | null;
  className?: string;
}

export const PokemonThumb: React.FC<PokemonThumbProps> = ({
  speciesId,
  formId = null,
  size = 56,
  spriteSize = 128,
  isShiny = false,
  isAlpha = false,
  isMega = false,
  cosmeticId = null,
  side = 'front',
  animate = false,
  showBadges = true,
  assets,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const batterySaver = useGameStore((s) => s.batterySaver);
  const [assetTick, setAssetTick] = useState(0);

  useEffect(() => {
    const unsub = subscribeAssetReady(() => {
      setAssetTick((n) => n + 1);
    });
    return unsub;
  }, []);

  const mgr = assets ?? getSharedAssetManager();
  const isPixelCrisp = mgr.isPixelCrisp;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const species = POKEMON_BY_ID[speciesId] ?? NATIONAL_POKEDEX_BY_ID[speciesId];
    const primaryType = species?.types[0] ?? 'normal';
    const internal = spriteSize;

    const renderFrame = (timeMs: number) => {
      ctx.clearRect(0, 0, internal, internal);
      drawPokemonBattle(ctx, mgr, {
        speciesId,
        formId,
        x: Math.round(internal / 2),
        y: Math.round(internal * 0.92),
        side,
        size: spriteSize,
        timeMs,
        isShiny,
        isAlpha,
        isMega,
        cosmeticId,
        primaryType,
      });
    };

    if (!animate || batterySaver) {
      renderFrame(0);
      return;
    }

    let rafId = 0;
    let lastDraw = 0;
    const loop = (now: number) => {
      if (now - lastDraw >= 90) {
        lastDraw = now;
        renderFrame(now);
      }
      rafId = requestAnimationFrame(loop);
    };
    renderFrame(0);
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [speciesId, formId, spriteSize, isShiny, isAlpha, isMega, cosmeticId, side, animate, batterySaver, mgr, assetTick]);

  const cosmetic = cosmeticId ? COSMETICS_BY_ID[cosmeticId] : null;

  return (
    <div
      className={`px-thumb-wrap ${className}`}
      style={{
        position: 'relative',
        width: size,
        height: size,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
      }}
    >
      <canvas
        ref={canvasRef}
        width={spriteSize}
        height={spriteSize}
        className={isPixelCrisp ? 'pixelated' : undefined}
        style={{
          width: size,
          height: size,
          display: 'block',
          imageRendering: isPixelCrisp ? 'pixelated' : 'auto',
        }}
      />
      {showBadges && (isShiny || isAlpha || cosmetic) && (
        <div
          style={{
            position: 'absolute',
            top: 1,
            right: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 2,
            pointerEvents: 'none',
          }}
        >
          {isShiny && (
            <span
              title="Shiny ★"
              style={{
                background: '#92400e',
                color: '#fde047',
                border: '1px solid #fbbf24',
                borderRadius: 2,
                fontSize: 9,
                fontWeight: 800,
                lineHeight: 1,
                padding: '1px 3px',
              }}
            >
              ★
            </span>
          )}
          {isAlpha && (
            <span
              title="Alpha α"
              style={{
                background: '#7f1d1d',
                color: '#fecaca',
                border: '1px solid #ef4444',
                borderRadius: 2,
                fontSize: 9,
                fontWeight: 800,
                lineHeight: 1,
                padding: '1px 3px',
              }}
            >
              α
            </span>
          )}
          {cosmetic && (
            <span
              title={`Trang sức: ${cosmetic.name_vi}`}
              style={{
                background: cosmetic.color,
                color: '#0b1120',
                border: '1px solid #060911',
                borderRadius: 2,
                fontSize: 8,
                fontWeight: 900,
                lineHeight: 1,
                padding: '1px 2px',
              }}
            >
              ✦
            </span>
          )}
        </div>
      )}
    </div>
  );
};
