import type { TimePeriod, WeatherType } from '@pokemon/game-data';
import type { WorldClockState } from './protocol';

/**
 * SSOT-3 World Clock constants (12x accelerated cycle):
 * - 1 game day = 2 real hours = 7,200,000 ms
 * - 1 game hour = 5 real minutes = 300,000 ms
 * - 1 game minute = 5 real seconds = 5,000 ms
 */
export const GAME_DAY_MS = 2 * 60 * 60 * 1000;
export const GAME_HOUR_MS = 5 * 60 * 1000;
export const GAME_MINUTE_MS = 5 * 1000;

/**
 * Deterministic cyclic weather rotation (4 game hours = 20 real minutes per slot),
 * cycling cleanly through all 6 SSOT weather states.
 */
export const WORLD_WEATHER_CYCLE: readonly WeatherType[] = [
  'clear',
  'sun',
  'rain',
  'sandstorm',
  'snow',
  'heavy_fog',
] as const;

export const WEATHER_SLOT_MS = 4 * GAME_HOUR_MS; // 20 real minutes

/** Maps game hour (0..23) to SSOT-3 TimePeriod. */
export function getTimePeriodFromHour(gameHour: number): TimePeriod {
  const hour = ((Math.floor(gameHour) % 24) + 24) % 24;
  if (hour >= 6 && hour < 10) return 'MORNING_06_10';
  if (hour >= 10 && hour < 18) return 'DAY_10_18';
  if (hour >= 18 && hour < 20) return 'DUSK_18_20';
  return 'NIGHT_20_06';
}

/**
 * Computes the deterministic 12x World Clock state for a given wall-clock timestamp.
 *
 * Time periods (SSOT-3):
 * - MORNING_06_10: 06:00-09:59 (20 real min)
 * - DAY_10_18:     10:00-17:59 (40 real min)
 * - DUSK_18_20:    18:00-19:59 (10 real min)
 * - NIGHT_20_06:   20:00-05:59 (50 real min)
 */
export function getWorldClock(
  nowMs: number = Date.now(),
  weatherOverride?: WeatherType,
  activeWorldEvent: string | null = null,
): WorldClockState {
  const msInDay = ((nowMs % GAME_DAY_MS) + GAME_DAY_MS) % GAME_DAY_MS;
  const totalGameMinutes = Math.floor(msInDay / GAME_MINUTE_MS);
  const game_hour = Math.floor(totalGameMinutes / 60) % 24;
  const game_minute = totalGameMinutes % 60;
  const period = getTimePeriodFromHour(game_hour);

  const weatherIndex =
    (((Math.floor(nowMs / WEATHER_SLOT_MS) % WORLD_WEATHER_CYCLE.length) +
      WORLD_WEATHER_CYCLE.length) %
      WORLD_WEATHER_CYCLE.length);
  const weather: WeatherType = weatherOverride ?? WORLD_WEATHER_CYCLE[weatherIndex]!;

  return {
    game_hour,
    game_minute,
    period,
    weather,
    active_world_event: activeWorldEvent,
    server_time_ms: nowMs,
  };
}

/**
 * SSOT-3 Espeon evolution window: 06:00-17:59 (MORNING_06_10 & DAY_10_18).
 */
export function isEspeonWindow(
  clock: Pick<WorldClockState, 'game_hour' | 'period'>,
): boolean {
  return clock.game_hour >= 6 && clock.game_hour < 18;
}

/**
 * SSOT-3 Umbreon evolution window: 20:00-05:59 (NIGHT_20_06),
 * also active during World Event WE-06 (Spectral Eclipse).
 */
export function isUmbreonWindow(
  clock: Pick<WorldClockState, 'game_hour' | 'period'> & { active_world_event?: string | null },
): boolean {
  if (clock.active_world_event === 'WE-06') return true;
  return clock.game_hour >= 20 || clock.game_hour < 6;
}
