import React from 'react';
import { View, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Radii, Typography, Spacing } from '../../theme/tokens';

export type BadgeVariant = 'success' | 'warning' | 'danger' | 'info' | 'neutral';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: 'sm' | 'md';
  style?: StyleProp<ViewStyle>;
}

export const Badge: React.FC<BadgeProps> = ({ label, variant = 'neutral', size = 'md', style }) => {
  const { theme } = useTheme();

  const getColors = () => {
    switch (variant) {
      case 'success':
        return { bg: theme.successLight, text: theme.success };
      case 'warning':
        return { bg: theme.warningLight, text: theme.warning };
      case 'danger':
        return { bg: theme.dangerLight, text: theme.danger };
      case 'info':
        return { bg: theme.infoLight, text: theme.info };
      case 'neutral':
      default:
        return { bg: theme.surfaceSubtle, text: theme.textSecondary };
    }
  };

  const colors = getColors();

  return (
    <View
      style={[
        styles.badge,
        size === 'sm' ? styles.badgeSm : styles.badgeMd,
        { backgroundColor: colors.bg },
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.text,
          { color: colors.text },
          size === 'sm' ? Typography.caption2 : Typography.caption1,
        ]}
      >
        {label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    borderRadius: Radii.xs + 2,
    alignSelf: 'flex-start',
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeSm: {
    paddingHorizontal: Spacing.sm,
    paddingVertical: 3,
  },
  badgeMd: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
  },
  text: {
    fontWeight: '600',
    ...Typography.tabular,
  },
});
