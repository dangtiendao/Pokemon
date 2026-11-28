import { setPixelCrisp } from './palette';
import type { LightSource, TimePeriod, WeatherType, WorldClockState } from './types';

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
    tintColor: 'rgba(255, 253, 240, 0.02)',
    horizonTint: 'rgba(186, 230, 253, 0.05)',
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
    tintColor: 'rgba(15, 24, 68, 0.28)',
    horizonTint: 'rgba(8, 14, 46, 0.34)',
    darknessAlpha: 0.28,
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
      skyGrad.addColorStop(0, 'rgba(9, 15, 48, 0.36)');
      skyGrad.addColorStop(0.45, 'rgba(16, 26, 72, 0.25)');
      skyGrad.addColorStop(1, 'rgba(10, 18, 52, 0.30)');
    } else if (lighting.period === 'DUSK_18_20') {
      skyGrad.addColorStop(0, 'rgba(128, 52, 138, 0.22)');
      skyGrad.addColorStop(0.5, 'rgba(234, 112, 66, 0.16)');
      skyGrad.addColorStop(1, 'rgba(42, 24, 68, 0.14)');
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
        ? 0.24
        : lighting.period === 'DUSK_18_20'
          ? 0.16
          : 0.08;
    vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
    vig.addColorStop(1, `rgba(6, 10, 26, ${edgeAlpha})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);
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
  drawWeatherParticles(ctx, w, h, clock.weather, clock.period, count, timeMs);
}

function drawWeatherParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  weather: WeatherType,
  period: TimePeriod,
  count: number,
  timeMs: number
): void {
  ctx.save();
  const tSec = timeMs * 0.001;

  switch (weather) {
    case 'rain': {
      ctx.fillStyle = 'rgba(22, 48, 92, 0.14)';
      ctx.fillRect(0, 0, w, h);

      ctx.lineCap = 'round';
      for (let i = 0; i < count; i++) {
        const seedX = (i * 73 + 19) % 997;
        const seedY = (i * 151 + 41) % 991;
        const speed = 185 + (i % 4) * 32;
        const px = (((seedX * 1.7 - tSec * speed * 0.28) % (w + 32) + w + 32) % (w + 32)) - 16;
        const py = (((seedY * 1.3 + tSec * speed) % (h + 24) + h + 24) % (h + 24)) - 12;

        ctx.strokeStyle = i % 3 === 0 ? 'rgba(224, 242, 254, 0.65)' : 'rgba(147, 197, 253, 0.48)';
        ctx.lineWidth = i % 4 === 0 ? 1.1 : 0.75;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px - 2.2, py + 7.5);
        ctx.stroke();

        // Expanding elliptical ground splash ripple
        if (i % 6 === 0) {
          const splashPhase = (tSec * 2.2 + i * 0.37) % 1;
          const rx = 1.5 + splashPhase * 4.5;
          const ry = rx * 0.45;
          const sx = (i * 89) % w;
          const sy = (i * 61) % h;
          ctx.strokeStyle = `rgba(224, 242, 254, ${(1 - splashPhase) * 0.42})`;
          ctx.lineWidth = 0.7;
          ctx.beginPath();
          ctx.ellipse(sx, sy, rx, ry, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }
      break;
    }

    case 'sun': {
      // Warm sunlit glow + smooth diagonal volumetric god-rays
      ctx.fillStyle = 'rgba(255, 224, 130, 0.09)';
      ctx.fillRect(0, 0, w, h);

      if (typeof ctx.createLinearGradient === 'function') {
        const beamShift = Math.sin(tSec * 0.55) * 10;
        for (let b = 0; b < 3; b++) {
          const bx = w * (0.2 + b * 0.32) + beamShift;
          const grad = ctx.createLinearGradient(bx, 0, bx - h * 0.35, h);
          grad.addColorStop(0, 'rgba(255, 250, 205, 0.14)');
          grad.addColorStop(0.65, 'rgba(254, 240, 138, 0.05)');
          grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.moveTo(bx, 0);
          ctx.lineTo(bx + 34, 0);
          ctx.lineTo(bx + 34 - h * 0.38, h);
          ctx.lineTo(bx - h * 0.38, h);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Shimmering warm dust motes
      for (let i = 0; i < count; i++) {
        const mx = ((i * 97 + tSec * (8 + (i % 3) * 4)) % w + w) % w;
        const my = ((i * 61 + Math.sin(tSec * 1.6 + i) * 12) % h + h) % h;
        const alpha = 0.35 + 0.35 * Math.sin(tSec * 2.5 + i);
        ctx.fillStyle = `rgba(254, 249, 195, ${alpha})`;
        ctx.beginPath();
        ctx.arc(mx, my, i % 3 === 0 ? 1.6 : 1.0, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'sandstorm': {
      ctx.fillStyle = 'rgba(194, 140, 68, 0.18)';
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < count; i++) {
        const speed = 155 + (i % 5) * 28;
        const sx = ((i * 89 + tSec * speed) % (w + 16) + w + 16) % (w + 16) - 8;
        const sy = ((i * 53 + Math.sin(tSec * 3.2 + i) * 9 + tSec * 22) % h + h) % h;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(253, 230, 138, 0.72)' : 'rgba(217, 119, 6, 0.55)';
        ctx.fillRect(sx, sy, (i % 3) + 1.5, 1);
      }
      break;
    }

    case 'snow': {
      ctx.fillStyle = 'rgba(219, 234, 254, 0.10)';
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < count; i++) {
        const speedY = 22 + (i % 4) * 10;
        const swayX = Math.sin(tSec * 1.5 + i * 0.7) * 12;
        const sx = (((i * 67) % w) + swayX + w) % w;
        const sy = ((i * 43 + tSec * speedY) % h + h) % h;
        const r = i % 4 === 0 ? 1.5 : 0.9;
        ctx.fillStyle = i % 3 === 0 ? 'rgba(255, 255, 255, 0.9)' : 'rgba(224, 242, 254, 0.72)';
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'heavy_fog': {
      ctx.fillStyle = 'rgba(203, 213, 225, 0.11)';
      ctx.fillRect(0, 0, w, h);

      const mistBands = Math.min(count, 10);
      for (let i = 0; i < mistBands; i++) {
        const speed = 8 + (i % 4) * 4;
        const r = 48 + (i % 4) * 18;
        const cx = ((i * 113 + tSec * speed) % (w + r * 2)) - r;
        const cy = (i * 53 + 24) % h;
        if (typeof ctx.createRadialGradient === 'function') {
          const grad = ctx.createRadialGradient(cx, cy, 4, cx, cy, r);
          const rgb = i % 2 === 0 ? '226, 232, 240' : '196, 181, 253';
          grad.addColorStop(0, `rgba(${rgb}, 0.11)`);
          grad.addColorStop(0.6, `rgba(${rgb}, 0.04)`);
          grad.addColorStop(1, `rgba(${rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.fill();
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
      } else if (period === 'DAY_10_18' || period === 'MORNING_06_10') {
        // Gentle floating sunlit petals / breeze motes
        const motes = Math.min(count, 8);
        for (let i = 0; i < motes; i++) {
          const mx = ((i * 107 + tSec * (11 + (i % 3) * 4)) % w + w) % w;
          const my = ((i * 67 + Math.sin(tSec * 1.4 + i) * 12 + tSec * 4) % h + h) % h;
          ctx.fillStyle = i % 2 === 0 ? 'rgba(255, 255, 255, 0.5)' : 'rgba(253, 224, 71, 0.45)';
          ctx.beginPath();
          ctx.arc(mx, my, 1.1, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
  }

  ctx.restore();
}
