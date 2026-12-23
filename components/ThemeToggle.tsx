'use client';

import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from './ThemeProvider';

interface ThemeToggleProps {
  compact?: boolean;
}

export function ThemeToggle({ compact = false }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to night flight dark mode'}
      className={`inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-[#1E3552] bg-white dark:bg-[#0D1B2E] text-[#0B1A2D] dark:text-[#E2ECF7] hover:bg-slate-50 dark:hover:bg-[#142640] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-500 ${
        compact ? 'min-h-[36px] px-3 py-1.5 text-xs font-medium' : 'min-h-[40px] px-3.5 py-2 text-sm font-medium'
      }`}
    >
      {isDark ? (
        <>
          <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
          <span>Light mode</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-slate-700" aria-hidden="true" />
          <span>Night flight</span>
        </>
      )}
    </button>
  );
}
