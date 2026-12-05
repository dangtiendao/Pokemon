import { getRegionalPalette } from './mapArchetypes';
import { setPixelCrisp } from './palette';
import type { LightSource, MapZoneDef, TimePeriod, WeatherType, WorldClockState } from './types';

export interface TimeLightingConfig {
  period: TimePeriod;
  /** Primary screen color grading tint RGBA. */
  tintColor: string;
  /** Smooth upper-sky atmospheric horizon tint RGBA (used in vertical gradient). */
  horizonTint: string;
  /** Darkness overlay alpha (0 = full daylight, 0.30 = moonlight night). */
  darknessAlpha: number;
  /** Multiplier (0..1) for warm streetlamp & window glow halos. */
  lampIntensity: number;
}

export interface LightingWeatherOptions {
  /** World-space light sources (streetlamps, windows, lava). */
  lightSources?: ReadonlyArray<LightSource>;
  /** Camera top-left X in virtual pixels (to project lightSources to screen). */
  cameraX?: number;
  /** Camera top-left Y in virtual pixels (to project lightSources to screen). */
  cameraY?: number;
  /** World tile size (default 16). */
  tileSize?: number;
  /** Current map biome for canopy dappled light & atmosphere. */
  biome?: MapZoneDef['biome'];
  /** Current map region for subtle seasonal mote colors. */
  region?: MapZoneDef['region'];
}

export function getDirectionalShadowOffset(period: TimePeriod): { dx: number; dy: number; alpha: number } {
  switch (period) {
    case 'MORNING_06_10':
      return { dx: -2.8, dy: 1.2, alpha: 0.24 };
    case 'DAY_10_18':
      return { dx: 0.8, dy: 1.8, alpha: 0.22 };
    case 'DUSK_18_20':
      return { dx: 3.2, dy: 1.4, alpha: 0.26 };
    case 'NIGHT_20_06':
      return { dx: 0, dy: 1.0, alpha: 0.14 };
  }
}

/**
 * Canonical 4-period Day/Night Color Grading palette synchronized with SSOT-3:
 *   MORNING_06_10 (06:00-09:59)
 *   DAY_10_18     (10:00-17:59)
 *   DUSK_18_20    (18:00-19:59)
 *   NIGHT_20_06   (20:00-05:59)
 */
export const TIME_LIGHTING_PRESETS: Record<TimePeriod, TimeLightingConfig> = {
  MORNING_06_10: {
    period: 'MORNING_06_10',
    tintColor: 'rgba(255, 214, 150, 0.10)',
    horizonTint: 'rgba(255, 196, 128, 0.16)',
    darknessAlpha: 0.03,
    lampIntensity: 0.18,
  },
  DAY_10_18: {
    period: 'DAY_10_18',
    tintColor: 'rgba(255, 244, 212, 0.05)',
    horizonTint: 'rgba(254, 232, 182, 0.08)',
    darknessAlpha: 0,
    lampIntensity: 0,
  },
  DUSK_18_20: {
    period: 'DUSK_18_20',
    tintColor: 'rgba(228, 108, 68, 0.18)',
    horizonTint: 'rgba(134, 58, 146, 0.22)',
    darknessAlpha: 0.15,
    lampIntensity: 0.72,
  },
  NIGHT_20_06: {
    period: 'NIGHT_20_06',
    tintColor: 'rgba(15, 24, 68, 0.16)',
    horizonTint: 'rgba(8, 14, 46, 0.22)',
    darknessAlpha: 0.16,
    lampIntensity: 1.0,
  },
};

const BASE_WEATHER_PARTICLE_COUNTS: Record<WeatherType, number> = {
  clear: 12,
  rain: 80,
  sun: 28,
  sandstorm: 72,
  snow: 64,
  heavy_fog: 16,
};

/** Get the exact lighting preset for a SSOT-3 TimePeriod. */
export function getTimeLightingConfig(period: TimePeriod): TimeLightingConfig {
  return TIME_LIGHTING_PRESETS[period] ?? TIME_LIGHTING_PRESETS.DAY_10_18;
}

/**
 * Compute crisp weather particle count, automatically reducing
 * density by 50% when `lowPowerMode === true` (Mobile Battery Saver).
 */
