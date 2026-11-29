import type { PixelAssetManager } from './assetLoader';
import {
  type CosmeticVisualSpec,
  resolveCosmeticSpec,
  setPixelCrisp,
} from './palette';
import type { AnchorCoord, Direction, PokemonAnchorPoints, PokemonType } from './types';

export interface PokemonOverworldOptions {
  speciesId: number;
  formId?: string | null;
  /** Center-bottom X in virtual pixels (foot position on tile). */
  x: number;
  /** Center-bottom Y in virtual pixels (foot position on tile). */
  y: number;
  facing: Direction;
  walkFrame?: number;
  timeMs?: number;
  isShiny?: boolean;
  isAlpha?: boolean;
  cosmeticId?: string | null;
  primaryType?: PokemonType;
  /** Force explicit size (default 24 for normal follower, 32 for Alpha so Trainer stays taller). */
  size?: number;
  /** Optional expression icon above partner Pokemon. */
  emote?: '!' | 'heart' | '?' | null;
}

export type BattleSpriteScaleMode = 'equal' | 'perspective';

export interface PokemonBattleOptions {
  speciesId: number;
  formId?: string | null;
  /** Center-bottom X on the battle platform (virtual pixels). */
  x: number;
  /** Center-bottom Y on the battle platform (virtual pixels). */
  y: number;
  /** 'front' (opponent) or 'back' (player). */
  side: 'front' | 'back';
  /** Target pixel sprite size: 64 (default species), 96 (mega/alpha/dynamax), 128 (Raid Boss). */
  size?: 64 | 96 | 128;
  /** Player sprite scale mode: 'equal' (1:1 baseline) or 'perspective' (1.18x foreground). */
  playerScaleMode?: BattleSpriteScaleMode;
  timeMs?: number;
  isShiny?: boolean;
  isAlpha?: boolean;
  isMega?: boolean;
  isDynamax?: boolean;
  isTerastallized?: boolean;
  teraType?: PokemonType;
  cosmeticId?: string | null;
  primaryType?: PokemonType;
  /** 0..1 hit-flash intensity (flashes bright white/crimson when struck). */
  hitFlash?: number;
  /** 0..1 attack lunge progress (nudges forward cleanly on pixel grid). */
  attackLunge?: number;
  /** 0..1 faint sink progress. */
  faintProgress?: number;
}

/**
 * Resolve anchor coordinates (in 0..64 base space or 0..1 normalized space)
 * into destination pixel coordinates on a sprite drawn at (dx, dy, size, size).
 */
export function resolveAnchorPixel(
  anchors: PokemonAnchorPoints,
  socket: 'head' | 'neck' | 'aura',
  dx: number,
  dy: number,
  size: number,
  flipX = false
): AnchorCoord {
  const raw = anchors[socket];
  const normX = raw.x <= 1 && raw.y <= 1 ? raw.x : raw.x / 64;
  const normY = raw.x <= 1 && raw.y <= 1 ? raw.y : raw.y / 64;
  const effectiveX = flipX ? 1 - normX : normX;
  return {
    x: Math.round(dx + effectiveX * size),
    y: Math.round(dy + normY * size),
  };
}

/**
 * Draw an Overworld Partner/Wild Pokemon follower (32x32 or 48x48 Alpha),
 * complete with Alpha red aura, Shiny palette-swap + sparkles, and COS-* anchor overlay.
 */
