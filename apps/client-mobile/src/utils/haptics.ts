/**
 * Safe Mobile Haptics wrapper around the Vibration API (`navigator.vibrate`)
 * with user-toggleable persistence in `localStorage`.
 *
 * Patterns aligned with Mobile HD-Pixel UX Spec:
 * - Button / D-Pad / UI tap: `[15]`
 * - Catch / Critical / Super Effective / Shiny / Shield Break: `[30, 40, 60]`
 */

const STORAGE_HAPTICS_KEY = 'pokemon_mmo_haptics_enabled';

const listeners = new Set<(enabled: boolean) => void>();

function readInitialEnabled(): boolean {
  try {
    if (typeof localStorage === 'undefined') return true;
    const raw = localStorage.getItem(STORAGE_HAPTICS_KEY);
    if (raw === null) return true;
    return raw !== '0';
  } catch {
    return true;
  }
}

let hapticsEnabled: boolean = readInitialEnabled();

function persistEnabled(enabled: boolean): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(STORAGE_HAPTICS_KEY, enabled ? '1' : '0');
    }
  } catch {
    // Ignore private mode / quota errors
  }
}

export function isHapticsSupported(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export function isHapticsEnabled(): boolean {
  return hapticsEnabled;
}

export function setHapticsEnabled(enabled: boolean): void {
  hapticsEnabled = enabled;
  persistEnabled(enabled);
  for (const listener of listeners) {
    try {
      listener(hapticsEnabled);
    } catch {
      // Ignore subscriber errors
    }
  }
}

export function toggleHaptics(): boolean {
  const next = !hapticsEnabled;
  setHapticsEnabled(next);
  if (next) {
    triggerHaptic([15]);
  }
  return next;
}

export function subscribeHaptics(listener: (enabled: boolean) => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function triggerHaptic(pattern: number | number[]): boolean {
  if (!hapticsEnabled) return false;
  if (!isHapticsSupported()) return false;
  try {
    return navigator.vibrate(pattern);
  } catch {
    return false;
  }
}

/** Light crisp tactile tap for buttons, D-Pad press, Tap-to-Move, and menus (`[15]`). */
export function hapticTap(): boolean {
  return triggerHaptic([15]);
}

/** Medium action pulse for Interact A, BFS skill trigger, or move selection. */
export function hapticAction(): boolean {
  return triggerHaptic([20]);
}

/** Celebratory impact pattern for Poké Ball catch, Critical / Super Effective, Mega, or Shiny (`[30, 40, 60]`). */
export function hapticCelebrate(): boolean {
  return triggerHaptic([30, 40, 60]);
}

/** Short double-buzz for blocked / error / locked skill feedback. */
export function hapticError(): boolean {
  return triggerHaptic([18, 28, 18]);
}

export const haptics = {
  isSupported: isHapticsSupported,
  isEnabled: isHapticsEnabled,
  setEnabled: setHapticsEnabled,
  toggle: toggleHaptics,
  subscribe: subscribeHaptics,
  vibrate: triggerHaptic,
  tap: hapticTap,
  action: hapticAction,
  celebrate: hapticCelebrate,
  error: hapticError,
};
