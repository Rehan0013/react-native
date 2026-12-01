import React, { createContext, useContext, useState, useEffect } from 'react';
import { AccessibilityInfo, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LightThemeColors, DarkThemeColors, ThemeColors } from './tokens';
import { settingsRepo } from '../data/repositories/settingsRepo';

const THEME_PREF_KEY = '@medmity_theme_preference_v2';

export type ThemePreference = 'system' | 'light' | 'dark';

interface ThemeContextType {
  theme: ThemeColors;
  isDark: boolean;
  themePreference: ThemePreference;
  reduceMotion: boolean;
  reduceTransparency: boolean;
  toggleTheme: () => void;
  setThemePreference: (pref: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: LightThemeColors,
  isDark: false,
  themePreference: 'system',
  reduceMotion: false,
  reduceTransparency: false,
  toggleTheme: () => {},
  setThemePreference: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme();
  const [themePreference, setThemePreferenceState] = useState<ThemePreference>('system');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [reduceTransparency, setReduceTransparency] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_PREF_KEY).then(savedPref => {
      if (savedPref === 'light' || savedPref === 'dark' || savedPref === 'system') {
        setThemePreferenceState(savedPref as ThemePreference);
      }
    });

    AccessibilityInfo.isReduceMotionEnabled()
      .then(setReduceMotion)
      .catch(() => {});

    if (typeof AccessibilityInfo.isReduceTransparencyEnabled === 'function') {
      AccessibilityInfo.isReduceTransparencyEnabled()
        .then(setReduceTransparency)
        .catch(() => {});
    }

    const motionSub = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    const transparencySub =
      typeof AccessibilityInfo.addEventListener === 'function'
        ? AccessibilityInfo.addEventListener('reduceTransparencyChanged' as any, setReduceTransparency)
        : null;

    return () => {
      motionSub.remove();
      transparencySub?.remove();
    };
  }, []);

  const setThemePreference = (pref: ThemePreference) => {
    setThemePreferenceState(pref);
    AsyncStorage.setItem(THEME_PREF_KEY, pref);
    settingsRepo.updateSettings({ themeMode: pref }).catch(() => {});
  };

  const toggleTheme = () => {
    const currentEffectiveIsDark =
      themePreference === 'system'
        ? systemColorScheme === 'dark'
        : themePreference === 'dark';

    const nextPref: ThemePreference = currentEffectiveIsDark ? 'light' : 'dark';
    setThemePreference(nextPref);
  };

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
        reduceMotion,
        reduceTransparency,
        toggleTheme,
        setThemePreference,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
