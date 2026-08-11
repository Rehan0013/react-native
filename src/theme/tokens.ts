export interface ThemeColors {
  primary: string;
  primaryLight: string;
  background: string; // Screen background (grouped inset light gray or pure dark)
  cardBackground: string; // Grouped row / card background (white or near-black)
  modalBackground: string;
  textPrimary: string;
  textSecondary: string;
  textTertiary: string;
  border: string;
  divider: string;
  
  // Semantic status colors (flat)
  success: string; // In Stock
  successLight: string;
  warning: string; // Low Stock
  warningLight: string;
  danger: string; // Expired / Out of stock
  dangerLight: string;
  info: string;
  infoLight: string;

  // iOS standard colors
  segmentedBackground: string;
  segmentedActiveBackground: string;
  inputBackground: string;
}

export const LightThemeColors: ThemeColors = {
  primary: '#007AFF',
  primaryLight: '#E5F1FF',
  background: '#F2F2F7',
  cardBackground: '#FFFFFF',
  modalBackground: '#FFFFFF',
  textPrimary: '#000000',
  textSecondary: '#6C6C70',
  textTertiary: '#8E8E93',
  border: '#D1D1D6',
  divider: 'rgba(60, 60, 67, 0.12)',

  success: '#34C759',
  successLight: '#EAFCEB',
  warning: '#FF9500',
  warningLight: '#FFF4E5',
  danger: '#FF3B30',
  dangerLight: '#FFEBEA',
  info: '#5856D6',
  infoLight: '#F0EFFE',

  segmentedBackground: '#E3E3E8',
  segmentedActiveBackground: '#FFFFFF',
  inputBackground: '#7676801F',
};

export const DarkThemeColors: ThemeColors = {
  primary: '#0A84FF',
  primaryLight: '#153A66',
  background: '#121212',
  cardBackground: '#1C1C1E',
  modalBackground: '#2C2C2E',
  textPrimary: '#FFFFFF',
  textSecondary: '#EBEBF599',
  textTertiary: '#EBEBF54D',
  border: '#38383A',
  divider: 'rgba(84, 84, 88, 0.65)',

  success: '#30D158',
  successLight: '#0E3B19',
  warning: '#FF9F0A',
  warningLight: '#3D2705',
  danger: '#FF453A',
  dangerLight: '#3E1311',
  info: '#5E5CE6',
  infoLight: '#1C1A3A',

  segmentedBackground: '#1C1C1E',
  segmentedActiveBackground: '#2C2C2E',
  inputBackground: '#7676803D',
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

export const Radii = {
  xs: 4,
  sm: 8,
  md: 12, // iOS standard card corner
  lg: 16,
  pill: 9999,
};

export const Typography = {
  largeTitle: {
    fontSize: 34,
    fontWeight: '700' as const,
    letterSpacing: 0.37,
    lineHeight: 41,
  },
  title1: {
    fontSize: 28,
    fontWeight: '700' as const,
    letterSpacing: 0.36,
    lineHeight: 34,
  },
  title2: {
    fontSize: 22,
    fontWeight: '600' as const,
    letterSpacing: 0.35,
    lineHeight: 28,
  },
  title3: {
    fontSize: 20,
    fontWeight: '600' as const,
    letterSpacing: 0.38,
    lineHeight: 25,
  },
  headline: {
    fontSize: 17,
    fontWeight: '600' as const,
    letterSpacing: -0.41,
    lineHeight: 22,
  },
  body: {
    fontSize: 17,
    fontWeight: '400' as const,
    letterSpacing: -0.41,
    lineHeight: 22,
  },
  callout: {
    fontSize: 16,
    fontWeight: '400' as const,
    letterSpacing: -0.32,
    lineHeight: 21,
  },
  subhead: {
    fontSize: 15,
    fontWeight: '400' as const,
    letterSpacing: -0.24,
    lineHeight: 20,
  },
  footnote: {
    fontSize: 13,
    fontWeight: '400' as const,
    letterSpacing: -0.08,
    lineHeight: 18,
  },
  caption1: {
    fontSize: 12,
    fontWeight: '400' as const,
    letterSpacing: 0,
    lineHeight: 16,
  },
  caption2: {
    fontSize: 11,
    fontWeight: '400' as const,
    letterSpacing: 0.07,
    lineHeight: 13,
  },
};