export function drawPokemonOverworld(
  ctx: CanvasRenderingContext2D,
  assets: PixelAssetManager | null,
  opts: PokemonOverworldOptions
): void {
  setPixelCrisp(ctx);
  const timeMs = opts.timeMs ?? 0;
  const isAlpha = Boolean(opts.isAlpha);
  const isShiny = Boolean(opts.isShiny);
  const size = opts.size ?? (isAlpha ? 32 : 24);
  const walk = ((opts.walkFrame ?? 0) % 4 + 4) % 4;
  const hopY = walk === 1 || walk === 3 ? -2 : Math.floor(Math.sin(timeMs * 0.005) > 0.5 ? -1 : 0);

  const dx = Math.round(opts.x - size / 2);
  const dy = Math.round(opts.y - size + 4 + hopY);

  // Soft elliptical ground contact shadow
  ctx.fillStyle = isAlpha ? 'rgba(153, 27, 27, 0.36)' : 'rgba(12, 22, 38, 0.30)';
  ctx.beginPath();
  ctx.ellipse(opts.x, opts.y - 1.5, size * 0.28, size * 0.09, 0, 0, Math.PI * 2);
  ctx.fill();

  // Alpha crimson aura behind sprite
  if (isAlpha) {
    drawAlphaAura(ctx, dx, dy, size, timeMs);
  }

  const cosmetic = resolveCosmeticSpec(opts.cosmeticId);
  const anchors = assets?.getPokemonAnchors(opts.speciesId, opts.formId) ?? {
    head: { x: 32, y: 12 },
    neck: { x: 32, y: 28 },
    aura: { x: 32, y: 34 },
  };
  const flipX = opts.facing === 'right';

  // Back-anchored aura cosmetics (wings, cape, halo) draw behind the Pokemon
  if (cosmetic && cosmetic.anchor === 'aura') {
    const pt = resolveAnchorPixel(anchors, 'aura', dx, dy, size, flipX);
    drawCosmeticOverlay(ctx, cosmetic, pt.x, pt.y, Math.max(1, Math.round(size / 32)), timeMs);
  }

  // Sprite draw (official HD PokemonDB sprite or pixel sheet fallback, aspect-preserved bottom-aligned)
  const owFrame = Math.floor(timeMs / 460) % 2;
  const rect = assets?.getPokemonSpriteRect(opts.speciesId, isShiny, owFrame, 'front', opts.formId) ?? null;
  const owFit = rect ? Math.min(size / Math.max(1, rect.sw), size / Math.max(1, rect.sh)) : 1;
  const owDrawW = rect ? Math.max(1, Math.round(rect.sw * owFit)) : size;
  const owDrawH = rect ? Math.max(1, Math.round(rect.sh * owFit)) : size;
  const owDrawX = Math.round(opts.x - owDrawW / 2);
  const owDrawY = Math.round(opts.y + 1 + hopY - owDrawH);
  ctx.save();
  if (!(assets?.isPixelCrisp ?? false) && rect && Math.max(rect.sw, rect.sh) >= 48) {
    ctx.imageSmoothingEnabled = true;
    if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
  }
  if (flipX) {
    ctx.translate(owDrawX + owDrawW, owDrawY);
    ctx.scale(-1, 1);
    if (rect) {
      ctx.drawImage(rect.image, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, owDrawW, owDrawH);
    } else if (assets) {
      assets.drawFallbackPokemon(ctx, opts.speciesId, 0, 0, size, {
        isShiny,
        primaryType: opts.primaryType,
        facing: opts.facing,
      });
    } else {
      drawEmergencyPokemonBlock(ctx, 0, 0, size, isShiny);
    }
  } else {
    if (rect) {
      ctx.drawImage(rect.image, rect.sx, rect.sy, rect.sw, rect.sh, owDrawX, owDrawY, owDrawW, owDrawH);
    } else if (assets) {
      assets.drawFallbackPokemon(ctx, opts.speciesId, dx, dy, size, {
        isShiny,
        primaryType: opts.primaryType,
        facing: opts.facing,
      });
    } else {
      drawEmergencyPokemonBlock(ctx, dx, dy, size, isShiny);
    }
  }
  ctx.restore();

  // Front-anchored cosmetics (head / neck)
  if (cosmetic && cosmetic.anchor !== 'aura') {
    const pt = resolveAnchorPixel(anchors, cosmetic.anchor, dx, dy, size, flipX);
    drawCosmeticOverlay(ctx, cosmetic, pt.x, pt.y, Math.max(1, Math.round(size / 32)), timeMs);
  }

  // Shiny sparkles
  if (isShiny) {
    drawShinySparkles(ctx, dx, dy, size, timeMs);
  }

  // Alpha crimson eyes / floating rage motes
  if (isAlpha) {
    drawAlphaMotes(ctx, dx, dy, size, timeMs);
  }

  // Optional follower emote bubble (!, heart, ?)
  if (opts.emote) {
    drawEmoteBubble(ctx, Math.round(opts.x), dy - 10, opts.emote);
  }
}

