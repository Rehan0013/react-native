import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LightThemeColors, DarkThemeColors, ThemeColors } from './tokens';
import { settingsRepo } from '../data/repositories/settingsRepo';

const THEME_PREF_KEY = '@medmity_theme_preference_v2';

export type ThemePreference = 'system' | 'light' | 'dark';

interface ThemeContextType {
  theme: ThemeColors;
  isDark: boolean;
  themePreference: ThemePreference;
  toggleTheme: () => void;
  setThemePreference: (pref: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: LightThemeColors,
  isDark: false,
  themePreference: 'system',
  toggleTheme: () => {},
  setThemePreference: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme(); // 'light' | 'dark' | null
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    // Load persisted theme preference on app start
    AsyncStorage.getItem(THEME_PREF_KEY).then(savedPref => {
      if (savedPref === 'light' || savedPref === 'dark' || savedPref === 'system') {
        setThemePreferenceState(savedPref as ThemePreference);
      }
    });
  }, []);

  const setThemePreference = (pref: ThemePreference) => {
    setThemePreferenceState(pref);
    AsyncStorage.setItem(THEME_PREF_KEY, pref);
    settingsRepo.updateSettings({ themeMode: pref }).catch(() => {});
  };

  const toggleTheme = () => {
    // Determine current effective state
    const currentEffectiveIsDark =
      themePreference === 'system'
        ? systemColorScheme === 'dark'
        : themePreference === 'dark';

    const nextPref: ThemePreference = currentEffectiveIsDark ? 'light' : 'dark';
    setThemePreference(nextPref);
  };

  // Determine effective dark mode:
  // If preference is 'system', follow OS system color scheme.
  // Otherwise use explicit user choice ('light' or 'dark').
  const isDark =
    themePreference === 'system'
      ? systemColorScheme === 'dark'
      : themePreference === 'dark';

  const theme = isDark ? DarkThemeColors : LightThemeColors;

  return (
    <ThemeContext.Provider
      value={{
        theme,
        isDark,
        themePreference,
        toggleTheme,
        setThemePreference,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
