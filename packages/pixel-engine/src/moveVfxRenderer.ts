import { TYPE_PALETTE, parseHexRgb } from './palette';
import type { OffensiveVfxStyle, VfxRenderContext } from './moveVfxTypes';

interface DrawState {
  ctx: CanvasRenderingContext2D;
  rc: VfxRenderContext;
  p: number; // clamped progress [0, 1]
  fade: number; // smooth tail fade-out [0, 1]
  ax: number;
  ay: number;
  tx: number;
  ty: number;
  dx: number;
  dy: number;
  dist: number;
  ux: number; // unit direction actor -> target
  uy: number;
  nx: number; // unit perpendicular normal (-uy, ux)
  ny: number;
  angle: number;
  dirSign: number; // +1 if player->opponent (rightward), -1 if opponent->player
  primary: string;
  secondary: string;
  accent: string;
  variant: string;
  timeMs: number;
  lowPower: boolean;
  count: (n: number) => number;
}

type StyleRenderer = (s: DrawState) => void;

// ============================================================================
// Math, Color & Defensive Canvas Primitives
// ============================================================================

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  const u = 1 - clamp01(t);
  return 1 - u * u * u;
}

function easeInOutQuad(t: number): number {
  const x = clamp01(t);
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

function easeOutBack(t: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const x = clamp01(t) - 1;
  return 1 + c3 * x * x * x + c1 * x * x;
}

/** Deterministic float in [0, 1) from integer seed (never flickers frame-to-frame). */
function hash01(seed: number): number {
  let h = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function rgba(color: string, alpha: number): string {
  const a = clamp01(alpha);
  const rgb = parseHexRgb(color);
  if (rgb) {
    return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${a.toFixed(3)})`;
  }
  return color;
}

function safeRadialFill(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  r0: number,
  x1: number,
  y1: number,
  r1: number,
  stops: ReadonlyArray<readonly [number, string]>,
  fallbackColor: string
): string | CanvasGradient {
  if (typeof ctx.createRadialGradient !== 'function') {
    return fallbackColor;
  }
  const safeR0 = Math.max(0, r0);
  const safeR1 = Math.max(safeR0 + 0.5, r1);
  const g = ctx.createRadialGradient(x0, y0, safeR0, x1, y1, safeR1);
  for (const [offset, color] of stops) {
    g.addColorStop(clamp01(offset), color);
  }
  return g;
}

function safeLinearFill(
  ctx: CanvasRenderingContext2D,
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  stops: ReadonlyArray<readonly [number, string]>,
  fallbackColor: string
): string | CanvasGradient {
  if (typeof ctx.createLinearGradient !== 'function') {
    return fallbackColor;
  }
  const dx = x1 - x0;
  const dy = y1 - y0;
  const endX = Math.abs(dx) + Math.abs(dy) < 0.01 ? x0 + 1 : x1;
  const g = ctx.createLinearGradient(x0, y0, endX, y1);
  for (const [offset, color] of stops) {
    g.addColorStop(clamp01(offset), color);
  }
  return g;
}

function safeSetLineDash(ctx: CanvasRenderingContext2D, segments: number[]): void {
  if (typeof ctx.setLineDash === 'function') {
    ctx.setLineDash(segments);
  }
}

function safeEllipse(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot = 0,
  start = 0,
  end = Math.PI * 2
): void {
  const srx = Math.max(0.2, rx);
  const sry = Math.max(0.2, ry);
  if (typeof ctx.ellipse === 'function') {
    ctx.ellipse(x, y, srx, sry, rot, start, end);
  } else {
    ctx.arc(x, y, (srx + sry) * 0.5, start, end);
  }
}

function safeQuadraticTo(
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

function safeBezierTo(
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

function drawGlowBloom(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  inner: string,
  mid: string,
  outer: string,
  alpha: number,
  additive = true
): void {
  const r = Math.max(1, radius);
  const a = clamp01(alpha);
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = a;
  if (additive) {
    ctx.globalCompositeOperation = 'lighter';
  }
  ctx.fillStyle = safeRadialFill(
    ctx,
    x,
    y,
    0.5,
    x,
    y,
    r,
    [
      [0, inner],
      [0.35, rgba(mid, 0.85)],
      [0.72, rgba(outer, 0.35)],
      [1, rgba(outer, 0)],
    ],
    rgba(mid, 0.45)
  );
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawStarBurst(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number,
  innerR: number,
  points: number,
  rot: number,
  fill: string,
  stroke?: string,
  lineWidth = 1.4,
  irregularSeed?: number
): void {
  const n = Math.max(3, Math.floor(points));
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) {
    const a = rot + (i * Math.PI) / n;
    const isOuter = i % 2 === 0;
    const jitter =
      irregularSeed !== undefined && isOuter
        ? 0.72 + hash01(irregularSeed + i * 17) * 0.55
        : 1;
    const r = Math.max(0.5, (isOuter ? outerR : innerR) * jitter);
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

function drawFourPointSparkle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  color: string,
  alpha = 1
): void {
  const s = Math.max(0.8, size);
  const a = clamp01(alpha);
  if (a <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -s);
  safeQuadraticTo(ctx, s * 0.16, -s * 0.16, s, 0);
  safeQuadraticTo(ctx, s * 0.16, s * 0.16, 0, s);
  safeQuadraticTo(ctx, -s * 0.16, s * 0.16, -s, 0);
  safeQuadraticTo(ctx, -s * 0.16, -s * 0.16, 0, -s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawShockRing(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  rx: number,
  ry: number,
  rot: number,
  color: string,
  lineWidth: number,
  alpha: number
): void {
  const a = clamp01(alpha);
  if (a <= 0.01 || rx <= 0.5 || ry <= 0.5) return;
  ctx.save();
  ctx.globalAlpha = a;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.5, lineWidth);
  ctx.beginPath();
  safeEllipse(ctx, x, y, rx, ry, rot, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/**
 * Crisp curved tapered blade/crescent slash rendered as a filled dual-arc ribbon
 * (sharply pointed ends, thick glowing belly, razor-white inner spine).
 */
function drawTaperedSlash(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  cx: number,
  cy: number,
  x2: number,
  y2: number,
  maxHalfWidth: number,
  outerColor: string,
  coreColor: string,
  alpha: number,
  reveal = 1
): void {
  const a = clamp01(alpha);
  const r = clamp01(reveal);
  if (a <= 0.01 || r <= 0.04) return;

  const steps = 12;
  const pts: Array<{ x: number; y: number; nx: number; ny: number; w: number }> = [];
  for (let i = 0; i <= steps; i++) {
    const t = (i / steps) * r;
    const inv = 1 - t;
    const px = inv * inv * x1 + 2 * inv * t * cx + t * t * x2;
    const py = inv * inv * y1 + 2 * inv * t * cy + t * t * y2;
    const tx = 2 * inv * (cx - x1) + 2 * t * (x2 - cx);
    const ty = 2 * inv * (cy - y1) + 2 * t * (y2 - cy);
    const len = Math.hypot(tx, ty) || 1;
    const profile = Math.sin((i / steps) * Math.PI);
    pts.push({ x: px, y: py, nx: -ty / len, ny: tx / len, w: maxHalfWidth * profile });
  }

  const fillRibbon = (widthScale: number, fill: string, layerAlpha: number) => {
    ctx.save();
    ctx.globalAlpha = clamp01(a * layerAlpha);
    ctx.fillStyle = fill;
    ctx.beginPath();
    for (let i = 0; i < pts.length; i++) {
      const pt = pts[i];
      const ox = pt.x + pt.nx * pt.w * widthScale;
      const oy = pt.y + pt.ny * pt.w * widthScale;
      if (i === 0) ctx.moveTo(ox, oy);
      else ctx.lineTo(ox, oy);
    }
    for (let i = pts.length - 1; i >= 0; i--) {
      const pt = pts[i];
      const ox = pt.x - pt.nx * pt.w * widthScale;
      const oy = pt.y - pt.ny * pt.w * widthScale;
      ctx.lineTo(ox, oy);
    }
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  fillRibbon(1.65, rgba(outerColor, 0.42), 0.9);
  fillRibbon(1.0, outerColor, 1);
  fillRibbon(0.45, coreColor, 1);
}

function drawImpactSparks(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  localP: number,
  count: number,
  maxRadius: number,
  primary: string,
  accent: string,
  seed: number
): void {
  const lp = clamp01(localP);
  if (lp <= 0.01 || lp >= 0.99) return;
  const alpha = 1 - lp;
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const baseAngle = (i / count) * Math.PI * 2 + (hash01(seed + i * 11) - 0.5) * 0.45;
    const speed = 0.65 + hash01(seed + i * 23) * 0.65;
    const dist = easeOutCubic(lp) * maxRadius * speed;
    const tail = Math.max(2, (1 - lp) * 11 * speed);
    const sx = x + Math.cos(baseAngle) * dist;
    const sy = y + Math.sin(baseAngle) * dist;
    const ex = x + Math.cos(baseAngle) * Math.max(0, dist - tail);
    const ey = y + Math.sin(baseAngle) * Math.max(0, dist - tail);

    ctx.globalAlpha = clamp01(alpha * 0.95);
    ctx.strokeStyle = i % 2 === 0 ? accent : primary;
    ctx.lineWidth = 2.1 * (1 - lp * 0.5);
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(sx, sy);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(sx, sy, Math.max(0.6, 1.4 * (1 - lp * 0.4)), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLightningPolyline(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  segments: number,
  jitter: number,
  seed: number,
  width: number,
  glowColor: string,
  coreColor: string,
  alpha: number
): Array<{ x: number; y: number }> {
  const segs = Math.max(2, segments);
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const nx = -dy / len;
  const ny = dx / len;

  const pts: Array<{ x: number; y: number }> = [{ x: x1, y: y1 }];
  for (let i = 1; i < segs; i++) {
    const t = i / segs;
    const side = i % 2 === 0 ? -1 : 1;
    const mag = (0.35 + hash01(seed + i * 31) * 0.85) * jitter * side;
    pts.push({
      x: x1 + dx * t + nx * mag,
      y: y1 + dy * t + ny * mag,
    });
  }
  pts.push({ x: x2, y: y2 });

  const trace = () => {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      ctx.lineTo(pts[i].x, pts[i].y);
    }
  };

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Outer additive glow halo
  ctx.globalAlpha = clamp01(alpha * 0.45);
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = width * 2.5;
  trace();
  ctx.stroke();

  // Mid electric color
  ctx.globalAlpha = clamp01(alpha * 0.92);
  ctx.strokeStyle = glowColor;
  ctx.lineWidth = width;
  trace();
  ctx.stroke();

  // Pure white core
  ctx.globalAlpha = clamp01(alpha);
  ctx.strokeStyle = coreColor;
  ctx.lineWidth = Math.max(0.8, width * 0.44);
  trace();
  ctx.stroke();

  ctx.restore();
  return pts;
}

function drawLeafShape(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  wid: number,
  angle: number,
  fill: string,
  highlight: string,
  veinColor: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-len * 0.55, 0);
  safeQuadraticTo(ctx, -len * 0.05, -wid, len * 0.58, 0);
  safeQuadraticTo(ctx, -len * 0.05, wid, -len * 0.55, 0);
  ctx.closePath();
  ctx.fill();

  // Upper bright edge highlight
  ctx.fillStyle = highlight;
  ctx.beginPath();
  ctx.moveTo(-len * 0.45, 0);
  safeQuadraticTo(ctx, -len * 0.02, -wid * 0.78, len * 0.48, 0);
  ctx.lineTo(-len * 0.45, 0);
  ctx.closePath();
  ctx.fill();

  // Central leaf rib
  ctx.strokeStyle = veinColor;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-len * 0.5, 0);
  ctx.lineTo(len * 0.44, 0);
  ctx.stroke();

  ctx.restore();
}

function drawSakuraPetal(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  angle: number,
  fill: string,
  tipColor: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-size * 0.5, 0);
  safeQuadraticTo(ctx, -size * 0.1, -size * 0.75, size * 0.55, -size * 0.25);
  ctx.lineTo(size * 0.34, 0);
  ctx.lineTo(size * 0.55, size * 0.25);
  safeQuadraticTo(ctx, -size * 0.1, size * 0.75, -size * 0.5, 0);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = tipColor;
  ctx.beginPath();
  ctx.arc(-size * 0.18, 0, Math.max(0.5, size * 0.22), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFacetedRock(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  rot: number,
  mainColor: string,
  lightColor: string,
  darkColor: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);

  const verts: ReadonlyArray<readonly [number, number]> = [
    [-0.95, -0.25],
    [-0.45, -0.92],
    [0.48, -0.82],
    [0.98, -0.1],
    [0.68, 0.78],
    [-0.25, 0.92],
    [-0.9, 0.48],
  ];

  // Base rock polygon
  ctx.beginPath();
  verts.forEach(([vx, vy], idx) => {
    if (idx === 0) ctx.moveTo(vx * size, vy * size);
    else ctx.lineTo(vx * size, vy * size);
  });
  ctx.closePath();
  ctx.fillStyle = mainColor;
  ctx.fill();

  // Top-left sunlit bevel facet
  ctx.beginPath();
  ctx.moveTo(-0.95 * size, -0.25 * size);
  ctx.lineTo(-0.45 * size, -0.92 * size);
  ctx.lineTo(0.48 * size, -0.82 * size);
  ctx.lineTo(0.1 * size, -0.1 * size);
  ctx.lineTo(-0.35 * size, 0.05 * size);
  ctx.closePath();
  ctx.fillStyle = lightColor;
  ctx.fill();

  // Bottom-right shadowed facet
  ctx.beginPath();
  ctx.moveTo(0.98 * size, -0.1 * size);
  ctx.lineTo(0.68 * size, 0.78 * size);
  ctx.lineTo(-0.25 * size, 0.92 * size);
  ctx.lineTo(0.1 * size, -0.1 * size);
  ctx.closePath();
  ctx.fillStyle = darkColor;
  ctx.fill();

  // Crisp outline
  ctx.beginPath();
  verts.forEach(([vx, vy], idx) => {
    if (idx === 0) ctx.moveTo(vx * size, vy * size);
    else ctx.lineTo(vx * size, vy * size);
  });
  ctx.closePath();
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 1.1;
  ctx.lineJoin = 'round';
  ctx.stroke();

  ctx.restore();
}

function drawCrystalShard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  wid: number,
  angle: number,
  lightColor: string,
  mainColor: string,
  darkColor: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Full diamond silhouette
  ctx.beginPath();
  ctx.moveTo(len * 0.65, 0);
  ctx.lineTo(0, -wid * 0.55);
  ctx.lineTo(-len * 0.45, 0);
  ctx.lineTo(0, wid * 0.55);
  ctx.closePath();
  ctx.fillStyle = mainColor;
  ctx.fill();

  // Upper luminous specular facet
  ctx.beginPath();
  ctx.moveTo(len * 0.65, 0);
  ctx.lineTo(0, -wid * 0.55);
  ctx.lineTo(-len * 0.45, 0);
  ctx.closePath();
  ctx.fillStyle = lightColor;
  ctx.fill();

  // Lower shadow edge
  ctx.beginPath();
  ctx.moveTo(len * 0.65, 0);
  ctx.lineTo(0, wid * 0.55);
  ctx.lineTo(0, 0);
  ctx.closePath();
  ctx.fillStyle = darkColor;
  ctx.fill();

  // Crisp white rim gleam
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 0.85;
  ctx.beginPath();
  ctx.moveTo(-len * 0.45, 0);
  ctx.lineTo(0, -wid * 0.55);
  ctx.lineTo(len * 0.65, 0);
  ctx.stroke();

  ctx.restore();
}

function drawFeather(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  angle: number,
  fill: string,
  accent: string
): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.moveTo(-len * 0.55, 0);
  safeQuadraticTo(ctx, -len * 0.1, -len * 0.34, len * 0.48, -len * 0.08);
  ctx.lineTo(len * 0.25, 0);
  ctx.lineTo(len * 0.52, len * 0.12);
  safeQuadraticTo(ctx, -len * 0.1, len * 0.32, -len * 0.55, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = accent;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(-len * 0.62, 0);
  ctx.lineTo(len * 0.36, 0);
  ctx.stroke();

  ctx.restore();
}

function drawFlamePuff(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  angle: number,
  outer: string,
  mid: string,
  core: string,
  alpha: number
): void {
  const r = Math.max(1.2, radius);
  const a = clamp01(alpha);
  if (a <= 0.01) return;

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.globalAlpha = a;

  // Outer billowing teardrop flame tongue
  ctx.fillStyle = outer;
  ctx.beginPath();
  ctx.moveTo(r * 1.45, 0);
  safeQuadraticTo(ctx, r * 0.3, -r * 1.05, -r * 0.72, -r * 0.55);
  safeQuadraticTo(ctx, -r * 1.15, 0, -r * 0.72, r * 0.55);
  safeQuadraticTo(ctx, r * 0.3, r * 1.05, r * 1.45, 0);
  ctx.closePath();
  ctx.fill();

  // Amber/orange mid flame
  ctx.fillStyle = mid;
  ctx.beginPath();
  ctx.moveTo(r * 1.02, 0);
  safeQuadraticTo(ctx, r * 0.18, -r * 0.7, -r * 0.48, -r * 0.36);
  safeQuadraticTo(ctx, -r * 0.75, 0, -r * 0.48, r * 0.36);
  safeQuadraticTo(ctx, r * 0.18, r * 0.7, r * 1.02, 0);
  ctx.closePath();
  ctx.fill();

  // White-hot core
  ctx.fillStyle = core;
  ctx.beginPath();
  safeEllipse(ctx, -r * 0.1, 0, r * 0.48, r * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

// ============================================================================
// 29 CANONICAL OFFENSIVE VFX ARCHETYPES
// ============================================================================

/** 1. flame_stream — Ember fireballs, Fire Spin vortex, Flamethrower / Heat Wave roaring stream */
function renderFlameStream(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, angle, primary, secondary, accent, variant, timeMs, count } = s;
  const outerFire = secondary || '#DC2626';
  const midFire = primary || '#F97316';
  const hotCore = accent || '#FEF08A';

  // Variant A: Ember — arc of 5-7 glowing hot fireballs + spark trails popping into flame puffs
  if (variant === 'ember' || variant === 'flame_burst') {
    const orbCount = count(6);
    for (let i = 0; i < orbCount; i++) {
      const delay = i * 0.075;
      const travelDur = 0.46;
      const lp = (p - delay) / travelDur;
      const arcLift = (18 + (i % 3) * 14) * (i % 2 === 0 ? -1 : -0.55);
      const spreadX = (hash01(101 + i * 7) - 0.5) * 18;
      const spreadY = (hash01(202 + i * 13) - 0.5) * 14;

      if (lp > 0 && lp < 1) {
        const ex = lerp(ax + ux * 14, tx + spreadX, lp);
        const ey = lerp(ay + uy * 14, ty + spreadY, lp) + Math.sin(lp * Math.PI) * arcLift;

        // Trailing ember sparks behind fireball
        for (let t = 1; t <= 4; t++) {
          const tp = Math.max(0, lp - t * 0.045);
          const sx = lerp(ax + ux * 14, tx + spreadX, tp);
          const sy = lerp(ay + uy * 14, ty + spreadY, tp) + Math.sin(tp * Math.PI) * arcLift;
          ctx.save();
          ctx.globalAlpha = clamp01((1 - t * 0.22) * fade);
          ctx.fillStyle = t <= 2 ? hotCore : midFire;
          ctx.beginPath();
          ctx.arc(sx, sy, Math.max(0.8, 3.6 - t * 0.65), 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        drawGlowBloom(ctx, ex, ey, 14, '#FFFFFF', hotCore, outerFire, 0.85 * fade);
        drawFlamePuff(ctx, ex, ey, 6.2, angle + Math.PI, outerFire, midFire, '#FFFFFF', fade);
      } else if (lp >= 1 && lp < 1.72) {
        const burst = (lp - 1) / 0.72;
        const bx = tx + spreadX;
        const by = ty + spreadY - burst * 16;
        const puffR = 7 + easeOutCubic(burst) * 10;
        drawFlamePuff(ctx, bx, by, puffR * (1 - burst * 0.35), -Math.PI * 0.5, outerFire, midFire, hotCore, (1 - burst) * 0.92);
        drawGlowBloom(ctx, bx, by, 14 + burst * 12, '#FFFFFF', hotCore, outerFire, (1 - burst) * 0.6);
      }
    }

    // Rising embers around target during impact
    if (p > 0.38) {
      const ip = clamp01((p - 0.38) / 0.62);
      const sparks = count(12);
      for (let i = 0; i < sparks; i++) {
        const sx = tx + (hash01(303 + i * 19) - 0.5) * 44 + Math.sin(ip * 7 + i) * 5;
        const sy = ty + 8 - ip * (28 + hash01(309 + i * 5) * 26);
        ctx.save();
        ctx.globalAlpha = clamp01((1 - ip) * 0.95);
        ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : hotCore;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(0.7, 2.2 * (1 - ip * 0.4)), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    return;
  }

  // Variant B: Fire Spin — swirling fiery vortex wrapping target
  if (variant === 'fire_spin') {
    const tongues = count(16);
    const spinBase = p * Math.PI * 6;
    drawGlowBloom(ctx, tx, ty, 38, '#FFFFFF', hotCore, outerFire, 0.55 * fade);
    for (let i = 0; i < tongues; i++) {
      const frac = i / tongues;
      const theta = spinBase + frac * Math.PI * 4.5;
      const r = 12 + frac * 24 + Math.sin(p * 12 + i) * 3;
      const fx = tx + Math.cos(theta) * r;
      const fy = ty + 20 - frac * 52 + Math.sin(theta) * (r * 0.34);
      const size = 6.5 + Math.sin(frac * Math.PI) * 5.5;
      drawFlamePuff(ctx, fx, fy, size, theta + Math.PI * 0.5, outerFire, midFire, hotCore, fade * 0.9);
    }
    return;
  }

  // Default: Flamethrower / Heat Wave / Overheat / Blast Burn — roaring continuous billowing flame stream
  const startX = ax + ux * 16;
  const startY = ay + uy * 16;
  const headP = easeOutCubic(clamp01(p / 0.42));
  const tailP = p > 0.62 ? easeInOutQuad((p - 0.62) / 0.38) : 0;
  const isMassive = variant === 'heat_wave' || variant === 'overheat' || variant === 'blast_burn';
  const puffCount = count(isMassive ? 26 : 20);

  // Ignition muzzle flash at attacker
  if (p < 0.72) {
    const muzzleAlpha = clamp01(1 - p / 0.72) * 0.9;
    drawGlowBloom(ctx, startX, startY, isMassive ? 28 : 20, '#FFFFFF', hotCore, midFire, muzzleAlpha);
  }

  // Continuous white-hot inner flame jet core
  if (headP > tailP + 0.02) {
    const jx1 = lerp(startX, tx, tailP);
    const jy1 = lerp(startY, ty, tailP);
    const jx2 = lerp(startX, tx, headP);
    const jy2 = lerp(startY, ty, headP);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = clamp01(fade * 0.85);
    ctx.strokeStyle = safeLinearFill(
      ctx,
      jx1,
      jy1,
      jx2,
      jy2,
      [
        [0, '#FFFFFF'],
        [0.45, hotCore],
        [1, midFire],
      ],
      hotCore
    );
    ctx.lineWidth = isMassive ? 13 : 9;
    ctx.beginPath();
    ctx.moveTo(jx1, jy1);
    ctx.lineTo(jx2, jy2);
    ctx.stroke();

    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = isMassive ? 5 : 3.5;
    ctx.beginPath();
    ctx.moveTo(jx1, jy1);
    ctx.lineTo(jx2, jy2);
    ctx.stroke();
    ctx.restore();
  }

  // Overlapping billowing flame tongues flowing continuously along stream
  for (let i = 0; i < puffCount; i++) {
    const baseT = i / Math.max(1, puffCount - 1);
    const flow = (baseT + p * 1.85) % 1;
    if (flow < tailP || flow > headP) continue;

    const sway = Math.sin(flow * 16 - p * 22 + i * 1.1) * (4 + flow * (isMassive ? 16 : 10));
    const px = lerp(startX, tx, flow) + nx * sway;
    const py = lerp(startY, ty, flow) + ny * sway;
    const puffR = (5 + flow * (isMassive ? 15 : 11)) * (0.85 + 0.25 * Math.sin(timeMs * 0.02 + i));
    const lickAngle = angle + Math.PI + Math.sin(flow * 12 + i) * 0.28;

    drawFlamePuff(ctx, px, py, puffR, lickAngle, outerFire, midFire, i % 3 === 0 ? '#FFFFFF' : hotCore, fade * 0.92);
  }

  // Engulfing impact inferno & rising embers on target
  if (p > 0.30) {
    const ip = clamp01((p - 0.30) / 0.70);
    const engulfR = (isMassive ? 44 : 32) * Math.sin(clamp01(ip * 1.15) * Math.PI * 0.65);
    drawGlowBloom(ctx, tx, ty, Math.max(8, engulfR * 1.35), '#FFFFFF', hotCore, outerFire, 0.72 * fade);

    const licks = count(9);
    for (let i = 0; i < licks; i++) {
      const a = (i / licks) * Math.PI * 2 + p * 4.5;
      const dist = 6 + easeOutCubic(ip) * (isMassive ? 28 : 20);
      const lx = tx + Math.cos(a) * dist;
      const ly = ty + Math.sin(a) * dist * 0.75 - ip * 12;
      drawFlamePuff(ctx, lx, ly, 6.5 + (i % 3) * 2.5, -Math.PI * 0.5 + Math.cos(a) * 0.4, outerFire, midFire, hotCore, fade * 0.88);
    }

    // Rising glowing ember sparks
    const emberCount = count(14);
    for (let i = 0; i < emberCount; i++) {
      const ex = tx + (hash01(411 + i * 13) - 0.5) * 56 + Math.sin(ip * 8 + i) * 6;
      const ey = ty + 10 - ip * (30 + hash01(419 + i * 17) * 32);
      ctx.save();
      ctx.globalAlpha = clamp01((1 - ip) * 0.95);
      ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? hotCore : midFire;
      ctx.beginPath();
      ctx.arc(ex, ey, Math.max(0.7, 2.1 * (1 - ip * 0.45)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/** 2. fire_blast_kanji — Iconic fireball detonating into blazing 5-pointed 大 ("Dai") kanji flame star (or massive radial blast for Explosion) */
function renderFireBlastKanji(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, angle, primary, secondary, accent, variant, count } = s;
  const outerFire = secondary || '#B91C1C';
  const midFire = primary || '#F97316';
  const hotCore = accent || '#FEF08A';

  // Variant: Explosion / Self-Destruct — massive blinding multi-ring radial shockwave detonation
  if (variant === 'explosion') {
    const exp = easeOutCubic(clamp01(p / 0.72));
    const eFade = p > 0.68 ? (1 - p) / 0.32 : 1;
    const blastR = 16 + exp * 78;
    drawGlowBloom(ctx, tx, ty, blastR * 1.35, '#FFFFFF', hotCore, midFire, eFade * 0.96);
    drawStarBurst(ctx, tx, ty, blastR * 0.78, blastR * 0.32, 14, p * 1.4, '#FFFFFF', midFire, 2.0, 503);
    drawShockRing(ctx, tx, ty, blastR, blastR * 0.65, 0, '#FFFFFF', 3.6, eFade * 0.95);
    drawShockRing(ctx, tx, ty, blastR * 0.72, blastR * 0.48, 0, hotCore, 2.8, eFade * 0.9);
    drawImpactSparks(ctx, tx, ty, p, count(18), 76, midFire, '#FFFFFF', 509);
    return;
  }

  // Phase 1 (0..0.34): Dense blazing orb rockets from attacker to target
  if (p < 0.36) {
    const tp = easeInOutQuad(p / 0.34);
    const ox = lerp(ax + ux * 14, tx, tp);
    const oy = lerp(ay + uy * 14, ty, tp) - Math.sin(tp * Math.PI) * 14;

    // Fiery comet tail
    for (let i = 1; i <= 6; i++) {
      const bt = Math.max(0, tp - i * 0.045);
      const bx = lerp(ax + ux * 14, tx, bt);
      const by = lerp(ay + uy * 14, ty, bt) - Math.sin(bt * Math.PI) * 14;
      drawFlamePuff(ctx, bx, by, 10 - i * 1.1, angle + Math.PI, outerFire, midFire, hotCore, (1 - i / 7) * 0.9);
    }

    drawGlowBloom(ctx, ox, oy, 22, '#FFFFFF', hotCore, outerFire, 0.95);
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(ox, oy, 6.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Phase 2 (0.30..1.0): Iconic blazing 5-pointed 大 ("Dai") Kanji expanding on target!
  if (p >= 0.30) {
    const kp = clamp01((p - 0.30) / 0.70);
    const scale = 0.28 + easeOutBack(Math.min(1, kp * 1.65)) * 0.85;
    const R = 36 * scale;
    const pulse = 1 + Math.sin(kp * Math.PI * 10) * 0.06;
    const kAlpha = kp > 0.76 ? (1 - kp) / 0.24 : 1;

    drawGlowBloom(ctx, tx, ty, R * 1.45, '#FFFFFF', hotCore, outerFire, 0.78 * kAlpha);
    drawShockRing(ctx, tx, ty, R * (0.7 + kp * 0.65), R * (0.42 + kp * 0.4), 0, hotCore, 2.4, (1 - kp) * 0.85);

    const traceDaiKanji = () => {
      ctx.beginPath();
      // 1. Top vertical head stroke
      ctx.moveTo(tx, ty - R * 0.98 * pulse);
      ctx.lineTo(tx, ty - R * 0.08);
      // 2. Sweeping horizontal crossbar
      ctx.moveTo(tx - R * 0.95 * pulse, ty - R * 0.22);
      safeQuadraticTo(ctx, tx, ty - R * 0.30, tx + R * 0.95 * pulse, ty - R * 0.22);
      // 3. Left sweeping leg (火/大 left foot)
      ctx.moveTo(tx, ty - R * 0.16);
      safeQuadraticTo(ctx, tx - R * 0.28, ty + R * 0.42, tx - R * 0.84 * pulse, ty + R * 0.92 * pulse);
      // 4. Right sweeping leg (火/大 right foot)
      ctx.moveTo(tx, ty - R * 0.16);
      safeQuadraticTo(ctx, tx + R * 0.28, ty + R * 0.42, tx + R * 0.84 * pulse, ty + R * 0.92 * pulse);
    };

    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer crimson inferno glow stroke
    ctx.globalAlpha = clamp01(kAlpha * 0.65);
    ctx.strokeStyle = outerFire;
    ctx.lineWidth = 14 * scale;
    traceDaiKanji();
    ctx.stroke();

    // Billowing flame licks studded along all 5 tips & arms of the 大 kanji
    const kanjiTips: ReadonlyArray<readonly [number, number, number]> = [
      [tx, ty - R * 0.98, -Math.PI * 0.5],
      [tx - R * 0.95, ty - R * 0.22, Math.PI],
      [tx + R * 0.95, ty - R * 0.22, 0],
      [tx - R * 0.84, ty + R * 0.92, Math.PI * 0.72],
      [tx + R * 0.84, ty + R * 0.92, Math.PI * 0.28],
      [tx, ty - R * 0.2, -Math.PI * 0.5],
      [tx - R * 0.48, ty - R * 0.24, -Math.PI * 0.6],
      [tx + R * 0.48, ty - R * 0.24, -Math.PI * 0.4],
      [tx - R * 0.44, ty + R * 0.42, Math.PI * 0.75],
      [tx + R * 0.44, ty + R * 0.42, Math.PI * 0.25],
    ];
    for (let i = 0; i < kanjiTips.length; i++) {
      const [fx, fy, fa] = kanjiTips[i];
      const wobble = Math.sin(kp * 18 + i * 2.1) * 2.2;
      drawFlamePuff(ctx, fx, fy + wobble, (i < 5 ? 7.8 : 5.8) * scale, fa, outerFire, midFire, hotCore, kAlpha * 0.92);
    }

    // Blazing mid orange stroke
    ctx.globalAlpha = clamp01(kAlpha * 0.96);
    ctx.strokeStyle = midFire;
    ctx.lineWidth = 8.4 * scale;
    traceDaiKanji();
    ctx.stroke();

    // Golden-yellow inner stroke
    ctx.strokeStyle = hotCore;
    ctx.lineWidth = 4.6 * scale;
    traceDaiKanji();
    ctx.stroke();

    // White-hot blazing spine
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.0 * scale;
    traceDaiKanji();
    ctx.stroke();
    ctx.restore();

    // Shower of golden sparks bursting outward
    drawImpactSparks(ctx, tx, ty, kp, count(16), 54, midFire, hotCore, 521);
    void fade;
  }
}

/** 3. water_jet — Water Gun high-pressure jet / Hydro Pump huge braided spiral hydro-column */
function renderWaterJet(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, angle, primary, secondary, accent, variant, count } = s;
  const startX = ax + ux * 14;
  const startY = ay + uy * 14;
  const isWaterGun = variant === 'water_gun';
  const isScald = variant === 'scald';
  const deepWater = secondary || '#1D4ED8';
  const midWater = primary || '#38BDF8';
  const foam = accent || '#E0F2FE';

  const headP = easeOutCubic(clamp01(p / 0.36));
  const tailP = p > 0.66 ? easeInOutQuad((p - 0.66) / 0.34) : 0;

  // Phase 1: Gathering vortex ring at attacker for Hydro Pump
  if (!isWaterGun && p < 0.45) {
    const vp = clamp01(p / 0.45);
    drawShockRing(ctx, startX, startY, 6 + vp * 10, 14 + vp * 8, angle, foam, 2.2, (1 - vp * 0.7) * 0.85);
  }

  // Phase 2: Pressurized hydro column
  if (headP > tailP + 0.01) {
    const x1 = lerp(startX, tx, tailP);
    const y1 = lerp(startY, ty, tailP);
    const x2 = lerp(startX, tx, headP);
    const y2 = lerp(startY, ty, headP);

    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = clamp01(fade * 0.92);

    // Outer translucent sapphire torrent
    ctx.strokeStyle = rgba(deepWater, 0.55);
    ctx.lineWidth = isWaterGun ? 9 : 22;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Main vibrant cyan water core
    ctx.strokeStyle = safeLinearFill(
      ctx,
      x1,
      y1,
      x2,
      y2,
      [
        [0, foam],
        [0.4, midWater],
        [1, deepWater],
      ],
      midWater
    );
    ctx.lineWidth = isWaterGun ? 5.2 : 13.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Braided dual helical spiral streams (iconic Hydro Pump weave!)
    const segs = isWaterGun ? 14 : 24;
    const amp = isWaterGun ? 2.4 : 8.5;
    for (let strand = 0; strand < 2; strand++) {
      const phase = strand * Math.PI;
      ctx.strokeStyle = strand === 0 ? '#FFFFFF' : foam;
      ctx.lineWidth = isWaterGun ? 1.4 : 2.8;
      ctx.beginPath();
      for (let i = 0; i <= segs; i++) {
        const t = lerp(tailP, headP, i / segs);
        const wave = Math.sin(t * 18 - p * 26 + phase) * amp * (0.45 + 0.55 * t);
        const px = lerp(startX, tx, t) + nx * wave;
        const py = lerp(startY, ty, t) + ny * wave;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Travelling foam pressure rings along Hydro Pump column
    if (!isWaterGun) {
      const ringCount = 5;
      for (let i = 0; i < ringCount; i++) {
        const rt = (i / ringCount + p * 2.2) % 1;
        if (rt < tailP || rt > headP) continue;
        const rx = lerp(startX, tx, rt);
        const ry = lerp(startY, ty, rt);
        drawShockRing(ctx, rx, ry, 5 + rt * 4, 11 + rt * 7, angle, '#FFFFFF', 2.0, fade * 0.85);
      }
    }
    ctx.restore();
  }

  // Phase 3: Target water splash explosion crown + droplets (+ steam if Scald)
  if (p > 0.28) {
    const sp = clamp01((p - 0.28) / 0.72);
    drawGlowBloom(ctx, tx, ty, isWaterGun ? 24 : 38, '#FFFFFF', foam, midWater, 0.7 * fade);

    // Expanding concentric splash rings
    drawShockRing(ctx, tx, ty + 14, 10 + easeOutCubic(sp) * (isWaterGun ? 26 : 42), 5 + easeOutCubic(sp) * 14, 0, foam, 2.4, (1 - sp) * 0.9);
    drawShockRing(ctx, tx, ty, 6 + easeOutCubic(sp) * (isWaterGun ? 20 : 34), 6 + easeOutCubic(sp) * (isWaterGun ? 18 : 30), angle, '#FFFFFF', 2.0, (1 - sp) * 0.85);

    // Arcing translucent water droplets obeying gravity
    const dropCount = count(isWaterGun ? 10 : 18);
    for (let i = 0; i < dropCount; i++) {
      const a = -Math.PI * 0.9 + (i / Math.max(1, dropCount - 1)) * Math.PI * 1.4;
      const spd = (isWaterGun ? 24 : 40) * (0.65 + hash01(601 + i * 11) * 0.6);
      const dxp = tx + Math.cos(a) * spd * easeOutCubic(sp);
      const dyp = ty + Math.sin(a) * spd * sp + sp * sp * 28;
      ctx.save();
      ctx.globalAlpha = clamp01((1 - sp) * 0.95);
      ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? foam : midWater;
      ctx.beginPath();
      ctx.arc(dxp, dyp, Math.max(1, (isWaterGun ? 2.4 : 3.6) * (1 - sp * 0.35)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Rising hot steam clouds for Scald
    if (isScald) {
      for (let i = 0; i < count(7); i++) {
        const sx = tx + (hash01(640 + i * 7) - 0.5) * 34;
        const sy = ty - 4 - sp * (24 + i * 4);
        drawGlowBloom(ctx, sx, sy, 10 + sp * 7, '#FFFFFF', '#E2E8F0', '#94A3B8', (1 - sp) * 0.55, false);
      }
    }
  }
}

/** 4. surf_wave — Sweeping curved ocean tidal wave cresting across battlefield & crashing with whitecap foam */
function renderSurfWave(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, dirSign, primary, secondary, accent, count } = s;
  const deepSea = secondary || '#1D4ED8';
  const seaBlue = primary || '#0EA5E9';
  const foam = accent || '#F0F9FF';

  const sweep = easeInOutQuad(clamp01(p / 0.78));
  const waveX = lerp(ax - dirSign * 45, tx + dirSign * 26, sweep);
  const waveBaseY = lerp(ay + 28, ty + 32, sweep);
  const waveHeight = 46 + Math.sin(sweep * Math.PI) * 30;
  const waveWidth = 105;

  // Translucent surging ocean wave body
  ctx.save();
  ctx.globalAlpha = clamp01(fade * 0.9);
  const waveGrad = safeLinearFill(
    ctx,
    waveX,
    waveBaseY - waveHeight,
    waveX,
    waveBaseY + 18,
    [
      [0, rgba(foam, 0.95)],
      [0.24, rgba(seaBlue, 0.88)],
      [0.68, rgba(deepSea, 0.82)],
      [1, rgba(deepSea, 0.25)],
    ],
    rgba(seaBlue, 0.78)
  );
  ctx.fillStyle = waveGrad;
  ctx.beginPath();
  ctx.moveTo(waveX - dirSign * waveWidth, waveBaseY + 18);
  safeQuadraticTo(
    ctx,
    waveX - dirSign * waveWidth * 0.42,
    waveBaseY - waveHeight * 0.55,
    waveX + dirSign * 8,
    waveBaseY - waveHeight
  );
  // Curled breaking crest lip curling toward target!
  safeQuadraticTo(
    ctx,
    waveX + dirSign * 34,
    waveBaseY - waveHeight * 0.92,
    waveX + dirSign * 26,
    waveBaseY - waveHeight * 0.58
  );
  safeQuadraticTo(
    ctx,
    waveX + dirSign * 10,
    waveBaseY - waveHeight * 0.52,
    waveX + dirSign * 38,
    waveBaseY + 18
  );
  ctx.closePath();
  ctx.fill();

  // Internal translucent current lines sweeping up wave face
  ctx.strokeStyle = rgba('#FFFFFF', 0.45);
  ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const off = (i - 1.5) * 14;
    ctx.beginPath();
    ctx.moveTo(waveX - dirSign * (64 - i * 10), waveBaseY + 8);
    safeQuadraticTo(
      ctx,
      waveX - dirSign * 16 + off * 0.3,
      waveBaseY - waveHeight * (0.42 + i * 0.08),
      waveX + dirSign * (16 + i * 3),
      waveBaseY - waveHeight * (0.72 + i * 0.05)
    );
    ctx.stroke();
  }

  // Frothy whitecap foam crest puffs along leading edge
  const foamCount = count(10);
  for (let i = 0; i < foamCount; i++) {
    const frac = i / Math.max(1, foamCount - 1);
    const fx = waveX + dirSign * (6 + Math.sin(frac * Math.PI) * 24) + (hash01(701 + i) - 0.5) * 10;
    const fy = waveBaseY - waveHeight * (0.52 + frac * 0.48) + Math.cos(p * 16 + i) * 3;
    const fr = 4.5 + hash01(711 + i) * 5.5;
    ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : foam;
    ctx.beginPath();
    ctx.arc(fx, fy, fr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Crashing spray droplets & ground water wash on target
  if (p > 0.42) {
    const cp = clamp01((p - 0.42) / 0.58);
    drawShockRing(ctx, tx, ty + 18, 18 + easeOutCubic(cp) * 48, 7 + easeOutCubic(cp) * 14, 0, foam, 2.5, (1 - cp) * 0.85);
    const sprayCount = count(16);
    for (let i = 0; i < sprayCount; i++) {
      const a = -Math.PI * 0.88 + (i / Math.max(1, sprayCount - 1)) * Math.PI * 1.1;
      const spd = 24 + hash01(733 + i * 13) * 34;
      const sx = tx + Math.cos(a) * spd * cp * dirSign;
      const sy = ty + Math.sin(a) * spd * cp + cp * cp * 24;
      ctx.save();
      ctx.globalAlpha = clamp01((1 - cp) * 0.92);
      ctx.fillStyle = i % 2 === 0 ? '#FFFFFF' : foam;
      ctx.beginPath();
      ctx.arc(sx, sy, Math.max(1, 3.2 * (1 - cp * 0.4)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

/** 5. bubble_stream — Glossy translucent iridescent bubbles with specular crescents drifting & popping */
function renderBubbleStream(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, primary, accent, count } = s;
  const startX = ax + ux * 14;
  const startY = ay + uy * 14;
  const bubbleCount = count(16);
  const bubbleMain = primary || '#60A5FA';
  const bubbleLight = accent || '#E0F2FE';

  for (let i = 0; i < bubbleCount; i++) {
    const delay = (i / bubbleCount) * 0.42;
    const travel = 0.44;
    const lp = (p - delay) / travel;
    const radius = 3.8 + hash01(801 + i * 19) * 5.2;
    const waveFreq = 5 + (i % 3) * 2;
    const waveAmp = (8 + hash01(811 + i * 7) * 14) * (i % 2 === 0 ? 1 : -1);
    const targetJitterX = (hash01(821 + i * 13) - 0.5) * 32;
    const targetJitterY = (hash01(829 + i * 17) - 0.5) * 26;

    if (lp > 0 && lp < 1) {
      const sway = Math.sin(lp * Math.PI * waveFreq * 0.45) * waveAmp * Math.sin(lp * Math.PI);
      const bx = lerp(startX, tx + targetJitterX, lp) + nx * sway;
      const by = lerp(startY, ty + targetJitterY, lp) + ny * sway;
      const r = radius * (0.55 + Math.min(1, lp * 2.2) * 0.45);

      ctx.save();
      ctx.globalAlpha = clamp01(fade * 0.92);

      // Glossy iridescent translucent bubble body
      ctx.fillStyle = safeRadialFill(
        ctx,
        bx - r * 0.3,
        by - r * 0.3,
        r * 0.1,
        bx,
        by,
        r,
        [
          [0, 'rgba(255, 255, 255, 0.82)'],
          [0.35, rgba(bubbleLight, 0.45)],
          [0.75, rgba(bubbleMain, 0.42)],
          [1, i % 3 === 0 ? 'rgba(244, 114, 182, 0.55)' : rgba(bubbleLight, 0.78)],
        ],
        rgba(bubbleMain, 0.45)
      );
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();

      // Crisp iridescent rim
      ctx.strokeStyle = i % 3 === 0 ? '#F9A8D4' : '#E0F2FE';
      ctx.lineWidth = 1.1;
      ctx.stroke();

      // Specular crescent highlight in top-left quadrant
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1, r * 0.24);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.arc(bx, by, Math.max(0.8, r * 0.64), Math.PI * 1.12, Math.PI * 1.52);
      ctx.stroke();

      // Tiny opposite specular dot
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      ctx.beginPath();
      ctx.arc(bx + r * 0.35, by + r * 0.35, Math.max(0.5, r * 0.14), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (lp >= 1 && lp < 1.55) {
      // Crisp bubble pop ring + tiny mist dots!
      const pop = (lp - 1) / 0.55;
      const px = tx + targetJitterX;
      const py = ty + targetJitterY;
      const popR = radius * (1 + pop * 1.45);
      drawShockRing(ctx, px, py, popR, popR, 0, '#FFFFFF', 1.4 * (1 - pop * 0.5), (1 - pop) * 0.9);
      ctx.save();
      ctx.globalAlpha = clamp01((1 - pop) * 0.85);
      ctx.fillStyle = bubbleLight;
      for (let d = 0; d < 4; d++) {
        const da = (d / 4) * Math.PI * 2 + i;
        ctx.beginPath();
        ctx.arc(px + Math.cos(da) * popR * 1.1, py + Math.sin(da) * popR * 1.1, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }
}

/** 6. electric_bolt — Dark storm cloud above target + multi-branching jagged lightning bolt + ground arcs */
function renderElectricBolt(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, primary, accent, variant, timeMs, count } = s;
  const isThunder = variant === 'thunder';
  const isTether = variant === 'thunder_shock' || variant === 'volt_switch' || variant === 'shock_wave';
  const boltGold = primary || '#FACC15';
  const boltLight = accent || '#FEF08A';
  const cloudY = Math.max(18, ty - (isThunder ? 82 : 70));
  const flickSeed = Math.floor(timeMs / 42) * 19;

  // Phase 1 (0..0.90): Dark crackling storm cloud billowing above target
  const cloudIn = easeOutCubic(clamp01(p / 0.24));
  const cloudOut = p > 0.78 ? 1 - (p - 0.78) / 0.22 : 1;
  const cloudAlpha = clamp01(cloudIn * cloudOut * 0.94);
  if (cloudAlpha > 0.02) {
    const cloudScale = (isThunder ? 1.32 : 0.96) * (0.7 + cloudIn * 0.3);
    ctx.save();
    ctx.globalAlpha = cloudAlpha;
    const puffs: ReadonlyArray<readonly [number, number, number, number]> = [
      [-26, 4, 20, 11],
      [0, -4, 26, 14],
      [26, 4, 20, 11],
      [-12, 8, 22, 10],
      [14, 8, 22, 10],
    ];
    // Dark storm cloud base
    ctx.fillStyle = isThunder ? '#1E293B' : '#334155';
    ctx.beginPath();
    for (const [ox, oy, rx, ry] of puffs) {
      safeEllipse(ctx, tx + ox * cloudScale, cloudY + oy * cloudScale, rx * cloudScale, ry * cloudScale, 0, 0, Math.PI * 2);
    }
    ctx.fill();

    // Inner bright electric charge flash inside cloud
    const flash = 0.35 + 0.65 * Math.abs(Math.sin(p * 26));
    drawGlowBloom(ctx, tx, cloudY + 4, 28 * cloudScale, '#FFFFFF', boltLight, boltGold, flash * 0.72 * cloudAlpha);
    ctx.restore();
  }

  // Phase 2 (0.20..0.82): Jagged multi-branching lightning strike!
  if (p >= 0.20 && p <= 0.88) {
    const bp = clamp01((p - 0.20) / 0.68);
    const boltAlpha = bp > 0.72 ? (1 - bp) / 0.28 : 1;
    const strikeReach = easeOutCubic(clamp01(bp / 0.18));
    const endY = lerp(cloudY + 10, ty + 10, strikeReach);

    // Optional fiery pillar flash for Thunder
    if (isThunder && bp < 0.55) {
      ctx.save();
      ctx.globalAlpha = clamp01((1 - bp / 0.55) * 0.45);
      ctx.fillStyle = boltLight;
      ctx.fillRect(tx - 16, cloudY + 6, 32, Math.max(4, endY - cloudY));
      ctx.restore();
    }

    // Main central lightning bolt
    const mainPts = drawLightningPolyline(
      ctx,
      tx + (hash01(flickSeed + 3) - 0.5) * 6,
      cloudY + 8,
      tx,
      endY,
      8,
      isThunder ? 14 : 10,
      flickSeed + 10,
      isThunder ? 5.2 : 3.8,
      boltGold,
      '#FFFFFF',
      boltAlpha
    );

    // Forked secondary lightning branches splitting off main bolt
    const branchCount = isThunder ? 4 : 3;
    for (let b = 0; b < branchCount; b++) {
      const idx = Math.min(mainPts.length - 2, 2 + b);
      const origin = mainPts[idx];
      const side = b % 2 === 0 ? -1 : 1;
      const bx = origin.x + side * (16 + hash01(flickSeed + b * 29) * 22);
      const by = origin.y + 18 + hash01(flickSeed + b * 37) * 20;
      drawLightningPolyline(ctx, origin.x, origin.y, bx, by, 4, 6, flickSeed + 90 + b * 17, 2.0, boltGold, '#FFFFFF', boltAlpha * 0.85);
    }

    // Twin flanking bolts for Thunder
    if (isThunder) {
      drawLightningPolyline(ctx, tx - 22, cloudY + 10, tx - 14, endY - 4, 6, 8, flickSeed + 200, 2.6, boltLight, '#FFFFFF', boltAlpha * 0.8);
      drawLightningPolyline(ctx, tx + 22, cloudY + 10, tx + 14, endY - 4, 6, 8, flickSeed + 240, 2.6, boltLight, '#FFFFFF', boltAlpha * 0.8);
    }

    // Arcing attacker->target tether for Thunder Shock / Volt Switch
    if (isTether) {
      drawLightningPolyline(ctx, ax, ay, tx, ty, 7, 10, flickSeed + 310, 2.5, boltGold, '#FFFFFF', boltAlpha * 0.78);
    }
  }

  // Phase 3 (0.28..1.0): Radiating electric ground arcs & impact sparks
  if (p >= 0.28) {
    const ip = clamp01((p - 0.28) / 0.72);
    drawGlowBloom(ctx, tx, ty, isThunder ? 44 : 30, '#FFFFFF', boltLight, boltGold, (1 - ip * 0.7) * 0.9 * fade);
    drawStarBurst(ctx, tx, ty, (isThunder ? 26 : 18) * (1 - ip * 0.4), 6, 8, ip * 2.5, '#FFFFFF', boltGold, 1.5, 905);

    // Crackling ground arcs radiating across platform
    const groundArcs = count(isThunder ? 6 : 4);
    for (let i = 0; i < groundArcs; i++) {
      const a = (i / groundArcs) * Math.PI * 2 + 0.35;
      const reach = (18 + easeOutCubic(ip) * (isThunder ? 36 : 24));
      drawLightningPolyline(
        ctx,
        tx,
        ty + 14,
        tx + Math.cos(a) * reach,
        ty + 14 + Math.sin(a) * reach * 0.38,
        3,
        4.5,
        flickSeed + 400 + i * 23,
        1.7,
        boltGold,
        '#FFFFFF',
        (1 - ip) * 0.92
      );
    }

    drawImpactSparks(ctx, tx, ty, ip, count(12), 42, boltGold, '#FFFFFF', 955);
  }
}

/** 7. energy_beam — Iconic 2-phase canonical Pokémon beam (Charge → Multi-layered diagonal blast) */
function renderEnergyBeam(s: DrawState): void {
  const { ctx, p, ax, ay, tx, ty, ux, uy, nx, ny, angle, primary, secondary, accent, variant, timeMs, count } = s;
  const originX = ax + ux * 18;
  const originY = ay + uy * 18;
  const isSolar = variant === 'solar_beam';
  const isIce = variant === 'ice_beam';
  const isHyper = variant === 'hyper_beam' || variant === 'giga_impact';
  const isFlash = variant === 'flash_cannon';
  const isRainbow = variant === 'psybeam' || variant === 'aurora_beam' || variant === 'signal_beam';

  const outerColor = isSolar
    ? '#22C55E'
    : isIce
      ? '#06B6D4'
      : isHyper
        ? '#F97316'
        : isFlash
          ? '#94A3B8'
          : primary || '#F59E0B';
  const midColor = isSolar
    ? '#FEF08A'
    : isIce
      ? '#A5F3FC'
      : isHyper
        ? '#FDE047'
        : isFlash
          ? '#E2E8F0'
          : secondary || '#FDE047';
  const coreAccent = accent || '#FFFFFF';

  // PHASE 1 (0..0.32): Gathering energy particles & pulsing charge sphere at attacker
  if (p < 0.38) {
    const cp = clamp01(p / 0.28);
    const chargeR = 4 + easeOutCubic(cp) * (isHyper ? 15 : 11);
    const chargeFade = p > 0.28 ? 1 - (p - 0.28) / 0.10 : 1;

    // Converging inward motes
    const moteCount = count(12);
    for (let i = 0; i < moteCount; i++) {
      const a = (i / moteCount) * Math.PI * 2 + cp * 2.2;
      const dist = lerp(38, 3, easeInOutQuad(cp));
      const mx = originX + Math.cos(a) * dist;
      const my = originY + Math.sin(a) * dist;
      ctx.save();
      ctx.globalAlpha = clamp01(chargeFade * 0.9);
      ctx.strokeStyle = i % 2 === 0 ? '#FFFFFF' : midColor;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(mx, my);
      ctx.lineTo(mx + Math.cos(a) * 5, my + Math.sin(a) * 5);
      ctx.stroke();
      ctx.restore();
    }

    // Solar Beam golden sun rays behind charge sphere
    if (isSolar) {
      drawStarBurst(ctx, originX, originY, chargeR * 2.4, chargeR * 0.7, 10, cp * 1.5, rgba('#FEF08A', 0.6 * chargeFade));
    }

    drawShockRing(ctx, originX, originY, chargeR * 1.5, chargeR * 1.5, 0, midColor, 1.8, chargeFade * 0.8);
    drawGlowBloom(ctx, originX, originY, chargeR * 2.4, '#FFFFFF', midColor, outerColor, chargeFade * 0.95);
    ctx.save();
    ctx.globalAlpha = chargeFade;
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.arc(originX, originY, chargeR * 0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // PHASE 2 (0.26..1.0): Intense multi-layered diagonal beam blasting attacker -> target!
  if (p >= 0.26) {
    const bp = clamp01((p - 0.26) / 0.74);
    const reach = easeOutCubic(clamp01(bp / 0.16));
    const endX = lerp(originX, tx + ux * 10, reach);
    const endY = lerp(originY, ty + uy * 10, reach);

    // Beam thickness swells dramatically then tapers down sharply at the end
    const thickness =
      bp < 0.16
        ? 0.4 + (bp / 0.16) * 0.6
        : bp > 0.74
          ? Math.max(0.06, 1 - (bp - 0.74) / 0.26)
          : 1 + Math.sin(bp * 42) * 0.08;
    const beamAlpha = bp > 0.86 ? (1 - bp) / 0.14 : 1;
    const baseW = isHyper ? 24 : isSolar ? 20 : 16;

    ctx.save();
    ctx.lineCap = 'round';

    // Layer 1: Wide outer translucent aura
    ctx.globalAlpha = clamp01(beamAlpha * 0.36);
    ctx.strokeStyle = outerColor;
    ctx.lineWidth = baseW * 1.65 * thickness;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Layer 2: Vibrant primary beam body
    ctx.globalAlpha = clamp01(beamAlpha * 0.88);
    ctx.strokeStyle = outerColor;
    ctx.lineWidth = baseW * thickness;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Layer 3: Bright secondary energy sheath
    ctx.globalAlpha = clamp01(beamAlpha * 0.95);
    ctx.strokeStyle = midColor;
    ctx.lineWidth = baseW * 0.58 * thickness;
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Layer 4: Blinding pure white inner core
    ctx.globalAlpha = clamp01(beamAlpha);
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = Math.max(1.5, baseW * 0.28 * thickness);
    ctx.beginPath();
    ctx.moveTo(originX, originY);
    ctx.lineTo(endX, endY);
    ctx.stroke();
    ctx.restore();

    // Variant-specific beam signature flourishes
    if (isIce) {
      // Jagged crystalline zig-zag ice beam overlay + floating frost shards
      drawLightningPolyline(ctx, originX, originY, endX, endY, 10, 6.5, Math.floor(timeMs / 60) * 7, 2.2, '#67E8F9', '#FFFFFF', beamAlpha * 0.9);
      for (let i = 0; i < count(6); i++) {
        const ft = (i / 6 + bp * 1.6) % Math.max(0.1, reach);
        const fx = lerp(originX, endX, ft) + nx * Math.sin(i * 2.4 + bp * 10) * 11;
        const fy = lerp(originY, endY, ft) + ny * Math.sin(i * 2.4 + bp * 10) * 11;
        drawCrystalShard(ctx, fx, fy, 9, 4.5, angle + i, '#FFFFFF', '#A5F3FC', '#0284C7');
      }
    } else if (isRainbow) {
      // Psybeam / Aurora Beam rainbow-chromatic travelling rings
      const rainbow = ['#F472B6', '#C084FC', '#38BDF8', '#4ADE80', '#FDE047', '#FB923C'];
      const rings = 7;
      for (let i = 0; i < rings; i++) {
        const rt = (i / rings + bp * 2.4) % 1;
        if (rt > reach) continue;
        const rx = lerp(originX, endX, rt);
        const ry = lerp(originY, endY, rt);
        drawShockRing(ctx, rx, ry, 5 * thickness, (11 + Math.sin(rt * 10) * 4) * thickness, angle, rainbow[i % rainbow.length], 2.4, beamAlpha * 0.92);
      }
    } else {
      // Travelling concentric energy rings along beam vector (Hyper Beam / Solar Beam / Flash Cannon)
      const rings = isHyper ? 6 : 4;
      for (let i = 0; i < rings; i++) {
        const rt = (i / rings + bp * 2.5) % 1;
        if (rt > reach) continue;
        const rx = lerp(originX, endX, rt);
        const ry = lerp(originY, endY, rt);
        const rRad = (isHyper ? 16 : 11) * (0.65 + rt * 0.55) * thickness;
        drawShockRing(ctx, rx, ry, rRad * 0.42, rRad, angle, i % 2 === 0 ? '#FFFFFF' : midColor, 2.2, beamAlpha * 0.9);
      }

      // Spiraling energy helix around beam
      ctx.save();
      ctx.globalAlpha = clamp01(beamAlpha * 0.85);
      ctx.strokeStyle = isFlash ? '#FFFFFF' : coreAccent;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let i = 0; i <= 22; i++) {
        const t = (i / 22) * reach;
        const w = Math.sin(t * 20 - bp * 30) * (baseW * 0.55 * thickness);
        const hx = lerp(originX, endX, t) + nx * w;
        const hy = lerp(originY, endY, t) + ny * w;
        if (i === 0) ctx.moveTo(hx, hy);
        else ctx.lineTo(hx, hy);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Intense muzzle flare & impact detonation on target
    drawGlowBloom(ctx, originX, originY, 20 * thickness, '#FFFFFF', midColor, outerColor, beamAlpha * 0.9);
    if (reach > 0.72) {
      const impactR = (isHyper ? 42 : 30) * thickness;
      drawGlowBloom(ctx, tx, ty, impactR, '#FFFFFF', midColor, outerColor, beamAlpha * 0.95);
      drawStarBurst(ctx, tx, ty, impactR * 0.72, impactR * 0.25, isFlash ? 4 : 8, bp * 5, '#FFFFFF', outerColor, 1.5);
      drawImpactSparks(ctx, tx, ty, bp, count(12), isHyper ? 48 : 34, outerColor, '#FFFFFF', 1107);
    }
  }
}

/** 8. ice_blizzard — Howling diagonal icy wind streaks + diamond ice shards + hexagonal frost crystal prism */
function renderIceBlizzard(s: DrawState): void {
  const { ctx, p, fade, tx, ty, ux, uy, nx, ny, angle, primary, secondary, accent, count } = s;
  const iceMain = primary || '#67E8F9';
  const iceDark = secondary || '#0284C7';
  const iceLight = accent || '#ECFEFF';

  // Phase 1: Howling diagonal icy wind streaks sweeping across arena
  const windCount = count(12);
  ctx.save();
  ctx.lineCap = 'round';
  for (let i = 0; i < windCount; i++) {
    const lane = (hash01(1201 + i * 17) - 0.5) * 140;
    const travel = ((p * 1.9 + hash01(1213 + i * 29)) % 1.2) - 0.1;
    const cx = lerp(tx - ux * 170, tx + ux * 90, travel) + nx * lane;
    const cy = lerp(ty - uy * 170, ty + uy * 90, travel) + ny * lane;
    const len = 34 + hash01(1223 + i * 7) * 32;

    ctx.globalAlpha = clamp01(fade * 0.55 * Math.sin(clamp01(travel) * Math.PI));
    ctx.strokeStyle = i % 2 === 0 ? '#FFFFFF' : iceLight;
    ctx.lineWidth = 1.6 + (i % 3) * 0.7;
    ctx.beginPath();
    ctx.moveTo(cx - ux * len * 0.5, cy - uy * len * 0.5);
    safeQuadraticTo(ctx, cx + nx * 6, cy + ny * 6, cx + ux * len * 0.5, cy + uy * len * 0.5);
    ctx.stroke();
  }
  ctx.restore();

  // Phase 2: Razor-sharp diamond ice shards piercing target
  const shardCount = count(9);
  for (let i = 0; i < shardCount; i++) {
    const delay = i * 0.055;
    const lp = clamp01((p - delay) / 0.44);
    if (lp <= 0) continue;
    const spreadN = (hash01(1251 + i * 11) - 0.5) * 46;
    const sx = lerp(tx - ux * 115 + nx * spreadN, tx + nx * spreadN * 0.45, easeOutCubic(lp));
    const sy = lerp(ty - uy * 115 + ny * spreadN, ty + ny * spreadN * 0.45, easeOutCubic(lp));
    const shardAlpha = lp > 0.75 ? (1 - lp) / 0.25 : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(shardAlpha * fade);
    drawCrystalShard(ctx, sx, sy, 16 + (i % 3) * 4, 6.5, angle, '#FFFFFF', iceMain, iceDark);
    ctx.restore();
  }

  // Phase 3 (0.36..1.0): Shimmering hexagonal frost crystal prism & 6-point snowflake forming around target
  if (p >= 0.34) {
    const fp = clamp01((p - 0.34) / 0.66);
    const hexR = (14 + easeOutBack(Math.min(1, fp * 1.5)) * 22);
    const fAlpha = fp > 0.76 ? (1 - fp) / 0.24 : 1;

    drawGlowBloom(ctx, tx, ty, hexR * 1.45, '#FFFFFF', iceLight, iceMain, 0.58 * fAlpha);

    ctx.save();
    ctx.translate(tx, ty);
    ctx.rotate(fp * 0.45);
    ctx.globalAlpha = clamp01(fAlpha * 0.85);

    // Translucent hexagonal ice crystal prism
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
      const hx = Math.cos(a) * hexR;
      const hy = Math.sin(a) * hexR;
      if (i === 0) ctx.moveTo(hx, hy);
      else ctx.lineTo(hx, hy);
    }
    ctx.closePath();
    ctx.fillStyle = rgba(iceMain, 0.24);
    ctx.fill();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.0;
    ctx.stroke();

    // Inner 6-spoke crystalline snowflake branches
    ctx.strokeStyle = iceLight;
    ctx.lineWidth = 1.4;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 - Math.PI * 0.5;
      const ca = Math.cos(a);
      const sa = Math.sin(a);
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(ca * hexR * 0.92, sa * hexR * 0.92);
      // Small chevron barb on each spoke
      const bx = ca * hexR * 0.55;
      const by = sa * hexR * 0.55;
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a + 0.65) * 6, by + Math.sin(a + 0.65) * 6);
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.cos(a - 0.65) * 6, by + Math.sin(a - 0.65) * 6);
      ctx.stroke();
    }
    ctx.restore();

    // Sparkling frost dust glints
    for (let i = 0; i < count(8); i++) {
      const a = (i / 8) * Math.PI * 2 + fp * 1.4;
      const dist = hexR * (0.65 + (i % 2) * 0.55);
      drawFourPointSparkle(ctx, tx + Math.cos(a) * dist, ty + Math.sin(a) * dist, 4.5 * fAlpha, fp * 3, '#FFFFFF', fAlpha);
    }
  }
}

/** 9. leaf_barrage — Spinning razor leaves (or pink cherry blossoms for Petal Dance) + slicing glint lines */
function renderLeafBarrage(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, primary, secondary, accent, variant, count } = s;
  const isPetal = variant === 'petal_dance' || variant === 'petal_blizzard';
  const isMagical = variant === 'magical_leaf';
  const isSeed = variant === 'bullet_seed';
  const startX = ax + ux * 12;
  const startY = ay + uy * 12;
  const leafCount = count(isPetal ? 20 : isSeed ? 10 : 12);
  const rainbow = ['#4ADE80', '#38BDF8', '#F472B6', '#FACC15', '#C084FC'];

  for (let i = 0; i < leafCount; i++) {
    const delay = (i / leafCount) * 0.36;
    const lp = (p - delay) / 0.52;
    if (lp <= 0 || lp >= 1.18) continue;

    const clamped = clamp01(lp);
    const arcSide = i % 2 === 0 ? 1 : -1;
    const arcLift = (isSeed ? 6 + (i % 3) * 5 : 18 + (i % 4) * 11) * arcSide;
    const curve = Math.sin(clamped * Math.PI) * arcLift;
    const flutter = isPetal ? Math.sin(clamped * 14 + i * 1.9) * 10 : 0;
    const endJitterX = (hash01(1301 + i * 7) - 0.5) * 28;
    const endJitterY = (hash01(1307 + i * 13) - 0.5) * 24;

    const lx = lerp(startX, tx + endJitterX, clamped) + nx * (curve + flutter);
    const ly = lerp(startY, ty + endJitterY, clamped) + ny * (curve + flutter);
    const spin = clamped * (isPetal ? 9 : 18) * arcSide + i * 1.2;
    const alpha = lp > 0.92 ? clamp01((1.18 - lp) / 0.26) : 1;

    ctx.save();
    ctx.globalAlpha = clamp01(alpha * fade);
    if (isPetal) {
      drawSakuraPetal(ctx, lx, ly, 5.5 + (i % 3) * 1.5, spin, i % 3 === 0 ? '#FBCFE8' : '#F472B6', '#FFF1F2');
    } else if (isSeed) {
      // Rapid-fire glowing emerald-gold bullet seeds with speed tails
      ctx.strokeStyle = rgba(accent || '#FEF08A', 0.72);
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(lx - ux * 14, ly - uy * 14);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.fillStyle = primary || '#84CC16';
      ctx.strokeStyle = secondary || '#14532D';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      safeEllipse(ctx, lx, ly, 4.4, 2.8, Math.atan2(uy, ux), 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      const leafFill = isMagical ? rainbow[i % rainbow.length] : primary || '#4ADE80';
      const leafHi = isMagical ? '#FFFFFF' : accent || '#BBF7D0';
      const leafVein = secondary || '#166534';
      // Crisp motion arc blur behind spinning razor leaf
      ctx.strokeStyle = rgba(leafHi, 0.55);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(lx - ux * 12, ly - uy * 12);
      ctx.lineTo(lx, ly);
      ctx.stroke();

      drawLeafShape(ctx, lx, ly, 13, 4.8, spin, leafFill, leafHi, leafVein);
    }
    ctx.restore();
  }

  // Slicing glint lines flashing cleanly across target on impact
  if (p > 0.36) {
    const ip = clamp01((p - 0.36) / 0.64);
    if (isPetal) {
      drawGlowBloom(ctx, tx, ty, 32, '#FFF1F2', '#F9A8D4', '#EC4899', 0.55 * fade);
      for (let i = 0; i < count(8); i++) {
        const a = (i / 8) * Math.PI * 2 + ip * 2;
        const r = 10 + easeOutCubic(ip) * 28;
        drawFourPointSparkle(ctx, tx + Math.cos(a) * r, ty + Math.sin(a) * r * 0.75, 4.5, ip * 4, '#FEF08A', (1 - ip) * 0.95);
      }
    } else {
      const cuts = 4;
      for (let c = 0; c < cuts; c++) {
        const cp = clamp01((ip - c * 0.12) / 0.42);
        if (cp <= 0 || cp >= 1) continue;
        const ox = tx + (c - 1.5) * 11;
        const oy = ty + ((c % 2) * 2 - 1) * 8;
        const slashLen = 18;
        drawTaperedSlash(
          ctx,
          ox - slashLen,
          oy - slashLen * 0.6,
          ox,
          oy - 3,
          ox + slashLen,
          oy + slashLen * 0.6,
          2.6,
          primary || '#4ADE80',
          '#FFFFFF',
          (1 - cp) * 0.95,
          Math.min(1, cp * 2.2)
        );
      }
      drawImpactSparks(ctx, tx, ty, ip, count(10), 34, primary || '#4ADE80', '#FEF08A', 1377);
    }
  }
}

/** 10. orb_projectile — Swirling glowing energy orb (Shadow Ball, Aura Sphere, Sludge Bomb, Energy Ball, Focus Blast) */
function renderOrbProjectile(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, primary, secondary, accent, variant, rc, count } = s;
  const startX = ax + ux * 16;
  const startY = ay + uy * 16;
  const isShadow = variant === 'shadow_ball' || rc.moveType === 'ghost';
  const isAura = variant === 'aura_sphere' || rc.moveType === 'fighting';
  const isSludge = variant === 'sludge_bomb' || rc.moveType === 'poison';
  const isFocus = variant === 'focus_blast';
  const isElectro = variant === 'electro_ball' || rc.moveType === 'electric';

  const orbPrimary = isShadow ? '#7C3AED' : isAura ? '#38BDF8' : isSludge ? '#A855F7' : isFocus ? '#F97316' : primary || '#22C55E';
  const orbCore = isShadow ? '#0F0720' : '#FFFFFF';
  const orbRim = isShadow ? '#C4B5FD' : isSludge ? '#A3E635' : accent || '#E0F2FE';
  const orbRadius = isFocus ? 16 : 11.5;

  // Phase 1 & 2 (0..0.68): Gather & launch swirling orb along clean arc
  if (p < 0.70) {
    const chargeDone = 0.22;
    const launchP = p < chargeDone ? 0 : easeInOutQuad((p - chargeDone) / (0.68 - chargeDone));
    const scale = p < chargeDone ? 0.35 + (p / chargeDone) * 0.65 : 1 + Math.sin(launchP * Math.PI) * 0.14;
    const arcLift = Math.sin(launchP * Math.PI) * -22;
    const ox = lerp(startX, tx, launchP);
    const oy = lerp(startY, ty, launchP) + arcLift;
    const r = orbRadius * scale;

    // Tapering luminous ribbon trail behind flying orb
    if (launchP > 0.04) {
      const trailSteps = 8;
      for (let i = 1; i <= trailSteps; i++) {
        const bt = Math.max(0, launchP - i * 0.045);
        const bx = lerp(startX, tx, bt);
        const by = lerp(startY, ty, bt) + Math.sin(bt * Math.PI) * -22;
        const br = r * (1 - i / (trailSteps + 1)) * 0.78;
        ctx.save();
        ctx.globalAlpha = clamp01((1 - i / (trailSteps + 1)) * 0.45);
        ctx.fillStyle = isShadow ? '#4C1D95' : orbPrimary;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(1, br), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // Outer glow aura
    drawGlowBloom(ctx, ox, oy, r * 2.3, orbRim, orbPrimary, secondary || orbPrimary, isShadow ? 0.7 : 0.9);

    // Main swirling sphere
    ctx.save();
    ctx.fillStyle = safeRadialFill(
      ctx,
      ox - r * 0.22,
      oy - r * 0.22,
      r * 0.15,
      ox,
      oy,
      r,
      isShadow
        ? [
            [0, '#090314'],
            [0.58, '#2E1065'],
            [0.86, '#7C3AED'],
            [1, '#DDD6FE'],
          ]
        : [
            [0, orbCore],
            [0.42, orbRim],
            [0.82, orbPrimary],
            [1, secondary || orbPrimary],
          ],
      orbPrimary
    );
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.fill();

    // Swirling orbital arcs around the sphere
    ctx.strokeStyle = orbRim;
    ctx.lineWidth = 1.8;
    const spin = p * 18;
    for (let ring = 0; ring < 2; ring++) {
      ctx.beginPath();
      safeEllipse(ctx, ox, oy, r * (isAura ? 1.45 : 1.18), r * 0.45, spin * (ring === 0 ? 1 : -0.8) + ring * 1.4, 0, Math.PI * 1.35);
      ctx.stroke();
    }

    // Extra bubbling blobs for Sludge Bomb, lightning arcs for Electro Ball, or leaf motes for Energy Ball
    if (isSludge) {
      for (let b = 0; b < 4; b++) {
        const ba = spin + (b / 4) * Math.PI * 2;
        ctx.fillStyle = b % 2 === 0 ? '#A3E635' : '#D946EF';
        ctx.beginPath();
        ctx.arc(ox + Math.cos(ba) * r * 0.9, oy + Math.sin(ba) * r * 0.9, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (isElectro) {
      drawLightningPolyline(ctx, ox - r, oy, ox + r, oy, 4, 4, Math.floor(p * 40), 1.6, '#FACC15', '#FFFFFF', 0.9);
    } else if (variant === 'energy_ball' || rc.moveType === 'grass') {
      for (let m = 0; m < 4; m++) {
        const ma = spin * 0.9 + (m / 4) * Math.PI * 2;
        drawFourPointSparkle(ctx, ox + Math.cos(ma) * r * 1.25, oy + Math.sin(ma) * r * 1.25, 3.6, ma, '#DCFCE7', 0.95);
      }
    }
    ctx.restore();
  }

  // Phase 3 (0.62..1.0): Explosive expanding rings & radial particle burst on target!
  if (p >= 0.62) {
    const ep = clamp01((p - 0.62) / 0.38);
    const eFade = 1 - ep;
    const expR = (isFocus ? 48 : 36) * easeOutCubic(ep);

    drawGlowBloom(ctx, tx, ty, Math.max(10, expR * 1.3), isShadow ? '#DDD6FE' : '#FFFFFF', orbRim, orbPrimary, eFade * 0.95);
    drawShockRing(ctx, tx, ty, expR, expR * 0.72, 0, orbRim, 2.8, eFade * 0.95);
    drawShockRing(ctx, tx, ty, expR * 0.68, expR * 0.68, 0, orbPrimary, 2.2, eFade * 0.85);

    const burstCount = count(14);
    for (let i = 0; i < burstCount; i++) {
      const a = (i / burstCount) * Math.PI * 2 + ep * 1.2;
      const dist = (6 + expR * (0.7 + hash01(1411 + i * 13) * 0.55));
      const px = tx + Math.cos(a) * dist;
      const py = ty + Math.sin(a) * dist * 0.78;
      ctx.save();
      ctx.globalAlpha = clamp01(eFade * 0.95);
      ctx.fillStyle = i % 3 === 0 ? (isShadow ? '#0F0720' : '#FFFFFF') : i % 2 === 0 ? orbRim : orbPrimary;
      ctx.beginPath();
      ctx.arc(px, py, Math.max(0.8, 3.8 * (1 - ep * 0.55)), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    void nx;
    void ny;
    void fade;
  }
}

/** 11. wave_pulse — Concentric expanding chromatic distortion rings travelling diagonally attacker→target */
function renderWavePulse(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, angle, primary, secondary, accent, variant, rc, count } = s;
  const startX = ax + ux * 14;
  const startY = ay + uy * 14;
  const isPsychic = variant === 'psychic' || rc.moveType === 'psychic';
  const isDark = variant === 'dark_pulse' || rc.moveType === 'dark';
  const isDragon = variant === 'dragon_pulse' || rc.moveType === 'dragon';
  const isWater = variant === 'water_pulse' || rc.moveType === 'water';

  const waveCount = 6;
  const psychicPalette = ['#F472B6', '#C084FC', '#38BDF8', '#FB7185'];

  for (let i = 0; i < waveCount; i++) {
    const delay = i * 0.085;
    const lp = clamp01((p - delay) / 0.58);
    if (lp <= 0 || lp >= 1) continue;

    const wx = lerp(startX, tx, easeOutCubic(lp));
    const wy = lerp(startY, ty, easeOutCubic(lp));
    const rx = (5 + lp * 16);
    const ry = (11 + lp * 28);
    const alpha = Math.sin(lp * Math.PI) * fade;

    if (isDark) {
      // Ominous jagged dark-black/violet sinister pulse ring
      ctx.save();
      ctx.translate(wx, wy);
      ctx.rotate(angle);
      ctx.globalAlpha = clamp01(alpha * 0.95);
      ctx.beginPath();
      const segs = 16;
      for (let k = 0; k <= segs; k++) {
        const a = (k / segs) * Math.PI * 2;
        const jag = k % 2 === 0 ? 1.18 : 0.84;
        const px = Math.cos(a) * rx * jag;
        const py = Math.sin(a) * ry * jag;
        if (k === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.strokeStyle = '#09090B';
      ctx.lineWidth = 5.5;
      ctx.stroke();
      ctx.strokeStyle = i % 2 === 0 ? '#9333EA' : '#EF4444';
      ctx.lineWidth = 2.2;
      ctx.stroke();
      ctx.restore();
    } else {
      const col = isPsychic
        ? psychicPalette[i % psychicPalette.length]
        : isDragon
          ? i % 2 === 0
            ? '#6366F1'
            : '#F43F5E'
          : isWater
            ? i % 2 === 0
              ? '#38BDF8'
              : '#E0F2FE'
            : primary || '#A855F7';

      drawShockRing(ctx, wx, wy, rx, ry, angle, col, isDragon ? 4.2 : 3.2, alpha * 0.92);
      drawShockRing(ctx, wx, wy, rx * 0.86, ry * 0.86, angle, '#FFFFFF', 1.2, alpha * 0.72);
    }
  }

  // Target distortion resonance + Psychic halo lift or Dragon/Water impact flare
  if (p > 0.34) {
    const ip = clamp01((p - 0.34) / 0.66);
    const liftY = isPsychic ? -Math.sin(ip * Math.PI) * 10 : 0;
    const haloColor = isPsychic ? '#F472B6' : isDark ? '#7C3AED' : isDragon ? '#F43F5E' : isWater ? '#38BDF8' : primary;

    drawGlowBloom(ctx, tx, ty + liftY, 34 * Math.sin(ip * Math.PI * 0.85), isDark ? '#C084FC' : '#FFFFFF', accent || haloColor, haloColor, (1 - ip * 0.4) * 0.65);

    for (let r = 0; r < 3; r++) {
      const rp = (ip * 1.4 + r * 0.3) % 1;
      const rr = 10 + rp * 34;
      drawShockRing(ctx, tx, ty + liftY, rr, rr * (isPsychic ? 0.45 : 0.75), isPsychic ? 0 : angle * 0.4, r === 1 ? '#FFFFFF' : haloColor, 2.2, (1 - rp) * fade * 0.9);
    }

    if (isDragon || isPsychic) {
      drawImpactSparks(ctx, tx, ty + liftY, ip, count(10), 36, haloColor, secondary || '#FDE047', 1511);
    }
  }
}

/** 12. wind_cyclone — Towering spiraling funnel tornado OR razor crescent Air Slash blades */
function renderWindCyclone(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, angle, primary, secondary, accent, variant, count } = s;
  const isBlade = variant === 'air_slash' || variant === 'air_cutter' || variant === 'razor_wind';
  const windMain = primary || '#BAE6FD';
  const windDeep = secondary || '#7DD3FC';
  const windWhite = accent || '#FFFFFF';

  // Variant A: Air Slash / Air Cutter — glowing razor crescent wind-blades curving through target
  if (isBlade) {
    const blades = variant === 'air_cutter' ? 3 : 2;
    for (let b = 0; b < blades; b++) {
      const delay = b * 0.16;
      const lp = clamp01((p - delay) / 0.62);
      if (lp <= 0 || lp >= 1) continue;
      const bx = lerp(ax + ux * 16, tx + ux * 18, easeOutCubic(lp));
      const by = lerp(ay + uy * 16, ty + uy * 18, easeOutCubic(lp)) + (b - 0.5) * 14;
      const bow = 28;
      const bAngle = angle + (b % 2 === 0 ? 0.35 : -0.35);
      const ca = Math.cos(bAngle);
      const sa = Math.sin(bAngle);
      const pa = -sa;
      const pb = ca;
      const alpha = Math.sin(lp * Math.PI) * fade;

      drawTaperedSlash(
        ctx,
        bx - pa * bow - ca * 10,
        by - pb * bow - sa * 10,
        bx + ca * 14,
        by + sa * 14,
        bx + pa * bow - ca * 10,
        by + pb * bow - sa * 10,
        6.5,
        windMain,
        '#FFFFFF',
        alpha
      );
    }
    if (p > 0.38) {
      const ip = clamp01((p - 0.38) / 0.62);
      drawShockRing(ctx, tx, ty, 12 + ip * 32, 10 + ip * 26, angle, windWhite, 2.2, (1 - ip) * 0.9);
      drawImpactSparks(ctx, tx, ty, ip, count(10), 38, windMain, '#FFFFFF', 1609);
    }
    return;
  }

  // Default: Hurricane / Gust / Twister — towering spiraling funnel tornado around target!
  const levels = 8;
  const spin = p * Math.PI * 7;
  const funnelIn = easeOutCubic(clamp01(p / 0.25));

  drawGlowBloom(ctx, tx, ty - 10, 38, '#FFFFFF', windMain, windDeep, 0.38 * fade);

  for (let i = 0; i < levels; i++) {
    const hFrac = i / (levels - 1); // 0 at ground feet, 1 at top of funnel
    const swayX = Math.sin(p * 12 + hFrac * 4.5) * (4 + hFrac * 7);
    const ly = ty + 24 - hFrac * 82 * funnelIn;
    const rx = (10 + hFrac * 30) * (0.85 + 0.15 * Math.sin(spin + i));
    const ry = rx * 0.3;

    ctx.save();
    ctx.globalAlpha = clamp01(fade * (0.52 + 0.4 * Math.sin(hFrac * Math.PI)));
    ctx.strokeStyle = i % 2 === 0 ? windWhite : windMain;
    ctx.lineWidth = 2.8 - hFrac * 0.6;
    ctx.beginPath();
    const arcStart = spin + i * 1.1;
    safeEllipse(ctx, tx + swayX, ly, rx, ry, 0, arcStart, arcStart + Math.PI * 1.48);
    ctx.stroke();

    ctx.strokeStyle = rgba(windDeep, 0.72);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    safeEllipse(ctx, tx + swayX, ly, rx * 0.78, ry * 0.78, 0, arcStart + Math.PI, arcStart + Math.PI * 2.3);
    ctx.stroke();
    ctx.restore();
  }

  // Fluttering swirling debris & wind ribbons spiraling upward
  const debrisCount = count(12);
  for (let i = 0; i < debrisCount; i++) {
    const hFrac = ((i / debrisCount) + p * 1.2) % 1;
    const theta = spin * 1.3 + i * 2.1;
    const r = 12 + hFrac * 34;
    const dxp = tx + Math.cos(theta) * r;
    const dyp = ty + 22 - hFrac * 78 + Math.sin(theta) * r * 0.28;
    ctx.save();
    ctx.translate(dxp, dyp);
    ctx.rotate(theta);
    ctx.globalAlpha = clamp01(fade * Math.sin(hFrac * Math.PI));
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? windMain : '#CBD5E1';
    ctx.fillRect(-4, -1.2, 8, 2.4);
    ctx.restore();
  }
  void nx;
  void ny;
}

/** 13. tackle_rush — Speed motion streaks + classic anime white-gold jagged impact starburst + dust ring */
function renderTackleRush(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, angle, primary, secondary, accent, count } = s;
  const hitColor = primary || '#F59E0B';
  const hiColor = accent || '#FEF08A';

  // Phase 1 (0..0.44): Dynamic speed motion streaks rushing from attacker -> target
  if (p < 0.48) {
    const rp = clamp01(p / 0.42);
    const rAlpha = p > 0.36 ? 1 - (p - 0.36) / 0.12 : 1;
    const lines = count(9);
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < lines; i++) {
      const offset = (hash01(1701 + i * 13) - 0.5) * 44;
      const tail = Math.max(0, rp - 0.32 - hash01(1709 + i * 7) * 0.18);
      const x1 = lerp(ax, tx, tail) + nx * offset;
      const y1 = lerp(ay, ty, tail) + ny * offset;
      const x2 = lerp(ax, tx, rp) + nx * offset;
      const y2 = lerp(ay, ty, rp) + ny * offset;

      ctx.globalAlpha = clamp01(rAlpha * (0.45 + (i % 3) * 0.2));
      ctx.strokeStyle = i % 2 === 0 ? '#FFFFFF' : hiColor;
      ctx.lineWidth = i % 3 === 0 ? 2.8 : 1.6;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 2 & 3 (0.30..1.0): Iconic anime multi-pointed jagged starburst + kinetic dust ring!
  if (p >= 0.30) {
    const ip = clamp01((p - 0.30) / 0.70);
    const pop = easeOutBack(Math.min(1, ip * 2.1));
    const burstAlpha = ip > 0.65 ? (1 - ip) / 0.35 : 1;
    const outerR = 32 * pop * (1 - ip * 0.22);

    drawGlowBloom(ctx, tx, ty, outerR * 1.4, '#FFFFFF', hiColor, hitColor, burstAlpha * 0.85);

    // Outer jagged anime starburst in elemental/gold color
    ctx.save();
    ctx.globalAlpha = clamp01(burstAlpha);
    drawStarBurst(ctx, tx, ty, outerR, outerR * 0.4, 11, angle * 0.3, hitColor, secondary || '#92400E', 1.4, 1755);
    // Mid bright gold/cream starburst
    drawStarBurst(ctx, tx, ty, outerR * 0.78, outerR * 0.32, 11, angle * 0.3 + 0.12, hiColor, undefined, 0, 1755);
    // Pure blinding white anime impact core
    drawStarBurst(ctx, tx, ty, outerR * 0.52, outerR * 0.22, 9, angle * 0.3 + 0.25, '#FFFFFF', undefined, 0, 1777);
    ctx.restore();

    // Expanding tilted kinetic dust/shockwave ring
    const ringR = 10 + easeOutCubic(ip) * 42;
    drawShockRing(ctx, tx, ty, ringR, ringR * 0.52, angle + Math.PI * 0.5, '#FFFFFF', 2.6, (1 - ip) * 0.9);
    drawShockRing(ctx, tx, ty + 16, ringR * 0.95, ringR * 0.3, 0, '#E2E8F0', 2.0, (1 - ip) * 0.65);

    drawImpactSparks(ctx, tx, ty, ip, count(12), 46, hitColor, '#FFFFFF', 1791);
    void ux;
    void uy;
    void fade;
  }
}

/** 14. quick_dash — Translucent speed-line afterimage streaks + razor-sharp white flash cross + twin shockwave arcs */
function renderQuickDash(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, angle, primary, accent, count } = s;
  const dashColor = primary || '#E0F2FE';
  const dashHi = accent || '#FFFFFF';

  // Phase 1 (0..0.46): Translucent afterimage chevrons & lightning-fast zip lines
  if (p < 0.50) {
    const dp = easeOutCubic(clamp01(p / 0.34));
    const dAlpha = p > 0.34 ? 1 - (p - 0.34) / 0.16 : 1;

    // 4 translucent speed-afterimage chevrons along dash vector
    for (let i = 0; i < 4; i++) {
      const frac = Math.max(0, dp - i * 0.16);
      const cx = lerp(ax, tx, frac);
      const cy = lerp(ay, ty, frac);
      const chevAlpha = dAlpha * (0.75 - i * 0.16);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.globalAlpha = clamp01(chevAlpha);
      ctx.strokeStyle = i === 0 ? '#FFFFFF' : dashColor;
      ctx.lineWidth = 3.2 - i * 0.5;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-14, -14);
      ctx.lineTo(10, 0);
      ctx.lineTo(-14, 14);
      ctx.stroke();
      ctx.restore();
    }

    // Crisp velocity zip lines
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 0; i < count(8); i++) {
      const off = (i - 3.5) * 7.5;
      const sx = ax + nx * off;
      const sy = ay + ny * off;
      const ex = lerp(ax, tx, dp) + nx * off;
      const ey = lerp(ay, ty, dp) + ny * off;
      ctx.globalAlpha = clamp01(dAlpha * 0.72);
      ctx.strokeStyle = i % 2 === 0 ? '#FFFFFF' : dashColor;
      ctx.lineWidth = i % 3 === 0 ? 2.2 : 1.2;
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Phase 2 & 3 (0.28..1.0): Razor-sharp white flash cross + twin sonic shockwave arcs!
  if (p >= 0.28) {
    const ip = clamp01((p - 0.28) / 0.72);
    const crossFade = ip > 0.55 ? (1 - ip) / 0.45 : 1;
    const crossSpan = (18 + easeOutCubic(Math.min(1, ip * 1.8)) * 28) * (1 - ip * 0.25);

    drawGlowBloom(ctx, tx, ty, 32, '#FFFFFF', dashHi, dashColor, crossFade * 0.9);
    // Razor-sharp 4-point flash cross
    drawFourPointSparkle(ctx, tx, ty, crossSpan, angle, dashColor, crossFade * 0.85);
    drawFourPointSparkle(ctx, tx, ty, crossSpan * 0.78, angle, '#FFFFFF', crossFade);
    drawFourPointSparkle(ctx, tx, ty, crossSpan * 0.52, angle + Math.PI * 0.25, '#FFFFFF', crossFade * 0.9);

    // Twin sonic shockwave arcs opening past target
    for (let k = 0; k < 2; k++) {
      const sr = 12 + easeOutCubic(ip) * (24 + k * 14);
      const sx = tx + ux * (k * 8);
      const sy = ty + uy * (k * 8);
      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(angle);
      ctx.globalAlpha = clamp01((1 - ip) * 0.92);
      ctx.strokeStyle = k === 0 ? '#FFFFFF' : dashColor;
      ctx.lineWidth = 2.6 - k * 0.7;
      ctx.lineCap = 'round';
      ctx.beginPath();
      safeEllipse(ctx, 0, 0, sr * 0.45, sr, 0, -Math.PI * 0.45, Math.PI * 0.45);
      ctx.stroke();
      ctx.restore();
    }

    drawImpactSparks(ctx, tx, ty, ip, count(10), 42, dashColor, '#FFFFFF', 1851);
    void fade;
  }
}

/** 15. claw_slash — 3 parallel tapered glowing claw rend marks (or crossing neon X-blades for X-Scissor) */
function renderClawSlash(s: DrawState): void {
  const { ctx, p, tx, ty, dirSign, primary, secondary, accent, variant, count } = s;
  const isCross = variant === 'x_scissor' || variant === 'cross_poison' || variant === 'cross_chop';
  const slashColor = primary || '#F8FAFC';
  const slashCore = accent || '#FFFFFF';

  if (isCross) {
    // Crossing neon X-blades carving sequentially across target!
    const slashes = [
      { x1: tx - 30, y1: ty - 26, cx: tx - 4, cy: ty - 6, x2: tx + 30, y2: ty + 26, delay: 0.04 },
      { x1: tx + 30, y1: ty - 26, cx: tx + 4, cy: ty - 6, x2: tx - 30, y2: ty + 26, delay: 0.22 },
    ];
    for (let i = 0; i < slashes.length; i++) {
      const sl = slashes[i];
      const lp = clamp01((p - sl.delay) / 0.68);
      if (lp <= 0) continue;
      const reveal = easeOutCubic(clamp01(lp / 0.36));
      const alpha = lp > 0.62 ? (1 - lp) / 0.38 : 1;
      drawTaperedSlash(ctx, sl.x1, sl.y1, sl.cx, sl.cy, sl.x2, sl.y2, 6.2, slashColor, slashCore, alpha, reveal);
    }
    if (p > 0.28) {
      const ip = clamp01((p - 0.28) / 0.72);
      drawGlowBloom(ctx, tx, ty, 32, '#FFFFFF', slashCore, slashColor, (1 - ip) * 0.9);
      drawFourPointSparkle(ctx, tx, ty, 22 * (1 - ip * 0.4), ip * 1.2, '#FFFFFF', (1 - ip) * 0.95);
      drawImpactSparks(ctx, tx, ty, ip, count(14), 44, slashColor, '#FFFFFF', 1903);
    }
    return;
  }

  // Canonical 3 parallel curved animated claw rend marks sweeping diagonally across target!
  const span = 30;
  const clawOffsets = [-13, 0, 13];
  for (let i = 0; i < clawOffsets.length; i++) {
    const off = clawOffsets[i];
    const delay = i * 0.065;
    const lp = clamp01((p - delay) / 0.74);
    if (lp <= 0) continue;

    const reveal = easeOutCubic(clamp01(lp / 0.38));
    const alpha = lp > 0.64 ? (1 - lp) / 0.36 : 1;
    const sx = tx - dirSign * span + off * 0.62;
    const sy = ty - span * 0.85 - off * 0.58;
    const ex = tx + dirSign * span + off * 0.62;
    const ey = ty + span * 0.85 - off * 0.58;
    const cx = (sx + ex) * 0.5 + dirSign * 9;
    const cy = (sy + ey) * 0.5 - 9;

    // Dark outline shadow behind bright slash so Scratch/Slash pops cleanly even on bright backgrounds
    drawTaperedSlash(ctx, sx + 1, sy + 1.5, cx + 1, cy + 1.5, ex + 1, ey + 1.5, 5.2, secondary || '#1E293B', secondary || '#334155', alpha * 0.45, reveal);
    // Main luminous elemental claw rend
    drawTaperedSlash(ctx, sx, sy, cx, cy, ex, ey, i === 1 ? 5.2 : 4.2, slashColor, slashCore, alpha, reveal);

    // Leading claw glint spark racing along the active cut tip
    if (reveal < 0.98) {
      const inv = 1 - reveal;
      const tipX = inv * inv * sx + 2 * inv * reveal * cx + reveal * reveal * ex;
      const tipY = inv * inv * sy + 2 * inv * reveal * cy + reveal * reveal * ey;
      drawFourPointSparkle(ctx, tipX, tipY, 8.5, p * 8, '#FFFFFF', alpha);
    }
  }

  // Elemental trailing sparks (+ signature flourishes for Shadow/Metal/Dragon Claw)
  if (p > 0.22) {
    const ip = clamp01((p - 0.22) / 0.78);
    drawGlowBloom(ctx, tx, ty, 24, '#FFFFFF', slashCore, slashColor, (1 - ip) * 0.58);
    if (variant === 'shadow_claw') {
      for (let w = 0; w < 4; w++) {
        const a = (w / 4) * Math.PI * 2 + ip * 3.5;
        drawFlamePuff(ctx, tx + Math.cos(a) * (10 + ip * 20), ty + Math.sin(a) * (8 + ip * 16), 5.2, -Math.PI * 0.5, '#1E1B4B', '#7C3AED', '#DDD6FE', (1 - ip) * 0.9);
      }
    } else if (variant === 'metal_claw') {
      drawFourPointSparkle(ctx, tx - 10, ty - 10, 11 * (1 - ip * 0.4), ip * 4, '#FFFFFF', 1 - ip);
      drawFourPointSparkle(ctx, tx + 12, ty + 8, 9 * (1 - ip * 0.4), -ip * 4, '#E0F2FE', 1 - ip);
    } else if (variant === 'dragon_claw') {
      drawShockRing(ctx, tx, ty, 10 + ip * 32, 8 + ip * 24, -0.5, '#6366F1', 2.4, (1 - ip) * 0.88);
    }
    drawImpactSparks(ctx, tx, ty, ip, count(10), 40, slashColor, '#FFFFFF', 1961);
  }
}

/** 16. fang_bite — Upper & lower rows of sharp white fangs snapping shut violently with elemental flash */
function renderFangBite(s: DrawState): void {
  const { ctx, p, tx, ty, primary, secondary, accent, variant, rc, count } = s;
  const auraColor = primary || '#7C3AED';
  const auraDark = secondary || '#1E1B4B';
  const auraLight = accent || '#E9D5FF';

  // Jaw opening -> violent snap shut at p = 0.50 -> hold & fade
  let jawGap = 32;
  let jawAlpha = 1;
  if (p < 0.28) {
    jawAlpha = easeOutCubic(p / 0.28);
    jawGap = lerp(38, 30, jawAlpha);
  } else if (p < 0.52) {
    const snap = easeInOutQuad((p - 0.28) / 0.24);
    jawGap = lerp(30, 3, snap * snap);
  } else {
    const hold = (p - 0.52) / 0.48;
    jawGap = 3 + hold * 4;
    jawAlpha = hold > 0.55 ? (1 - hold) / 0.45 : 1;
  }

  const drawJaw = (isUpper: boolean) => {
    const sign = isUpper ? -1 : 1;
    const baseY = ty + sign * jawGap;
    const teeth: ReadonlyArray<readonly [number, number, number]> = [
      [-23, 13, 16], // left canine fang
      [-11, 8.5, 10],
      [0, 8, 9.5],
      [11, 8.5, 10],
      [23, 13, 16], // right canine fang
    ];

    ctx.save();
    ctx.globalAlpha = clamp01(jawAlpha);

    // Subtle sinister dark jaw arch silhouette behind fangs
    ctx.strokeStyle = rgba(auraDark, 0.85);
    ctx.lineWidth = 4.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(tx - 30, baseY + sign * 8);
    safeQuadraticTo(ctx, tx, baseY - sign * 3, tx + 30, baseY + sign * 8);
    ctx.stroke();

    // Sharp gleaming white conical fangs
    for (const [ox, tw, th] of teeth) {
      const fx = tx + ox;
      const rootY = baseY + sign * (Math.abs(ox) > 15 ? 4 : 0);
      const tipY = rootY - sign * th;

      ctx.beginPath();
      ctx.moveTo(fx - tw * 0.5, rootY);
      ctx.lineTo(fx, tipY);
      ctx.lineTo(fx + tw * 0.5, rootY);
      ctx.closePath();
      ctx.fillStyle = '#FFFFFF';
      ctx.fill();

      // Slight metallic/elemental shading on one facet of tooth
      ctx.beginPath();
      ctx.moveTo(fx, rootY);
      ctx.lineTo(fx, tipY);
      ctx.lineTo(fx + tw * 0.5, rootY);
      ctx.closePath();
      ctx.fillStyle = rgba(auraLight, 0.55);
      ctx.fill();

      ctx.strokeStyle = '#0F172A';
      ctx.lineWidth = 1.1;
      ctx.lineJoin = 'round';
      ctx.stroke();
    }
    ctx.restore();
  };

  drawJaw(true);
  drawJaw(false);

  // Elemental chomp impact flash right at the bite line (p >= 0.46)
  if (p >= 0.46) {
    const ip = clamp01((p - 0.46) / 0.54);
    const eFade = 1 - ip;
    drawGlowBloom(ctx, tx, ty, 38 * (0.6 + ip * 0.5), '#FFFFFF', auraLight, auraColor, eFade * 0.92);
    drawShockRing(ctx, tx, ty, 12 + easeOutCubic(ip) * 38, 6 + easeOutCubic(ip) * 14, 0, '#FFFFFF', 2.4, eFade * 0.9);

    // Elemental fang flourishes
    if (variant === 'fire_fang' || rc.moveType === 'fire') {
      for (let i = 0; i < count(8); i++) {
        const a = (i / 8) * Math.PI * 2;
        drawFlamePuff(ctx, tx + Math.cos(a) * (10 + ip * 22), ty + Math.sin(a) * (6 + ip * 14), 6.5, a, '#DC2626', '#F97316', '#FEF08A', eFade);
      }
    } else if (variant === 'ice_fang' || rc.moveType === 'ice') {
      for (let i = 0; i < count(6); i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.save();
        ctx.globalAlpha = eFade;
        drawCrystalShard(ctx, tx + Math.cos(a) * (10 + ip * 22), ty + Math.sin(a) * (8 + ip * 16), 11, 5, a, '#FFFFFF', '#67E8F9', '#0284C7');
        ctx.restore();
      }
    } else if (variant === 'thunder_fang' || rc.moveType === 'electric') {
      drawLightningPolyline(ctx, tx - 30, ty, tx + 30, ty, 6, 7, Math.floor(p * 60), 2.5, '#FACC15', '#FFFFFF', eFade);
    }

    drawImpactSparks(ctx, tx, ty, ip, count(12), 40, auraColor, '#FFFFFF', 2011);
  }
}

/** 17. punch_barrage — Rapid-fire stylized glowing fist impacts from multiple angles + kinetic shock rings */
function renderPunchBarrage(s: DrawState): void {
  const { ctx, p, tx, ty, dirSign, primary, secondary, accent, variant, rc, count } = s;
  const isHeavySingle = variant === 'dynamic_punch' || variant === 'mega_punch' || variant === 'focus_punch';
  const hitTotal = isHeavySingle ? 1 : Math.max(3, Math.min(5, rc.spec.hitCount ?? (variant === 'close_combat' ? 5 : 3)));
  const fistMain = primary || '#EF4444';
  const fistDark = secondary || '#991B1B';
  const fistLight = accent || '#FEF08A';

  const angles = isHeavySingle
    ? [dirSign > 0 ? -0.35 : Math.PI + 0.35]
    : [-0.55, 0.45, -0.1, 0.72, -0.78].map((a) => (dirSign > 0 ? a : Math.PI - a));

  for (let i = 0; i < hitTotal; i++) {
    const start = isHeavySingle ? 0.05 : i * (0.52 / hitTotal);
    const dur = isHeavySingle ? 0.85 : 0.46;
    const lp = (p - start) / dur;
    if (lp <= 0 || lp >= 1) continue;

    const a = angles[i % angles.length];
    const punchIn = easeOutCubic(clamp01(lp / 0.36));
    const alpha = lp > 0.62 ? (1 - lp) / 0.38 : 1;
    const jitterX = isHeavySingle ? 0 : (hash01(2101 + i * 19) - 0.5) * 26;
    const jitterY = isHeavySingle ? 0 : (hash01(2113 + i * 23) - 0.5) * 22;
    const dist = lerp(isHeavySingle ? 52 : 38, 4, punchIn);
    const fx = tx + jitterX - Math.cos(a) * dist;
    const fy = ty + jitterY - Math.sin(a) * dist;
    const fSize = isHeavySingle ? 15 : 10.5;

    // Speed motion trail behind fist
    ctx.save();
    ctx.globalAlpha = clamp01(alpha * 0.6);
    ctx.strokeStyle = fistLight;
    ctx.lineWidth = fSize * 0.9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx - Math.cos(a) * 24, fy - Math.sin(a) * 24);
    ctx.lineTo(fx, fy);
    ctx.stroke();
    ctx.restore();

    // Stylized glowing boxing/martial fist silhouette
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(a);
    ctx.globalAlpha = clamp01(alpha);

    // Aura glow around fist
    drawGlowBloom(ctx, 2, 0, fSize * 1.9, '#FFFFFF', fistLight, fistMain, 0.75 * alpha);

    // Main fist block + rounded knuckles
    ctx.fillStyle = fistMain;
    ctx.strokeStyle = fistDark;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-fSize * 0.8, -fSize * 0.52);
    ctx.lineTo(fSize * 0.55, -fSize * 0.6);
    safeQuadraticTo(ctx, fSize * 1.05, -fSize * 0.45, fSize * 1.05, 0);
    safeQuadraticTo(ctx, fSize * 1.05, fSize * 0.5, fSize * 0.55, fSize * 0.62);
    ctx.lineTo(-fSize * 0.8, fSize * 0.52);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Knuckle ridge highlight
    ctx.fillStyle = '#FFFFFF';
    for (let k = -1; k <= 1; k++) {
      ctx.beginPath();
      ctx.arc(fSize * 0.65, k * fSize * 0.3, fSize * 0.16, 0, Math.PI * 2);
      ctx.fill();
    }

    // Folded thumb silhouette
    ctx.fillStyle = fistLight;
    ctx.beginPath();
    safeEllipse(ctx, fSize * 0.08, fSize * 0.44, fSize * 0.36, fSize * 0.22, 0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Concentric kinetic shockwave ring on punch contact!
    if (lp > 0.28) {
      const sp = clamp01((lp - 0.28) / 0.72);
      const ix = tx + jitterX;
      const iy = ty + jitterY;
      const ringR = 8 + easeOutCubic(sp) * (isHeavySingle ? 40 : 24);
      drawShockRing(ctx, ix, iy, ringR * 0.45, ringR, a, '#FFFFFF', 2.4, (1 - sp) * 0.92);
      drawShockRing(ctx, ix, iy, ringR * 0.85, ringR * 0.85, 0, fistMain, 2.0, (1 - sp) * 0.8);

      // Elemental punch flourishes
      if (variant === 'fire_punch' || rc.moveType === 'fire') {
        drawFlamePuff(ctx, ix + Math.cos(a) * 6, iy + Math.sin(a) * 6, 8 * (1 - sp * 0.4), a, '#DC2626', '#F97316', '#FEF08A', 1 - sp);
      } else if (variant === 'ice_punch' || rc.moveType === 'ice') {
        drawCrystalShard(ctx, ix + Math.cos(a) * 8, iy + Math.sin(a) * 8, 12, 5, a, '#FFFFFF', '#67E8F9', '#0284C7');
      } else if (variant === 'thunder_punch' || rc.moveType === 'electric') {
        drawLightningPolyline(ctx, ix - 16, iy - 10, ix + 16, iy + 10, 4, 5, i * 31 + Math.floor(p * 40), 2.0, '#FACC15', '#FFFFFF', 1 - sp);
      }
    }
  }

  // Final radial spark shower
  if (p > 0.32) {
    drawImpactSparks(ctx, tx, ty, (p - 0.32) / 0.68, count(12), 44, fistMain, fistLight, 2199);
  }
}

/** 18. kick_strike — Sweeping crescent kick arc flashing across target + forceful directional shockwave cone */
function renderKickStrike(s: DrawState): void {
  const { ctx, p, tx, ty, dirSign, primary, accent, variant, rc, count } = s;
  const isDouble = variant === 'double_kick';
  const kickMain = primary || '#EF4444';
  const kickLight = accent || '#FEF08A';
  const strikes = isDouble ? 2 : 1;

  for (let k = 0; k < strikes; k++) {
    const delay = k * 0.24;
    const lp = clamp01((p - delay) / (isDouble ? 0.72 : 0.92));
    if (lp <= 0) continue;

    const flip = k === 0 ? 1 : -1;
    const reveal = easeOutCubic(clamp01(lp / 0.34));
    const alpha = lp > 0.66 ? (1 - lp) / 0.34 : 1;

    // Wide sweeping crescent kick arc slashing dynamically across target
    const x1 = tx - dirSign * 36 * flip;
    const y1 = ty + 24 * flip;
    const cx = tx + dirSign * 6 * flip;
    const cy = ty - 28 * flip;
    const x2 = tx + dirSign * 38 * flip;
    const y2 = ty - 8 * flip;

    drawTaperedSlash(ctx, x1, y1, cx, cy, x2, y2, 9.5, kickMain, '#FFFFFF', alpha, reveal);
    // Secondary trailing blur arc
    drawTaperedSlash(ctx, x1 - dirSign * 6, y1 + 4, cx - dirSign * 4, cy + 5, x2 - dirSign * 6, y2 + 4, 5.0, kickLight, '#FFFFFF', alpha * 0.6, reveal);

    // Directional shockwave cone shooting forcefully forward on contact
    if (lp > 0.28) {
      const sp = clamp01((lp - 0.28) / 0.72);
      const coneAngle = dirSign > 0 ? -0.35 * flip : Math.PI + 0.35 * flip;
      for (let r = 0; r < 3; r++) {
        const dist = 6 + easeOutCubic(sp) * (16 + r * 14);
        const rx = tx + Math.cos(coneAngle) * dist;
        const ry = ty + Math.sin(coneAngle) * dist;
        const rad = 10 + r * 7 + sp * 16;
        ctx.save();
        ctx.translate(rx, ry);
        ctx.rotate(coneAngle);
        ctx.globalAlpha = clamp01((1 - sp) * (0.95 - r * 0.2));
        ctx.strokeStyle = r === 0 ? '#FFFFFF' : kickLight;
        ctx.lineWidth = 3.0 - r * 0.7;
        ctx.lineCap = 'round';
        ctx.beginPath();
        safeEllipse(ctx, 0, 0, rad * 0.42, rad, 0, -Math.PI * 0.42, Math.PI * 0.42);
        ctx.stroke();
        ctx.restore();
      }
      drawStarBurst(ctx, tx, ty, 20 * (1 - sp * 0.45), 7, 8, sp * 2, '#FFFFFF', kickMain, 1.4, 2241 + k * 9);
    }
  }

  // Blaze Kick flame flare or sparks
  if (p > 0.28) {
    const ip = clamp01((p - 0.28) / 0.72);
    if (variant === 'blaze_kick' || rc.moveType === 'fire') {
      for (let i = 0; i < count(6); i++) {
        const a = (i / 6) * Math.PI * 2 + ip * 3;
        drawFlamePuff(ctx, tx + Math.cos(a) * (12 + ip * 18), ty + Math.sin(a) * (10 + ip * 14), 7, a, '#DC2626', '#F97316', '#FEF08A', 1 - ip);
      }
    }
    drawImpactSparks(ctx, tx, ty, ip, count(12), 46, kickMain, kickLight, 2287);
  }
}

/** 19. whip_tail — Sinuous Bezier vine/metallic/water whip snapping from attacker across target */
function renderWhipTail(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, angle, primary, secondary, accent, variant, rc, count } = s;
  const isVine = variant === 'vine_whip' || variant === 'power_whip' || rc.moveType === 'grass';
  const isIron = variant === 'iron_tail' || rc.moveType === 'steel';
  const isAqua = variant === 'aqua_tail' || rc.moveType === 'water';

  const startX = ax + ux * 12;
  const startY = ay + uy * 12;
  const lashReach = easeOutCubic(clamp01(p / 0.40));
  const retract = p > 0.72 ? easeInOutQuad((p - 0.72) / 0.28) : 0;
  const reach = clamp01(lashReach * (1 - retract * 0.65));

  const whipCount = isVine ? 2 : 1;
  for (let w = 0; w < whipCount; w++) {
    const side = w === 0 ? 1 : -1;
    const wave = Math.sin(p * Math.PI * 3.5 + w * 1.4) * 32 * side;
    const endX = lerp(startX, tx + nx * (isVine ? side * 8 : 0), reach);
    const endY = lerp(startY, ty + ny * (isVine ? side * 8 : 0), reach);
    const cp1x = lerp(startX, endX, 0.34) + nx * wave;
    const cp1y = lerp(startY, endY, 0.34) + ny * wave;
    const cp2x = lerp(startX, endX, 0.72) - nx * wave * 0.65;
    const cp2y = lerp(startY, endY, 0.72) - ny * wave * 0.65;

    ctx.save();
    ctx.lineCap = 'round';
    ctx.globalAlpha = clamp01(fade);

    // Outer shadow / glow sheath
    ctx.strokeStyle = isVine ? '#14532D' : isIron ? '#475569' : isAqua ? '#1D4ED8' : secondary || '#475569';
    ctx.lineWidth = isVine ? 6.5 : 10.5;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    safeBezierTo(ctx, cp1x, cp1y, cp2x, cp2y, endX, endY);
    ctx.stroke();

    // Main vibrant whip / vine / metallic tail body
    ctx.strokeStyle = isVine
      ? '#22C55E'
      : isIron
        ? safeLinearFill(ctx, startX, startY, endX, endY, [[0, '#94A3B8'], [0.5, '#FFFFFF'], [1, '#CBD5E1']], '#E2E8F0')
        : isAqua
          ? '#38BDF8'
          : primary || '#F59E0B';
    ctx.lineWidth = isVine ? 3.8 : 6.4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    safeBezierTo(ctx, cp1x, cp1y, cp2x, cp2y, endX, endY);
    ctx.stroke();

    // Bright specular spine highlight
    ctx.strokeStyle = isVine ? '#BBF7D0' : '#FFFFFF';
    ctx.lineWidth = isVine ? 1.4 : 2.4;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    safeBezierTo(ctx, cp1x, cp1y, cp2x, cp2y, endX, endY);
    ctx.stroke();

    // Crisp leaves sprouting along Vine Whip stalks!
    if (isVine) {
      for (let lf = 1; lf <= 3; lf++) {
        const t = lf * 0.26;
        const inv = 1 - t;
        const bx = inv * inv * inv * startX + 3 * inv * inv * t * cp1x + 3 * inv * t * t * cp2x + t * t * t * endX;
        const by = inv * inv * inv * startY + 3 * inv * inv * t * cp1y + 3 * inv * t * t * cp2y + t * t * t * endY;
        drawLeafShape(ctx, bx, by, 9, 3.6, angle + side * (lf % 2 === 0 ? 0.9 : -0.9), '#4ADE80', '#DCFCE7', '#166534');
      }
    }
    ctx.restore();
  }

  // Impact whip-crack flash on target
  if (p >= 0.34) {
    const ip = clamp01((p - 0.34) / 0.66);
    const hitCol = isVine ? '#4ADE80' : isIron ? '#E2E8F0' : isAqua ? '#38BDF8' : primary || '#FDE047';
    drawGlowBloom(ctx, tx, ty, 28, '#FFFFFF', accent || hitCol, hitCol, (1 - ip) * 0.85);
    drawFourPointSparkle(ctx, tx, ty, 20 * (1 - ip * 0.4), ip * 2, '#FFFFFF', (1 - ip) * 0.95);
    drawShockRing(ctx, tx, ty, 8 + easeOutCubic(ip) * 32, 6 + easeOutCubic(ip) * 20, angle, hitCol, 2.2, (1 - ip) * 0.88);
    drawImpactSparks(ctx, tx, ty, ip, count(10), 40, hitCol, '#FFFFFF', 2333);
  }
}

/** 20. wing_dive — Sweeping soaring arc dive + dual wind shockwave crescents + fluttering stylized feathers */
function renderWingDive(s: DrawState): void {
  const { ctx, p, fade, tx, ty, dirSign, primary, secondary, accent, variant, count } = s;
  const isBrave = variant === 'brave_bird';
  const wingMain = isBrave ? '#38BDF8' : primary || '#E0F2FE';
  const wingAccent = isBrave ? '#FDE047' : accent || '#FFFFFF';

  // Phase 1 (0..0.58): Sweeping soaring arc dive plunging diagonally through target
  const diveP = easeOutCubic(clamp01(p / 0.48));
  const diveAlpha = p > 0.56 ? 1 - (p - 0.56) / 0.44 : 1;
  const sx = tx - dirSign * 95;
  const sy = ty - 75;
  const cx = tx - dirSign * 12;
  const cy = ty + 18;
  const ex = tx + dirSign * 65;
  const ey = ty - 34;

  drawTaperedSlash(ctx, sx, sy, cx, cy, ex, ey, isBrave ? 11 : 7.5, wingMain, '#FFFFFF', diveAlpha * 0.92, diveP);
  drawTaperedSlash(ctx, sx, sy + 10, cx, cy + 10, ex, ey + 10, 4.5, secondary || '#93C5FD', wingAccent, diveAlpha * 0.65, diveP);

  // Phase 2 & 3 (0.28..1.0): Dual wind shockwave crescents + burst of fluttering feathers
  if (p >= 0.28) {
    const ip = clamp01((p - 0.28) / 0.72);
    drawGlowBloom(ctx, tx, ty, 32, '#FFFFFF', wingAccent, wingMain, (1 - ip) * 0.85);

    // Dual opposing wing-gust crescents opening outward
    for (let side = -1; side <= 1; side += 2) {
      const dist = 8 + easeOutCubic(ip) * 28;
      const ox = tx + side * dist;
      drawTaperedSlash(
        ctx,
        ox - side * 8,
        ty - 24,
        ox + side * 12,
        ty,
        ox - side * 8,
        ty + 24,
        5.5,
        wingMain,
        '#FFFFFF',
        (1 - ip) * 0.92
      );
    }

    // Fluttering stylized feathers drifting outward
    const featherCount = count(10);
    for (let i = 0; i < featherCount; i++) {
      const a = (i / featherCount) * Math.PI * 2 + 0.4;
      const spd = 22 + hash01(2401 + i * 17) * 30;
      const fx = tx + Math.cos(a) * spd * easeOutCubic(ip) + Math.sin(ip * 9 + i) * 5;
      const fy = ty + Math.sin(a) * spd * easeOutCubic(ip) * 0.75 + ip * ip * 16;
      const rot = a + Math.sin(ip * 7 + i * 2) * 0.85;
      ctx.save();
      ctx.globalAlpha = clamp01((1 - ip * 0.85) * fade);
      drawFeather(ctx, fx, fy, 11 + (i % 3) * 2.5, rot, i % 3 === 0 ? wingAccent : '#FFFFFF', wingMain);
      ctx.restore();
    }
  }
}

/** 21. spin_impact — Rapidly rotating elemental ring/wheel enveloping trajectory and slamming into target */
function renderSpinImpact(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, primary, secondary, accent, variant, rc, count } = s;
  const isFire = variant === 'flame_wheel' || rc.moveType === 'fire';
  const isElectric = variant === 'volt_tackle' || rc.moveType === 'electric';
  const isSteel = variant === 'gyro_ball' || variant === 'steel_roller' || rc.moveType === 'steel';
  const isIce = variant === 'ice_spinner' || rc.moveType === 'ice';
  const spinMain = primary || '#F97316';
  const spinDark = secondary || '#B91C1C';
  const spinLight = accent || '#FEF08A';

  const travelP = easeInOutQuad(clamp01(p / 0.62));
  const wx = lerp(ax + ux * 10, tx, travelP);
  const wy = lerp(ay + uy * 10, ty, travelP) - Math.sin(travelP * Math.PI) * 16;
  const spinAngle = p * Math.PI * 14;
  const wheelR = 20 + Math.sin(travelP * Math.PI) * 4;

  // Phase 1 & 2 (0..0.78): Rapidly spinning elemental wheel racing into target
  if (p < 0.82) {
    const wAlpha = p > 0.66 ? (0.82 - p) / 0.16 : 1;

    // Motion blur trail rings behind wheel
    for (let t = 1; t <= 4; t++) {
      const bt = Math.max(0, travelP - t * 0.06);
      const bx = lerp(ax + ux * 10, tx, bt);
      const by = lerp(ay + uy * 10, ty, bt) - Math.sin(bt * Math.PI) * 16;
      drawShockRing(ctx, bx, by, wheelR * (1 - t * 0.12), wheelR * (1 - t * 0.12), 0, spinMain, 3, wAlpha * (0.45 - t * 0.09));
    }

    drawGlowBloom(ctx, wx, wy, wheelR * 1.6, '#FFFFFF', spinLight, spinMain, wAlpha * 0.78);
    drawShockRing(ctx, wx, wy, wheelR, wheelR, 0, spinMain, 5.2, wAlpha * 0.92);
    drawShockRing(ctx, wx, wy, wheelR * 0.86, wheelR * 0.86, 0, '#FFFFFF', 2.0, wAlpha);

    // 8 rotating elemental spokes/tongues around rim
    const spokes = 8;
    for (let i = 0; i < spokes; i++) {
      const a = spinAngle + (i / spokes) * Math.PI * 2;
      const sx = wx + Math.cos(a) * wheelR;
      const sy = wy + Math.sin(a) * wheelR;
      if (isFire) {
        drawFlamePuff(ctx, sx, sy, 7.2, a + Math.PI * 0.5, spinDark, spinMain, spinLight, wAlpha * 0.95);
      } else if (isElectric) {
        const na = a + (Math.PI * 2) / spokes;
        drawLightningPolyline(ctx, sx, sy, wx + Math.cos(na) * wheelR, wy + Math.sin(na) * wheelR, 3, 4, i * 19 + Math.floor(p * 30), 2.2, '#FACC15', '#FFFFFF', wAlpha);
      } else if (isSteel) {
        ctx.save();
        ctx.globalAlpha = wAlpha;
        drawCrystalShard(ctx, sx, sy, 12, 5.5, a + 0.55, '#FFFFFF', '#CBD5E1', '#475569');
        ctx.restore();
      } else if (isIce) {
        ctx.save();
        ctx.globalAlpha = wAlpha;
        drawCrystalShard(ctx, sx, sy, 12, 5.2, a + 0.55, '#FFFFFF', '#67E8F9', '#0284C7');
        ctx.restore();
      } else {
        drawTaperedSlash(
          ctx,
          wx + Math.cos(a - 0.35) * wheelR,
          wy + Math.sin(a - 0.35) * wheelR,
          wx + Math.cos(a) * (wheelR + 5),
          wy + Math.sin(a) * (wheelR + 5),
          wx + Math.cos(a + 0.35) * wheelR,
          wy + Math.sin(a + 0.35) * wheelR,
          3.4,
          spinMain,
          '#FFFFFF',
          wAlpha
        );
      }
    }
  }

  // Phase 3 (0.56..1.0): Slam detonation & radial spinning sparks!
  if (p >= 0.56) {
    const ip = clamp01((p - 0.56) / 0.44);
    drawGlowBloom(ctx, tx, ty, 38 * (1 - ip * 0.25), '#FFFFFF', spinLight, spinMain, (1 - ip) * 0.95);
    drawShockRing(ctx, tx, ty, 14 + easeOutCubic(ip) * 38, 12 + easeOutCubic(ip) * 32, spinAngle * 0.2, spinLight, 3.0, (1 - ip) * 0.9);
    drawImpactSparks(ctx, tx, ty, ip, count(14), 48, spinMain, spinLight, 2517);
    void fade;
  }
}

/** 22. earth_quake — Jagged dark tectonic fault cracks splitting ground + erupting rock plumes + shockwaves */
function renderEarthQuake(s: DrawState): void {
  const { ctx, p, fade, tx, ty, primary, secondary, accent, variant, count } = s;
  const groundY = ty + 24;
  const isMolten = variant === 'fissure' || variant === 'earth_power' || variant === 'scorching_sands';
  const earthMain = primary || '#D97706';
  const earthDark = secondary || '#78350F';
  const earthLight = accent || '#FDE68A';

  // Phase 1: Dramatic jagged tectonic fault cracks ripping open beneath target
  const crackReveal = easeOutCubic(clamp01(p / 0.34));
  const crackFade = p > 0.78 ? (1 - p) / 0.22 : 1;
  const branches: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
    [[0, 0], [-18, -3], [-36, 4], [-58, -1], [-78, 5]],
    [[0, 0], [16, 4], [38, -3], [60, 3], [80, -2]],
    [[-14, 1], [-24, 12], [-42, 17]],
    [[18, 2], [28, 13], [46, 16]],
    [[0, 0], [-6, -10], [4, -18]],
  ];

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.globalAlpha = clamp01(crackFade);

  for (const pts of branches) {
    const segCount = Math.max(1, Math.floor((pts.length - 1) * crackReveal));
    // Glowing magma fissure seam for Fissure/Earth Power
    if (isMolten) {
      ctx.strokeStyle = '#F97316';
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.moveTo(tx + pts[0][0], groundY + pts[0][1]);
      for (let i = 1; i <= segCount; i++) {
        ctx.lineTo(tx + pts[i][0], groundY + pts[i][1]);
      }
      ctx.stroke();
    }

    // Deep dark tectonic crack
    ctx.strokeStyle = '#1C1917';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(tx + pts[0][0], groundY + pts[0][1]);
    for (let i = 1; i <= segCount; i++) {
      ctx.lineTo(tx + pts[i][0], groundY + pts[i][1]);
    }
    ctx.stroke();

    // Inner bright highlight rim (molten gold or amber earth dust)
    ctx.strokeStyle = isMolten ? '#FEF08A' : earthMain;
    ctx.lineWidth = 1.4;
    ctx.stroke();
  }
  ctx.restore();

  // Phase 2 (0.20..0.90): Erupting jagged earth pillars, dirt plumes & bouncing boulders!
  if (p >= 0.18) {
    const ep = clamp01((p - 0.18) / 0.82);
    const spikeFade = ep > 0.72 ? (1 - ep) / 0.28 : 1;

    // 5 jagged tectonic rock spikes thrusting upward around target
    const spikes = [-42, -22, 0, 22, 42];
    for (let i = 0; i < spikes.length; i++) {
      const sx = tx + spikes[i];
      const thrust = Math.sin(clamp01((ep - i * 0.04) / 0.65) * Math.PI);
      const h = (18 + (i === 2 ? 16 : (i % 2) * 8)) * Math.max(0, thrust);
      if (h < 1.5) continue;
      const w = 9 + (i === 2 ? 3 : 0);

      ctx.save();
      ctx.globalAlpha = clamp01(spikeFade);
      ctx.beginPath();
      ctx.moveTo(sx - w, groundY + 2);
      ctx.lineTo(sx - w * 0.2, groundY - h);
      ctx.lineTo(sx + w * 0.35, groundY - h * 0.72);
      ctx.lineTo(sx + w, groundY + 2);
      ctx.closePath();
      ctx.fillStyle = earthDark;
      ctx.fill();
      // Sunlit left bevel
      ctx.beginPath();
      ctx.moveTo(sx - w, groundY + 2);
      ctx.lineTo(sx - w * 0.2, groundY - h);
      ctx.lineTo(sx, groundY + 2);
      ctx.closePath();
      ctx.fillStyle = earthMain;
      ctx.fill();
      ctx.strokeStyle = '#1C1917';
      ctx.lineWidth = 1.0;
      ctx.stroke();
      ctx.restore();
    }

    // Erupting dirt clods & flying rock debris obeying parabolic gravity
    const clods = count(12);
    for (let i = 0; i < clods; i++) {
      const ox = (hash01(2601 + i * 11) - 0.5) * 68;
      const vx = ox * 0.65;
      const vy = -(34 + hash01(2617 + i * 13) * 32);
      const cx = tx + ox * 0.5 + vx * ep;
      const cy = groundY + vy * ep + 68 * ep * ep;
      if (cy > groundY + 12) continue;
      ctx.save();
      ctx.globalAlpha = clamp01((1 - ep) * 0.95);
      drawFacetedRock(ctx, cx, cy, 3.2 + (i % 3) * 1.4, ep * 7 + i, earthMain, earthLight, earthDark);
      ctx.restore();
    }

    // 3 bouncing concentric ground shockwave ellipses
    for (let r = 0; r < 3; r++) {
      const rp = clamp01((ep - r * 0.14) / 0.62);
      if (rp <= 0 || rp >= 1) continue;
      drawShockRing(ctx, tx, groundY, 16 + easeOutCubic(rp) * 68, 5 + easeOutCubic(rp) * 18, 0, isMolten ? '#FB923C' : earthLight, 2.5 - r * 0.4, (1 - rp) * 0.88);
    }

    // Billowing tan dust plumes
    for (let d = 0; d < count(6); d++) {
      const dxp = tx + (d - 2.5) * 20;
      const dyp = groundY - ep * 16 - (d % 2) * 6;
      drawGlowBloom(ctx, dxp, dyp, 12 + ep * 10, earthLight, earthMain, earthDark, (1 - ep) * 0.48, false);
    }
    void fade;
  }
}

/** 23. rock_barrage — Stone Edge crystalline pillars erupting upward OR Rock Slide tumbling 3D boulders */
function renderRockBarrage(s: DrawState): void {
  const { ctx, p, fade, tx, ty, primary, secondary, accent, variant, count } = s;
  const isStoneEdge = variant === 'stone_edge' || variant === 'diamond_storm' || variant === 'power_gem';

  // Variant A: Stone Edge — sharp glowing crystalline cyan-slate stone pillars erupting beneath target
  if (isStoneEdge) {
    const pillarCount = count(8);
    const groundY = ty + 24;
    const isGem = variant === 'power_gem' || variant === 'diamond_storm';
    const lightC = isGem ? '#FDE68A' : '#A5F3FC';
    const midC = isGem ? '#F472B6' : '#64748B';
    const darkC = isGem ? '#9D174D' : '#334155';

    drawGlowBloom(ctx, tx, ty + 6, 38, '#FFFFFF', lightC, midC, 0.55 * fade);

    for (let i = 0; i < pillarCount; i++) {
      const frac = i / Math.max(1, pillarCount - 1);
      const offsetX = (frac - 0.5) * 68;
      const slant = (frac - 0.5) * 0.42;
      const delay = Math.abs(frac - 0.5) * 0.25;
      const lp = clamp01((p - delay) / 0.72);
      if (lp <= 0) continue;

      const rise = Math.max(0.05, easeOutBack(Math.min(1, lp * 2.2)));
      const pAlpha = lp > 0.70 ? (1 - lp) / 0.30 : 1;
      const h = Math.max(1, (32 + (1 - Math.abs(frac - 0.5) * 1.4) * 24) * rise);
      const w = 8.5;

      ctx.save();
      ctx.translate(tx + offsetX, groundY);
      ctx.rotate(slant);
      ctx.globalAlpha = clamp01(pAlpha);
      drawCrystalShard(ctx, 0, -h * 0.48, h, w * 1.4, -Math.PI * 0.5, lightC, midC, darkC);
      ctx.restore();
    }

    if (p > 0.32) {
      const ip = clamp01((p - 0.32) / 0.68);
      drawShockRing(ctx, tx, groundY, 16 + easeOutCubic(ip) * 44, 6 + easeOutCubic(ip) * 14, 0, lightC, 2.2, (1 - ip) * 0.9);
      drawImpactSparks(ctx, tx, ty, ip, count(12), 44, lightC, '#FFFFFF', 2711);
    }
    return;
  }

  // Default: Rock Slide / Rock Throw / Rock Blast — tumbling 3D-shaded boulders plummeting onto target!
  const boulderCount = count(7);
  const rockMain = primary || '#A1887F';
  const rockLight = accent || '#E7D5B8';
  const rockDark = secondary || '#5D4037';

  for (let i = 0; i < boulderCount; i++) {
    const delay = i * 0.07;
    const dropDur = 0.48;
    const lp = (p - delay) / dropDur;
    if (lp <= 0 || lp >= 1.45) continue;

    const laneX = (hash01(2751 + i * 19) - 0.5) * 58;
    const size = 7.5 + (i % 3) * 3.2;
    const rot = lp * (i % 2 === 0 ? 5.5 : -5.5) + i;

    if (lp < 1) {
      const fall = lp * lp; // accelerating gravity drop!
      const bx = tx + laneX;
      const by = lerp(ty - 105, ty + 14, fall);
      ctx.save();
      ctx.globalAlpha = clamp01(Math.min(1, lp * 4) * fade);
      drawFacetedRock(ctx, bx, by, size, rot, rockMain, rockLight, rockDark);
      ctx.restore();
    } else {
      // Bounce & dust cloud on ground smash
      const bp = (lp - 1) / 0.45;
      const bx = tx + laneX + (laneX >= 0 ? 1 : -1) * bp * 16;
      const by = ty + 14 - Math.sin(bp * Math.PI) * 16;
      ctx.save();
      ctx.globalAlpha = clamp01((1 - bp) * 0.95);
      drawFacetedRock(ctx, bx, by, size * (1 - bp * 0.25), rot + bp * 3, rockMain, rockLight, rockDark);
      ctx.restore();

      drawGlowBloom(ctx, tx + laneX, ty + 18, 10 + bp * 14, rockLight, rockMain, rockDark, (1 - bp) * 0.55, false);
    }
  }

  if (p > 0.40) {
    const ip = clamp01((p - 0.40) / 0.60);
    drawShockRing(ctx, tx, ty + 20, 14 + easeOutCubic(ip) * 46, 5 + easeOutCubic(ip) * 14, 0, rockLight, 2.2, (1 - ip) * 0.85);
    drawImpactSparks(ctx, tx, ty + 10, ip, count(10), 40, rockLight, '#FFFFFF', 2789);
  }
}

/** 24. meteor_rain — Crimson-orange flaming meteors streaking from upper sky (or golden Swift stars) */
function renderMeteorRain(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, primary, secondary, accent, variant, count } = s;

  // Variant: Swift / Pay Day — gleaming golden 5-pointed stars arcing swiftly from attacker -> target!
  if (variant === 'swift' || variant === 'pay_day') {
    const starCount = count(8);
    const startX = ax + ux * 14;
    const startY = ay + uy * 14;
    for (let i = 0; i < starCount; i++) {
      const delay = i * 0.06;
      const lp = (p - delay) / 0.48;
      if (lp <= 0 || lp >= 1.35) continue;
      const arc = Math.sin(clamp01(lp) * Math.PI) * ((i % 2 === 0 ? 1 : -1) * (14 + (i % 3) * 8));
      const jx = (hash01(2805 + i * 11) - 0.5) * 26;
      const jy = (hash01(2811 + i * 13) - 0.5) * 20;
      if (lp < 1) {
        const sx = lerp(startX, tx + jx, lp) + nx * arc;
        const sy = lerp(startY, ty + jy, lp) + ny * arc;
        drawGlowBloom(ctx, sx, sy, 10, '#FFFFFF', '#FEF08A', '#F59E0B', 0.72 * fade);
        drawStarBurst(ctx, sx, sy, 6.8, 3.0, 5, lp * 8 + i, '#FEF08A', '#D97706', 0.9);
      } else {
        const bp = (lp - 1) / 0.35;
        drawFourPointSparkle(ctx, tx + jx, ty + jy, 10 * (1 - bp * 0.4), bp * 3, '#FEF08A', 1 - bp);
      }
    }
    if (p > 0.42) {
      drawImpactSparks(ctx, tx, ty, (p - 0.42) / 0.58, count(10), 38, '#FACC15', '#FFFFFF', 2899);
    }
    return;
  }

  const meteorCount = count(6);
  const fireMain = primary || '#F97316';
  const fireDeep = secondary || '#DC2626';
  const fireCore = accent || '#FEF08A';

  for (let i = 0; i < meteorCount; i++) {
    const delay = i * 0.085;
    const fallDur = 0.42;
    const lp = (p - delay) / fallDur;
    if (lp <= 0 || lp >= 1.85) continue;

    const landX = tx + (hash01(2801 + i * 17) - 0.5) * 66;
    const landY = ty + (hash01(2819 + i * 13) - 0.5) * 34 + 6;
    const startX = landX - 95;
    const startY = landY - 120;
    const streakAngle = Math.atan2(landY - startY, landX - startX);

    if (lp < 1) {
      const f = lp * lp;
      const mx = lerp(startX, landX, f);
      const my = lerp(startY, landY, f);

      // Dark smoke puffs & fiery comet tail behind falling meteor
      for (let t = 1; t <= 6; t++) {
        const bt = Math.max(0, f - t * 0.065);
        const bx = lerp(startX, landX, bt);
        const by = lerp(startY, landY, bt);
        if (t >= 4) {
          drawGlowBloom(ctx, bx, by, 8 + t * 1.4, '#57534E', '#44403C', '#1C1917', (1 - t / 7) * 0.55, false);
        } else {
          drawFlamePuff(ctx, bx, by, 9.5 - t * 1.1, streakAngle + Math.PI, fireDeep, fireMain, fireCore, (1 - t / 6) * 0.92);
        }
      }

      // Blazing molten meteor core
      drawGlowBloom(ctx, mx, my, 18, '#FFFFFF', fireCore, fireDeep, 0.95);
      drawFacetedRock(ctx, mx, my, 7.2, lp * 8 + i, '#991B1B', '#FEF08A', '#450A0A');
    } else {
      // Explosive fiery crater detonation!
      const ep = clamp01((lp - 1) / 0.85);
      const eFade = 1 - ep;
      const blastR = 12 + easeOutCubic(ep) * 28;

      drawGlowBloom(ctx, landX, landY, blastR * 1.45, '#FFFFFF', fireCore, fireDeep, eFade * 0.92);
      drawShockRing(ctx, landX, landY + 6, blastR, blastR * 0.42, 0, fireCore, 2.4, eFade * 0.9);
      drawStarBurst(ctx, landX, landY, blastR * 0.72, blastR * 0.25, 7, ep * 2 + i, fireCore, fireDeep, 1.1, 2851 + i);

      // Rising fiery crater embers
      for (let e = 0; e < 4; e++) {
        const ea = -Math.PI * 0.85 + (e / 3) * Math.PI * 0.7;
        const ex = landX + Math.cos(ea) * blastR * 1.1;
        const ey = landY + Math.sin(ea) * blastR * 0.9 - ep * 14;
        ctx.save();
        ctx.globalAlpha = clamp01(eFade);
        ctx.fillStyle = e % 2 === 0 ? '#FFFFFF' : fireCore;
        ctx.beginPath();
        ctx.arc(ex, ey, Math.max(0.8, 2.2 * eFade), 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  }
  void fade;
}

/** 25. poison_sludge — Splashing violet/magenta liquid sludge blobs arcing & popping into bubbling toxic puddles */
function renderPoisonSludge(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, primary, secondary, accent, count } = s;
  const startX = ax + ux * 12;
  const startY = ay + uy * 12;
  const sludgeMain = primary || '#A855F7';
  const sludgeDark = secondary || '#581C87';
  const sludgeHi = accent || '#E879F9';
  const blobCount = count(8);

  // Phase 1 & 2: Glossy violet liquid sludge blobs arcing from attacker -> target
  for (let i = 0; i < blobCount; i++) {
    const delay = i * 0.055;
    const lp = (p - delay) / 0.48;
    if (lp <= 0 || lp >= 1.45) continue;

    const spreadX = (hash01(2901 + i * 11) - 0.5) * 42;
    const spreadY = (hash01(2909 + i * 17) - 0.5) * 26;
    const arcLift = -(22 + (i % 3) * 14);
    const r = 4.8 + (i % 3) * 1.8;

    if (lp < 1) {
      const bx = lerp(startX, tx + spreadX, lp);
      const by = lerp(startY, ty + spreadY, lp) + Math.sin(lp * Math.PI) * arcLift;

      ctx.save();
      ctx.globalAlpha = clamp01(fade * 0.95);
      // Liquid teardrop blob
      ctx.fillStyle = sludgeMain;
      ctx.strokeStyle = sludgeDark;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(bx, by, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Glossy wet specular dot + toxic acid glint
      ctx.fillStyle = i % 3 === 0 ? '#BEF264' : sludgeHi;
      ctx.beginPath();
      ctx.arc(bx - r * 0.32, by - r * 0.32, Math.max(0.8, r * 0.32), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else {
      // Liquid splash splat droplets
      const sp = (lp - 1) / 0.45;
      const sx = tx + spreadX;
      const sy = ty + spreadY;
      ctx.save();
      ctx.globalAlpha = clamp01((1 - sp) * 0.9);
      ctx.fillStyle = sludgeMain;
      for (let d = 0; d < 5; d++) {
        const da = (d / 5) * Math.PI * 2 + i;
        const dist = 3 + sp * 16;
        ctx.beginPath();
        ctx.arc(sx + Math.cos(da) * dist, sy + Math.sin(da) * dist * 0.75 + sp * 6, Math.max(0.8, 2.5 * (1 - sp * 0.5)), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // Phase 3 (0.36..1.0): Bubbling toxic purple puddle at target's feet + rising sinuous vapor fumes!
  if (p >= 0.36) {
    const pp = clamp01((p - 0.36) / 0.64);
    const pFade = pp > 0.72 ? (1 - pp) / 0.28 : 1;
    const puddleR = 20 + easeOutCubic(Math.min(1, pp * 1.8)) * 22;
    const groundY = ty + 22;

    // Toxic purple puddle on battle pad
    ctx.save();
    ctx.globalAlpha = clamp01(pFade * 0.76);
    ctx.fillStyle = sludgeDark;
    ctx.beginPath();
    safeEllipse(ctx, tx, groundY, puddleR, puddleR * 0.32, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = sludgeMain;
    ctx.beginPath();
    safeEllipse(ctx, tx, groundY - 1, puddleR * 0.82, puddleR * 0.24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Popping translucent toxic bubbles
    for (let b = 0; b < count(7); b++) {
      const bp = (pp * 1.8 + b * 0.23) % 1;
      const bx = tx + (hash01(2951 + b * 13) - 0.5) * puddleR * 1.4;
      const by = groundY - bp * 26;
      const br = 2.4 + Math.sin(bp * Math.PI) * 3.8;
      ctx.save();
      ctx.globalAlpha = clamp01(pFade * Math.sin(bp * Math.PI) * 0.9);
      ctx.fillStyle = rgba(b % 2 === 0 ? sludgeHi : '#A3E635', 0.45);
      ctx.strokeStyle = sludgeHi;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    // Rising sinuous purple vapor fume wisps
    ctx.save();
    ctx.lineCap = 'round';
    for (let v = 0; v < 4; v++) {
      const vx = tx + (v - 1.5) * 14;
      const baseV = groundY - 4 - pp * 22;
      ctx.globalAlpha = clamp01(pFade * 0.55);
      ctx.strokeStyle = v % 2 === 0 ? sludgeHi : sludgeMain;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(vx, baseV + 14);
      safeQuadraticTo(ctx, vx + Math.sin(pp * 10 + v) * 9, baseV, vx - Math.sin(pp * 10 + v) * 6, baseV - 22);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** 26. ghost_shadow — Creeping dark shadow tendrils rising from beneath feet + floating spectral hitodama wisps */
function renderGhostShadow(s: DrawState): void {
  const { ctx, p, fade, tx, ty, primary, secondary, accent, count } = s;
  const groundY = ty + 24;
  const ghostMain = primary || '#7C3AED';
  const ghostDark = secondary || '#1E1B4B';
  const ghostWisp = accent || '#67E8F9';

  // Phase 1: Eerie expanding shadow pool beneath target's feet
  const poolIn = easeOutCubic(clamp01(p / 0.28));
  const poolOut = p > 0.78 ? (1 - p) / 0.22 : 1;
  const poolAlpha = clamp01(poolIn * poolOut * 0.84);

  ctx.save();
  ctx.globalAlpha = poolAlpha;
  ctx.fillStyle = '#09061A';
  ctx.beginPath();
  safeEllipse(ctx, tx, groundY, 38 * poolIn, 12 * poolIn, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = ghostMain;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.restore();

  // 5 sinuous dark shadow tendrils writhing upward around target
  const tendrilCount = 5;
  for (let i = 0; i < tendrilCount; i++) {
    const baseOff = (i - 2) * 14;
    const reach = easeOutCubic(clamp01((p - i * 0.04) / 0.45));
    const h = 58 * reach * (0.78 + (i % 2) * 0.26);
    const wave = Math.sin(p * 12 + i * 1.7) * 12;
    const bx = tx + baseOff;

    ctx.save();
    ctx.globalAlpha = clamp01(poolOut * 0.88);
    ctx.lineCap = 'round';

    // Shadow body
    ctx.strokeStyle = '#09061A';
    ctx.lineWidth = 7.5 - Math.abs(i - 2) * 0.8;
    ctx.beginPath();
    ctx.moveTo(bx, groundY);
    safeBezierTo(ctx, bx + wave, groundY - h * 0.38, bx - wave * 0.8, groundY - h * 0.74, tx + baseOff * 0.45, groundY - h);
    ctx.stroke();

    // Glowing indigo/violet spectral rim inside tendril
    ctx.strokeStyle = ghostMain;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(bx, groundY);
    safeBezierTo(ctx, bx + wave, groundY - h * 0.38, bx - wave * 0.8, groundY - h * 0.74, tx + baseOff * 0.45, groundY - h);
    ctx.stroke();
    ctx.restore();
  }

  // Phase 2 & 3: Floating indigo/violet spectral flames (hitodama wisps) spiraling upward
  const wispCount = count(8);
  for (let i = 0; i < wispCount; i++) {
    const theta = (i / wispCount) * Math.PI * 2 + p * 5.2;
    const rad = 16 + Math.sin(p * Math.PI) * 20;
    const wx = tx + Math.cos(theta) * rad;
    const wy = ty + 14 - p * 46 + Math.sin(theta) * rad * 0.36;
    const wAlpha = Math.sin(clamp01(p) * Math.PI) * fade;

    drawGlowBloom(ctx, wx, wy, 12, '#FFFFFF', ghostWisp, ghostMain, wAlpha * 0.85);
    drawFlamePuff(ctx, wx, wy, 5.2, -Math.PI * 0.5, ghostDark, ghostMain, ghostWisp, wAlpha * 0.95);
  }

  // Ominous spectral core flash on impact
  if (p > 0.36) {
    const ip = clamp01((p - 0.36) / 0.64);
    drawShockRing(ctx, tx, ty, 10 + ip * 36, 10 + ip * 36, 0, ghostMain, 2.4, (1 - ip) * 0.85);
    drawGlowBloom(ctx, tx, ty, 28, ghostWisp, ghostMain, ghostDark, (1 - ip) * 0.72);
  }
}

/** 27. fairy_moonlight — Luminous glowing crescent moon descending above target + pastel pink & gold starlight sparkles */
function renderFairyMoonlight(s: DrawState): void {
  const { ctx, p, fade, tx, ty, primary, secondary, accent, count } = s;
  const fairyPink = primary || '#F472B6';
  const fairyRose = secondary || '#EC4899';
  const moonGold = accent || '#FEF08A';

  // Phase 1: Luminous crescent moon descending gracefully above target
  const descend = easeOutCubic(clamp01(p / 0.46));
  const moonY = lerp(ty - 66, ty - 34, descend);
  const moonR = 14 + Math.sin(clamp01(p) * Math.PI) * 3;
  const moonAlpha = p > 0.78 ? (1 - p) / 0.22 : Math.min(1, p * 4);

  // Soft pastel moonlight halo + descending beam rays
  drawGlowBloom(ctx, tx, moonY, moonR * 2.8, '#FFFFFF', moonGold, fairyPink, moonAlpha * 0.85);

  if (p > 0.20) {
    const rp = clamp01((p - 0.20) / 0.80);
    const beamAlpha = Math.sin(rp * Math.PI) * 0.42;
    ctx.save();
    ctx.globalAlpha = clamp01(beamAlpha);
    ctx.fillStyle = safeLinearFill(
      ctx,
      tx,
      moonY,
      tx,
      ty + 26,
      [
        [0, rgba(moonGold, 0.9)],
        [0.5, rgba(fairyPink, 0.65)],
        [1, rgba(fairyPink, 0)],
      ],
      rgba(fairyPink, 0.38)
    );
    ctx.beginPath();
    ctx.moveTo(tx - 14, moonY + 4);
    ctx.lineTo(tx + 14, moonY + 4);
    ctx.lineTo(tx + 36, ty + 28);
    ctx.lineTo(tx - 36, ty + 28);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Crisp glowing crescent moon silhouette (exact 2-circle intersection for razor-sharp tips)
  ctx.save();
  ctx.translate(tx, moonY);
  ctx.rotate(-0.28 + Math.sin(p * 4) * 0.08);
  ctx.globalAlpha = clamp01(moonAlpha);
  ctx.fillStyle = '#FEF9C3';
  ctx.beginPath();
  ctx.arc(0, 0, moonR, 1.013, Math.PI * 2 - 1.013, false);
  ctx.arc(moonR * 0.48, 0, moonR * 0.85, Math.PI * 2 - 1.513, 1.513, true);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.restore();

  // Phase 2 & 3: Cascading pastel pink, lavender & gold 4-point starlight sparkles!
  const starCount = count(16);
  const starColors = ['#FFFFFF', moonGold, '#F9A8D4', '#E9D5FF', fairyPink];
  for (let i = 0; i < starCount; i++) {
    const delay = (i / starCount) * 0.35;
    const sp = clamp01((p - delay) / 0.65);
    if (sp <= 0 || sp >= 1) continue;

    const spreadX = (hash01(3001 + i * 19) - 0.5) * 64;
    const sx = tx + spreadX * (0.45 + sp * 0.7) + Math.sin(sp * 8 + i) * 6;
    const sy = lerp(moonY + 6, ty + 24 + (i % 3) * 5, easeInOutQuad(sp));
    const twinkle = Math.sin(sp * Math.PI);
    const sSize = (3.8 + (i % 4) * 1.8) * twinkle;

    drawFourPointSparkle(ctx, sx, sy, sSize, sp * 3 + i, starColors[i % starColors.length], twinkle * fade);
  }

  // Soft iridescent pastel impact rings around target
  if (p > 0.34) {
    const ip = clamp01((p - 0.34) / 0.66);
    drawShockRing(ctx, tx, ty + 6, 12 + easeOutCubic(ip) * 38, 6 + easeOutCubic(ip) * 16, 0, fairyPink, 2.2, (1 - ip) * 0.88);
    drawShockRing(ctx, tx, ty + 6, 8 + easeOutCubic(ip) * 28, 4 + easeOutCubic(ip) * 12, 0, moonGold, 1.8, (1 - ip) * 0.85);
    drawGlowBloom(ctx, tx, ty, 30, '#FFFFFF', fairyPink, fairyRose, (1 - ip) * 0.65);
  }
}

/** 28. bug_swarm — Piercing needle volley, Sticky Web lattice, OR vibrating ultrasonic rings + glowing pollen motes */
function renderBugSwarm(s: DrawState): void {
  const { ctx, p, fade, ax, ay, tx, ty, ux, uy, nx, ny, angle, primary, secondary, accent, variant, count } = s;
  const isNeedles = variant === 'pin_missile' || variant === 'twineedle' || variant === 'fell_stinger';
  const isWeb = variant === 'sticky_web';
  const startX = ax + ux * 14;
  const startY = ay + uy * 14;
  const bugMain = primary || '#A3E635';
  const bugDark = secondary || '#4D7C0F';
  const bugGlow = accent || '#FEF08A';

  // Variant: Sticky Web — glistening radial silk web unfurling onto target ground pad
  if (isWeb) {
    const expand = easeOutCubic(clamp01(p / 0.55));
    const webY = ty + 20;
    const rx = 44 * expand;
    const ry = 16 * expand;
    ctx.save();
    ctx.globalAlpha = clamp01(fade * 0.9);
    ctx.strokeStyle = '#F8FAFC';
    ctx.lineWidth = 1.2;
    for (let sIdx = 0; sIdx < 8; sIdx++) {
      const a = (sIdx / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(tx, webY);
      ctx.lineTo(tx + Math.cos(a) * rx, webY + Math.sin(a) * ry);
      ctx.stroke();
    }
    for (let r = 1; r <= 3; r++) {
      const frac = r / 3;
      ctx.beginPath();
      safeEllipse(ctx, tx, webY, rx * frac, ry * frac, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
    return;
  }

  // Variant A: Pin Missile / Twineedle — rapid volley of glowing piercing needles
  if (isNeedles) {
    const needleCount = count(variant === 'twineedle' ? 6 : 9);
    for (let i = 0; i < needleCount; i++) {
      const delay = i * 0.055;
      const lp = (p - delay) / 0.42;
      if (lp <= 0 || lp >= 1.35) continue;

      const lane = (hash01(3101 + i * 17) - 0.5) * 30;
      const clamped = clamp01(lp);
      const px = lerp(startX + nx * lane * 0.4, tx + nx * lane, clamped);
      const py = lerp(startY + ny * lane * 0.4, ty + ny * lane, clamped);

      if (lp < 1) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(angle);
        ctx.globalAlpha = clamp01(fade);
        // Speed trail
        ctx.strokeStyle = rgba(bugGlow, 0.72);
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(-4, 0);
        ctx.stroke();

        // Sharp piercing glowing needle dart
        ctx.fillStyle = '#FFFFFF';
        ctx.strokeStyle = bugDark;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.moveTo(9, 0);
        ctx.lineTo(-6, -2.8);
        ctx.lineTo(-4, 0);
        ctx.lineTo(-6, 2.8);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      } else {
        const bp = (lp - 1) / 0.35;
        drawFourPointSparkle(ctx, tx + nx * lane, ty + ny * lane, 9 * (1 - bp * 0.4), bp * 2, bugGlow, 1 - bp);
      }
    }
    return;
  }

  // Default: Bug Buzz / Silver Wind / Pollen Puff — vibrating emerald-yellow ultrasonic rings + glowing pollen swarm!
  const ringCount = 6;
  for (let i = 0; i < ringCount; i++) {
    const delay = i * 0.08;
    const lp = clamp01((p - delay) / 0.60);
    if (lp <= 0 || lp >= 1) continue;

    const wx = lerp(startX, tx, easeOutCubic(lp));
    const wy = lerp(startY, ty, easeOutCubic(lp));
    const rx = 5 + lp * 14;
    const ry = 10 + lp * 28;
    const alpha = Math.sin(lp * Math.PI) * fade;

    // High-frequency ultrasonic vibrating wavy ellipse!
    ctx.save();
    ctx.translate(wx, wy);
    ctx.rotate(angle);
    ctx.globalAlpha = clamp01(alpha * 0.95);
    ctx.beginPath();
    const steps = 24;
    for (let k = 0; k <= steps; k++) {
      const a = (k / steps) * Math.PI * 2;
      const vib = 1 + Math.sin(a * 6 + p * 36 + i) * 0.14;
      const px = Math.cos(a) * rx * vib;
      const py = Math.sin(a) * ry * vib;
      if (k === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.strokeStyle = i % 2 === 0 ? bugMain : bugGlow;
    ctx.lineWidth = 2.6;
    ctx.stroke();
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.0;
    ctx.stroke();
    ctx.restore();
  }

  // Swirling swarm of glowing pollen motes & shimmering bug-wing glints around target
  const moteCount = count(14);
  for (let i = 0; i < moteCount; i++) {
    const theta = (i / moteCount) * Math.PI * 2 + p * 6.5;
    const orbit = (10 + easeOutCubic(p) * 30) * (0.7 + (i % 3) * 0.22);
    const mx = tx + Math.cos(theta) * orbit;
    const my = ty + Math.sin(theta) * orbit * 0.65 + Math.sin(p * 18 + i) * 4;
    ctx.save();
    ctx.globalAlpha = clamp01(fade * 0.92);
    ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? bugGlow : bugMain;
    ctx.beginPath();
    ctx.arc(mx, my, 1.8 + (i % 3) * 0.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  if (p > 0.35) {
    drawGlowBloom(ctx, tx, ty, 28, '#FFFFFF', bugGlow, bugMain, (1 - (p - 0.35) / 0.65) * 0.58);
  }
}

/** 29. steel_flash — Gleaming metallic mirror-sheen diagonal glint sweeping across + sharp silver prism shatter sparks */
function renderSteelFlash(s: DrawState): void {
  const { ctx, p, fade, tx, ty, dirSign, primary, secondary, accent, count } = s;
  const steelLight = accent || '#FFFFFF';
  const steelMain = primary || '#CBD5E1';
  const steelDark = secondary || '#475569';

  // Phase 1 (0..0.52): Gleaming metallic mirror-sheen diagonal glint band sweeping cleanly across target
  if (p < 0.56) {
    const sp = easeOutCubic(clamp01(p / 0.44));
    const sAlpha = p > 0.40 ? (0.56 - p) / 0.16 : Math.min(1, p * 5);
    const sweepOffset = lerp(-36, 36, sp) * dirSign;

    ctx.save();
    ctx.translate(tx + sweepOffset, ty);
    ctx.rotate(-0.65 * dirSign);
    ctx.globalAlpha = clamp01(sAlpha * 0.95);

    const bandGrad = safeLinearFill(
      ctx,
      -12,
      0,
      12,
      0,
      [
        [0, 'rgba(226, 232, 240, 0)'],
        [0.35, rgba(steelMain, 0.85)],
        [0.5, '#FFFFFF'],
        [0.65, rgba('#7DD3FC', 0.85)],
        [1, 'rgba(226, 232, 240, 0)'],
      ],
      '#FFFFFF'
    );
    ctx.fillStyle = bandGrad;
    ctx.fillRect(-12, -40, 24, 80);

    // Crisp metallic razor edge line
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(0, -44);
    ctx.lineTo(0, 44);
    ctx.stroke();
    ctx.restore();

    // Sweeping specular gleam star
    drawFourPointSparkle(ctx, tx + sweepOffset * 0.7, ty - 10, 15 * sAlpha, p * 4, '#FFFFFF', sAlpha);
  }

  // Phase 2 & 3 (0.26..1.0): Sharp silver prism shatter sparks + blinding metallic glints!
  if (p >= 0.26) {
    const ip = clamp01((p - 0.26) / 0.74);
    const iFade = 1 - ip;

    drawGlowBloom(ctx, tx, ty, 36 * (0.7 + ip * 0.35), '#FFFFFF', '#E0F2FE', steelMain, iFade * 0.9);
    drawShockRing(ctx, tx, ty, 10 + easeOutCubic(ip) * 40, 10 + easeOutCubic(ip) * 34, -0.4, '#FFFFFF', 2.4, iFade * 0.92);
    drawShockRing(ctx, tx, ty, 6 + easeOutCubic(ip) * 28, 6 + easeOutCubic(ip) * 24, 0.4, '#7DD3FC', 1.8, iFade * 0.85);

    // Sharp faceted chrome-silver prism shards shattering radially
    const shardCount = count(12);
    for (let i = 0; i < shardCount; i++) {
      const a = (i / shardCount) * Math.PI * 2 + 0.25;
      const spd = 24 + hash01(3201 + i * 19) * 30;
      const dist = easeOutCubic(ip) * spd;
      const sx = tx + Math.cos(a) * dist;
      const sy = ty + Math.sin(a) * dist * 0.82;
      const rot = a + ip * 4.5 * (i % 2 === 0 ? 1 : -1);

      ctx.save();
      ctx.globalAlpha = clamp01(iFade * 0.95);
      drawCrystalShard(ctx, sx, sy, 10 + (i % 3) * 3, 4.5, rot, steelLight, steelMain, steelDark);
      ctx.restore();
    }

    // Blinding 4-point chrome lens glints
    for (let g = 0; g < 5; g++) {
      const ga = (g / 5) * Math.PI * 2 + 0.6;
      const gr = 12 + ip * 26;
      drawFourPointSparkle(ctx, tx + Math.cos(ga) * gr, ty + Math.sin(ga) * gr * 0.7, 7.5 * iFade, ip * 3, '#FFFFFF', iFade);
    }

    // Central sharp impact cross
    drawFourPointSparkle(ctx, tx, ty, 26 * (1 - ip * 0.45), 0, '#FFFFFF', iFade);
    void fade;
  }
}

// ============================================================================
// EXHAUSTIVE 29-STYLE DISPATCH TABLE & PUBLIC ENTRYPOINT
// ============================================================================

const OFFENSIVE_STYLE_RENDERERS: Record<OffensiveVfxStyle, StyleRenderer> = {
  flame_stream: renderFlameStream,
  fire_blast_kanji: renderFireBlastKanji,
  water_jet: renderWaterJet,
  surf_wave: renderSurfWave,
  bubble_stream: renderBubbleStream,
  electric_bolt: renderElectricBolt,
  energy_beam: renderEnergyBeam,
  ice_blizzard: renderIceBlizzard,
  leaf_barrage: renderLeafBarrage,
  orb_projectile: renderOrbProjectile,
  wave_pulse: renderWavePulse,
  wind_cyclone: renderWindCyclone,
  tackle_rush: renderTackleRush,
  quick_dash: renderQuickDash,
  claw_slash: renderClawSlash,
  fang_bite: renderFangBite,
  punch_barrage: renderPunchBarrage,
  kick_strike: renderKickStrike,
  whip_tail: renderWhipTail,
  wing_dive: renderWingDive,
  spin_impact: renderSpinImpact,
  earth_quake: renderEarthQuake,
  rock_barrage: renderRockBarrage,
  meteor_rain: renderMeteorRain,
  poison_sludge: renderPoisonSludge,
  ghost_shadow: renderGhostShadow,
  fairy_moonlight: renderFairyMoonlight,
  bug_swarm: renderBugSwarm,
  steel_flash: renderSteelFlash,
};

/**
 * Renders canonical Pokémon HD-2D offensive move VFX for all 29 `OffensiveVfxStyle` archetypes
 * in virtual 480x270 battle coordinates (automatically 2x HD scaled by `PixelBattleRenderer`).
 * Fully defensive against minimal unit-test Canvas 2D mocks and zero-distance fallback calls.
 */
export function drawCanonicalOffensiveVfx(rc: VfxRenderContext): void {
  const { ctx, spec, moveType, actorX, actorY, targetX, targetY, progress, timeMs, lowPowerMode } = rc;
  const pal = TYPE_PALETTE[moveType] ?? TYPE_PALETTE.normal;
  const p = clamp01(progress);
  const fade = p > 0.78 ? clamp01((1 - p) / 0.22) : 1;

  const dx = targetX - actorX;
  const dy = targetY - actorY;
  const dist = Math.hypot(dx, dy);
  const ux = dist > 1 ? dx / dist : 0.91;
  const uy = dist > 1 ? dy / dist : -0.41;
  const nx = -uy;
  const ny = ux;
  const angle = Math.atan2(uy, ux);
  const dirSign = ux >= 0 ? 1 : -1;
  const lowPower = Boolean(lowPowerMode);

  const state: DrawState = {
    ctx,
    rc,
    p,
    fade,
    ax: dist > 1 ? actorX : targetX - ux * 160,
    ay: dist > 1 ? actorY : targetY - uy * 160,
    tx: targetX,
    ty: targetY,
    dx,
    dy,
    dist: dist > 1 ? dist : 160,
    ux,
    uy,
    nx,
    ny,
    angle,
    dirSign,
    primary: spec.primaryColor || pal.main,
    secondary: spec.secondaryColor || pal.dark,
    accent: spec.accentColor || pal.light,
    variant: (spec.variant ?? '').toLowerCase(),
    timeMs,
    lowPower,
    count: (n: number) => (lowPower ? Math.max(3, Math.ceil(n * 0.55)) : n),
  };

  ctx.save();
  safeSetLineDash(ctx, []);
  try {
    const renderer =
      OFFENSIVE_STYLE_RENDERERS[spec.style as OffensiveVfxStyle] ?? OFFENSIVE_STYLE_RENDERERS.tackle_rush;
    renderer(state);
  } finally {
    ctx.restore();
  }
}