/**
 * Draw a Battle Pokemon sprite (Front or Back, 64x64 / 96x96 / 128x128 pixel-crisp)
 * with idle breathing bob, hit flash, attack lunge, Shiny Palette-Swap,
 * Alpha aura, Mega Evolution prismatic aura, and COS-* anchor overlay.
 */
export function drawPokemonBattle(
  ctx: CanvasRenderingContext2D,
  assets: PixelAssetManager | null,
  opts: PokemonBattleOptions
): void {
  setPixelCrisp(ctx);
  const timeMs = opts.timeMs ?? 0;
  const baseSize = opts.size ?? 64;
  const size = opts.isDynamax ? Math.round(baseSize * 1.25) : baseSize;
  const isShiny = Boolean(opts.isShiny);
  const isAlpha = Boolean(opts.isAlpha);
  const isMega = Boolean(opts.isMega);
  const isDynamax = Boolean(opts.isDynamax);
  const isTera = Boolean(opts.isTerastallized);
  const isBack = opts.side === 'back';
  const hitFlash = Math.max(0, Math.min(1, opts.hitFlash ?? 0));
  const lunge = Math.max(0, Math.min(1, opts.attackLunge ?? 0));
  const faint = Math.max(0, Math.min(1, opts.faintProgress ?? 0));

  // Quantized idle breathing bob (smooth HD-2D squash & stretch anchored at feet!)
  const breath = Math.sin(timeMs * 0.0042 + (isBack ? 0 : Math.PI));
  const bobY = Math.round(breath * 1.1);
  const breathScaleY = 1 + breath * 0.022;
  const breathScaleX = 1 - breath * 0.015;

  // Lunge direction: player lunges up-right, opponent lunges down-left
  const lungeAmt = Math.round(Math.sin(lunge * Math.PI) * 14);
  const lungeX = isBack ? lungeAmt : -lungeAmt;
  const lungeY = isBack ? -Math.round(lungeAmt * 0.35) : Math.round(lungeAmt * 0.35);

  // Recoil jitter when hit
  const hitJitterX = hitFlash > 0 ? (Math.floor(timeMs / 40) % 2 === 0 ? 3 : -3) : 0;
  const faintSinkY = Math.round(faint * (size * 0.7));

  const dx = Math.round(opts.x - size / 2 + lungeX + hitJitterX);
  const dy = Math.round(opts.y - size + bobY + lungeY + faintSinkY);

  ctx.save();
  // Clip at platform baseline when fainting so Pokemon sinks cleanly
  if (faint > 0) {
    ctx.beginPath();
    ctx.rect(dx - 24, dy - 32, size + 48, Math.max(0, Math.round(opts.y - (dy - 32)) + 6));
    ctx.clip();
    ctx.globalAlpha = Math.max(0, 1 - faint * 0.85);
  }

  // Soft feathered elliptical battle contact shadow (scales subtly with breathing)
  const shRx = size * 0.36 * (1 - breath * 0.04);
  const shRy = Math.max(4, size * 0.1);
  if (typeof ctx.createRadialGradient === 'function') {
    ctx.save();
    ctx.translate(opts.x + lungeX, opts.y - 1);
    ctx.scale(1, shRy / shRx);
    const sg = ctx.createRadialGradient(0, 0, 1, 0, 0, shRx);
    sg.addColorStop(0, 'rgba(10, 20, 34, 0.42)');
    sg.addColorStop(0.65, 'rgba(10, 20, 34, 0.18)');
    sg.addColorStop(1, 'rgba(10, 20, 34, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, shRx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  } else {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.30)';
    ctx.beginPath();
    ctx.ellipse(opts.x + lungeX, opts.y - 1, shRx * 0.9, shRy, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // Mega Evolution prismatic aura (behind sprite)
  if (isMega) {
    drawMegaAura(ctx, dx, dy, size, timeMs);
  }

  // Dynamax / Tera aura behind sprite
  if (isDynamax) {
    ctx.save();
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.72)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(opts.x, dy + 6 + Math.sin(timeMs * 0.004) * 2, size * 0.42, size * 0.14, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (isTera) {
    ctx.save();
    ctx.strokeStyle = 'rgba(125, 211, 252, 0.75)';
    ctx.lineWidth = 2;
    const pulse = (Math.sin(timeMs * 0.006) + 1) * 0.5;
    ctx.strokeRect(dx - 3, dy - 3, size + 6, size + 6);
    ctx.fillStyle = `rgba(224, 242, 254, ${0.35 + pulse * 0.35})`;
    ctx.beginPath();
    ctx.moveTo(opts.x, dy - 12);
    ctx.lineTo(opts.x + 6, dy - 4);
    ctx.lineTo(opts.x, dy + 2);
    ctx.lineTo(opts.x - 6, dy - 4);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Alpha red aura (behind sprite)
  if (isAlpha) {
    drawAlphaAura(ctx, dx, dy, size, timeMs);
  }

  const cosmetic = resolveCosmeticSpec(opts.cosmeticId);
  const anchors = assets?.getPokemonAnchors(opts.speciesId, opts.formId) ?? {
    head: { x: 32, y: 12 },
    neck: { x: 32, y: 28 },
    aura: { x: 32, y: 34 },
  };
  const cosScale = Math.max(1, Math.round(size / 32));

  // Aura-socket cosmetic behind sprite
  if (cosmetic && cosmetic.anchor === 'aura') {
    const pt = resolveAnchorPixel(anchors, 'aura', dx, dy, size, isBack);
    drawCosmeticOverlay(ctx, cosmetic, pt.x, pt.y, cosScale, timeMs);
  }

  // Hit-flash blink skip on alternating frames for authentic RPG battle impact feel
  const skipFlashFrame = hitFlash > 0.1 && Math.floor(timeMs / 55) % 2 === 1;
  const scaleMult = isBack && opts.playerScaleMode === 'perspective' ? 1.18 : 1;
  const targetBox = Math.round(size * scaleMult);
  let effDrawX = Math.round(opts.x + lungeX + hitJitterX - targetBox / 2);
  let effDrawY = Math.round(opts.y + bobY + lungeY + faintSinkY - targetBox);
  let effDrawSize = targetBox;

  if (!skipFlashFrame) {
    const battleFrame = Math.floor(timeMs / 520) % 2;
    const rect =
      assets?.getPokemonSpriteRect(
        opts.speciesId,
        isShiny,
        battleFrame,
        isBack ? 'back' : 'front',
        opts.formId,
      ) ?? null;
    const isTrueBack = Boolean(rect?.isTrueBack);
    // High-quality smooth scaling for BOTH front HOME and trimmed back sprites in HD-2D mode
    const useSmoothHd = !(assets?.isPixelCrisp ?? false);
    const fit = rect ? Math.min(targetBox / Math.max(1, rect.sw), targetBox / Math.max(1, rect.sh)) : 1;
    const drawW = rect ? Math.max(1, Math.round(rect.sw * fit)) : targetBox;
    const drawH = rect ? Math.max(1, Math.round(rect.sh * fit)) : targetBox;
    const drawX = Math.round(opts.x + lungeX + hitJitterX - drawW / 2);
    const drawY = Math.round(opts.y + bobY + lungeY + faintSinkY - drawH);
    effDrawX = drawX;
    effDrawY = drawY;
    effDrawSize = Math.max(drawW, drawH);

    ctx.save();
    // Apply smooth foot-anchored breathing squash-and-stretch when idle/alive
    if (faint <= 0 && hitFlash <= 0) {
      const footX = opts.x + lungeX;
      const footY = opts.y + lungeY;
      ctx.translate(footX, footY);
      ctx.scale(breathScaleX, breathScaleY);
      ctx.translate(-footX, -footY);
    }

    if (isBack && !isTrueBack) {
      // Mirror horizontally when falling back to front-view sprite (Gen 6-9 / Forms)
      ctx.save();
      if (useSmoothHd) {
        ctx.imageSmoothingEnabled = true;
        if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
      }
      ctx.translate(drawX + drawW, drawY);
      ctx.scale(-1, 1);
      if (rect) {
        ctx.drawImage(rect.image, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, drawW, drawH);
      } else if (assets) {
        assets.drawFallbackPokemon(ctx, opts.speciesId, 0, 0, targetBox, {
          isShiny,
          isBack: true,
          primaryType: opts.primaryType,
        });
      } else {
        drawEmergencyPokemonBlock(ctx, 0, 0, targetBox, isShiny);
      }
      ctx.restore();
    } else {
      ctx.save();
      if (useSmoothHd) {
        ctx.imageSmoothingEnabled = true;
        if ('imageSmoothingQuality' in ctx) ctx.imageSmoothingQuality = 'high';
      } else {
        setPixelCrisp(ctx);
      }
      if (rect) {
        ctx.drawImage(rect.image, rect.sx, rect.sy, rect.sw, rect.sh, drawX, drawY, drawW, drawH);
      } else if (assets) {
        assets.drawFallbackPokemon(ctx, opts.speciesId, drawX, drawY, targetBox, {
          isShiny,
          isBack,
          primaryType: opts.primaryType,
        });
      } else {
        drawEmergencyPokemonBlock(ctx, drawX, drawY, targetBox, isShiny);
      }
      ctx.restore();
    }

    // Brief white impact flash overlay
    if (hitFlash > 0.55) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.65, hitFlash * 0.7)})`;
      ctx.fillRect(drawX + Math.round(drawW * 0.15), drawY + Math.round(drawH * 0.15), Math.round(drawW * 0.7), Math.round(drawH * 0.7));
    }
    ctx.restore();
  }

  // Front-socket cosmetic (head / neck)
  if (cosmetic && cosmetic.anchor !== 'aura') {
    const pt = resolveAnchorPixel(anchors, cosmetic.anchor, effDrawX, effDrawY, effDrawSize, isBack);
    drawCosmeticOverlay(ctx, cosmetic, pt.x, pt.y, cosScale, timeMs);
  }

  // Foreground effects: Shiny stars, Alpha embers, Mega orbiting crystals
  if (isShiny) {
    drawShinySparkles(ctx, effDrawX, effDrawY, effDrawSize, timeMs);
  }
  if (isAlpha) {
    drawAlphaMotes(ctx, effDrawX, effDrawY, effDrawSize, timeMs);
  }
  if (isMega) {
    drawMegaForegroundParticles(ctx, effDrawX, effDrawY, effDrawSize, timeMs);
  }

  ctx.restore();
}

function drawAlphaAura(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  size: number,
  timeMs: number
): void {
  const pulse = 0.24 + 0.12 * Math.sin(timeMs * 0.008);
  const cx = dx + size * 0.5;
  const cy = dy + size * 0.55;
  const radius = size * 0.54;
  ctx.save();
  if (typeof ctx.createRadialGradient === 'function') {
    const grad = ctx.createRadialGradient(cx, cy, size * 0.12, cx, cy, radius);
    grad.addColorStop(0, `rgba(248, 113, 113, ${pulse})`);
    grad.addColorStop(0.58, `rgba(220, 38, 38, ${pulse * 0.55})`);
    grad.addColorStop(1, 'rgba(220, 38, 38, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  // Subtle crimson pixel rim sparks around feet
  const step = Math.floor(timeMs / 120);
  for (let i = 0; i < 4; i++) {
    const angle = (i * Math.PI) / 2 + step * 0.35;
    const sx = Math.round(cx + Math.cos(angle) * size * 0.38);
    const sy = Math.round(cy + Math.sin(angle) * size * 0.26);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(239, 68, 68, 0.7)' : 'rgba(252, 165, 165, 0.75)';
    ctx.fillRect(sx, sy, 2, 2);
  }
  ctx.restore();
}

function drawAlphaMotes(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  size: number,
  timeMs: number
): void {
  const step = Math.floor(timeMs / 90);
  for (let i = 0; i < 4; i++) {
    const progress = ((step + i * 5) % 16) / 16;
    const mx = dx + Math.round(((i * 0.27 + 0.12) % 0.85) * size);
    const my = dy + Math.round(size * (0.9 - progress * 0.85));
    ctx.fillStyle = i % 2 === 0 ? '#EF4444' : '#FCA5A5';
    ctx.fillRect(mx, my, 2, 2);
  }
}

function drawMegaAura(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  size: number,
  timeMs: number
): void {
  const colors: Array<[number, number, number]> = [
    [244, 114, 182],
    [96, 165, 250],
    [52, 211, 153],
    [251, 191, 36],
    [167, 139, 250],
  ];
  const idx = Math.floor(timeMs / 180) % colors.length;
  const [r1, g1, b1] = colors[idx];
  const [r2, g2, b2] = colors[(idx + 2) % colors.length];
  const cx = dx + size * 0.5;
  const cy = dy + size * 0.52;
  const radius = size * 0.58;
  ctx.save();
  if (typeof ctx.createRadialGradient === 'function') {
    const grad = ctx.createRadialGradient(cx, cy, size * 0.1, cx, cy, radius);
    grad.addColorStop(0, `rgba(${r1}, ${g1}, ${b1}, 0.34)`);
    grad.addColorStop(0.6, `rgba(${r2}, ${g2}, ${b2}, 0.16)`);
    grad.addColorStop(1, `rgba(${r2}, ${g2}, ${b2}, 0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawMegaForegroundParticles(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  size: number,
  timeMs: number
): void {
  const colors = ['#F472B6', '#38BDF8', '#FACC15', '#C084FC'];
  const cx = dx + size / 2;
  const cy = dy + size / 2;
  const rx = size * 0.48;
  const ry = size * 0.34;
  for (let i = 0; i < 4; i++) {
    const angle = timeMs * 0.004 + (i * Math.PI) / 2;
    const px = Math.round(cx + Math.cos(angle) * rx);
    const py = Math.round(cy + Math.sin(angle) * ry);
    ctx.fillStyle = colors[i];
    ctx.fillRect(px - 1, py - 1, 3, 3);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px, py, 1, 1);
  }
}

function drawShinySparkles(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  size: number,
  timeMs: number
): void {
  const cycle = Math.floor(timeMs / 180);
  const spots = [
    [0.15, 0.2],
    [0.82, 0.18],
    [0.12, 0.68],
    [0.86, 0.62],
    [0.5, 0.08],
  ];
  for (let i = 0; i < spots.length; i++) {
    if ((cycle + i * 2) % 4 !== 0) continue;
    const sx = Math.round(dx + spots[i][0] * size);
    const sy = Math.round(dy + spots[i][1] * size);
    // 4-point crisp pixel star
    ctx.fillStyle = '#FEF08A';
    ctx.fillRect(sx - 2, sy, 5, 1);
    ctx.fillRect(sx, sy - 2, 1, 5);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(sx, sy, 1, 1);
  }
}

/** Draw one of the 18 COS-* cosmetic accessories anchored at (cx, cy) with smooth HD-2D ink art. */
export function drawCosmeticOverlay(
  ctx: CanvasRenderingContext2D,
  spec: CosmeticVisualSpec,
  cx: number,
  cy: number,
  scale: number,
  timeMs: number
): void {
  const s = Math.max(1, scale);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(s, s);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const drawPill = (x: number, y: number, w: number, h: number, r: number, fill: string, stroke?: string) => {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.lineTo(x + w - rr, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
    ctx.lineTo(x + w, y + h - rr);
    ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
    ctx.lineTo(x + rr, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
    ctx.lineTo(x, y + rr);
    ctx.quadraticCurveTo(x, y, x + rr, y);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 0.75;
      ctx.stroke();
    }
  };

  switch (spec.shape) {
    case 'crown':
    case 'crest': {
      ctx.beginPath();
      ctx.moveTo(-4.5, 1);
      ctx.lineTo(-4.8, -2.8);
      ctx.lineTo(-2.2, -1.0);
      ctx.lineTo(0, -4.4);
      ctx.lineTo(2.2, -1.0);
      ctx.lineTo(4.8, -2.8);
      ctx.lineTo(4.5, 1);
      ctx.closePath();
      ctx.fillStyle = spec.primary;
      ctx.fill();
      ctx.strokeStyle = spec.outline;
      ctx.lineWidth = 0.85;
      ctx.stroke();
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(0, -1.2, 1.1, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wreath': {
      ctx.strokeStyle = spec.outline;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, -0.5, 5, 2.2, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = spec.primary;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      for (const fx of [-2.8, 0, 2.8]) {
        ctx.fillStyle = spec.accent;
        ctx.beginPath();
        ctx.arc(fx, -2.1, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'visor': {
      drawPill(-5.5, -1.6, 11, 3.4, 1.2, spec.outline);
      drawPill(-4.6, -1.0, 4.1, 2.2, 0.8, spec.primary);
      drawPill(0.5, -1.0, 4.1, 2.2, 0.8, spec.primary);
      ctx.fillStyle = spec.accent;
      ctx.fillRect(-3.6, -0.6, 1.8, 0.8);
      ctx.fillRect(1.5, -0.6, 1.8, 0.8);
      break;
    }
    case 'headband': {
      const wave = Math.sin(timeMs * 0.008) * 0.9;
      drawPill(-5.5, -1.6, 11, 2.6, 1.0, spec.primary, spec.outline);
      ctx.beginPath();
      ctx.moveTo(4.6, -0.5);
      ctx.quadraticCurveTo(7.4, 0.4 + wave, 8.2, 2.6 + wave);
      ctx.lineTo(5.8, 2.4 + wave);
      ctx.closePath();
      ctx.fillStyle = spec.primary;
      ctx.fill();
      ctx.strokeStyle = spec.outline;
      ctx.lineWidth = 0.65;
      ctx.stroke();
      drawPill(-1.6, -1.3, 3.2, 1.9, 0.6, spec.accent);
      break;
    }
    case 'orbit': {
      const a = timeMs * 0.0048;
      for (let i = 0; i < 3; i++) {
        const ang = a + (i * Math.PI * 2) / 3;
        const ox = Math.cos(ang) * 6.5;
        const oy = Math.sin(ang) * 2.2 - 2.2;
        ctx.fillStyle = spec.outline;
        ctx.beginPath();
        ctx.arc(ox, oy, 1.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = i === 0 ? spec.accent : spec.primary;
        ctx.beginPath();
        ctx.arc(ox, oy, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'bowtie': {
      ctx.fillStyle = spec.primary;
      ctx.strokeStyle = spec.outline;
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      ctx.moveTo(-4.8, -2.0);
      ctx.lineTo(-0.5, 0);
      ctx.lineTo(-4.8, 2.0);
      ctx.closePath();
      ctx.moveTo(4.8, -2.0);
      ctx.lineTo(0.5, 0);
      ctx.lineTo(4.8, 2.0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 1.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      break;
    }
    case 'scarf':
    case 'bandana': {
      const flutter = Math.sin(timeMs * 0.008) * 1.1;
      drawPill(-5.5, -1.6, 11, 3.0, 1.2, spec.primary, spec.outline);
      ctx.beginPath();
      ctx.moveTo(1.6, 0.8);
      ctx.quadraticCurveTo(4.8, 2.4 + flutter, 5.4, 4.8 + flutter);
      ctx.lineTo(2.4, 4.4 + flutter);
      ctx.closePath();
      ctx.fillStyle = spec.primary;
      ctx.fill();
      ctx.strokeStyle = spec.outline;
      ctx.lineWidth = 0.7;
      ctx.stroke();
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(0, 0, 1.0, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'collar':
    case 'monocle': {
      drawPill(-5.0, -1.5, 10, 2.6, 1.0, spec.primary, spec.outline);
      ctx.fillStyle = spec.accent;
      ctx.beginPath();
      ctx.arc(-2.2, -0.2, 0.9, 0, Math.PI * 2);
      ctx.arc(2.2, -0.2, 0.9, 0, Math.PI * 2);
      ctx.fill();
      break;
    }
    case 'wings':
    case 'fairy_wings': {
      const flap = Math.sin(timeMs * 0.01) * 1.4;
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        ctx.beginPath();
        ctx.moveTo(3.2, -0.5);
        ctx.quadraticCurveTo(10.5, -6.5 + flap, 12.2, -1.5 + flap);
        ctx.quadraticCurveTo(10.2, 3.4 + flap * 0.5, 3.5, 2.2);
        ctx.closePath();
        ctx.fillStyle = spec.primary;
        ctx.fill();
        ctx.strokeStyle = spec.outline;
        ctx.lineWidth = 0.8;
        ctx.stroke();
        ctx.fillStyle = spec.accent;
        ctx.beginPath();
        ctx.ellipse(7.5, -1.2 + flap * 0.5, 2.2, 1.1, -0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      break;
    }
    case 'halo': {
      ctx.strokeStyle = spec.outline;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.ellipse(0, -9.2, 5.2, 1.8, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = spec.accent;
      ctx.lineWidth = 1.4;
      ctx.stroke();
      break;
    }
    case 'wisps': {
      const a = timeMs * 0.004;
      for (let i = 0; i < 3; i++) {
        const ang = a + (i * Math.PI * 2) / 3;
        const wx = Math.cos(ang) * 9.5;
        const wy = Math.sin(ang) * 5.2;
        ctx.fillStyle = spec.primary;
        ctx.beginPath();
        ctx.arc(wx, wy, 2.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = spec.accent;
        ctx.beginPath();
        ctx.arc(wx, wy, 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'cape':
    case 'capelet':
    case 'pauldrons': {
      const sway = Math.sin(timeMs * 0.006) * 0.9;
      ctx.beginPath();
      ctx.moveTo(-6.5, -2.5);
      ctx.lineTo(6.5, -2.5);
      ctx.quadraticCurveTo(8.2 + sway, 2.0, 7.2 + sway, 4.8);
      ctx.lineTo(-7.2 + sway, 4.8);
      ctx.quadraticCurveTo(-8.2 + sway, 2.0, -6.5, -2.5);
      ctx.closePath();
      ctx.fillStyle = spec.primary;
      ctx.fill();
      ctx.strokeStyle = spec.outline;
      ctx.lineWidth = 0.8;
      ctx.stroke();
      ctx.fillStyle = spec.accent;
      ctx.fillRect(-5.2, -1.8, 10.4, 1.1);
      break;
    }
  }

  ctx.restore();
}

function drawEmoteBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  emote: '!' | 'heart' | '?'
): void {
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(cx - 6, cy - 6, 12, 11);
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cx - 5, cy - 5, 10, 9);
  ctx.fillRect(cx - 1, cy + 4, 2, 2);

  if (emote === '!') {
    ctx.fillStyle = '#EF4444';
    ctx.fillRect(cx - 1, cy - 4, 2, 4);
    ctx.fillRect(cx - 1, cy + 1, 2, 2);
  } else if (emote === 'heart') {
    ctx.fillStyle = '#EC4899';
    ctx.fillRect(cx - 3, cy - 3, 2, 2);
    ctx.fillRect(cx + 1, cy - 3, 2, 2);
    ctx.fillRect(cx - 3, cy - 1, 6, 2);
    ctx.fillRect(cx - 2, cy + 1, 4, 1);
    ctx.fillRect(cx - 1, cy + 2, 2, 1);
  } else {
    ctx.fillStyle = '#3B82F6';
    ctx.fillRect(cx - 2, cy - 4, 4, 1);
    ctx.fillRect(cx + 1, cy - 3, 1, 2);
    ctx.fillRect(cx - 1, cy - 1, 2, 1);
    ctx.fillRect(cx - 1, cy + 1, 2, 2);
  }
}

function drawEmergencyPokemonBlock(
  ctx: CanvasRenderingContext2D,
  dx: number,
  dy: number,
  size: number,
  isShiny: boolean
): void {
  const pad = Math.round(size * 0.2);
  ctx.fillStyle = '#1E293B';
  ctx.fillRect(dx + pad - 2, dy + pad - 2, size - pad * 2 + 4, size - pad * 2 + 4);
  ctx.fillStyle = isShiny ? '#FACC15' : '#6390F0';
  ctx.fillRect(dx + pad, dy + pad, size - pad * 2, size - pad * 2);
}
