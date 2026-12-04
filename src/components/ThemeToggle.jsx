'use client';

import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../lib/theme.js';

export function ThemeToggle({ showLabel = false, className = '' }) {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      className={`${showLabel ? 'button secondary' : 'icon-button theme-toggle-btn'} ${className}`.trim()}
      onClick={toggleTheme}
      aria-label={label}
      title={label}
      aria-pressed={isDark}
    >
      {isDark ? <Sun size={16} strokeWidth={1.85} aria-hidden="true" /> : <Moon size={16} strokeWidth={1.85} aria-hidden="true" />}
      {showLabel && <span>{isDark ? 'Light mode' : 'Dark mode'}</span>}
    </button>
  );
}
