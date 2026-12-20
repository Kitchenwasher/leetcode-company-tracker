import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type ThemeMode = 'stone' | 'taupe' | 'dark';

export interface AccentPreset {
  id: string;
  name: string;
  color: string;
  hoverColor: string;
  description: string;
}

export const PRESET_ACCENTS: AccentPreset[] = [
  {
    id: 'orange',
    name: 'Signal Orange',
    color: '#E84310',
    hoverColor: '#D13A0B',
    description: 'Signature EdgeCase Swiss Lab International Signal Orange',
  },
  {
    id: 'forest',
    name: 'Archival Forest',
    color: '#1B6E46',
    hoverColor: '#145536',
    description: 'Muted architectural drafting green',
  },
  {
    id: 'ink',
    name: 'Carbon Ink',
    color: '#151310',
    hoverColor: '#2E2A25',
    description: 'Strict monochrome carbon and bone contrast',
  },
];

export interface ThemeAccentContextType {
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
  toggleThemeMode: () => void;
  activePresetId: string;
  accentColor: string;
  hoverColor: string;
  contrastTextColor: string;
  isCustom: boolean;
  presets: AccentPreset[];
  setPreset: (presetId: string) => void;
  setCustomHex: (hex: string) => boolean;
  resetDefault: () => void;
}

const MODE_STORAGE_KEY = 'edgecase_theme_mode';

function applyThemeMode(mode: ThemeMode) {
  const root = document.documentElement;
  root.setAttribute('data-theme', mode);
  if (mode === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

function getInitialThemeMode(): ThemeMode {
  try {
    const saved = localStorage.getItem(MODE_STORAGE_KEY);
    if (saved === 'stone' || saved === 'taupe' || saved === 'dark') {
      return saved;
    }
  } catch {
    // ignore storage errors
  }
  return 'stone';
}

const ThemeAccentContext = createContext<ThemeAccentContextType | undefined>(undefined);

export const ThemeAccentProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [themeMode, setThemeModeState] = useState<ThemeMode>(getInitialThemeMode);
  const [activePresetId, setActivePresetId] = useState<string>('orange');

  useEffect(() => {
    applyThemeMode(themeMode);
  }, [themeMode]);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    applyThemeMode(mode);
    try {
      localStorage.setItem(MODE_STORAGE_KEY, mode);
    } catch {
      // ignore
    }
  }, []);

  const toggleThemeMode = useCallback(() => {
    setThemeModeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'stone' : 'dark';
      applyThemeMode(next);
      try {
        localStorage.setItem(MODE_STORAGE_KEY, next);
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const accentColor = themeMode === 'dark' ? '#F0521E' : '#E84310';
  const hoverColor = themeMode === 'dark' ? '#D94616' : '#D13A0B';
  const contrastTextColor = themeMode === 'dark' ? '#141210' : '#171616';

  const setPreset = (presetId: string) => {
    setActivePresetId(presetId);
  };

  const setCustomHex = (_hex: string) => false;

  const resetDefault = () => {
    setThemeMode('stone');
    setActivePresetId('orange');
  };

  return (
    <ThemeAccentContext.Provider
      value={{
        themeMode,
        setThemeMode,
        toggleThemeMode,
        activePresetId,
        accentColor,
        hoverColor,
        contrastTextColor,
        isCustom: false,
        presets: PRESET_ACCENTS,
        setPreset,
        setCustomHex,
        resetDefault,
      }}
    >
      {children}
    </ThemeAccentContext.Provider>
  );
};

export const useThemeAccent = (): ThemeAccentContextType => {
  const context = useContext(ThemeAccentContext);
  if (!context) {
    throw new Error('useThemeAccent must be used within a ThemeAccentProvider');
  }
  return context;
};
