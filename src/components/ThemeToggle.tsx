'use client';

import React, { useState, useEffect } from 'react';
import { Sun, Moon } from 'lucide-react';
import { getSavedTheme, saveTheme, AppTheme } from '@/lib/storage';

export default function ThemeToggle() {
  const [theme, setTheme] = useState<AppTheme>('light');
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const saved = getSavedTheme();
    setTheme(saved);
    if (saved === 'dark') {
      document.documentElement.setAttribute('data-theme', 'dark');
    } else {
      document.documentElement.setAttribute('data-theme', 'light');
    }
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const next: AppTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(next);
    saveTheme(next);
    document.documentElement.setAttribute('data-theme', next);
  };

  if (!mounted) {
    return (
      <div className="w-8 h-8 rounded-full bg-sand-200/60" />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="p-2 text-ink-600 hover:text-ink-950 rounded-full hover:bg-sand-200/70 transition-colors flex items-center justify-center gap-1.5 border border-sand-300"
      title={`Current: ${theme === 'light' ? 'Light Mode (Default)' : 'Dark Mode'}. Click to toggle.`}
      aria-label="Toggle Theme"
    >
      {theme === 'light' ? (
        <>
          <Moon className="w-4 h-4 text-ink-800" />
          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-600 hidden sm:inline">
            Dark
          </span>
        </>
      ) : (
        <>
          <Sun className="w-4 h-4 text-ink-800" />
          <span className="text-[10px] font-mono uppercase tracking-wider text-ink-600 hidden sm:inline">
            Light
          </span>
        </>
      )}
    </button>
  );
}
