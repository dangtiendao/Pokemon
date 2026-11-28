import { parseHexRgb, TYPE_PALETTE, VIRTUAL_HEIGHT, VIRTUAL_WIDTH } from './palette';
import type { StatusVfxStyle, VfxRenderContext } from './moveVfxTypes';
import type { PokemonType, PrimaryStatus } from './types';

// ---------------------------------------------------------------------------
// Math & Color Utilities
// ---------------------------------------------------------------------------

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge0 === edge1) return x < edge0 ? 0 : 1;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

/** Convert a hex color string to an `rgba(r, g, b, alpha)` CSS color safely. */
function hexRgba(hex: string, alpha: number, fallbackRgb: [number, number, number] = [255, 255, 255]): string {
  const rgb = parseHexRgb(hex) ?? fallbackRgb;
  const a = clamp01(alpha);
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a.toFixed(3)})`;
}

/** Compute unit direction and angle from actor to target, safely handling zero distance. */
function computeVector(
  actorX: number,
  actorY: number,
  targetX: number,
  targetY: number,
  actorSide: 'player' | 'opponent'
): { dx: number; dy: number; dist: number; ux: number; uy: number; angle: number } {
  const rawDx = targetX - actorX;
  const rawDy = targetY - actorY;
  const rawDist = Math.hypot(rawDx, rawDy);
  if (rawDist >= 2) {
    return {
      dx: rawDx,
      dy: rawDy,
      dist: rawDist,
      ux: rawDx / rawDist,
      uy: rawDy / rawDist,
      angle: Math.atan2(rawDy, rawDx),
    };
  }
  const fallbackAngle = actorSide === 'player' ? -0.43 : Math.PI - 0.43;
  const fallbackDist = 180;
  const ux = Math.cos(fallbackAngle);
  const uy = Math.sin(fallbackAngle);
  return {
    dx: ux * fallbackDist,
    dy: uy * fallbackDist,
    dist: fallbackDist,
    ux,
    uy,
    angle: fallbackAngle,
  };
}

// ---------------------------------------------------------------------------
// Defensive Canvas 2D Helpers (Safe on minimal mock test contexts)
// ---------------------------------------------------------------------------

function safeRadialFill(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  stops: ReadonlyArray<[number, string]>,
  fallbackColor: string
): string | CanvasGradient {
  const outer = Math.max(0.5, rOuter);
  const inner = Math.max(0, Math.min(outer - 0.1, rInner));
  if (typeof ctx.createRadialGradient === 'function') {
    const grad = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
    for (const [offset, color] of stops) {
      grad.addColorStop(clamp01(offset), color);
    }
    return grad;
  }
  return fallbackColor;
}

function safeLinearFill(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: ReadonlyArray<[number, string]>,
  fallbackColor: string
): string | CanvasGradient {
  if (typeof ctx.createLinearGradient === 'function') {
    const grad = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [offset, color] of stops) {
      grad.addColorStop(clamp01(offset), color);
    }
    return grad;
  }
  return fallbackColor;
}

function traceEllipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  rotation = 0,
  startAngle = 0,
  endAngle = Math.PI * 2
): void {
  const safeRx = Math.max(0.2, rx);
  const safeRy = Math.max(0.2, ry);
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(cx, cy, safeRx, safeRy, rotation, startAngle, endAngle);
    return;
  }
  const steps = 20;
  const cosR = Math.cos(rotation);
  const sinR = Math.sin(rotation);
  for (let i = 0; i <= steps; i++) {
    const a = lerp(startAngle, endAngle, i / steps);
    const lx = Math.cos(a) * safeRx;
    const ly = Math.sin(a) * safeRy;
    const px = cx + lx * cosR - ly * sinR;
    const py = cy + lx * sinR + ly * cosR;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
}

function safeQuadCurve(
  ctx: CanvasRenderingContext2D,
  cpx: number,
  cpy: number,
  x: number,
  y: number
): void {
  if (typeof ctx.quadraticCurveTo === 'function') {
    ctx.quadraticCurveTo(cpx, cpy, x, y);
  } else {
    ctx.lineTo(x, y);
  }
}

function safeBezierCurve(
  ctx: CanvasRenderingContext2D,
  cp1x: number,
  cp1y: number,
  cp2x: number,
  cp2y: number,
  x: number,
  y: number
): void {
  if (typeof ctx.bezierCurveTo === 'function') {
    ctx.bezierCurveTo(cp1x, cp1y, cp2x, cp2y, x, y);
  } else {
    ctx.lineTo(x, y);
  }
}

function drawSoftGlowOrb(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  coreColor: string,
  midColor: string,
  alpha: number
): void {
  const r = Math.max(1, radius);
  const a = clamp01(alpha);
  if (a <= 0.005) return;
  ctx.save();
  ctx.globalAlpha *= a;
  ctx.fillStyle = safeRadialFill(
    ctx,
    cx,
    cy,
    0.5,
    r,
    [
      [0, coreColor],
      [0.42, midColor],
      [1, hexRgba(midColor, 0)],
    ],
    hexRgba(midColor, 0.45)
  );
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Canonical Vector Shape Primitives
// ---------------------------------------------------------------------------

/** Crisp 4-point Pokémon sparkle star. */
function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  innerR: number,
  rot: number,
  fill: string,
  coreColor = '#FFFFFF'
): void {
  const rOut = Math.max(1, outerR);
  const rIn = Math.max(0.4, innerR);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4;
    const r = i % 2 === 0 ? rOut : rIn;
    const px = Math.cos(a) * r;
    const py = Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();

  if (rOut >= 3.5) {
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      const r = (i % 2 === 0 ? rOut : rIn) * 0.48;
      const px = Math.cos(a) * r;
      const py = Math.sin(a) * r;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = coreColor;
    ctx.fill();
  }
  ctx.restore();
}

/** Crisp vector-drawn eighth-note (♪) or beamed double eighth-note (♫). */
function drawMusicalNote(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  rot: number,
  fill: string,
  outline: string,
  doubleBeamed: boolean
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  if (doubleBeamed) {
    // Two noteheads, two stems, slanted thick beam (♫)
    // Outline pass
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(-2.2, 2.6);
    ctx.lineTo(-2.2, -7.8);
    ctx.lineTo(6.2, -9.8);
    ctx.lineTo(6.2, 0.8);
    ctx.stroke();

    // Fill stems & slanted beam
    ctx.strokeStyle = fill;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2.2, 2.6);
    ctx.lineTo(-2.2, -7.8);
    ctx.moveTo(6.2, 0.8);
    ctx.lineTo(6.2, -9.8);
    ctx.stroke();

    ctx.fillStyle = fill;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.9;
    ctx.beginPath();
    ctx.moveTo(-2.8, -8.5);
    ctx.lineTo(6.8, -10.6);
    ctx.lineTo(6.8, -7.8);
    ctx.lineTo(-2.8, -5.7);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Left notehead
    ctx.beginPath();
    traceEllipse(ctx, -4.5, 3.0, 3.2, 2.2, -0.35);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();

    // Right notehead
    ctx.beginPath();
    traceEllipse(ctx, 3.9, 1.2, 3.2, 2.2, -0.35);
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.stroke();

    // Specular glints on noteheads
    ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
    ctx.beginPath();
    ctx.arc(-5.3, 2.3, 0.9, 0, Math.PI * 2);
    ctx.arc(3.1, 0.5, 0.9, 0, Math.PI * 2);
    ctx.fill();
  } else {
    // Single eighth-note (♪) with curved flag
    ctx.strokeStyle = outline;
    ctx.lineWidth = 3.1;
    ctx.beginPath();
    ctx.moveTo(1.8, 2.2);
    ctx.lineTo(1.8, -8.8);
    safeQuadCurve(ctx, 7.6, -7.6, 5.8, -2.5);
    ctx.stroke();

    ctx.strokeStyle = fill;
    ctx.lineWidth = 1.7;
    ctx.beginPath();
    ctx.moveTo(1.8, 2.2);
    ctx.lineTo(1.8, -8.8);
    safeQuadCurve(ctx, 7.4, -7.6, 5.8, -2.6);
    ctx.stroke();

    ctx.fillStyle = fill;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 0.95;
    ctx.beginPath();
    traceEllipse(ctx, -0.8, 2.8, 3.4, 2.3, -0.35);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = 'rgba(255, 255, 255, 0.75)';
    ctx.beginPath();
    ctx.arc(-1.6, 2.1, 0.95, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

/** Crisp double-chevron arrow (▲▲ / ▼▼) for canonical stat buffs & debuffs. */
function drawDoubleChevron(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  height: number,
  dir: 'up' | 'down',
  fill: string,
  outline: string,
  highlight = '#FFFFFF'
): void {
  const s = dir === 'up' ? -1 : 1;
  const hw = width * 0.5;
  const thick = Math.max(2.1, height * 0.34);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineJoin = 'round';

  for (let k = 0; k < 2; k++) {
    const oy = (k - 0.5) * height * 0.72 * -s;
    ctx.beginPath();
    ctx.moveTo(0, oy + s * height * 0.5);
    ctx.lineTo(hw, oy - s * height * 0.12);
    ctx.lineTo(hw, oy - s * height * 0.12 - s * thick);
    ctx.lineTo(0, oy + s * height * 0.5 - s * thick);
    ctx.lineTo(-hw, oy - s * height * 0.12 - s * thick);
    ctx.lineTo(-hw, oy - s * height * 0.12);
    ctx.closePath();

    ctx.fillStyle = fill;
    ctx.fill();
    ctx.strokeStyle = outline;
    ctx.lineWidth = 1.05;
    ctx.stroke();

    // Inner bright ridge
    ctx.save();
    ctx.strokeStyle = highlight;
    ctx.lineWidth = 0.9;
    ctx.globalAlpha *= 0.85;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.65, oy - s * height * 0.08 - s * thick * 0.45);
    ctx.lineTo(0, oy + s * height * 0.5 - s * thick * 0.55);
    ctx.lineTo(hw * 0.65, oy - s * height * 0.08 - s * thick * 0.45);
    ctx.stroke();
    ctx.restore();
  }

  ctx.restore();
}

/** Crisp healing `+` cross symbol. */
function drawPlusCross(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  outline: string
): void {
  const arm = Math.max(2, size);
  const w = Math.max(1.4, arm * 0.36);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  ctx.moveTo(-w, -arm);
  ctx.lineTo(w, -arm);
  ctx.lineTo(w, -w);
  ctx.lineTo(arm, -w);
  ctx.lineTo(arm, w);
  ctx.lineTo(w, w);
  ctx.lineTo(w, arm);
  ctx.lineTo(-w, arm);
  ctx.lineTo(-w, w);
  ctx.lineTo(-arm, w);
  ctx.lineTo(-arm, -w);
  ctx.lineTo(-w, -w);
  ctx.closePath();

  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 0.9;
  ctx.stroke();
  ctx.restore();
}

/** Glossy Charm / Sweet Kiss vector heart. */
function drawHeart(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  rot: number,
  fill: string,
  outline: string
): void {
  const s = Math.max(2, size);
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rot);
  ctx.beginPath();
  ctx.moveTo(0, s * 0.38);
  safeBezierCurve(ctx, -s * 0.05, -s * 0.15, -s * 0.95, -s * 0.25, -s * 0.85, -s * 0.65);
  safeBezierCurve(ctx, -s * 0.72, -s * 1.05, -s * 0.12, -s * 0.95, 0, -s * 0.52);
  safeBezierCurve(ctx, s * 0.12, -s * 0.95, s * 0.72, -s * 1.05, s * 0.85, -s * 0.65);
  safeBezierCurve(ctx, s * 0.95, -s * 0.25, s * 0.05, -s * 0.15, 0, s * 0.38);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 1.0;
  ctx.stroke();

  // Glossy specular dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
  ctx.beginPath();
  ctx.arc(-s * 0.36, -s * 0.56, Math.max(0.8, s * 0.15), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Crisp regular hexagon path for barriers & terrain grids. */
function traceHexagon(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number, rot = 0): void {
  const safeR = Math.max(1, r);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = rot + (i * Math.PI) / 3;
    const px = cx + Math.cos(a) * safeR;
    const py = cy + Math.sin(a) * safeR;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

/** Stylized vector `'Z'` for Sleep / Rest / Yawn VFX and status aura. */
function drawSleepZ(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  outline: string,
  alpha: number
): void {
  const s = Math.max(2.5, size);
  const hw = s * 0.45;
  const hh = s * 0.52;
  ctx.save();
  ctx.globalAlpha *= clamp01(alpha);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Soft outer sleep-bubble sheen
  ctx.fillStyle = 'rgba(186, 230, 253, 0.22)';
  ctx.beginPath();
  ctx.arc(cx, cy, s * 0.88, 0, Math.PI * 2);
  ctx.fill();

  // Crisp outlined vector 'Z'
  ctx.beginPath();
  ctx.moveTo(cx - hw, cy - hh);
  ctx.lineTo(cx + hw, cy - hh);
  ctx.lineTo(cx - hw, cy + hh);
  ctx.lineTo(cx + hw, cy + hh);

  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(2.2, s * 0.34);
  ctx.stroke();

  ctx.strokeStyle = fill;
  ctx.lineWidth = Math.max(1.1, s * 0.18);
  ctx.stroke();
  ctx.restore();
}

/** Glossy translucent poison/water bubble with crescent highlight. */
function drawGlossBubble(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fillColor: string,
  rimColor: string,
  alpha: number
): void {
  const rad = Math.max(1.2, r);
  ctx.save();
  ctx.globalAlpha *= clamp01(alpha);
  ctx.fillStyle = safeRadialFill(
    ctx,
    cx - rad * 0.28,
    cy - rad * 0.28,
    rad * 0.1,
    rad,
    [
      [0, 'rgba(255, 255, 255, 0.72)'],
      [0.35, hexRgba(fillColor, 0.72)],
      [1, hexRgba(fillColor, 0.92)],
    ],
    hexRgba(fillColor, 0.78)
  );
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = rimColor;
  ctx.lineWidth = 0.95;
  ctx.stroke();

  // Tiny white highlight dot
  ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
  ctx.beginPath();
  ctx.arc(cx - rad * 0.32, cy - rad * 0.32, Math.max(0.6, rad * 0.24), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Piercing stylized anime Pokémon eye for Leer / Glare / Scary Face / Mean Look. */
function drawAnimeEye(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  w: number,
  h: number,
  tiltSign: 1 | -1,
  irisColor: string,
  glowColor: string,
  openRatio: number,
  reptileSlit: boolean
): void {
  const open = clamp01(openRatio);
  if (open <= 0.04) return;
  const hw = w * 0.5;
  const hh = Math.max(1.2, h * 0.5 * open);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(tiltSign * 0.16);

  // Outer fiery glow halo
  drawSoftGlowOrb(ctx, 0, 0, Math.max(w, h) * 0.85, '#FFFFFF', glowColor, 0.55 * open);

  // Fierce upper brow shadow ridge
  ctx.strokeStyle = '#0F172A';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-hw * 1.08, -hh * 0.15);
  safeQuadCurve(ctx, 0, -hh * 1.45, hw * 1.08, -hh * 0.25);
  ctx.stroke();

  // Sharp almond sclera silhouette
  ctx.beginPath();
  ctx.moveTo(-hw, 0);
  safeQuadCurve(ctx, -hw * 0.2, -hh * 1.35, hw, -hh * 0.15);
  safeQuadCurve(ctx, hw * 0.25, hh * 1.25, -hw, 0);
  ctx.closePath();
  ctx.fillStyle = '#FFFBEB';
  ctx.fill();
  ctx.strokeStyle = '#1E1B4B';
  ctx.lineWidth = 1.35;
  ctx.stroke();

  // Glowing iris
  const irisR = Math.min(hw * 0.48, hh * 0.88);
  ctx.fillStyle = irisColor;
  ctx.beginPath();
  traceEllipse(ctx, 0, 0, irisR, irisR * 0.92, 0);
  ctx.fill();

  // Vertical slit or diamond fierce pupil
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  if (reptileSlit) {
    traceEllipse(ctx, 0, 0, Math.max(0.8, irisR * 0.24), Math.max(1.2, irisR * 0.85), 0);
  } else {
    ctx.moveTo(0, -irisR * 0.72);
    ctx.lineTo(irisR * 0.38, 0);
    ctx.lineTo(0, irisR * 0.72);
    ctx.lineTo(-irisR * 0.38, 0);
    ctx.closePath();
  }
  ctx.fill();

  // Sharp specular eye highlight
  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.arc(-irisR * 0.35, -irisR * 0.32, Math.max(0.9, irisR * 0.28), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** Iconic spectral blade for Swords Dance. */
function drawSpectralSword(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  length: number,
  angle: number,
  bladeMain: string,
  bladeEdge: string,
  hiltGold: string,
  alpha: number
): void {
  const len = Math.max(10, length);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha *= clamp01(alpha);

  // Subtle cyan/white glow aura behind sword
  drawSoftGlowOrb(ctx, 0, -len * 0.15, len * 0.55, '#FFFFFF', bladeMain, 0.35);

  // Double-edged tapered steel blade
  ctx.beginPath();
  ctx.moveTo(0, -len * 0.65); // sharp tip
  ctx.lineTo(len * 0.12, -len * 0.42);
  ctx.lineTo(len * 0.1, len * 0.18);
  ctx.lineTo(-len * 0.1, len * 0.18);
  ctx.lineTo(-len * 0.12, -len * 0.42);
  ctx.closePath();
  ctx.fillStyle = safeLinearFill(
    ctx,
    -len * 0.12,
    0,
    len * 0.12,
    0,
    [
      [0, bladeMain],
      [0.48, '#FFFFFF'],
      [1, bladeEdge],
    ],
    bladeMain
  );
  ctx.fill();
  ctx.strokeStyle = '#1E3A8A';
  ctx.lineWidth = 0.85;
  ctx.stroke();

  // Center blade fuller glint
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(0, -len * 0.58);
  ctx.lineTo(0, len * 0.14);
  ctx.stroke();

  // Golden crossguard
  ctx.fillStyle = hiltGold;
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-len * 0.24, len * 0.16);
  ctx.lineTo(len * 0.24, len * 0.16);
  ctx.lineTo(len * 0.19, len * 0.25);
  ctx.lineTo(-len * 0.19, len * 0.25);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Grip & diamond pommel
  ctx.fillStyle = '#334155';
  ctx.fillRect(-len * 0.045, len * 0.25, len * 0.09, len * 0.18);
  ctx.fillStyle = hiltGold;
  ctx.beginPath();
  ctx.arc(0, len * 0.45, len * 0.075, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Tapered flame wisp teardrop used in Burn status bursts & persistent BRN aura. */
function drawFlameWisp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  width: number,
  height: number,
  sway: number,
  outerColor: string,
  innerColor: string,
  alpha: number
): void {
  const hw = Math.max(1.2, width * 0.5);
  const h = Math.max(3, height);
  ctx.save();
  ctx.globalAlpha *= clamp01(alpha);
  ctx.translate(x, y);

  ctx.beginPath();
  ctx.moveTo(0, 0);
  safeBezierCurve(ctx, hw * 1.25, -h * 0.22, hw * 0.95 + sway, -h * 0.7, sway * 1.4, -h);
  safeBezierCurve(ctx, -hw * 0.95 + sway, -h * 0.7, -hw * 1.25, -h * 0.22, 0, 0);
  ctx.closePath();
  ctx.fillStyle = outerColor;
  ctx.fill();

  // Bright golden inner core
  ctx.beginPath();
  ctx.moveTo(0, -h * 0.08);
  safeBezierCurve(ctx, hw * 0.62, -h * 0.25, hw * 0.45 + sway * 0.6, -h * 0.56, sway * 0.8, -h * 0.72);
  safeBezierCurve(ctx, -hw * 0.45 + sway * 0.6, -h * 0.56, -hw * 0.62, -h * 0.25, 0, -h * 0.08);
  ctx.closePath();
  ctx.fillStyle = innerColor;
  ctx.fill();
  ctx.restore();
}

/** Sharp jagged lightning polyline between two points. */
function drawJaggedBolt(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  segments: number,
  jitter: number,
  seed: number,
  outerColor: string,
  coreColor: string,
  lineWidth: number
): void {
  const segs = Math.max(2, segments);
  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  const pts: Array<[number, number]> = [[x0, y0]];
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const envelope = Math.sin(t * Math.PI);
    const wave = Math.sin(seed * 1.73 + i * 2.91) * 0.65 + (i % 2 === 0 ? 0.35 : -0.35);
    const offset = wave * jitter * envelope;
    pts.push([x0 + dx * t + nx * offset, y0 + dy * t + ny * offset]);
  }
  pts.push([x1, y1]);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
  ctx.strokeStyle = outerColor;
  ctx.lineWidth = lineWidth * 2.1;
  ctx.stroke();

  ctx.strokeStyle = coreColor;
  ctx.lineWidth = Math.max(0.8, lineWidth * 0.85);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// 1. sound_wave (Growl, Sing, Hyper Voice, Perish Song, Screech, Roar, Supersonic, Metal Sound)
// ---------------------------------------------------------------------------

function drawSoundWaveVfx(rc: VfxRenderContext, p: number): void {
  const { ctx, spec, moveType, actorX, actorY, targetX, targetY, actorSide, timeMs, lowPowerMode } = rc;
  const variant = (spec.variant ?? '').toLowerCase();
  const isHarsh =
    variant.includes('screech') ||
    variant.includes('roar') ||
    variant.includes('supersonic') ||
    variant.includes('metal') ||
    variant.includes('uproar') ||
    variant.includes('boomburst') ||
    variant.includes('snarl') ||
    variant.includes('overdrive') ||
    variant.includes('clang') ||
    variant.includes('harsh') ||
    variant.includes('sonic') ||
    variant.includes('bug_buzz');
  const isPerish = variant.includes('perish');

  const vec = computeVector(actorX, actorY, targetX, targetY, actorSide);
  const ox = actorX + vec.ux * 14;
  const oy = actorY + vec.uy * 14 - 4;
  const fade = p > 0.78 ? (1 - p) / 0.22 : smoothstep(0, 0.08, p);

  const primary = isHarsh ? (spec.primaryColor || '#EF4444') : isPerish ? '#8B5CF6' : (spec.primaryColor || '#38BDF8');
  const secondary = isHarsh ? '#FACC15' : isPerish ? '#312E81' : (spec.secondaryColor || '#F472B6');
  const accent = isHarsh ? '#FEF08A' : (spec.accentColor || '#FFFFFF');

  ctx.save();
  ctx.globalAlpha = clamp01(fade);

  // Brief caster vocal emission glow
  if (p < 0.45) {
    const emitPulse = Math.sin((p / 0.45) * Math.PI);
    drawSoftGlowOrb(ctx, ox, oy, 12 + emitPulse * 14, '#FFFFFF', primary, 0.55 * emitPulse);
  }

  // Concentric expanding curved sound-wave arcs radiating toward target
  const waveCount = lowPowerMode ? 3 : 5;
  const halfSpan = isHarsh ? 0.62 : 0.56;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let w = 0; w < waveCount; w++) {
    const delay = w * 0.12;
    const localP = (p - delay) / (1 - delay * 0.55);
    if (localP <= 0 || localP >= 1) continue;

    const travel = easeOutCubic(localP);
    const radius = 14 + travel * (vec.dist * 0.94);
    const arcAlpha = Math.sin(localP * Math.PI) * (isHarsh ? 0.95 : 0.88);
    const waveColor = w % 2 === 0 ? primary : secondary;

    ctx.save();
    ctx.globalAlpha *= clamp01(arcAlpha);

    if (isHarsh) {
      // Jagged harsh sawtooth acoustic shockwave arc (Screech / Roar / Supersonic / Metal Sound)
      const teeth = lowPowerMode ? 10 : 16;
      ctx.beginPath();
      for (let i = 0; i <= teeth; i++) {
        const frac = i / teeth;
        const a = vec.angle - halfSpan + frac * halfSpan * 2;
        const amp = (i % 2 === 0 ? 1 : -1) * (4.2 + Math.sin(timeMs * 0.04 + w + i) * 1.4);
        const r = radius + amp * Math.sin(frac * Math.PI);
        const px = ox + Math.cos(a) * r;
        const py = oy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = hexRgba(waveColor, 0.48);
      ctx.lineWidth = 6.2;
      ctx.stroke();

      ctx.strokeStyle = waveColor;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    } else {
      // Smooth vibrant harmonic sound-wave arc
      const segs = 18;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const frac = i / segs;
        const a = vec.angle - halfSpan + frac * halfSpan * 2;
        const ripple = Math.sin(frac * Math.PI * 5 + timeMs * 0.025 + w) * 1.6 * Math.sin(frac * Math.PI);
        const r = radius + ripple;
        const px = ox + Math.cos(a) * r;
        const py = oy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = hexRgba(waveColor, 0.4);
      ctx.lineWidth = 5.4;
      ctx.stroke();

      ctx.strokeStyle = waveColor;
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 0.9;
      ctx.stroke();
    }

    ctx.restore();
  }

  if (isHarsh) {
    // Aggressive supersonic target shock rings + crimson-yellow jagged burst spikes on impact
    const hitP = smoothstep(0.32, 0.92, p);
    if (hitP > 0) {
      const impactAlpha = Math.sin(hitP * Math.PI);
      const spikes = lowPowerMode ? 6 : 10;
      ctx.save();
      ctx.globalAlpha *= clamp01(impactAlpha);
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2 + timeMs * 0.008;
        const r0 = 10 + hitP * 12;
        const r1 = 22 + hitP * 26;
        ctx.strokeStyle = i % 2 === 0 ? '#EF4444' : '#FACC15';
        ctx.lineWidth = 2.1;
        ctx.beginPath();
        ctx.moveTo(targetX + Math.cos(a) * r0, targetY + Math.sin(a) * r0 * 0.8);
        ctx.lineTo(targetX + Math.cos(a) * r1, targetY + Math.sin(a) * r1 * 0.8);
        ctx.stroke();
      }
      ctx.strokeStyle = '#FEF08A';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      traceEllipse(ctx, targetX, targetY, 12 + hitP * 34, 8 + hitP * 22);
      ctx.stroke();
      ctx.restore();
    }
  } else {
    // Stylized floating musical eighth-notes (♪ and ♫) drifting cleanly toward target!
    const noteColors = isPerish
      ? ['#A855F7', '#C084FC', '#818CF8', '#E9D5FF']
      : moveType === 'fairy'
        ? ['#F472B6', '#FBCFE8', '#FDE047', '#C084FC']
        : ['#F472B6', '#38BDF8', '#FDE047', '#4ADE80', '#C084FC', '#FB923C'];
    const noteCount = lowPowerMode ? 4 : 6;
    const perpX = -vec.uy;
    const perpY = vec.ux;

    for (let i = 0; i < noteCount; i++) {
      const nDelay = i * 0.085;
      const np = (p - nDelay) / (1 - nDelay * 0.5);
      if (np <= 0 || np >= 1) continue;

      const t = easeOutCubic(np);
      const lane = ((i % 3) - 1) * 18;
      const sway = Math.sin(np * Math.PI * 3 + i * 1.9) * 12 + lane * Math.sin(np * Math.PI);
      const lift = -Math.sin(np * Math.PI) * 16 - np * 8;
      const nx = lerp(ox, targetX, t) + perpX * sway;
      const ny = lerp(oy, targetY, t) + perpY * sway + lift;
      const scale = 0.75 + Math.sin(np * Math.PI) * 0.42;
      const rot = Math.sin(np * Math.PI * 2.5 + i) * 0.24;
      const nAlpha = Math.sin(np * Math.PI);

      ctx.save();
      ctx.globalAlpha *= clamp01(nAlpha);
      drawMusicalNote(
        ctx,
        nx,
        ny,
        scale,
        rot,
        noteColors[i % noteColors.length],
        isPerish ? '#1E1B4B' : '#0F172A',
        i % 2 === 1
      );
      ctx.restore();
    }

    // Perish Song haunting violet aura rings around arena center
    if (isPerish) {
      const rp = easeOutCubic(p);
      ctx.save();
      ctx.globalAlpha *= 0.55 * (1 - rp);
      ctx.strokeStyle = '#C084FC';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      traceEllipse(ctx, VIRTUAL_WIDTH * 0.5, VIRTUAL_HEIGHT * 0.55, 30 + rp * 200, 14 + rp * 82);
      ctx.stroke();
      ctx.restore();
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 2. gaze_intimidate (Leer, Glare, Scary Face, Mean Look, Hypnosis, Confuse Ray, Charm, Sweet Kiss)
// ---------------------------------------------------------------------------

function drawGazeIntimidateVfx(rc: VfxRenderContext, p: number): void {
  const { ctx, spec, moveType, actorX, actorY, targetX, targetY, actorSide, timeMs, lowPowerMode } = rc;
  const variant = (spec.variant ?? '').toLowerCase();

  const isHypnotic =
    variant.includes('hypnosis') ||
    variant.includes('confuse') ||
    variant.includes('nightmare') ||
    variant.includes('swagger') ||
    variant.includes('flatter') ||
    variant.includes('teeter') ||
    variant.includes('miracle_eye') ||
    variant.includes('telekinesis') ||
    variant.includes('psycho') ||
    variant.includes('flash');

  const isCharm =
    variant.includes('charm') ||
    variant.includes('sweet_kiss') ||
    variant.includes('attract') ||
    variant.includes('captivate') ||
    variant.includes('lovely_kiss') ||
    variant.includes('baby_doll') ||
    variant.includes('play_nice') ||
    variant.includes('cute') ||
    variant.includes('heart') ||
    (moveType === 'fairy' && !isHypnotic && !variant.includes('leer') && !variant.includes('glare'));

  const vec = computeVector(actorX, actorY, targetX, targetY, actorSide);
  const fade = p > 0.8 ? (1 - p) / 0.2 : smoothstep(0, 0.08, p);

  ctx.save();
  ctx.globalAlpha = clamp01(fade);

  if (isHypnotic) {
    // Rotating hypnotic psychedelic rings spiraling from caster toward target
    const ringCount = lowPowerMode ? 4 : 6;
    const psyColors = variant.includes('confuse')
      ? ['#A855F7', '#FACC15', '#38BDF8', '#E879F9']
      : ['#F472B6', '#22D3EE', '#A855F7', '#FDE047'];

    for (let i = 0; i < ringCount; i++) {
      const delay = i * 0.09;
      const lp = (p - delay) / (1 - delay * 0.45);
      if (lp <= 0 || lp >= 1) continue;
      const t = easeInOutCubic(lp);
      const rx = lerp(actorX + vec.ux * 16, targetX, t);
      const ry = lerp(actorY - 8, targetY - 2, t) + Math.sin(lp * Math.PI * 3 + i) * 5;
      const rad = 10 + Math.sin(lp * Math.PI) * 18;
      const ringAlpha = Math.sin(lp * Math.PI) * 0.92;

      ctx.save();
      ctx.globalAlpha *= clamp01(ringAlpha);
      ctx.translate(rx, ry);
      ctx.rotate(vec.angle + lp * 5.2 + i);
      ctx.strokeStyle = psyColors[i % psyColors.length];
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      traceEllipse(ctx, 0, 0, rad * 0.65, rad, 0);
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      traceEllipse(ctx, 0, 0, rad * 0.44, rad * 0.72, 0);
      ctx.stroke();
      ctx.restore();
    }

    // Hypnotic spinning Archimedean spiral vortex + orbiting orbs around target
    const vortexP = smoothstep(0.28, 0.94, p);
    if (vortexP > 0) {
      const vAlpha = Math.sin(vortexP * Math.PI);
      ctx.save();
      ctx.globalAlpha *= clamp01(vAlpha);
      ctx.translate(targetX, targetY);
      ctx.rotate(timeMs * 0.009);

      ctx.strokeStyle = variant.includes('confuse') ? '#E879F9' : '#22D3EE';
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      const turns = 28;
      for (let i = 0; i <= turns; i++) {
        const a = i * 0.42;
        const r = i * 1.15 * Math.min(1, vortexP * 1.4);
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r * 0.78;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Orbiting eerie confuse-ray motes
      const orbCount = lowPowerMode ? 3 : 4;
      for (let i = 0; i < orbCount; i++) {
        const a = (i / orbCount) * Math.PI * 2 - vortexP * 6.5;
        const ox = Math.cos(a) * 28;
        const oy = Math.sin(a) * 14 - 10;
        drawSoftGlowOrb(ctx, ox, oy, 7, '#FFFFFF', psyColors[i % psyColors.length], 0.9);
      }
      ctx.restore();
    }
  } else if (isCharm) {
    // Floating glossy pink hearts & twinkling fairy sparkles (Charm / Sweet Kiss / Attract)
    const heartCount = lowPowerMode ? 5 : 8;
    const heartPalette = ['#F472B6', '#FB7185', '#F9A8D4', '#EC4899'];
    const perpX = -vec.uy;
    const perpY = vec.ux;

    // Soft rosy aura blooming on target
    const bloomP = smoothstep(0.22, 0.88, p);
    if (bloomP > 0) {
      drawSoftGlowOrb(
        ctx,
        targetX,
        targetY,
        18 + bloomP * 30,
        '#FDF2F8',
        '#F472B6',
        0.48 * Math.sin(bloomP * Math.PI)
      );
    }

    for (let i = 0; i < heartCount; i++) {
      const delay = i * 0.065;
      const lp = (p - delay) / (1 - delay * 0.45);
      if (lp <= 0 || lp >= 1) continue;
      const t = easeOutCubic(lp);
      const isOrbitHeart = i >= heartCount - 3;

      let hx: number;
      let hy: number;
      if (isOrbitHeart) {
        const a = (i * 2.1) + lp * 4.5;
        hx = targetX + Math.cos(a) * (16 + lp * 16);
        hy = targetY - 6 + Math.sin(a) * 10 - lp * 18;
      } else {
        const sway = Math.sin(lp * Math.PI * 2.4 + i * 1.6) * 16;
        hx = lerp(actorX + vec.ux * 10, targetX, t) + perpX * sway;
        hy = lerp(actorY - 10, targetY - 8, t) + perpY * sway - Math.sin(lp * Math.PI) * 22;
      }

      const hSize = 5.5 + (i % 3) * 1.8;
      const hRot = Math.sin(lp * Math.PI * 3 + i) * 0.28;
      ctx.save();
      ctx.globalAlpha *= clamp01(Math.sin(lp * Math.PI));
      drawHeart(ctx, hx, hy, hSize, hRot, heartPalette[i % heartPalette.length], '#831843');
      ctx.restore();
    }

    // Twinkling golden/pink 4-point sparkles
    const starCount = lowPowerMode ? 4 : 7;
    for (let i = 0; i < starCount; i++) {
      const sp = (p * 1.35 + i * 0.14) % 1;
      const a = i * 1.7 + p * 2.2;
      const sx = targetX + Math.cos(a) * (14 + sp * 22);
      const sy = targetY - 6 + Math.sin(a) * (12 + sp * 14) - sp * 12;
      const r = (2.8 + (i % 2) * 2.0) * Math.sin(sp * Math.PI);
      if (r > 0.6) {
        drawFourPointStar(ctx, sx, sy, r, r * 0.32, sp * Math.PI, i % 2 === 0 ? '#FEF08A' : '#FBCFE8');
      }
    }
  } else {
    // Piercing glowing stylized crimson/amber anime eyes flashing near attacker + sharp beam glints!
    const isGlare = variant.includes('glare');
    const isMeanLook = variant.includes('mean_look') || variant.includes('scary');
    const irisColor = isGlare ? '#FACC15' : isMeanLook ? '#C026D3' : (spec.primaryColor || '#EF4444');
    const beamColor = isGlare ? '#FDE047' : isMeanLook ? '#E879F9' : '#FB7185';
    const glowColor = isGlare ? '#F59E0B' : '#DC2626';

    const eyeAnchorX = isMeanLook ? lerp(actorX, targetX, 0.72) : actorX + vec.ux * 22;
    const eyeAnchorY = isMeanLook ? targetY - 22 : actorY - 24;
    const eyeSep = isMeanLook ? 21 : 17;
    const eyeW = isMeanLook ? 22 : 18;
    const eyeH = isMeanLook ? 13 : 11;

    // Dramatic dark contrast halo behind the blazing eyes
    const openRatio = p < 0.22 ? easeOutCubic(p / 0.22) : p > 0.78 ? (1 - p) / 0.22 : 1;
    drawSoftGlowOrb(ctx, eyeAnchorX, eyeAnchorY, 34, 'rgba(15, 23, 42, 0.52)', '#0F172A', 0.65 * openRatio);

    const leftEyeX = eyeAnchorX - eyeSep;
    const rightEyeX = eyeAnchorX + eyeSep;
    const eyeY = eyeAnchorY;

    // Sharp beam glints firing from both piercing eyes directly into target!
    const beamPhase = smoothstep(0.18, 0.74, p);
    if (beamPhase > 0 && p < 0.82) {
      const beamAlpha = Math.sin(smoothstep(0.18, 0.82, p) * Math.PI);
      const reach = easeOutCubic(Math.min(1, (p - 0.18) / 0.26));
      const txL = lerp(leftEyeX, targetX - 6, reach);
      const tyL = lerp(eyeY, targetY - 2, reach);
      const txR = lerp(rightEyeX, targetX + 6, reach);
      const tyR = lerp(eyeY, targetY + 2, reach);

      ctx.save();
      ctx.globalAlpha *= clamp01(beamAlpha);
      ctx.lineCap = 'round';

      // Outer crimson/amber glow beams
      ctx.strokeStyle = hexRgba(glowColor, 0.55);
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(leftEyeX, eyeY);
      ctx.lineTo(txL, tyL);
      ctx.moveTo(rightEyeX, eyeY);
      ctx.lineTo(txR, tyR);
      ctx.stroke();

      // Inner razor-sharp white-amber cores
      ctx.strokeStyle = beamColor;
      ctx.lineWidth = 2.6;
      ctx.stroke();

      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      ctx.restore();

      // Target intimidation flash + sharp threat lines on impact
      if (reach > 0.75) {
        const hitAlpha = beamAlpha * 0.9;
        drawSoftGlowOrb(ctx, targetX, targetY, 24, '#FFFFFF', glowColor, hitAlpha * 0.55);
        ctx.save();
        ctx.globalAlpha *= clamp01(hitAlpha);
        ctx.strokeStyle = beamColor;
        ctx.lineWidth = 1.6;
        for (let k = 0; k < 4; k++) {
          const a = (k * Math.PI) / 2 + Math.PI / 4;
          ctx.beginPath();
          ctx.moveTo(targetX + Math.cos(a) * 14, targetY + Math.sin(a) * 12);
          ctx.lineTo(targetX + Math.cos(a) * 28, targetY + Math.sin(a) * 22);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Draw both piercing anime eyes cleanly on top of beam origins
    drawAnimeEye(ctx, leftEyeX, eyeY, eyeW, eyeH, 1, irisColor, glowColor, openRatio, isGlare);
    drawAnimeEye(ctx, rightEyeX, eyeY, eyeW, eyeH, -1, irisColor, glowColor, openRatio, isGlare);

    // Classic anime eye-flash 4-point glint star on left eye!
    if (p > 0.14 && p < 0.58) {
      const glint = Math.sin(((p - 0.14) / 0.44) * Math.PI);
      drawFourPointStar(ctx, leftEyeX - 2, eyeY - 1, 13 * glint, 2.2 * glint, p * 1.4, '#FEF08A', '#FFFFFF');
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 3. stat_boost (Swords Dance, Dragon Dance, Quiver Dance, Calm Mind, Bulk Up, Agility, etc.)
// ---------------------------------------------------------------------------

function drawStatBoostVfx(rc: VfxRenderContext, p: number): void {
  const { ctx, spec, actorX, actorY, targetX, targetY, lowPowerMode } = rc;
  const variant = (spec.variant ?? '').toLowerCase();
  const cx = spec.targetSelf === false ? targetX : actorX;
  const cy = spec.targetSelf === false ? targetY : actorY;

  const isSwordsDance = variant.includes('swords_dance') || variant.includes('sword');
  const isDance =
    !isSwordsDance &&
    (variant.includes('dragon_dance') ||
      variant.includes('quiver_dance') ||
      variant.includes('victory_dance') ||
      variant.includes('fiery_dance') ||
      variant.includes('geomancy') ||
      variant.includes('tail_glow') ||
      variant.includes('shell_smash') ||
      variant.includes('dance'));

  const fade = p > 0.82 ? (1 - p) / 0.18 : smoothstep(0, 0.08, p);
  ctx.save();
  ctx.globalAlpha = clamp01(fade);

  if (isSwordsDance) {
    // Iconic 6 luminous steel-blue/white spectral swords materializing in an ellipse,
    // rotating rapidly, and thrusting upward with a golden flash!
    const spinPhase = clamp01((p - 0.12) / 0.56);
    const thrustPhase = smoothstep(0.64, 0.96, p);
    const appear = smoothstep(0, 0.18, p);

    // Glowing arena ground circle beneath caster
    ctx.save();
    ctx.strokeStyle = thrustPhase > 0.1 ? '#FDE047' : '#38BDF8';
    ctx.lineWidth = 2.0;
    ctx.globalAlpha *= 0.72;
    ctx.beginPath();
    traceEllipse(ctx, cx, cy + 24, 38 + thrustPhase * 12, 11 + thrustPhase * 3);
    ctx.stroke();
    ctx.restore();

    // Golden-cyan vertical flash column when swords thrust skyward!
    if (thrustPhase > 0) {
      const flashAlpha = Math.sin(thrustPhase * Math.PI);
      const colW = 34 + flashAlpha * 28;
      ctx.save();
      ctx.globalAlpha *= clamp01(flashAlpha * 0.75);
      ctx.fillStyle = safeLinearFill(
        ctx,
        cx - colW * 0.5,
        cy,
        cx + colW * 0.5,
        cy,
        [
          [0, 'rgba(56, 189, 248, 0)'],
          [0.25, 'rgba(56, 189, 248, 0.55)'],
          [0.5, 'rgba(254, 240, 138, 0.88)'],
          [0.75, 'rgba(56, 189, 248, 0.55)'],
          [1, 'rgba(56, 189, 248, 0)'],
        ],
        'rgba(254, 240, 138, 0.45)'
      );
      ctx.fillRect(cx - colW * 0.5, cy - 66, colW, 96);
      ctx.restore();
    }

    // 6 orbiting spectral swords (depth-sorted front/back via sin(angle))
    const swordCount = 6;
    const baseSpin = spinPhase * spinPhase * Math.PI * 4.4;
    const rx = lerp(42, 34, thrustPhase);
    const ry = 13;

    const swords: Array<{ idx: number; angle: number; sx: number; sy: number; depth: number }> = [];
    for (let i = 0; i < swordCount; i++) {
      const a = baseSpin + (i / swordCount) * Math.PI * 2;
      const sx = cx + Math.cos(a) * rx;
      const sy = cy + 2 + Math.sin(a) * ry - thrustPhase * 48;
      swords.push({ idx: i, angle: a, sx, sy, depth: Math.sin(a) });
    }
    swords.sort((a, b) => a.depth - b.depth);

    // Motion smear arc during rapid spin
    if (spinPhase > 0.08 && thrustPhase < 0.35) {
      ctx.save();
      ctx.globalAlpha *= 0.42 * Math.sin(spinPhase * Math.PI);
      ctx.strokeStyle = '#7DD3FC';
      ctx.lineWidth = 4.0;
      ctx.beginPath();
      traceEllipse(ctx, cx, cy + 2, rx, ry);
      ctx.stroke();
      ctx.restore();
    }

    for (const sw of swords) {
      const depthScale = 0.84 + (sw.depth + 1) * 0.14;
      const tilt = Math.cos(sw.angle) * 0.22 * (1 - thrustPhase);
      const bladeLen = 28 * depthScale * (0.45 + 0.55 * appear);
      const swAlpha = appear * (0.68 + (sw.depth + 1) * 0.16);
      drawSpectralSword(
        ctx,
        sw.sx,
        sw.sy,
        bladeLen,
        tilt,
        thrustPhase > 0.2 ? '#FEF08A' : '#93C5FD',
        '#38BDF8',
        '#FACC15',
        swAlpha
      );
    }

    // Final golden burst sparkle + upward chevrons
    if (thrustPhase > 0.15) {
      const bp = smoothstep(0.15, 0.95, thrustPhase);
      drawSoftGlowOrb(ctx, cx, cy - 10, 26 + bp * 24, '#FFFFFF', '#FACC15', 0.65 * Math.sin(bp * Math.PI));
      drawDoubleChevron(ctx, cx - 22, cy + 4 - bp * 26, 10, 8, 'up', '#FDE047', '#92400E');
      drawDoubleChevron(ctx, cx + 22, cy - 4 - bp * 26, 10, 8, 'up', '#38BDF8', '#0C4A6E');
    }
  } else if (isDance) {
    // Dragon Dance / Quiver Dance: Spiraling radiant ribbons + fluttering luminous motes twirling upward!
    const isQuiver = variant.includes('quiver');
    const isDragon = variant.includes('dragon');
    const ribbonA = isQuiver ? '#34D399' : isDragon ? '#8B5CF6' : (spec.primaryColor || '#38BDF8');
    const ribbonB = isQuiver ? '#F472B6' : isDragon ? '#F59E0B' : (spec.secondaryColor || '#FACC15');
    const moteAccent = isQuiver ? '#67E8F9' : isDragon ? '#FCA5A5' : (spec.accentColor || '#FFFFFF');

    // Glowing floor rune circle
    ctx.save();
    ctx.strokeStyle = ribbonA;
    ctx.lineWidth = 2.0;
    ctx.globalAlpha *= 0.65;
    ctx.beginPath();
    traceEllipse(ctx, cx, cy + 26, 36 + p * 10, 10 + p * 3);
    ctx.stroke();
    ctx.restore();

    // Dual intertwined spiraling ribbons ascending around caster
    const segs = lowPowerMode ? 24 : 40;
    for (let r = 0; r < 2; r++) {
      const phaseOffset = r * Math.PI;
      const col = r === 0 ? ribbonA : ribbonB;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        if (f > Math.min(1, p * 1.25)) break;
        const tailCut = Math.max(0, p * 1.25 - 0.62);
        if (f < tailCut) continue;

        const ang = f * Math.PI * 5.2 + p * 7.5 + phaseOffset;
        const rad = lerp(38, 16, f);
        const px = cx + Math.cos(ang) * rad;
        const py = cy + 28 - f * 78 + Math.sin(ang) * 7;
        if (!started) {
          ctx.moveTo(px, py);
          started = true;
        } else {
          ctx.lineTo(px, py);
        }
      }
      if (started) {
        ctx.strokeStyle = hexRgba(col, 0.42);
        ctx.lineWidth = 7.0;
        ctx.stroke();
        ctx.strokeStyle = col;
        ctx.lineWidth = 2.8;
        ctx.stroke();
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = 1.0;
        ctx.stroke();
      }
      ctx.restore();
    }

    // Fluttering luminous motes & 4-point sparkles spiraling upward
    const moteCount = lowPowerMode ? 7 : 14;
    for (let i = 0; i < moteCount; i++) {
      const mp = (p * 1.3 + i / moteCount) % 1;
      const ang = mp * Math.PI * 4 + i * 1.3;
      const rad = 14 + (1 - mp * 0.45) * 28;
      const mx = cx + Math.cos(ang) * rad;
      const my = cy + 26 - mp * 74;
      const mAlpha = Math.sin(mp * Math.PI);
      const col = i % 3 === 0 ? moteAccent : i % 2 === 0 ? ribbonA : ribbonB;
      ctx.save();
      ctx.globalAlpha *= clamp01(mAlpha);
      drawFourPointStar(ctx, mx, my, 4.2 + (i % 2) * 1.8, 1.4, mp * 5 + i, col);
      ctx.restore();
    }

    // Crisp rising stat-up chevrons
    for (let c = 0; c < 3; c++) {
      const cp = clamp01((p - 0.18 - c * 0.12) / 0.62);
      if (cp <= 0 || cp >= 1) continue;
      const ox = (c - 1) * 24;
      ctx.save();
      ctx.globalAlpha *= clamp01(Math.sin(cp * Math.PI));
      drawDoubleChevron(ctx, cx + ox, cy + 16 - cp * 52, 9.5, 7.5, 'up', c === 1 ? ribbonB : ribbonA, '#1E1B4B');
      ctx.restore();
    }
  } else {
    // Default / All Stat Boosts: Rising translucent vertical light pillar + glowing upward double-chevron arrows (▲)
    const primary = spec.primaryColor || '#38BDF8';
    const secondary = spec.secondaryColor || '#FDE047';
    const accent = spec.accentColor || '#4ADE80';

    const pillarPulse = Math.sin(p * Math.PI);
    const pillarW = 46 + pillarPulse * 14;
    const pillarTop = cy - 58;
    const pillarH = 92;

    // Rising vertical luminous pillar
    ctx.save();
    ctx.globalAlpha *= clamp01(0.68 * pillarPulse);
    ctx.fillStyle = safeLinearFill(
      ctx,
      cx - pillarW * 0.5,
      cy,
      cx + pillarW * 0.5,
      cy,
      [
        [0, hexRgba(primary, 0)],
        [0.24, hexRgba(primary, 0.42)],
        [0.5, hexRgba(secondary, 0.72)],
        [0.76, hexRgba(primary, 0.42)],
        [1, hexRgba(primary, 0)],
      ],
      hexRgba(primary, 0.32)
    );
    ctx.fillRect(cx - pillarW * 0.5, pillarTop, pillarW, pillarH);
    ctx.restore();

    // Vertical luminous energy streaks gliding upward inside pillar
    const streakCount = lowPowerMode ? 4 : 7;
    ctx.lineCap = 'round';
    for (let i = 0; i < streakCount; i++) {
      const sp = (p * 1.45 + i * 0.17) % 1;
      const sx = cx + ((i - (streakCount - 1) * 0.5) / Math.max(1, streakCount - 1)) * 44;
      const sy = cy + 28 - sp * 78;
      ctx.save();
      ctx.globalAlpha *= clamp01(Math.sin(sp * Math.PI) * 0.72);
      ctx.strokeStyle = i % 2 === 0 ? '#FFFFFF' : secondary;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx, sy + 14);
      ctx.stroke();
      ctx.restore();
    }

    // Expanding horizontal ascending aura rings
    for (let r = 0; r < 2; r++) {
      const rp = (p * 1.25 + r * 0.42) % 1;
      ctx.save();
      ctx.globalAlpha *= clamp01(Math.sin(rp * Math.PI) * 0.78);
      ctx.strokeStyle = r === 0 ? primary : secondary;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      traceEllipse(ctx, cx, cy + 26 - rp * 64, 34 - rp * 6, 9);
      ctx.stroke();
      ctx.restore();
    }

    // Glowing upward double-chevron arrows (▲▲) ascending cleanly around caster
    const chevCount = lowPowerMode ? 4 : 6;
    const chevColors = [primary, secondary, accent];
    const offsets = [-30, 30, -16, 16, -26, 26];
    for (let i = 0; i < chevCount; i++) {
      const delay = i * 0.085;
      const cp = (p - delay) / (1 - delay * 0.45);
      if (cp <= 0 || cp >= 1) continue;
      const ax = cx + offsets[i % offsets.length];
      const ay = cy + 24 - easeOutCubic(cp) * 66;
      ctx.save();
      ctx.globalAlpha *= clamp01(Math.sin(cp * Math.PI));
      drawDoubleChevron(ctx, ax, ay, 10.5, 8.2, 'up', chevColors[i % chevColors.length], '#0F172A');
      ctx.restore();
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 4. stat_drop (Growl, Tail Whip, Leer, Screech, Charm, Sand Attack, String Shot, etc.)
// ---------------------------------------------------------------------------

function drawStatDropVfx(rc: VfxRenderContext, p: number): void {
  const { ctx, spec, targetX, targetY, lowPowerMode } = rc;
  const variant = (spec.variant ?? '').toLowerCase();
  const cx = targetX;
  const cy = targetY;

  const primary = spec.primaryColor || '#F43F5E';
  const secondary = spec.secondaryColor || '#9333EA';
  const fade = p > 0.8 ? (1 - p) / 0.2 : smoothstep(0, 0.08, p);

  ctx.save();
  ctx.globalAlpha = clamp01(fade);

  // Descending crimson/violet vertical veil sweeping down over target
  const veilPulse = Math.sin(p * Math.PI);
  const veilW = 54;
  const veilTop = cy - 58 + p * 18;
  const veilH = 78;

  ctx.save();
  ctx.globalAlpha *= clamp01(0.62 * veilPulse);
  ctx.fillStyle = safeLinearFill(
    ctx,
    cx,
    veilTop,
    cx,
    veilTop + veilH,
    [
      [0, hexRgba(secondary, 0)],
      [0.32, hexRgba(secondary, 0.48)],
      [0.72, hexRgba(primary, 0.56)],
      [1, hexRgba(primary, 0)],
    ],
    hexRgba(primary, 0.34)
  );
  ctx.fillRect(cx - veilW * 0.5, veilTop, veilW, veilH);
  ctx.restore();

  // Contracting downward compression rings around target
  for (let r = 0; r < 2; r++) {
    const rp = (p * 1.2 + r * 0.42) % 1;
    ctx.save();
    ctx.globalAlpha *= clamp01(Math.sin(rp * Math.PI) * 0.82);
    ctx.strokeStyle = r === 0 ? '#FB7185' : '#C084FC';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    traceEllipse(ctx, cx, cy - 36 + rp * 64, 34 - rp * 8, 9);
    ctx.stroke();
    ctx.restore();
  }

  // Optional iconic flavor accent for Sand Attack / Smokescreen / String Shot
  if (variant.includes('sand')) {
    const grains = lowPowerMode ? 8 : 14;
    for (let i = 0; i < grains; i++) {
      const gp = (p * 1.3 + i * 0.07) % 1;
      const gx = cx - 28 + gp * 56;
      const gy = cy + 10 - Math.sin(gp * Math.PI) * 26 + ((i * 11) % 18) - 9;
      ctx.fillStyle = i % 2 === 0 ? '#FDE68A' : '#D97706';
      ctx.fillRect(gx, gy, 2.5, 2.0);
    }
  } else if (variant.includes('smoke')) {
    const puffs = lowPowerMode ? 4 : 7;
    for (let i = 0; i < puffs; i++) {
      const a = (i / puffs) * Math.PI * 2 + p * 2.2;
      const sx = cx + Math.cos(a) * (10 + p * 22);
      const sy = cy + Math.sin(a) * (8 + p * 14);
      drawSoftGlowOrb(ctx, sx, sy, 12 + p * 8, '#475569', '#1E293B', 0.52 * veilPulse);
    }
  } else if (variant.includes('string') || variant.includes('web') || variant.includes('cotton')) {
    ctx.save();
    ctx.globalAlpha *= 0.72 * veilPulse;
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 1.4;
    for (let s = 0; s < 3; s++) {
      ctx.beginPath();
      traceEllipse(ctx, cx, cy - 8 + s * 11, 24, 6.5, (s - 1) * 0.16);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Glowing downward double-chevron arrows (▼▼) falling cleanly around target
  const chevCount = lowPowerMode ? 4 : 6;
  const offsets = [-30, 30, -15, 15, -26, 26];
  for (let i = 0; i < chevCount; i++) {
    const delay = i * 0.08;
    const cp = (p - delay) / (1 - delay * 0.45);
    if (cp <= 0 || cp >= 1) continue;
    const ax = cx + offsets[i % offsets.length];
    const ay = cy - 42 + easeOutCubic(cp) * 68;
    const col = i % 2 === 0 ? '#FB7185' : '#C084FC';
    ctx.save();
    ctx.globalAlpha *= clamp01(Math.sin(cp * Math.PI));
    drawDoubleChevron(ctx, ax, ay, 10.5, 8.2, 'down', col, '#4C0519', '#FFE4E6');
    ctx.restore();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 5. barrier_shield (Protect, Detect, Reflect, Light Screen, Aurora Veil, Substitute)
// ---------------------------------------------------------------------------

function drawBarrierShieldVfx(rc: VfxRenderContext, p: number): void {
  const { ctx, spec, actorX, actorY, targetX, targetY, actorSide, timeMs, lowPowerMode } = rc;
  const variant = (spec.variant ?? '').toLowerCase();
  const cx = spec.targetSelf === false ? targetX : actorX;
  const cy = spec.targetSelf === false ? targetY : actorY;
  const forwardSign = actorSide === 'player' ? 1 : -1;

  const isReflect = variant.includes('reflect');
  const isLightScreen = variant.includes('light_screen') || variant.includes('safeguard');
  const isMist = variant === 'mist';
  const isAuroraVeil = isMist || variant.includes('aurora_veil') || variant.includes('aurora');
  const isSubstitute = variant.includes('substitute');

  const appear = smoothstep(0, 0.18, p);
  const fade = p > 0.8 ? (1 - p) / 0.2 : appear;

  ctx.save();
  ctx.globalAlpha = clamp01(fade);

  if (isReflect || isLightScreen) {
    // Sleek angled crystalline geometric shield pane in front of caster!
    const paneX = cx + forwardSign * 30;
    const paneY = cy - 4;
    const paneW = 24 * appear;
    const paneH = 62 * appear;
    const tilt = forwardSign * -0.18;

    const mainCol = isReflect ? '#F59E0B' : '#FEF08A';
    const edgeCol = isReflect ? '#FDE047' : '#38BDF8';
    const glowCol = isReflect ? '#FB923C' : '#FACC15';

    drawSoftGlowOrb(ctx, paneX, paneY, 38, '#FFFFFF', glowCol, 0.35 * appear);

    ctx.save();
    ctx.translate(paneX, paneY);
    ctx.rotate(tilt);

    // Beveled hexagonal crystal wall outer outline
    const hw = paneW * 0.5;
    const hh = paneH * 0.5;
    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(hw, -hh * 0.72);
    ctx.lineTo(hw, hh * 0.72);
    ctx.lineTo(0, hh);
    ctx.lineTo(-hw, hh * 0.72);
    ctx.lineTo(-hw, -hh * 0.72);
    ctx.closePath();

    ctx.fillStyle = safeLinearFill(
      ctx,
      -hw,
      -hh,
      hw,
      hh,
      [
        [0, hexRgba(edgeCol, 0.58)],
        [0.5, hexRgba(mainCol, 0.36)],
        [1, hexRgba(glowCol, 0.56)],
      ],
      hexRgba(mainCol, 0.42)
    );
    ctx.fill();
    ctx.strokeStyle = edgeCol;
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Inner geometric prism facets
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.62)';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    ctx.moveTo(0, -hh);
    ctx.lineTo(0, hh);
    ctx.moveTo(-hw, -hh * 0.25);
    ctx.lineTo(hw, -hh * 0.25);
    ctx.moveTo(-hw, hh * 0.25);
    ctx.lineTo(hw, hh * 0.25);
    if (isLightScreen) {
      // Diamond prism cross-facets for Light Screen
      ctx.moveTo(0, -hh * 0.72);
      ctx.lineTo(hw, 0);
      ctx.lineTo(0, hh * 0.72);
      ctx.lineTo(-hw, 0);
      ctx.closePath();
    }
    ctx.stroke();

    // Diagonal specular reflection sweep gliding across the shield pane!
    const sweepY = lerp(-hh * 1.1, hh * 1.1, smoothstep(0.12, 0.85, p));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-hw * 0.85, sweepY - 6);
    ctx.lineTo(hw * 0.85, sweepY + 6);
    ctx.stroke();

    ctx.restore();

    // Sparkling prism corner glints
    const glints = lowPowerMode ? 2 : 4;
    for (let i = 0; i < glints; i++) {
      const gp = (p * 1.6 + i * 0.24) % 1;
      const gx = paneX + (i % 2 === 0 ? -10 : 10);
      const gy = paneY - 22 + i * 14;
      drawFourPointStar(ctx, gx, gy, 5.2 * Math.sin(gp * Math.PI), 1.4, gp * 3, edgeCol);
    }
  } else if (isAuroraVeil) {
    // Iridescent rainbow-ice curtain (Aurora Veil) or frosted silver-cyan mist veil (Mist)
    const bands = lowPowerMode ? 4 : 6;
    const auroraCols = isMist
      ? ['#E0F2FE', '#BAE6FD', '#CBD5E1', '#F8FAFC', '#7DD3FC', '#E2E8F0']
      : ['#67E8F9', '#6EE7B7', '#A78BFA', '#F9A8D4', '#FEF08A', '#38BDF8'];
    const curtainW = 72 * appear;
    const curtainH = 66;

    for (let b = 0; b < bands; b++) {
      const bx = cx - curtainW * 0.5 + (b / Math.max(1, bands - 1)) * curtainW;
      const waveX = Math.sin(timeMs * 0.008 + b * 1.15) * 5;
      const col = auroraCols[b % auroraCols.length];
      ctx.save();
      ctx.globalAlpha *= 0.44;
      ctx.fillStyle = safeLinearFill(
        ctx,
        bx,
        cy - curtainH * 0.65,
        bx,
        cy + curtainH * 0.42,
        [
          [0, hexRgba(col, 0)],
          [0.3, hexRgba(col, 0.85)],
          [0.7, hexRgba('#FFFFFF', 0.55)],
          [1, hexRgba(col, 0)],
        ],
        hexRgba(col, 0.42)
      );
      ctx.beginPath();
      ctx.moveTo(bx - 7 + waveX, cy - curtainH * 0.65);
      ctx.lineTo(bx + 7 + waveX, cy - curtainH * 0.65);
      ctx.lineTo(bx + 9 - waveX * 0.6, cy + curtainH * 0.42);
      ctx.lineTo(bx - 9 - waveX * 0.6, cy + curtainH * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Frosty crystal glints floating across the aurora curtain
    const crystals = lowPowerMode ? 5 : 9;
    for (let i = 0; i < crystals; i++) {
      const cp = (p * 1.2 + i * 0.11) % 1;
      const ix = cx - 34 + ((i * 23) % 68);
      const iy = cy + 20 - cp * 62;
      drawFourPointStar(ctx, ix, iy, 4.5 * Math.sin(cp * Math.PI), 1.3, cp * 4, '#E0F2FE');
    }
  } else if (isSubstitute) {
    // Classic plush Substitute puff & emerald-white ring swap burst
    const puffP = Math.sin(p * Math.PI);
    drawSoftGlowOrb(ctx, cx, cy, 34 * appear, '#FFFFFF', '#4ADE80', 0.55 * puffP);
    const puffs = lowPowerMode ? 5 : 8;
    for (let i = 0; i < puffs; i++) {
      const a = (i / puffs) * Math.PI * 2 + p * 1.8;
      const r = 10 + p * 26;
      const px = cx + Math.cos(a) * r;
      const py = cy + Math.sin(a) * r * 0.72;
      drawSoftGlowOrb(ctx, px, py, 11 * (1 - p * 0.3), '#FFFFFF', '#D1FAE5', 0.72 * puffP);
    }
  } else {
    // Protect / Detect / Default: Shimmering hexagonal geodesic dome wrapping caster!
    const isSpiky = variant.includes('spiky');
    const isKings = variant.includes('king');
    const domeMain = isSpiky ? '#4ADE80' : isKings ? '#FACC15' : (spec.primaryColor || '#38BDF8');
    const domeLight = isSpiky ? '#BBF7D0' : isKings ? '#FEF08A' : (spec.accentColor || '#E0F2FE');
    const rx = 43 * (0.72 + 0.28 * appear);
    const ry = 38 * (0.72 + 0.28 * appear);

    // Glowing circular emitter base ring at caster's feet
    ctx.save();
    ctx.strokeStyle = domeLight;
    ctx.lineWidth = 2.0;
    ctx.globalAlpha *= 0.75;
    ctx.beginPath();
    traceEllipse(ctx, cx, cy + 28, rx * 0.94, 10);
    ctx.stroke();
    ctx.restore();

    // Translucent glass dome fill
    ctx.save();
    ctx.fillStyle = safeRadialFill(
      ctx,
      cx - rx * 0.25,
      cy - ry * 0.3,
      2,
      rx,
      [
        [0, 'rgba(255, 255, 255, 0.52)'],
        [0.55, hexRgba(domeMain, 0.24)],
        [0.88, hexRgba(domeMain, 0.42)],
        [1, hexRgba(domeLight, 0.64)],
      ],
      hexRgba(domeMain, 0.28)
    );
    ctx.beginPath();
    traceEllipse(ctx, cx, cy - 2, rx, ry);
    ctx.fill();

    // Hexagonal geodesic honeycomb cells across the dome face!
    const hexR = lowPowerMode ? 11.5 : 9.2;
    const dxStep = hexR * 1.65;
    const dyStep = hexR * 1.45;
    const scanPhase = p * 2.2;

    for (let row = -2; row <= 2; row++) {
      for (let col = -2; col <= 2; col++) {
        const hx = cx + col * dxStep + (Math.abs(row) % 2 === 1 ? dxStep * 0.5 : 0);
        const hy = cy - 2 + row * dyStep;
        const normDist = Math.hypot((hx - cx) / (rx * 0.9), (hy - (cy - 2)) / (ry * 0.9));
        if (normDist > 0.88) continue;

        const cellPulse = 0.28 + 0.52 * Math.max(0, 1 - Math.abs(normDist - (scanPhase % 1.25)) * 2.4);
        ctx.save();
        ctx.globalAlpha *= clamp01(cellPulse);
        traceHexagon(ctx, hx, hy, hexR * 0.84, Math.PI / 6);
        ctx.strokeStyle = domeLight;
        ctx.lineWidth = 1.05;
        ctx.stroke();
        if (cellPulse > 0.55) {
          ctx.fillStyle = hexRgba('#FFFFFF', 0.22);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Crisp specular light sweep arc gliding smoothly across dome surface
    const sweepAng = lerp(-Math.PI * 0.85, -Math.PI * 0.15, smoothstep(0.14, 0.82, p));
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.lineWidth = 3.2;
    ctx.lineCap = 'round';
    ctx.beginPath();
    traceEllipse(ctx, cx, cy - 2, rx - 3.5, ry - 3.5, 0, sweepAng - 0.38, sweepAng + 0.38);
    ctx.stroke();

    // Outer crisp glowing dome rim
    ctx.strokeStyle = domeMain;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    traceEllipse(ctx, cx, cy - 2, rx, ry);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.0;
    ctx.beginPath();
    traceEllipse(ctx, cx, cy - 2, rx - 1.5, ry - 1.5);
    ctx.stroke();

    // Spiky Shield thorns jutting around outer rim
    if (isSpiky) {
      const spikes = 10;
      ctx.fillStyle = '#BBF7D0';
      for (let i = 0; i < spikes; i++) {
        const a = (i / spikes) * Math.PI * 2;
        const bx = cx + Math.cos(a) * rx;
        const by = cy - 2 + Math.sin(a) * ry;
        const tx = cx + Math.cos(a) * (rx + 8);
        const ty = cy - 2 + Math.sin(a) * (ry + 8);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(bx - Math.sin(a) * 3, by + Math.cos(a) * 3);
        ctx.lineTo(bx + Math.sin(a) * 3, by - Math.cos(a) * 3);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Top-left diamond specular glint
    drawFourPointStar(ctx, cx - rx * 0.45, cy - ry * 0.52, 8.5 * appear, 2.0, p * 2.5, '#FFFFFF');
    ctx.restore();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 6. heal_drain (Recover, Roost, Synthesis, Moonlight, Rest, Giga Drain, Absorb, Leech Seed)
// ---------------------------------------------------------------------------

function drawHealDrainVfx(rc: VfxRenderContext, p: number): void {
  const { ctx, spec, moveType, actorX, actorY, targetX, targetY, actorSide, lowPowerMode } = rc;
  const variant = (spec.variant ?? '').toLowerCase();

  const isLeechSeed = variant.includes('leech_seed');
  const isDrain =
    isLeechSeed ||
    variant.includes('drain') ||
    variant.includes('absorb') ||
    variant.includes('leech') ||
    variant.includes('dream_eater') ||
    variant.includes('oblivion') ||
    variant.includes('parabolic') ||
    variant.includes('strength_sap') ||
    variant.includes('pain_split') ||
    variant.includes('siphon') ||
    variant.includes('matcha');

  const fade = p > 0.84 ? (1 - p) / 0.16 : smoothstep(0, 0.08, p);
  ctx.save();
  ctx.globalAlpha = clamp01(fade);

  if (isDrain) {
    // Stream of glowing emerald/crimson life-energy orbs siphoning FROM target BACK TO actor!
    const isCrimsonDrain =
      moveType === 'fairy' ||
      moveType === 'dark' ||
      moveType === 'flying' ||
      moveType === 'ghost' ||
      moveType === 'psychic' ||
      variant.includes('kiss') ||
      variant.includes('oblivion') ||
      variant.includes('dream_eater') ||
      variant.includes('leech_life');

    const orbMain = isCrimsonDrain ? (spec.primaryColor || '#FB7185') : (spec.primaryColor || '#4ADE80');
    const orbCore = isCrimsonDrain ? '#FFE4E6' : '#FEF08A';

    // Handle same-point defensive fallback so arc always renders gracefully
    const samePos = Math.hypot(actorX - targetX, actorY - targetY) < 4;
    const startX = samePos ? targetX + (actorSide === 'player' ? 140 : -140) : targetX;
    const startY = samePos ? targetY - 60 : targetY;
    const endX = actorX;
    const endY = actorY;

    // Subtle siphon extraction glow on target
    if (p < 0.65) {
      drawSoftGlowOrb(ctx, startX, startY, 22, '#FFFFFF', orbMain, 0.45 * Math.sin((p / 0.65) * Math.PI));
    }

    // Leech Seed tiny vine tendrils gripping target
    if (isLeechSeed) {
      ctx.save();
      ctx.strokeStyle = '#22C55E';
      ctx.lineWidth = 2.0;
      ctx.globalAlpha *= 0.82 * Math.sin(p * Math.PI);
      for (let v = 0; v < 3; v++) {
        const va = -0.6 + v * 0.6;
        ctx.beginPath();
        ctx.moveTo(startX - 18, startY + 22);
        safeQuadCurve(ctx, startX + Math.sin(va) * 26, startY - 4, startX + Math.cos(va) * 20, startY - 12);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Arcing stream of glowing life-energy orbs from target -> actor
    const orbCount = lowPowerMode ? 7 : 12;
    const midX = (startX + endX) * 0.5;
    const midY = (startY + endY) * 0.5;

    for (let i = 0; i < orbCount; i++) {
      const delay = i * 0.048;
      const lp = (p - delay) / (0.62);
      if (lp <= 0 || lp >= 1) continue;

      const t = easeInOutCubic(lp);
      const arch = -34 - (i % 3) * 18;
      const sideSpread = ((i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 6));
      const ctrlX = midX + sideSpread;
      const ctrlY = midY + arch;

      // Quadratic Bezier point at t
      const u = 1 - t;
      const ox = u * u * startX + 2 * u * t * ctrlX + t * t * endX;
      const oy = u * u * startY + 2 * u * t * ctrlY + t * t * endY;

      // Trailing luminous tail along curve
      const tPrev = Math.max(0, t - 0.14);
      const uPrev = 1 - tPrev;
      const px = uPrev * uPrev * startX + 2 * uPrev * tPrev * ctrlX + tPrev * tPrev * endX;
      const py = uPrev * uPrev * startY + 2 * uPrev * tPrev * ctrlY + tPrev * tPrev * endY;

      const oAlpha = Math.sin(lp * Math.PI);
      ctx.save();
      ctx.globalAlpha *= clamp01(oAlpha);
      ctx.strokeStyle = hexRgba(orbMain, 0.55);
      ctx.lineWidth = 2.8;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(ox, oy);
      ctx.stroke();

      drawSoftGlowOrb(ctx, ox, oy, 7.5 + (i % 2) * 2, orbCore, orbMain, 0.95);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(ox, oy, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Green heal bloom & rising sparkles on actor as drained energy arrives!
    const bloomP = smoothstep(0.42, 1.0, p);
    if (bloomP > 0) {
      const bAlpha = Math.sin(bloomP * Math.PI);
      drawSoftGlowOrb(ctx, endX, endY, 22 + bloomP * 26, '#ECFDF5', '#4ADE80', 0.62 * bAlpha);

      const spCount = lowPowerMode ? 4 : 7;
      for (let i = 0; i < spCount; i++) {
        const sp = clamp01(bloomP * 1.2 - i * 0.07);
        const sx = endX + Math.cos(i * 1.9) * (14 + sp * 18);
        const sy = endY + 14 - sp * 46;
        ctx.save();
        ctx.globalAlpha *= clamp01(Math.sin(sp * Math.PI));
        if (i % 2 === 0) {
          drawPlusCross(ctx, sx, sy, 3.8, '#86EFAC', '#14532D');
        } else {
          drawFourPointStar(ctx, sx, sy, 4.8, 1.5, sp * 3, '#FEF08A');
        }
        ctx.restore();
      }
    }
  } else {
    // Pure Heal / Recovery (Recover, Roost, Synthesis, Moonlight, Soft-Boiled, Rest, Wish)
    const cx = spec.targetSelf === false ? targetX : actorX;
    const cy = spec.targetSelf === false ? targetY : actorY;

    const isMoonlight = variant.includes('moonlight');
    const isSolar = variant.includes('synthesis') || variant.includes('morning_sun') || variant.includes('wish');
    const isRest = variant.includes('rest');

    const healPrimary = isMoonlight
      ? '#93C5FD'
      : isSolar
        ? '#FDE047'
        : isRest
          ? '#A5B4FC'
          : '#4ADE80';
    const healSecondary = isMoonlight ? '#E0E7FF' : isSolar ? '#86EFAC' : '#FEF08A';
    const pulse = Math.sin(p * Math.PI);

    // Soft glowing radial emerald/golden light column wrapping caster
    const colW = 48 + pulse * 14;
    ctx.save();
    ctx.globalAlpha *= clamp01(0.62 * pulse);
    ctx.fillStyle = safeLinearFill(
      ctx,
      cx - colW * 0.5,
      cy,
      cx + colW * 0.5,
      cy,
      [
        [0, hexRgba(healPrimary, 0)],
        [0.28, hexRgba(healPrimary, 0.45)],
        [0.5, hexRgba(healSecondary, 0.72)],
        [0.72, hexRgba(healPrimary, 0.45)],
        [1, hexRgba(healPrimary, 0)],
      ],
      hexRgba(healPrimary, 0.34)
    );
    ctx.fillRect(cx - colW * 0.5, cy - 58, colW, 92);
    ctx.restore();

    drawSoftGlowOrb(ctx, cx, cy, 34 + pulse * 14, '#FFFFFF', healPrimary, 0.46 * pulse);

    // Soothing expanding ground heal ripples
    for (let r = 0; r < 2; r++) {
      const rp = (p * 1.2 + r * 0.45) % 1;
      ctx.save();
      ctx.globalAlpha *= clamp01((1 - rp) * 0.75);
      ctx.strokeStyle = r === 0 ? healPrimary : healSecondary;
      ctx.lineWidth = 1.9;
      ctx.beginPath();
      traceEllipse(ctx, cx, cy + 28, 16 + rp * 34, 5 + rp * 9);
      ctx.stroke();
      ctx.restore();
    }

    // Rising 4-point healing sparkles
    const sparkleCount = lowPowerMode ? 5 : 10;
    for (let i = 0; i < sparkleCount; i++) {
      const sp = (p * 1.25 + i / sparkleCount) % 1;
      const sway = Math.sin(sp * Math.PI * 2.5 + i * 1.7) * 7;
      const sx = cx + ((i - (sparkleCount - 1) * 0.5) / Math.max(1, sparkleCount - 1)) * 52 + sway;
      const sy = cy + 26 - sp * 74;
      const r = (3.4 + (i % 3) * 1.3) * Math.sin(sp * Math.PI);
      if (r > 0.6) {
        drawFourPointStar(ctx, sx, sy, r, r * 0.32, sp * 3.5 + i, i % 2 === 0 ? healSecondary : healPrimary);
      }
    }

    // Tiny crisp `+` healing crosses floating gently around caster
    const crossCount = lowPowerMode ? 3 : 6;
    for (let i = 0; i < crossCount; i++) {
      const delay = i * 0.1;
      const cp = (p - delay) / (1 - delay * 0.45);
      if (cp <= 0 || cp >= 1) continue;
      const ox = ((i % 2 === 0 ? -1 : 1) * (14 + (i % 3) * 10));
      const kx = cx + ox + Math.sin(cp * Math.PI * 2 + i) * 4;
      const ky = cy + 18 - easeOutCubic(cp) * 58;
      ctx.save();
      ctx.globalAlpha *= clamp01(Math.sin(cp * Math.PI));
      drawPlusCross(ctx, kx, ky, 3.8 + (i % 2) * 1.0, '#FFFFFF', isMoonlight ? '#1D4ED8' : '#15803D');
      ctx.restore();
    }

    // Rest dreamy Zzz accent
    if (isRest) {
      drawSleepZ(ctx, cx + 22 + p * 12, cy - 16 - p * 18, 8.5, '#E0F2FE', '#1E3A8A', Math.sin(p * Math.PI));
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 7. weather_shift (Sunny Day, Rain Dance, Sandstorm, Hail/Snowscape, Terrains, Trick Room, Hazards)
// ---------------------------------------------------------------------------

function drawWeatherShiftVfx(rc: VfxRenderContext, p: number): void {
  const { ctx, spec, moveType, actorX, actorY, targetX, targetY, timeMs, lowPowerMode } = rc;
  const variant = (spec.variant ?? '').toLowerCase();
  const pulse = Math.sin(p * Math.PI);
  const fade = p > 0.8 ? (1 - p) / 0.2 : smoothstep(0, 0.1, p);

  ctx.save();
  ctx.globalAlpha = clamp01(fade);

  // Determine exact atmospheric pulse archetype
  const isSun = variant.includes('sun') || variant.includes('drought');
  const isRain = variant.includes('rain') || variant.includes('drizzle');
  const isSand = variant.includes('sand');
  const isHail = variant.includes('hail') || variant.includes('snow') || variant.includes('chilly');
  const isTrickRoom = variant.includes('trick_room') || variant.includes('wonder_room') || variant.includes('magic_room');
  const isTailwind = variant.includes('tailwind');
  const isHaze = variant.includes('haze') || variant.includes('defog') || variant.includes('gravity');
  const isHazard =
    variant.includes('stealth_rock') ||
    variant.includes('spikes') ||
    variant.includes('sticky_web');
  const isTerrain =
    variant.includes('terrain') ||
    variant.includes('electric_field') ||
    variant.includes('grassy') ||
    variant.includes('psychic_field') ||
    variant.includes('misty');

  if (isSun || (!isRain && !isSand && !isHail && !isTerrain && !isTrickRoom && !isTailwind && !isHaze && !isHazard && moveType === 'fire')) {
    // Blazing golden sun-rays expanding from upper sky across the whole arena!
    const sunX = VIRTUAL_WIDTH * 0.5;
    const sunY = 14;
    ctx.fillStyle = `rgba(254, 240, 138, ${(0.22 * pulse).toFixed(3)})`;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Blazing solar orb
    drawSoftGlowOrb(ctx, sunX, sunY, 36 + p * 68, '#FFFFFF', '#FACC15', 0.88 * pulse);

    // 9 volumetric golden sunbeams fanning from top
    const rayCount = lowPowerMode ? 5 : 9;
    for (let i = 0; i < rayCount; i++) {
      const frac = i / (rayCount - 1);
      const spread = lerp(-1.18, 1.18, frac) + Math.sin(timeMs * 0.004 + i) * 0.04;
      const len = 140 + easeOutCubic(p) * 200;
      const x1 = sunX + Math.sin(spread - 0.07) * len;
      const y1 = sunY + Math.cos(spread - 0.07) * len;
      const x2 = sunX + Math.sin(spread + 0.07) * len;
      const y2 = sunY + Math.cos(spread + 0.07) * len;

      ctx.fillStyle = safeLinearFill(
        ctx,
        sunX,
        sunY,
        (x1 + x2) * 0.5,
        (y1 + y2) * 0.5,
        [
          [0, 'rgba(255, 251, 235, 0.52)'],
          [0.55, 'rgba(253, 224, 71, 0.24)'],
          [1, 'rgba(253, 224, 71, 0)'],
        ],
        'rgba(253, 224, 71, 0.22)'
      );
      ctx.beginPath();
      ctx.moveTo(sunX, sunY);
      ctx.lineTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fill();
    }
  } else if (isRain || (!isSand && !isHail && !isTerrain && !isTrickRoom && !isTailwind && !isHaze && !isHazard && moveType === 'water')) {
    // Cascading blue raindrop veil & storm wash across the arena
    ctx.fillStyle = `rgba(30, 64, 175, ${(0.24 * pulse).toFixed(3)})`;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Storm cloud veil along upper rim
    ctx.fillStyle = safeLinearFill(
      ctx,
      0,
      0,
      0,
      78,
      [
        [0, 'rgba(15, 23, 42, 0.55)'],
        [1, 'rgba(15, 23, 42, 0)'],
      ],
      'rgba(15, 23, 42, 0.28)'
    );
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, 78);

    const dropCount = lowPowerMode ? 22 : 44;
    ctx.lineCap = 'round';
    for (let i = 0; i < dropCount; i++) {
      const rx = ((i * 53 + 17) - p * 95 + VIRTUAL_WIDTH * 2) % (VIRTUAL_WIDTH + 40) - 20;
      const ry = ((i * 37 + p * 340) % (VIRTUAL_HEIGHT + 30)) - 15;
      ctx.strokeStyle = i % 3 === 0 ? 'rgba(224, 242, 254, 0.88)' : 'rgba(96, 165, 250, 0.72)';
      ctx.lineWidth = i % 4 === 0 ? 1.6 : 1.1;
      ctx.beginPath();
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 5.5, ry + 16);
      ctx.stroke();

      // Ground splash rings
      if (i % 5 === 0) {
        const sp = (p * 2.2 + i * 0.21) % 1;
        const sx = (i * 71) % VIRTUAL_WIDTH;
        const sy = 136 + ((i * 31) % 118);
        ctx.strokeStyle = `rgba(186, 230, 253, ${((1 - sp) * 0.65).toFixed(3)})`;
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        traceEllipse(ctx, sx, sy, 2 + sp * 10, 1 + sp * 3.5);
        ctx.stroke();
      }
    }
  } else if (isSand || (!isHail && !isTerrain && !isTrickRoom && !isTailwind && !isHaze && !isHazard && (moveType === 'rock' || moveType === 'ground'))) {
    // Swirling ochre sand vortex sweeping across the arena
    ctx.fillStyle = `rgba(180, 118, 42, ${(0.26 * pulse).toFixed(3)})`;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    // Sweeping diagonal ochre wind ribbons
    const bands = lowPowerMode ? 3 : 6;
    for (let b = 0; b < bands; b++) {
      const by = 38 + b * 38;
      ctx.strokeStyle = b % 2 === 0 ? 'rgba(253, 230, 138, 0.48)' : 'rgba(217, 119, 6, 0.44)';
      ctx.lineWidth = 7 + (b % 3) * 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = -20; x <= VIRTUAL_WIDTH + 20; x += 24) {
        const wy = by + Math.sin(x * 0.025 + p * 12 + b * 1.4) * 14;
        if (x === -20) ctx.moveTo(x, wy);
        else ctx.lineTo(x, wy);
      }
      ctx.stroke();
    }

    // Streaking sand grains
    const grains = lowPowerMode ? 24 : 46;
    for (let i = 0; i < grains; i++) {
      const gx = ((i * 47 + p * 460) % (VIRTUAL_WIDTH + 20)) - 10;
      const gy = (i * 29 + Math.sin(p * 10 + i) * 14 + VIRTUAL_HEIGHT) % VIRTUAL_HEIGHT;
      ctx.fillStyle = i % 3 === 0 ? '#FEF3C7' : '#D97706';
      ctx.fillRect(gx, gy, 3 + (i % 3) * 2, 1.6);
    }
  } else if (isHail || (!isTerrain && !isTrickRoom && !isTailwind && !isHaze && !isHazard && moveType === 'ice')) {
    // Crystalline frost shimmer & drifting geometric snowflakes across the arena
    ctx.fillStyle = `rgba(186, 230, 253, ${(0.22 * pulse).toFixed(3)})`;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    const crystalCount = lowPowerMode ? 12 : 24;
    for (let i = 0; i < crystalCount; i++) {
      const cxp = ((i * 61 + Math.sin(p * 6 + i) * 20) % VIRTUAL_WIDTH + VIRTUAL_WIDTH) % VIRTUAL_WIDTH;
      const cyp = ((i * 43 + p * 190) % (VIRTUAL_HEIGHT + 24)) - 12;
      const r = 3.5 + (i % 3) * 1.8;
      ctx.save();
      ctx.translate(cxp, cyp);
      ctx.rotate(p * 4 + i);
      ctx.strokeStyle = i % 2 === 0 ? '#FFFFFF' : '#7DD3FC';
      ctx.lineWidth = 1.2;
      for (let arm = 0; arm < 3; arm++) {
        const a = (arm * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(-Math.cos(a) * r, -Math.sin(a) * r);
        ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        ctx.stroke();
      }
      ctx.restore();
    }
  } else if (isTrickRoom) {
    // Warping psychedelic magenta-violet perspective checkered room grid!
    ctx.fillStyle = `rgba(88, 28, 135, ${(0.28 * pulse).toFixed(3)})`;
    ctx.fillRect(0, 0, VIRTUAL_WIDTH, VIRTUAL_HEIGHT);

    const cx = VIRTUAL_WIDTH * 0.5;
    const cy = VIRTUAL_HEIGHT * 0.5;
    const scale = 0.25 + easeOutCubic(p) * 1.15;
    ctx.strokeStyle = 'rgba(232, 121, 249, 0.72)';
    ctx.lineWidth = 1.5;

    for (let k = 1; k <= 5; k++) {
      const rw = k * 76 * scale;
      const rh = k * 44 * scale;
      ctx.strokeRect(cx - rw * 0.5, cy - rh * 0.5, rw, rh);
    }
    const rays = 8;
    for (let i = 0; i < rays; i++) {
      const a = (i / rays) * Math.PI * 2 + p * 0.6;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(a) * 280, cy + Math.sin(a) * 180);
      ctx.stroke();
    }
  } else if (isHazard) {
    // Arcing entry hazard deployment (Stealth Rock / Spikes / Toxic Spikes / Sticky Web)
    const isStealthRock = variant.includes('stealth_rock');
    const isToxic = variant.includes('toxic');
    const isWeb = variant.includes('web');
    const count = lowPowerMode ? 4 : 6;

    for (let i = 0; i < count; i++) {
      const lp = clamp01((p - i * 0.06) / 0.62);
      if (lp <= 0) continue;
      const t = easeOutCubic(lp);
      const destX = targetX - 38 + (i / Math.max(1, count - 1)) * 76;
      const destY = targetY + 24 + (i % 2 === 0 ? -4 : 5);
      const hx = lerp(actorX, destX, t);
      const hy = lerp(actorY - 12, destY, t) - Math.sin(t * Math.PI) * (54 + (i % 3) * 12);

      if (isStealthRock) {
        ctx.fillStyle = '#D4B44B';
        ctx.strokeStyle = '#451A03';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(hx, hy - 6);
        ctx.lineTo(hx + 5.5, hy);
        ctx.lineTo(hx, hy + 6);
        ctx.lineTo(hx - 5.5, hy);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (isWeb) {
        ctx.strokeStyle = 'rgba(248, 250, 252, 0.82)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(actorX, actorY - 6);
        ctx.lineTo(hx, hy);
        ctx.stroke();
      } else {
        ctx.fillStyle = isToxic ? '#C084FC' : '#E2E8F0';
        ctx.strokeStyle = isToxic ? '#581C87' : '#334155';
        ctx.lineWidth = 1.0;
        ctx.beginPath();
        ctx.moveTo(hx, hy - 5);
        ctx.lineTo(hx + 4.5, hy + 4);
        ctx.lineTo(hx - 4.5, hy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }

    if (isWeb && p > 0.45) {
      const wp = smoothstep(0.45, 0.9, p);
      ctx.strokeStyle = 'rgba(248, 250, 252, 0.78)';
      ctx.lineWidth = 1.2;
      for (let r = 1; r <= 3; r++) {
        ctx.beginPath();
        traceEllipse(ctx, targetX, targetY + 26, r * 15 * wp, r * 4 * wp);
        ctx.stroke();
      }
    }
  } else if (isTailwind || isHaze) {
    // Sweeping wind ribbons (Tailwind) or mist banks (Haze / Defog / Gravity)
    const ribbonCol = isTailwind ? '#7DD3FC' : '#CBD5E1';
    const count = lowPowerMode ? 4 : 7;
    for (let i = 0; i < count; i++) {
      const ry = 36 + i * 32;
      const shift = p * 260;
      ctx.strokeStyle = hexRgba(ribbonCol, 0.58 * pulse);
      ctx.lineWidth = isTailwind ? 3.0 : 12.0;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let x = -40; x <= VIRTUAL_WIDTH + 40; x += 28) {
        const y = ry + Math.sin((x - shift) * 0.028 + i) * 10;
        if (x === -40) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
  } else {
    // Glowing hexagonal floor grid for Electric / Grassy / Psychic / Misty Terrain (and fallback)!
    const terrainKind: 'electric' | 'grassy' | 'psychic' | 'misty' =
      variant.includes('electric') || moveType === 'electric'
        ? 'electric'
        : variant.includes('grassy') || moveType === 'grass'
          ? 'grassy'
          : variant.includes('psychic') || moveType === 'psychic'
            ? 'psychic'
            : variant.includes('misty') || moveType === 'fairy'
              ? 'misty'
              : 'electric';

    const gridColor =
      terrainKind === 'electric'
        ? '#FACC15'
        : terrainKind === 'grassy'
          ? '#4ADE80'
          : terrainKind === 'psychic'
            ? '#F472B6'
            : '#F9A8D4';
    const gridAccent =
      terrainKind === 'electric'
        ? '#FEF08A'
        : terrainKind === 'grassy'
          ? '#BBF7D0'
          : terrainKind === 'psychic'
            ? '#C084FC'
            : '#E0E7FF';

    // Atmospheric ground tint
    ctx.fillStyle = safeLinearFill(
      ctx,
      0,
      118,
      0,
      VIRTUAL_HEIGHT,
      [
        [0, hexRgba(gridColor, 0)],
        [0.35, hexRgba(gridColor, 0.2 * pulse)],
        [1, hexRgba(gridColor, 0.34 * pulse)],
      ],
      hexRgba(gridColor, 0.2 * pulse)
    );
    ctx.fillRect(0, 118, VIRTUAL_WIDTH, VIRTUAL_HEIGHT - 118);

    // Expanding glowing hexagonal floor grid across battlefield ground plane (y: 128..264)
    const waveR = easeOutCubic(p) * 320;
    const originX = VIRTUAL_WIDTH * 0.5;
    const originY = 192;
    const hexR = lowPowerMode ? 24 : 18;
    const stepX = hexR * 1.75;
    const stepY = hexR * 0.92;

    for (let row = 0; row < 7; row++) {
      const gy = 132 + row * stepY;
      const perspScale = 0.72 + (row / 6) * 0.52;
      for (let col = -1; col <= 15; col++) {
        const gx = col * stepX * perspScale + (row % 2 === 1 ? stepX * perspScale * 0.5 : 0);
        if (gx < -24 || gx > VIRTUAL_WIDTH + 24) continue;
        const d = Math.hypot(gx - originX, (gy - originY) * 1.6);
        if (d > waveR + 36) continue;

        const edgeGlow = Math.max(0.25, 1 - Math.abs(d - waveR) / 54);
        ctx.save();
        ctx.translate(gx, gy);
        ctx.scale(1, 0.48); // perspective floor foreshortening
        ctx.globalAlpha *= clamp01(edgeGlow * pulse * 0.85);
        traceHexagon(ctx, 0, 0, hexR * 0.88 * perspScale, Math.PI / 6);
        ctx.strokeStyle = edgeGlow > 0.7 ? gridAccent : gridColor;
        ctx.lineWidth = edgeGlow > 0.7 ? 2.2 : 1.25;
        ctx.stroke();
        if (edgeGlow > 0.72) {
          ctx.fillStyle = hexRgba(gridColor, 0.22);
          ctx.fill();
        }
        ctx.restore();
      }
    }

    // Terrain-specific sparkling particles rising from floor
    const pCount = lowPowerMode ? 6 : 12;
    for (let i = 0; i < pCount; i++) {
      const sp = (p * 1.4 + i / pCount) % 1;
      const px = 28 + ((i * 79) % (VIRTUAL_WIDTH - 56));
      const py = 252 - sp * 112;
      if (terrainKind === 'electric') {
        drawJaggedBolt(ctx, px, py + 12, px + (i % 2 === 0 ? 8 : -8), py, 3, 4, i + timeMs * 0.02, '#FACC15', '#FFFFFF', 1.0);
      } else if (terrainKind === 'misty') {
        drawSoftGlowOrb(ctx, px, 232 - (i % 4) * 24, 18, '#FFFFFF', '#F9A8D4', 0.42 * pulse);
      } else {
        drawFourPointStar(ctx, px, py, 4.5 * Math.sin(sp * Math.PI), 1.4, sp * 4, gridAccent);
      }
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 8. mega_burst (Canonical Mega Evolution DNA double-helix + rainbow starburst + Mega sigil!)
// ---------------------------------------------------------------------------

function drawMegaBurstVfx(rc: VfxRenderContext, p: number): void {
  const { ctx, spec, actorX, actorY, targetX, targetY, lowPowerMode } = rc;
  const cx = spec.targetSelf === false ? targetX : actorX;
  const cy = spec.targetSelf === false ? targetY : actorY;

  const rainbow = ['#F472B6', '#38BDF8', '#FACC15', '#34D399', '#A855F7', '#FB7185'];
  const fade = p > 0.86 ? (1 - p) / 0.14 : smoothstep(0, 0.06, p);

  ctx.save();
  ctx.globalAlpha = clamp01(fade);

  // Subtle prismatic dark backdrop aura so the rainbow DNA helix pops dramatically
  drawSoftGlowOrb(ctx, cx, cy, 56 + p * 26, 'rgba(30, 27, 75, 0.42)', '#312E81', 0.55 * Math.sin(p * Math.PI));

  // PHASE 1 (0..0.72): Intertwined Prismatic DNA Double-Helix Ribbons spiraling around caster!
  const helixFade = p < 0.74 ? (p > 0.56 ? (0.74 - p) / 0.18 : 1) : 0;
  if (helixFade > 0) {
    const segs = lowPowerMode ? 20 : 34;
    const heightSpan = 96 * easeOutCubic(Math.min(1, p / 0.45));
    const topY = cy + 34 - heightSpan;

    ctx.save();
    ctx.globalAlpha *= clamp01(helixFade);

    // Luminous horizontal DNA base-pair rungs connecting the two helices
    const rungStep = lowPowerMode ? 4 : 3;
    for (let i = 1; i < segs; i += rungStep) {
      const f = i / segs;
      const y = lerp(cy + 34, topY, f);
      const twist = f * Math.PI * 4.5 + p * 12;
      const amp = 28 * Math.sin(f * Math.PI * 0.85 + 0.15);
      const xA = cx + Math.cos(twist) * amp;
      const xB = cx + Math.cos(twist + Math.PI) * amp;
      ctx.strokeStyle = hexRgba(rainbow[i % rainbow.length], 0.78);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(xA, y);
      ctx.lineTo(xB, y);
      ctx.stroke();
    }

    // Two intertwined glowing DNA strands
    for (let strand = 0; strand < 2; strand++) {
      const phase = strand * Math.PI;
      const strandColor = strand === 0 ? '#F472B6' : '#38BDF8';
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const y = lerp(cy + 34, topY, f);
        const twist = f * Math.PI * 4.5 + p * 12 + phase;
        const amp = 28 * Math.sin(f * Math.PI * 0.85 + 0.15);
        const x = cx + Math.cos(twist) * amp;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.lineCap = 'round';
      ctx.strokeStyle = hexRgba(strandColor, 0.45);
      ctx.lineWidth = 6.5;
      ctx.stroke();
      ctx.strokeStyle = strandColor;
      ctx.lineWidth = 2.6;
      ctx.stroke();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 1.0;
      ctx.stroke();
    }

    ctx.restore();
  }

  // PHASE 2 & 3 (0.46..1.0): Radiant Rainbow Crystal Starburst + Expanding Shockwave Rings!
  const burstP = smoothstep(0.46, 1.0, p);
  if (burstP > 0) {
    const bAlpha = Math.sin(burstP * Math.PI);
    const rayCount = lowPowerMode ? 8 : 12;

    // Blinding radiant rainbow core flash
    drawSoftGlowOrb(ctx, cx, cy - 4, 24 + burstP * 58, '#FFFFFF', '#F472B6', 0.88 * bAlpha);

    // 12-ray prismatic crystal starburst
    ctx.save();
    ctx.globalAlpha *= clamp01(bAlpha);
    for (let i = 0; i < rayCount; i++) {
      const a = (i / rayCount) * Math.PI * 2 + burstP * 0.9;
      const rLen = (26 + burstP * 68) * (i % 2 === 0 ? 1 : 0.72);
      const col = rainbow[i % rainbow.length];
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.moveTo(cx, cy - 4);
      ctx.lineTo(cx + Math.cos(a - 0.08) * rLen * 0.55, cy - 4 + Math.sin(a - 0.08) * rLen * 0.55);
      ctx.lineTo(cx + Math.cos(a) * rLen, cy - 4 + Math.sin(a) * rLen);
      ctx.lineTo(cx + Math.cos(a + 0.08) * rLen * 0.55, cy - 4 + Math.sin(a + 0.08) * rLen * 0.55);
      ctx.closePath();
      ctx.fill();
    }

    // Dual expanding prismatic shockwave rings
    ctx.strokeStyle = '#38BDF8';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    traceEllipse(ctx, cx, cy - 2, 14 + burstP * 68, 10 + burstP * 48);
    ctx.stroke();

    ctx.strokeStyle = '#F472B6';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    traceEllipse(ctx, cx, cy - 2, 10 + burstP * 52, 8 + burstP * 36);
    ctx.stroke();
    ctx.restore();

    // Iconic Stylized Mega Evolution Symbol Crest glowing cleanly above caster!
    const symY = cy - 42 - burstP * 8;
    const symS = 0.75 + Math.sin(burstP * Math.PI) * 0.45;
    ctx.save();
    ctx.translate(cx, symY);
    ctx.scale(symS, symS);
    ctx.globalAlpha *= clamp01(bAlpha * 1.15);

    // Prismatic diamond halo behind Mega sigil
    drawSoftGlowOrb(ctx, 0, 0, 18, '#FFFFFF', '#FACC15', 0.85);
    ctx.beginPath();
    ctx.moveTo(0, -13);
    ctx.lineTo(13, 0);
    ctx.lineTo(0, 13);
    ctx.lineTo(-13, 0);
    ctx.closePath();
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fill();
    ctx.strokeStyle = '#FDE047';
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Intertwined DNA-figure-8 Mega symbol (canonical double-helix infinity icon)
    ctx.lineCap = 'round';
    ctx.lineWidth = 2.4;
    ctx.strokeStyle = '#F472B6';
    ctx.beginPath();
    ctx.moveTo(-6, -6);
    safeBezierCurve(ctx, -6, 0, 6, 0, 6, 6);
    ctx.stroke();

    ctx.strokeStyle = '#38BDF8';
    ctx.beginPath();
    ctx.moveTo(6, -6);
    safeBezierCurve(ctx, 6, 0, -6, 0, -6, 6);
    ctx.stroke();

    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.moveTo(-4, -3);
    ctx.lineTo(4, -3);
    ctx.moveTo(-4, 3);
    ctx.lineTo(4, 3);
    ctx.stroke();

    drawFourPointStar(ctx, 0, 0, 5.5, 1.5, burstP * 4, '#FFFFFF');
    ctx.restore();
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// 9. status_inflict (PAR, BRN, PSN/TOX, SLP, FRZ canonical affliction burst!)
// ---------------------------------------------------------------------------

function resolveInflictStatusKind(variant: string, moveType: PokemonType): 'par' | 'brn' | 'psn' | 'tox' | 'slp' | 'frz' | 'generic' {
  const v = variant.toLowerCase();
  if (v.includes('bad_poison') || v.includes('tox')) return 'tox';
  if (v.includes('poison') || v.includes('psn') || v.includes('sludge') || v.includes('venom')) return 'psn';
  if (v.includes('par') || v.includes('thunder_wave') || v.includes('stun') || v.includes('nuzzle') || v.includes('static')) return 'par';
  if (v.includes('brn') || v.includes('burn') || v.includes('will_o_wisp') || v.includes('wisp') || v.includes('scald')) return 'brn';
  if (v.includes('slp') || v.includes('sleep') || v.includes('spore') || v.includes('yawn') || v.includes('dark_void') || v.includes('lullaby')) return 'slp';
  if (v.includes('frz') || v.includes('freeze') || v.includes('frost')) return 'frz';

  // Intelligent fallback by moveType
  if (moveType === 'electric') return 'par';
  if (moveType === 'fire') return 'brn';
  if (moveType === 'poison') return 'psn';
  if (moveType === 'ice') return 'frz';
  if (moveType === 'grass' || moveType === 'psychic') return 'slp';
  return 'generic';
}

function drawStatusInflictVfx(rc: VfxRenderContext, p: number): void {
  const { ctx, spec, moveType, targetX, targetY, timeMs, lowPowerMode } = rc;
  const cx = targetX;
  const cy = targetY;
  const variant = (spec.variant ?? '').toLowerCase();
  const kind = resolveInflictStatusKind(variant, moveType);
  const pulse = Math.sin(p * Math.PI);
  const fade = p > 0.82 ? (1 - p) / 0.18 : smoothstep(0, 0.08, p);

  ctx.save();
  ctx.globalAlpha = clamp01(fade);

  switch (kind) {
    case 'par': {
      // Crackling yellow static sparks & electric web snapping around target!
      drawSoftGlowOrb(ctx, cx, cy, 24 + pulse * 18, '#FFFFFF', '#FACC15', 0.55 * pulse);
      const boltCount = lowPowerMode ? 4 : 6;
      const flickerSeed = Math.floor(timeMs / 45);
      for (let i = 0; i < boltCount; i++) {
        const a0 = (i / boltCount) * Math.PI * 2 + p * 2.2;
        const a1 = a0 + 1.15;
        const r = 18 + (i % 2) * 12;
        drawJaggedBolt(
          ctx,
          cx + Math.cos(a0) * r,
          cy + Math.sin(a0) * r * 0.82,
          cx + Math.cos(a1) * r,
          cy + Math.sin(a1) * r * 0.82,
          4,
          6.5,
          flickerSeed + i * 7,
          '#FACC15',
          '#FFFFFF',
          1.45
        );
      }
      // Static burst micro-sparks
      const sparks = lowPowerMode ? 5 : 9;
      for (let i = 0; i < sparks; i++) {
        const a = (i / sparks) * Math.PI * 2 + p * 3.5;
        const r = 14 + easeOutCubic(p) * 32;
        drawFourPointStar(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.78, 4.2 * pulse, 1.2, a, '#FEF08A');
      }
      break;
    }

    case 'brn': {
      // Erupting orange flame ring (+ eerie converging Will-O-Wisp orbs if wisp variant!)
      const isWisp = variant.includes('wisp');
      drawSoftGlowOrb(ctx, cx, cy, 26 + pulse * 20, '#FEF08A', isWisp ? '#38BDF8' : '#EA580C', 0.52 * pulse);

      if (isWisp && p < 0.45) {
        const wp = p / 0.45;
        for (let i = 0; i < 4; i++) {
          const a = (i / 4) * Math.PI * 2 + wp * 4.5;
          const r = lerp(42, 10, wp);
          drawSoftGlowOrb(ctx, cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.65, 8.5, '#E0F2FE', '#6366F1', 0.9);
        }
      }

      // Erupting flame ring licking upward around target
      const flameCount = lowPowerMode ? 6 : 10;
      for (let i = 0; i < flameCount; i++) {
        const a = (i / flameCount) * Math.PI * 2 + p * 1.4;
        const fx = cx + Math.cos(a) * (20 + p * 10);
        const fy = cy + 16 + Math.sin(a) * 10;
        const fh = (14 + (i % 3) * 6) * Math.sin(clamp01(p * 1.15) * Math.PI);
        const sway = Math.sin(timeMs * 0.02 + i * 2) * 3.2;
        if (fh > 2) {
          drawFlameWisp(
            ctx,
            fx,
            fy,
            8.5,
            fh,
            sway,
            i % 2 === 0 ? '#EA580C' : '#DC2626',
            '#FEF08A',
            0.9
          );
        }
      }
      break;
    }

    case 'psn':
    case 'tox': {
      // Bubbling purple/magenta poison droplets & toxic splash popping around target!
      const isTox = kind === 'tox';
      const bodyCol = isTox ? '#C026D3' : '#A855F7';
      const rimCol = isTox ? '#F5D0FE' : '#E9D5FF';
      drawSoftGlowOrb(ctx, cx, cy + 4, 24 + pulse * 18, rimCol, isTox ? '#7E22CE' : '#9333EA', 0.48 * pulse);

      // Toxic bubbling ground puddle
      ctx.save();
      ctx.globalAlpha *= 0.68 * pulse;
      ctx.fillStyle = isTox ? '#6B21A8' : '#7E22CE';
      ctx.beginPath();
      traceEllipse(ctx, cx, cy + 26, 26 + p * 12, 7.5 + p * 2.5);
      ctx.fill();
      ctx.restore();

      // Rising glossy poison bubbles popping at top
      const bCount = lowPowerMode ? 6 : 10;
      for (let i = 0; i < bCount; i++) {
        const delay = i * 0.06;
        const bp = (p - delay) / (1 - delay * 0.45);
        if (bp <= 0 || bp >= 1) continue;
        const bx = cx + Math.sin(i * 2.35) * 26 + Math.sin(bp * Math.PI * 2 + i) * 4;
        const by = cy + 22 - easeOutCubic(bp) * 58;
        const br = (3.4 + (i % 3) * 1.8) * (bp > 0.82 ? 1.15 : Math.min(1, bp * 2.2));
        if (bp > 0.82) {
          // Pop ring!
          const popP = (bp - 0.82) / 0.18;
          ctx.save();
          ctx.strokeStyle = rimCol;
          ctx.lineWidth = 1.1;
          ctx.globalAlpha *= clamp01(1 - popP);
          ctx.beginPath();
          ctx.arc(bx, by, br + popP * 4.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else {
          drawGlossBubble(ctx, bx, by, br, bodyCol, rimCol, Math.sin(bp * Math.PI));
        }
      }
      break;
    }

    case 'slp': {
      // Floating dreamy Zzz + shimmering pale-blue/lavender sleep powder dust!
      drawSoftGlowOrb(ctx, cx, cy - 4, 24 + pulse * 18, '#E0F2FE', '#818CF8', 0.42 * pulse);

      // Drifting sleep powder motes
      const dustCount = lowPowerMode ? 8 : 14;
      for (let i = 0; i < dustCount; i++) {
        const dp = (p * 1.2 + i * 0.07) % 1;
        const dx = cx + Math.cos(i * 1.9 + dp * 3.2) * (16 + dp * 20);
        const dy = cy - 28 + dp * 52;
        ctx.fillStyle = i % 2 === 0 ? '#BAE6FD' : '#DDD6FE';
        ctx.beginPath();
        ctx.arc(dx, dy, 1.8 + (i % 2), 0, Math.PI * 2);
        ctx.fill();
      }

      // 3 staggered dreamy rising vector 'Z' symbols
      for (let z = 0; z < 3; z++) {
        const zp = clamp01((p - z * 0.15) / 0.72);
        if (zp <= 0 || zp >= 1) continue;
        const zx = cx + 8 + zp * 26 + Math.sin(zp * Math.PI * 2 + z) * 4;
        const zy = cy - 6 - zp * 38;
        const zSize = 6.2 + zp * 4.5;
        drawSleepZ(ctx, zx, zy, zSize, '#E0F2FE', '#1E3A8A', Math.sin(zp * Math.PI));
      }
      break;
    }

    case 'frz': {
      // Snapping translucent faceted ice crystal prism crystallizing around target!
      const snap = easeOutCubic(Math.min(1, p / 0.38));
      drawSoftGlowOrb(ctx, cx, cy, 26 + pulse * 18, '#FFFFFF', '#38BDF8', 0.56 * pulse);

      // Faceted hexagonal ice crystal prism casing
      const rx = lerp(42, 26, snap);
      const ry = lerp(48, 34, snap);
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry);
      ctx.lineTo(cx + rx * 0.88, cy - ry * 0.35);
      ctx.lineTo(cx + rx, cy + ry * 0.42);
      ctx.lineTo(cx + rx * 0.45, cy + ry * 0.85);
      ctx.lineTo(cx - rx * 0.52, cy + ry * 0.85);
      ctx.lineTo(cx - rx, cy + ry * 0.35);
      ctx.lineTo(cx - rx * 0.82, cy - ry * 0.42);
      ctx.closePath();

      ctx.fillStyle = safeLinearFill(
        ctx,
        cx - rx,
        cy - ry,
        cx + rx,
        cy + ry,
        [
          [0, 'rgba(224, 242, 254, 0.72)'],
          [0.45, 'rgba(125, 211, 252, 0.38)'],
          [1, 'rgba(14, 165, 233, 0.58)'],
        ],
        'rgba(125, 211, 252, 0.46)'
      );
      ctx.fill();
      ctx.strokeStyle = '#E0F2FE';
      ctx.lineWidth = 2.0;
      ctx.stroke();

      // Internal crystalline refraction facet lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx, cy - ry);
      ctx.lineTo(cx + rx * 0.14, cy + ry * 0.85);
      ctx.moveTo(cx - rx * 0.82, cy - ry * 0.42);
      ctx.lineTo(cx + rx * 0.14, cy);
      ctx.lineTo(cx + rx * 0.88, cy - ry * 0.35);
      ctx.stroke();
      ctx.restore();

      // Crisp frost diamond sparkles
      drawFourPointStar(ctx, cx - rx * 0.48, cy - ry * 0.55, 7.5 * pulse, 1.8, p * 2.5, '#FFFFFF');
      drawFourPointStar(ctx, cx + rx * 0.52, cy + ry * 0.25, 6.2 * pulse, 1.5, -p * 2.5, '#BAE6FD');
      break;
    }

    case 'generic':
    default: {
      const pal = TYPE_PALETTE[moveType] ?? TYPE_PALETTE.normal;
      const col = spec.primaryColor || pal.main;
      const acc = spec.accentColor || pal.light;
      drawSoftGlowOrb(ctx, cx, cy, 20 + pulse * 24, '#FFFFFF', col, 0.55 * pulse);
      ctx.strokeStyle = acc;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      traceEllipse(ctx, cx, cy, 12 + p * 30, 8 + p * 20);
      ctx.stroke();
      const count = lowPowerMode ? 4 : 6;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + p * 2.4;
        drawFourPointStar(ctx, cx + Math.cos(a) * (14 + p * 22), cy + Math.sin(a) * (10 + p * 16), 4.5 * pulse, 1.3, a, acc);
      }
      break;
    }
  }

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Public API Export 1: drawCanonicalStatusVfx
// ---------------------------------------------------------------------------

/**
 * Render canonical Pokémon HD-2D Canvas VFX for all 9 `StatusVfxStyle` archetypes:
 * `sound_wave`, `gaze_intimidate`, `stat_boost`, `stat_drop`, `barrier_shield`,
 * `heal_drain`, `weather_shift`, `mega_burst`, and `status_inflict`.
 */
export function drawCanonicalStatusVfx(rc: VfxRenderContext): void {
  const p = clamp01(rc.progress);
  const style = rc.spec.style as StatusVfxStyle;

  switch (style) {
    case 'sound_wave':
      drawSoundWaveVfx(rc, p);
      break;
    case 'gaze_intimidate':
      drawGazeIntimidateVfx(rc, p);
      break;
    case 'stat_boost':
      drawStatBoostVfx(rc, p);
      break;
    case 'stat_drop':
      drawStatDropVfx(rc, p);
      break;
    case 'barrier_shield':
      drawBarrierShieldVfx(rc, p);
      break;
    case 'heal_drain':
      drawHealDrainVfx(rc, p);
      break;
    case 'weather_shift':
      drawWeatherShiftVfx(rc, p);
      break;
    case 'mega_burst':
      drawMegaBurstVfx(rc, p);
      break;
    case 'status_inflict':
      drawStatusInflictVfx(rc, p);
      break;
    default: {
      // Defensive fallback so an unexpected style never silently drops or throws
      drawStatusInflictVfx(rc, p);
      break;
    }
  }
}

// ---------------------------------------------------------------------------
// Public API Export 2: drawCombatantStatusAura
// ---------------------------------------------------------------------------

/**
 * Render a subtle, continuous, non-intrusive canonical status condition visual
 * indicator right around an afflicted Pokémon on the battlefield.
 */
export function drawCombatantStatusAura(
  ctx: CanvasRenderingContext2D,
  status: PrimaryStatus,
  cx: number,
  cy: number,
  radius: number,
  timeMs: number,
  lowPowerMode = false
): void {
  if (!status || status === 'none') return;

  const key = String(status).toLowerCase();
  if (key === 'none') return;

  const r = Math.max(10, radius);
  const tSec = timeMs * 0.001;

  ctx.save();

  switch (key) {
    case 'burn':
    case 'brn': {
      // 3 small flickering amber/orange flame wisps rising softly near sprite edges
      const count = lowPowerMode ? 2 : 3;
      const xAnchors = [-0.74, 0.72, -0.18];
      for (let i = 0; i < count; i++) {
        const cycle = (tSec * 0.92 + i * 0.34) % 1;
        const alpha = Math.sin(cycle * Math.PI) * 0.82;
        const fx = cx + xAnchors[i] * r + Math.sin(tSec * 4.5 + i * 2.1) * 2.2;
        const fy = cy + r * 0.45 - cycle * (r * 0.95);
        const sway = Math.sin(tSec * 8 + i * 1.7) * 1.6;
        const h = (6.5 + (i % 2) * 2.0) * (0.65 + 0.45 * Math.sin(cycle * Math.PI));
        drawFlameWisp(ctx, fx, fy, 4.6, h, sway, '#F97316', '#FEF08A', alpha);
      }
      break;
    }

    case 'poison':
    case 'psn':
    case 'bad_poison':
    case 'tox': {
      // 3 translucent rising purple poison bubbles popping gently (deeper magenta for bad_poison / TOX)
      const isToxic = key === 'bad_poison' || key === 'tox';
      const count = lowPowerMode ? 2 : 3;
      const fillCol = isToxic ? '#C026D3' : '#A855F7';
      const rimCol = isToxic ? '#F5D0FE' : '#E9D5FF';
      const xAnchors = [-0.68, 0.66, 0.08];

      for (let i = 0; i < count; i++) {
        const speed = isToxic ? 0.78 : 0.62;
        const cycle = (tSec * speed + i * 0.33) % 1;
        const bx = cx + xAnchors[i] * r + Math.sin(tSec * 2.6 + i * 2.3) * 2.8;
        const by = cy + r * 0.36 - cycle * (r * 1.05);
        const br = 2.4 + (i % 2) * 1.1;

        if (cycle > 0.82) {
          // Gentle pop ring
          const popP = (cycle - 0.82) / 0.18;
          ctx.save();
          ctx.globalAlpha *= clamp01((1 - popP) * 0.75);
          ctx.strokeStyle = rimCol;
          ctx.lineWidth = 0.95;
          ctx.beginPath();
          ctx.arc(bx, by, br + popP * 3.2, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        } else {
          drawGlossBubble(ctx, bx, by, br, fillCol, rimCol, Math.sin((cycle / 0.82) * Math.PI) * 0.78);
        }
      }
      break;
    }

    case 'paralysis':
    case 'par': {
      // Intermittent tiny crackling yellow zig-zag micro-sparks flickering around sprite
      const count = lowPowerMode ? 2 : 3;
      const sparkStep = Math.floor(timeMs / 65);
      for (let i = 0; i < count; i++) {
        const windowPhase = (tSec * 1.35 + i * 0.37) % 1;
        // Intermittent crackling burst (~34% duty cycle per spark spot)
        if (windowPhase > 0.34) continue;
        const a = (i / count) * Math.PI * 2 + 0.45 + Math.floor(tSec * 1.35 + i * 0.37) * 0.9;
        const sx = cx + Math.cos(a) * r * 0.82;
        const sy = cy + Math.sin(a) * r * 0.62;
        const ex = sx + Math.cos(a + 0.85) * 9.5;
        const ey = sy + Math.sin(a + 0.85) * 8.5;
        drawJaggedBolt(ctx, sx, sy, ex, ey, 3, 3.2, sparkStep + i * 11, '#FACC15', '#FFFFFF', 0.95);
      }
      break;
    }

    case 'sleep':
    case 'slp': {
      // Gently drifting pale-blue 'Z' bubbles floating upward-right
      const count = lowPowerMode ? 2 : 3;
      for (let i = 0; i < count; i++) {
        const cycle = (tSec * 0.48 + i * 0.34) % 1;
        const zx = cx + r * 0.42 + cycle * (r * 0.72) + Math.sin(cycle * Math.PI * 2 + i) * 2.5;
        const zy = cy - r * 0.25 - cycle * (r * 0.88);
        const zSize = 4.2 + cycle * 3.4;
        const alpha = Math.sin(cycle * Math.PI) * 0.85;
        drawSleepZ(ctx, zx, zy, zSize, '#E0F2FE', '#1E3A8A', alpha);
      }
      break;
    }

    case 'freeze':
    case 'frz': {
      // Shimmering translucent cyan-white faceted ice crystal outline framing sprite base
      const shimmer = 0.62 + 0.22 * Math.sin(tSec * 3.4);
      const baseY = cy + r * 0.68;
      const bw = r * 0.92;
      const bh = r * 0.56;

      ctx.save();
      ctx.globalAlpha *= clamp01(shimmer);

      // Left, center-base, and right faceted ice prism clusters framing the sprite base
      ctx.beginPath();
      ctx.moveTo(cx - bw, baseY);
      ctx.lineTo(cx - bw * 0.82, baseY - bh * 0.85);
      ctx.lineTo(cx - bw * 0.42, baseY - bh * 0.32);
      ctx.lineTo(cx, baseY - bh * 0.52);
      ctx.lineTo(cx + bw * 0.44, baseY - bh * 0.28);
      ctx.lineTo(cx + bw * 0.84, baseY - bh * 0.88);
      ctx.lineTo(cx + bw, baseY);
      ctx.lineTo(cx + bw * 0.55, baseY + 5);
      ctx.lineTo(cx - bw * 0.55, baseY + 5);
      ctx.closePath();

      ctx.fillStyle = safeLinearFill(
        ctx,
        cx - bw,
        baseY - bh,
        cx + bw,
        baseY + 5,
        [
          [0, 'rgba(224, 242, 254, 0.34)'],
          [0.5, 'rgba(125, 211, 252, 0.22)'],
          [1, 'rgba(56, 189, 248, 0.36)'],
        ],
        'rgba(125, 211, 252, 0.26)'
      );
      ctx.fill();

      ctx.strokeStyle = '#BAE6FD';
      ctx.lineWidth = 1.25;
      ctx.stroke();

      // Specular white facet ridges
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(cx - bw * 0.82, baseY - bh * 0.85);
      ctx.lineTo(cx - bw * 0.55, baseY + 4);
      ctx.moveTo(cx + bw * 0.84, baseY - bh * 0.88);
      ctx.lineTo(cx + bw * 0.55, baseY + 4);
      ctx.stroke();

      // Twinkling frost glint star(s)
      const glintPhase = Math.max(0, Math.sin(tSec * 3.8));
      if (glintPhase > 0.15) {
        drawFourPointStar(ctx, cx - bw * 0.74, baseY - bh * 0.74, 4.2 * glintPhase, 1.1, tSec, '#FFFFFF');
      }
      if (!lowPowerMode) {
        const glint2 = Math.max(0, Math.sin(tSec * 3.8 + 1.8));
        if (glint2 > 0.15) {
          drawFourPointStar(ctx, cx + bw * 0.78, baseY - bh * 0.78, 3.8 * glint2, 1.0, -tSec, '#E0F2FE');
        }
      }
      ctx.restore();
      break;
    }

    default:
      break;
  }

  ctx.restore();
}
