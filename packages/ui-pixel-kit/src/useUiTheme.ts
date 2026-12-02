import { useCallback, useEffect, useState } from 'react';

export type UiThemeMode = 'light' | 'dark';

const STORAGE_KEY = 'pokemon_ui_theme';
const EVENT_NAME = 'pokemon:ui-theme-change';

function readStoredTheme(): UiThemeMode {
  try {
    if (typeof window !== 'undefined' && window.localStorage.getItem(STORAGE_KEY) === 'dark') {
      return 'dark';
    }
  } catch {
    // Ignore storage access failures in restricted environments
  }
  return 'light';
}

function applyThemeToDom(mode: UiThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (mode === 'dark') {
    root.dataset.uiTheme = 'dark';
  } else {
    delete root.dataset.uiTheme;
  }
}

/**
 * Shared light/dark UI theme hook (defaults to Warm Archival Parchment 'light' mode).
 */
export function useUiTheme(): readonly [UiThemeMode, () => void] {
  const [theme, setTheme] = useState<UiThemeMode>(() => {
    const initial = readStoredTheme();
    applyThemeToDom(initial);
    return initial;
  });

  useEffect(() => {
    applyThemeToDom(theme);
    const onSync = () => {
      const next = readStoredTheme();
      applyThemeToDom(next);
      setTheme(next);
    };
    window.addEventListener(EVENT_NAME, onSync);
    return () => window.removeEventListener(EVENT_NAME, onSync);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const next: UiThemeMode = prev === 'light' ? 'dark' : 'light';
      try {
        window.localStorage.setItem(STORAGE_KEY, next);
      } catch {
        // Ignore storage write errors
      }
      applyThemeToDom(next);
      window.dispatchEvent(new CustomEvent(EVENT_NAME));
      return next;
    });
  }, []);

  return [theme, toggleTheme] as const;
}
