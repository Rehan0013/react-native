import React from 'react';
import { Pressable, Text, StyleSheet, ViewStyle, TextStyle, ActivityIndicator, StyleProp } from 'react-native';
import { useTheme } from '../../hooks/useDatabase';
import { Radii, Typography, Spacing } from '../../theme/tokens';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Button: React.FC<ButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  leftIcon,
  rightIcon,
  disabled = false,
  loading = false,
  style,
  textStyle,
}) => {
  const { theme } = useTheme();

  const getBackgroundColor = (pressed: boolean) => {
    if (disabled) return theme.inputBackground;
    switch (variant) {
      case 'primary':
        return pressed ? theme.primary + 'D0' : theme.primary;
      case 'secondary':
        return pressed ? theme.primaryLight : theme.inputBackground;
      case 'outline':
        return pressed ? theme.inputBackground : 'transparent';
      case 'danger':
        return pressed ? theme.danger + 'D0' : theme.danger;
      case 'ghost':
        return pressed ? theme.inputBackground : 'transparent';
      default:
        return theme.primary;
    }
  };

  const getTextColor = () => {
    if (disabled) return theme.textTertiary;
    switch (variant) {
      case 'primary':
      case 'danger':
        return '#FFFFFF';
      case 'secondary':
        return theme.primary;
      case 'outline':
        return theme.primary;
      case 'ghost':
        return theme.primary;
      default:
        return '#FFFFFF';
    }
  };

  const getPaddingVertical = () => {
    switch (size) {
      case 'sm':
        return Spacing.xs + 2;
      case 'lg':
        return Spacing.md + 2;
      case 'md':
      default:
        return Spacing.sm + 2;
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: getBackgroundColor(pressed),
          paddingVertical: getPaddingVertical(),
          borderRadius: Radii.md,
          borderColor: variant === 'outline' ? theme.primary : 'transparent',
          borderWidth: variant === 'outline' ? 1 : 0,
          transform: [{ scale: pressed ? 0.97 : 1 }],
          opacity: disabled ? 0.6 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={getTextColor()} size="small" />
      ) : (
        <>
          {leftIcon && <React.Fragment>{leftIcon}</React.Fragment>}
          <Text
            style={[
              styles.text,
              { color: getTextColor() },
              size === 'sm' && Typography.subhead,
              size === 'lg' && Typography.headline,
              textStyle,
            ]}
          >
            {title}
          </Text>
          {rightIcon && <React.Fragment>{rightIcon}</React.Fragment>}
        </>
      )}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.lg,
    gap: Spacing.xs + 2,
  },
  text: {
    ...Typography.headline,
    fontWeight: '600',
    textAlign: 'center',
  },
});
