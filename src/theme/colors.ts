export interface ThemeTokens {
  mode: 'light' | 'dark';
  background: string;
  surface: string;
  surfaceSubtle: string;
  surfaceContainer: string;
  border: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  primary: string;
  primaryHover: string;
  primaryLight: string;
  onPrimary: string;
  priorityHigh: string;
  priorityHighBg: string;
  priorityMedium: string;
  priorityMediumBg: string;
  priorityLow: string;
  priorityLowBg: string;
  success: string;
  successBg: string;
  star: string;
  activeBorder: string;
  shadowColor: string;
}

export const LightTheme: ThemeTokens = {
  mode: 'light',
  background: '#FAF8FF',
  surface: '#FFFFFF',
  surfaceSubtle: '#F2F4F8',
  surfaceContainer: '#EAEDFF',
  border: '#E2E8F0',
  borderStrong: '#CBD5E1',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  primary: '#1E40AF',
  primaryHover: '#1E3A8A',
  primaryLight: '#EFF6FF',
  onPrimary: '#FFFFFF',
  priorityHigh: '#EF4444',
  priorityHighBg: '#FEF2F2',
  priorityMedium: '#F59E0B',
  priorityMediumBg: '#FFFBEB',
  priorityLow: '#64748B',
  priorityLowBg: '#F8FAFC',
  success: '#10B981',
  successBg: '#ECFDF5',
  star: '#EAB308',
  activeBorder: '#1E40AF',
  shadowColor: '#0F172A',
};

export const DarkTheme: ThemeTokens = {
  mode: 'dark',
  background: '#0F172A',
  surface: '#1E293B',
  surfaceSubtle: '#334155',
  surfaceContainer: '#1E293B',
  border: '#334155',
  borderStrong: '#475569',
  textPrimary: '#F8FAFC',
  textSecondary: '#CBD5E1',
  textMuted: '#64748B',
  primary: '#3B82F6',
  primaryHover: '#60A5FA',
  primaryLight: '#1E3A8A',
  onPrimary: '#FFFFFF',
  priorityHigh: '#F87171',
  priorityHighBg: '#451A1A',
  priorityMedium: '#FBBF24',
  priorityMediumBg: '#453008',
  priorityLow: '#94A3B8',
  priorityLowBg: '#1E293B',
  success: '#34D399',
  successBg: '#064E3B',
  star: '#FACC15',
  activeBorder: '#3B82F6',
  shadowColor: '#000000',
};
