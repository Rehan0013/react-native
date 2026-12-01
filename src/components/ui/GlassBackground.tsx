import React from 'react';
import { View, StyleSheet, StyleProp, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

interface GlassBackgroundProps {
  children: React.ReactNode;
  variant?: 'default' | 'subtle' | 'modal';
  style?: StyleProp<ViewStyle>;
}

/**
 * Clean tonal screen canvas without decorative gradient blobs.
 */
export const GlassBackground: React.FC<GlassBackgroundProps> = ({
  children,
  variant = 'default',
  style,
}) => {
  const { theme } = useTheme();
  const baseColor = variant === 'modal' ? theme.modalBackground : theme.background;

  return <View style={[styles.container, { backgroundColor: baseColor }, style]}>{children}</View>;
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