export function getWeatherParticleCount(weather: WeatherType, lowPowerMode: boolean): number {
  const base = BASE_WEATHER_PARTICLE_COUNTS[weather] ?? 0;
  return lowPowerMode ? Math.max(1, Math.ceil(base * 0.5)) : base;
}

/**
 * Render smooth HD-2D 4-period Day/Night atmospheric gradient, soft edge vignette,
 * warm glowing streetlamp/window bloom halos, and animated weather particles.
 */
export function drawLightingAndWeather(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  clock: Pick<WorldClockState, 'period' | 'weather'>,
  timeMs: number,
  lowPowerMode = false,
  options?: LightingWeatherOptions
): void {
  setPixelCrisp(ctx);
  const w = Math.max(1, Math.round(width));
  const h = Math.max(1, Math.round(height));
  const lighting = getTimeLightingConfig(clock.period);

  ctx.save();

  // 1. Smooth vertical Day/Night atmospheric grading (ZERO hard horizontal bands!)
  if (typeof ctx.createLinearGradient === 'function') {
    const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
    if (lighting.period === 'NIGHT_20_06') {
      skyGrad.addColorStop(0, 'rgba(9, 15, 48, 0.22)');
      skyGrad.addColorStop(0.45, 'rgba(16, 26, 72, 0.13)');
      skyGrad.addColorStop(1, 'rgba(10, 18, 52, 0.18)');
    } else if (lighting.period === 'DUSK_18_20') {
      skyGrad.addColorStop(0, 'rgba(128, 52, 138, 0.18)');
      skyGrad.addColorStop(0.5, 'rgba(234, 112, 66, 0.12)');
      skyGrad.addColorStop(1, 'rgba(42, 24, 68, 0.10)');
    } else if (lighting.period === 'MORNING_06_10') {
      skyGrad.addColorStop(0, 'rgba(255, 206, 132, 0.16)');
      skyGrad.addColorStop(0.55, 'rgba(255, 232, 178, 0.07)');
      skyGrad.addColorStop(1, 'rgba(255, 245, 220, 0.02)');
    } else {
      skyGrad.addColorStop(0, 'rgba(186, 230, 253, 0.05)');
      skyGrad.addColorStop(0.5, 'rgba(255, 255, 245, 0.01)');
      skyGrad.addColorStop(1, 'rgba(255, 248, 220, 0.03)');
    }
    ctx.fillStyle = skyGrad;
    ctx.fillRect(0, 0, w, h);
  } else {
    ctx.fillStyle = lighting.tintColor;
    ctx.fillRect(0, 0, w, h);
  }

  // Subtle HD-2D cinematic vignette (keeps center warm & bright, frames screen edges softly)
  if (typeof ctx.createRadialGradient === 'function') {
    const cx = w * 0.5;
    const cy = h * 0.5;
    const outerR = Math.hypot(cx, cy);
    const vig = ctx.createRadialGradient(cx, cy, outerR * 0.45, cx, cy, outerR);
    const edgeAlpha =
      lighting.period === 'NIGHT_20_06'
        ? 0.12
        : lighting.period === 'DUSK_18_20'
          ? 0.10
          : 0.06;
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, `rgba(6, 10, 26, ${edgeAlpha})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
  }

  // 1.5 Forest Canopy Dappled Sunlight (outdoor daytime)
  const biome = options?.biome;
  const isOutdoor = biome !== 'cave' && biome !== 'indoor' && biome !== 'league';
  if (isOutdoor && clock.period !== 'NIGHT_20_06' && clock.weather !== 'rain' && typeof ctx.createRadialGradient === 'function') {
    const tSec = timeMs * 0.001;
    const camX = options?.cameraX ?? 0;
    const camY = options?.cameraY ?? 0;
    if (biome === 'forest' || biome === 'swamp') {
      const spotCount = lowPowerMode ? 3 : 6;
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < spotCount; i++) {
        const wx = ((i * 89 + 34) % (w + 48)) - (camX * 0.25) % 48;
        const wy = ((i * 61 + 28) % (h + 36)) - (camY * 0.25) % 36;
        const px = ((wx + Math.sin(tSec * 0.7 + i) * 6) % w + w) % w;
        const py = ((wy + Math.cos(tSec * 0.5 + i) * 4) % h + h) % h;
        const r = 18 + (i % 3) * 8;
        const g = ctx.createRadialGradient(px, py, 1, px, py, r);
        g.addColorStop(0, 'rgba(254, 249, 195, 0.09)');
        g.addColorStop(1, 'rgba(254, 249, 195, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  // 2. Warm additive streetlamp & window bloom pools at Dusk / Night / Morning
  if (lighting.lampIntensity > 0 && typeof ctx.createRadialGradient === 'function') {
    const camX = options?.cameraX ?? 0;
    const camY = options?.cameraY ?? 0;
    const tileSize = options?.tileSize ?? 16;
    const sources = options?.lightSources ?? [];

    ctx.globalCompositeOperation = 'lighter';
    const flicker = 0.93 + 0.07 * Math.sin(timeMs * 0.0055);

    for (const src of sources) {
      const sx = src.x * tileSize - camX;
      const sy = src.y * tileSize - camY;
      const r = Math.max(18, src.radius * 1.15);
      if (sx + r < 0 || sy + r < 0 || sx - r > w || sy - r > h) continue;

      const baseAlpha = 0.16 * lighting.lampIntensity * (src.intensity ?? 1) * flicker;
      const grad = ctx.createRadialGradient(sx, sy, 1, sx, sy, r);
      grad.addColorStop(0, '#FFF7CC');
      grad.addColorStop(0.28, src.color);
      grad.addColorStop(1, 'rgba(255, 200, 100, 0)');
      ctx.fillStyle = grad;
      ctx.globalAlpha = Math.min(0.45, baseAlpha);
      ctx.beginPath();
      ctx.arc(sx, sy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();

  // 3. Atmospheric weather effects
  const count = getWeatherParticleCount(clock.weather, lowPowerMode);
  const regAccent = options?.region ? getRegionalPalette(options.region).foliageAccentHex : null;
  drawWeatherParticles(ctx, w, h, clock.weather, clock.period, count, timeMs, regAccent);
}

function drawWeatherParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  weather: WeatherType,
  period: TimePeriod,
  count: number,
  timeMs: number,
  regAccent: string | null = null
): void {
  ctx.save();
  const tSec = timeMs * 0.001;

  switch (weather) {
    case 'rain': {
      // Cool atmospheric overcast tint + occasional subtle distant storm shimmer
      ctx.fillStyle = 'rgba(18, 40, 82, 0.15)';
      ctx.fillRect(0, 0, w, h);
      const flashPulse = Math.sin(tSec * 1.15) * Math.sin(tSec * 7.3);
      if (flashPulse > 0.94) {
        ctx.fillStyle = `rgba(224, 242, 254, ${((flashPulse - 0.94) * 1.35).toFixed(3)})`;
        ctx.fillRect(0, 0, w, h);
      }

      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const isForeground = i % 3 === 0;
        const seedX = (i * 73 + 19) % 997;
        const seedY = (i * 151 + 41) % 991;
        const speed = (isForeground ? 225 : 155) + (i % 4) * 24;
        const px = (((seedX * 1.7 - tSec * speed * 0.26) % (w + 32) + w + 32) % (w + 32)) - 16;
        const py = (((seedY * 1.3 + tSec * speed) % (h + 24) + h + 24) % (h + 24)) - 12;
        const len = isForeground ? 9.5 : 6.0;

        ctx.strokeStyle = isForeground ? 'rgba(224, 242, 254, 0.62)' : 'rgba(147, 197, 253, 0.36)';
        ctx.lineWidth = isForeground ? 1.05 : 0.7;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - len * 0.28, py + len);
        ctx.stroke();

        // Double-ring elliptical ground splash ripple
        if (i % 6 === 0) {
          const splashPhase = (tSec * 2.2 + i * 0.37) % 1;
          const rx = 1.4 + splashPhase * 4.8;
          const ry = rx * 0.42;
          const sx = (i * 89 + 13) % w;
          const sy = (i * 61 + 19) % h;
          ctx.strokeStyle = `rgba(224, 242, 254, ${((1 - splashPhase) * 0.44).toFixed(3)})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
          if (splashPhase > 0.25) {
            ctx.strokeStyle = `rgba(186, 230, 253, ${((1 - splashPhase) * 0.24).toFixed(3)})`;
            ctx.beginPath();
            ctx.ellipse(sx, sy, rx * 0.55, ry * 0.55, 0, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }
      break;
    }

    case 'sun': {
      // Warm sunlit glow + 4 smooth diagonal volumetric god-rays + golden bokeh motes
      ctx.fillStyle = 'rgba(255, 222, 128, 0.08)';
      ctx.fillRect(0, 0, w, h);

      if (typeof ctx.createLinearGradient === 'function') {
        const beamShift = Math.sin(tSec * 0.5) * 12;
        for (let b = 0; b < 4; b++) {
          const bx = w * (0.14 + b * 0.25) + beamShift;
          const bw = 26 + (b % 2) * 14;
          const grad = ctx.createLinearGradient(bx, 0, bx - h * 0.38, h);
          grad.addColorStop(0, 'rgba(255, 251, 214, 0.15)');
          grad.addColorStop(0.55, 'rgba(254, 240, 138, 0.055)');
          grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx + bw, 0);
          ctx.lineTo(bx + bw - h * 0.38, h);
          ctx.lineTo(bx - h * 0.38, h);
          ctx.closePath();
          ctx.fill();
        }
      }

      for (let i = 0; i < count; i++) {
        const mx = ((i * 97 + tSec * (8 + (i % 3) * 4)) % w + w) % w;
        const my = ((i * 61 + Math.sin(tSec * 1.5 + i) * 12) % h + h) % h;
        const alpha = 0.3 + 0.38 * Math.sin(tSec * 2.4 + i);
        const r = i % 4 === 0 ? 2.4 : i % 2 === 0 ? 1.5 : 1.0;
        if (i % 4 === 0 && typeof ctx.createRadialGradient === 'function') {
          const g = ctx.createRadialGradient(mx, my, 0.2, mx, my, r * 1.8);
          g.addColorStop(0, `rgba(255, 251, 235, ${alpha})`);
          g.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(mx, my, r * 1.8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(254, 249, 195, ${alpha})`;
          ctx.beginPath();
          ctx.arc(mx, my, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'sandstorm': {
      // Warm desert haze + sweeping directional wind streaks + swirling sand grains
      ctx.fillStyle = 'rgba(186, 132, 62, 0.16)';
      ctx.fillRect(0, 0, w, h);

      if (typeof ctx.createLinearGradient === 'function') {
        const streakCount = Math.max(4, Math.floor(count / 12));
        for (let s = 0; s < streakCount; s++) {
          const speed = 130 + (s % 3) * 35;
          const sy = (s * 43 + 17 + Math.sin(tSec * 1.8 + s) * 8) % h;
          const sx = (((s * 149 + tSec * speed) % (w + 90)) + w + 90) % (w + 90) - 90;
          const len = 48 + (s % 3) * 20;
          const grad = ctx.createLinearGradient(sx, sy, sx + len, sy + 5);
          grad.addColorStop(0, 'rgba(253, 230, 138, 0)');
          grad.addColorStop(0.5, 'rgba(253, 230, 138, 0.16)');
          grad.addColorStop(1, 'rgba(253, 230, 138, 0)');
          ctx.strokeStyle = grad;
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.lineTo(sx + len, sy + 5);
          ctx.stroke();
        }
      }

      for (let i = 0; i < count; i++) {
        const speed = 160 + (i % 5) * 28;
        const sx = ((i * 89 + tSec * speed) % (w + 16) + w + 16) % (w + 16) - 8;
        const sy = ((i * 53 + Math.sin(tSec * 3.1 + i) * 9 + tSec * 20) % h + h) % h;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(254, 243, 199, 0.68)' : 'rgba(217, 119, 6, 0.52)';
        ctx.beginPath();
        ctx.ellipse(sx, sy, i % 4 === 0 ? 2.0 : 1.2, 0.75, 0.12, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'snow': {
      ctx.fillStyle = 'rgba(219, 234, 254, 0.09)';
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < count; i++) {
        const tier = i % 3;
        const speedY = tier === 0 ? 34 : tier === 1 ? 24 : 16;
        const swayX = Math.sin(tSec * (1.2 + tier * 0.3) + i * 0.7) * (10 + tier * 3);
        const sx = (((i * 67) % w) + swayX + w) % w;
        const sy = ((i * 43 + tSec * speedY) % h + h) % h;
        const r = tier === 0 ? 1.8 : tier === 1 ? 1.2 : 0.8;

        if (tier === 0 && typeof ctx.createRadialGradient === 'function') {
          const fg = ctx.createRadialGradient(sx, sy, 0.2, sx, sy, r * 2.1);
          fg.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
          fg.addColorStop(0.55, 'rgba(224, 242, 254, 0.45)');
          fg.addColorStop(1, 'rgba(224, 242, 254, 0)');
          ctx.fillStyle = fg;
          ctx.beginPath();
          ctx.arc(sx, sy, r * 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = tier === 1 ? 'rgba(255, 255, 255, 0.82)' : 'rgba(224, 242, 254, 0.60)';
          ctx.beginPath();
          ctx.arc(sx, sy, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }

    case 'heavy_fog': {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.10)';
      ctx.fillRect(0, 0, w, h);

      // Smooth layered parallax drifting mist bands (soft overlapping gradients)
      const mistBands = Math.min(count, 10);
      for (let i = 0; i < mistBands; i++) {
        const dir = i % 2 === 0 ? 1 : -1;
        const speed = (6 + (i % 4) * 3.5) * dir;
        const rx = 68 + (i % 4) * 22;
        const ry = 28 + (i % 3) * 10;
        const cx = (((i * 113 + tSec * speed) % (w + rx * 2)) + w + rx * 2) % (w + rx * 2) - rx;
        const cy = (i * 53 + 22 + Math.sin(tSec * 0.4 + i) * 6) % h;
        if (typeof ctx.createRadialGradient === 'function') {
          ctx.save();
          ctx.translate(cx, cy);
          ctx.scale(1, ry / rx);
          const grad = ctx.createRadialGradient(0, 0, 4, 0, 0, rx);
          const rgb = i % 2 === 0 ? '226, 232, 240' : '203, 213, 225';
          grad.addColorStop(0, `rgba(${rgb}, 0.11)`);
          grad.addColorStop(0.55, `rgba(${rgb}, 0.045)`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, rx, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }
      break;
    }

    case 'clear':
    default: {
      if (period === 'NIGHT_20_06') {
        // Soft glowing golden bokeh fireflies
        for (let i = 0; i < count; i++) {
          const fx = ((i * 83 + Math.sin(tSec * 0.9 + i) * 18) % w + w) % w;
          const fy = ((i * 59 + Math.cos(tSec * 0.7 + i) * 14) % h + h) % h;
          const glow = 0.5 + 0.5 * Math.sin(tSec * 2.8 + i * 1.7);
          if (glow < 0.2) continue;
          if (typeof ctx.createRadialGradient === 'function') {
            const g = ctx.createRadialGradient(fx, fy, 0.3, fx, fy, 5.5);
            g.addColorStop(0, `rgba(254, 249, 195, ${glow * 0.9})`);
            g.addColorStop(0.45, `rgba(250, 204, 21, ${glow * 0.45})`);
            g.addColorStop(1, 'rgba(250, 204, 21, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(fx, fy, 5.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillStyle = '#FEF08A';
            ctx.fillRect(fx, fy, 2, 2);
          }
        }
      } else if (period === 'DAY_10_18' || period === 'MORNING_06_10' || period === 'DUSK_18_20') {
        // Gentle floating sunlit petals / drifting breeze leaves (50% fewer in battery saver)
        const motes = Math.min(count, 10);
        for (let i = 0; i < motes; i++) {
          const mx = ((i * 107 + tSec * (12 + (i % 3) * 4)) % w + w) % w;
          const my = ((i * 67 + Math.sin(tSec * 1.4 + i) * 12 + tSec * 5) % h + h) % h;
          if (i % 3 === 0) {
            ctx.save();
            ctx.translate(mx, my);
            ctx.rotate(tSec * 1.6 + i);
            ctx.fillStyle = period === 'DUSK_18_20' ? 'rgba(251, 146, 60, 0.58)' : regAccent ?? 'rgba(134, 239, 172, 0.55)';
            ctx.fillRect(-1, -1, 3, 2);
            ctx.restore();
          } else {
            ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.5)' : 'rgba(253, 224, 71, 0.45)';
            ctx.beginPath();
            ctx.arc(mx, my, 1.1, 0, Math.PI * 2);
            ctx.fill();
          }
        }
      }
      break;
    }
  }

  ctx.restore();
}
