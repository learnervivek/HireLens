import { useEffect, useState } from 'react';

export const THEME_STORAGE_KEY = 'hirelens-theme';
const THEME_EVENT = 'hirelens-theme-change';

export function getStoredThemePreference() {
  if (typeof window === 'undefined') return 'light';
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (value === 'light' || value === 'dark' || value === 'system') return value;
  } catch {
    /* ignore storage restrictions */
  }
  return 'light';
}

export function resolveTheme(preference) {
  if (preference === 'dark') return 'dark';
  if (preference === 'light') return 'light';
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return 'dark';
  }
  return 'light';
}

export function applyTheme(preference) {
  const nextPref = preference === 'dark' || preference === 'system' ? preference : 'light';
  const resolved = resolveTheme(nextPref);
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = resolved;
  }
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, nextPref);
    } catch {
      /* ignore storage restrictions */
    }
    window.dispatchEvent(new CustomEvent(THEME_EVENT, { detail: { preference: nextPref, resolved } }));
  }
  return resolved;
}

export function useTheme() {
  const [preference, setPreference] = useState('light');
  const [resolvedTheme, setResolvedTheme] = useState('light');

  useEffect(() => {
    const sync = () => {
      const pref = getStoredThemePreference();
      const resolved = resolveTheme(pref);
      document.documentElement.dataset.theme = resolved;
      setPreference(pref);
      setResolvedTheme(resolved);
    };

    sync();

    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onMediaChange = () => {
      if (getStoredThemePreference() === 'system') sync();
    };

    window.addEventListener(THEME_EVENT, sync);
    media?.addEventListener?.('change', onMediaChange);
    return () => {
      window.removeEventListener(THEME_EVENT, sync);
      media?.removeEventListener?.('change', onMediaChange);
    };
  }, []);

  const setTheme = nextPref => {
    applyTheme(nextPref);
  };

  const toggleTheme = () => {
    applyTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return { preference, resolvedTheme, setTheme, toggleTheme };
}
