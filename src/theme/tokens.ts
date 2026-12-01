export interface ThemeColors {
  primary: string;
  primaryLight: string;
  accentSecondary: string;
  accentSecondaryLight: string;
  background: string;
  cardBackground: string;
  surfaceSubtle: string;
  modalBackground: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  divider: string;

  // Semantic status colors (used only on data & alerts)
  success: string;
  successLight: string;
  warning: string;
  warningLight: string;
  danger: string;
  dangerLight: string;
  info: string;
  infoLight: string;

  // Control tokens
  segmentedBackground: string;
  segmentedActiveBackground: string;
  inputBackground: string;

  // Floating Liquid Glass tokens (strictly for floating dock, sheets & overlays)
  glassCanvasBase: string;
  glassSurfaceFloating: string;
  glassSurfaceSolidFallback: string;
  glassSpecularTop: string;
  glassOuterBorder: string;
  glassTabDock: string;
  glassTabLens: string;
  glassScrim: string;
  shadowColor: string;
}

export const LightThemeColors: ThemeColors = {
  primary: '#0B63E5',
  primaryLight: '#E8F1FD',
  accentSecondary: '#0F766E',
  accentSecondaryLight: '#E6F4F1',
  background: '#F4F6F9',
  cardBackground: '#FFFFFF',
  surfaceSubtle: '#ECEFF4',
  modalBackground: '#F4F6F9',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textTertiary: '#64748B',
  border: '#E1E6EE',
  divider: '#E6EAF0',

  success: '#15803D',
  successLight: '#DCFCE7',
  warning: '#B45309',
  warningLight: '#FEF3C7',
  danger: '#BE123C',
  dangerLight: '#FFE4E6',
  info: '#0369A1',
  infoLight: '#E0F2FE',

  segmentedBackground: '#E9EDF3',
  segmentedActiveBackground: '#FFFFFF',
  inputBackground: '#ECEFF4',

  glassCanvasBase: '#F4F6F9',
  glassSurfaceFloating: 'rgba(255, 255, 255, 0.92)',
  glassSurfaceSolidFallback: '#FFFFFF',
  glassSpecularTop: '#FFFFFF',
  glassOuterBorder: 'rgba(15, 23, 42, 0.09)',
  glassTabDock: 'rgba(255, 255, 255, 0.92)',
  glassTabLens: 'rgba(15, 23, 42, 0.065)',
  glassScrim: 'rgba(15, 23, 42, 0.42)',
  shadowColor: '#0F172A',
};

export const DarkThemeColors: ThemeColors = {
  primary: '#3B82F6',
  primaryLight: '#17253D',
  accentSecondary: '#2DD4BF',
  accentSecondaryLight: '#112928',
  background: '#0B0E14',
  cardBackground: '#141923',
  surfaceSubtle: '#1B2230',
  modalBackground: '#10141D',
  textPrimary: '#F1F5F9',
  textSecondary: '#94A3B8',
  textTertiary: '#64748B',
  border: '#232B3A',
  divider: '#1F2735',

  success: '#4ADE80',
  successLight: '#12291C',
  warning: '#FBBF24',
  warningLight: '#2B210E',
  danger: '#FB7185',
  dangerLight: '#2E141C',
  info: '#38BDF8',
  infoLight: '#102433',

  segmentedBackground: '#1A202C',
  segmentedActiveBackground: '#263042',
  inputBackground: '#1B2230',

  glassCanvasBase: '#0B0E14',
  glassSurfaceFloating: 'rgba(22, 28, 39, 0.94)',
  glassSurfaceSolidFallback: '#161C27',
  glassSpecularTop: 'rgba(255, 255, 255, 0.14)',
  glassOuterBorder: 'rgba(255, 255, 255, 0.10)',
  glassTabDock: 'rgba(20, 26, 36, 0.94)',
  glassTabLens: 'rgba(255, 255, 255, 0.09)',
  glassScrim: 'rgba(0, 0, 0, 0.68)',
  shadowColor: '#000000',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Layout = {
  tabBarHeight: 58,
  tabBarBottomOffset: 10,
  tabBarClearance: 108,
  minTouchTarget: 44,
};

export const Radii = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 14,
  xl: 18,
  dock: 28,
  pill: 9999,
};

export const Typography = {
  largeTitle: {
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: -0.5,
    lineHeight: 34,
  },
  title1: {
    fontSize: 24,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
    lineHeight: 30,
  },
  title2: {
    fontSize: 20,
    fontWeight: '600' as const,
    letterSpacing: -0.3,
    lineHeight: 26,
  },
  title3: {
    fontSize: 18,
    fontWeight: '600' as const,
    letterSpacing: -0.2,
    lineHeight: 24,
  },
  headline: {
    fontSize: 16,
    fontWeight: '600' as const,
    letterSpacing: -0.15,
    lineHeight: 22,
  },
  body: {
    fontSize: 15,
    fontWeight: '400' as const,
    letterSpacing: 0,
    lineHeight: 21,
  },
  callout: {
    fontSize: 15,
    fontWeight: '400' as const,
    letterSpacing: 0,
    lineHeight: 20,
  },
  subhead: {
    fontSize: 14,
    fontWeight: '400' as const,
    letterSpacing: 0,
    lineHeight: 19,
  },
  footnote: {
    fontSize: 13,
    fontWeight: '400' as const,
    letterSpacing: 0,
    lineHeight: 18,
  },
  caption1: {
    fontSize: 12,
    fontWeight: '500' as const,
    letterSpacing: 0,
    lineHeight: 16,
  },
  caption2: {
    fontSize: 11,
    fontWeight: '500' as const,
    letterSpacing: 0,
    lineHeight: 14,
  },
  tabular: {
    fontVariant: ['tabular-nums'] as ('tabular-nums')[],
  },
};
