import React, { useId, useRef } from 'react';
import {
  Pressable,
  Text,
  StyleSheet,
  ViewStyle,
  TextStyle,
  ActivityIndicator,
  StyleProp,
  View,
  Animated,
} from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { Radii, Typography, Spacing, Layout } from '../../theme/tokens';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'outline' | 'danger' | 'ghost' | 'glass';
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
  const { theme, isDark, reduceMotion, reduceTransparency } = useTheme();
  const sheenId = useId().replace(/:/g, '_');

  const scaleAnim = useRef(new Animated.Value(1)).current;
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  const isGlass = variant === 'glass';

  const handlePressIn = () => {
    if (disabled || loading) return;
    if (reduceMotion) return;
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: isGlass ? 1.03 : 0.97,
        damping: 18,
        stiffness: 340,
        useNativeDriver: true,
      }),
      Animated.timing(shimmerAnim, {
        toValue: 1,
        duration: 120,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const handlePressOut = () => {
    if (reduceMotion) return;
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        damping: 16,
        stiffness: 260,
        useNativeDriver: true,
      }),
      Animated.timing(shimmerAnim, {
        toValue: 0,
        duration: 200,
        useNativeDriver: true,
      }),
    ]).start();
  };

  const getBackgroundColor = () => {
    if (disabled) return theme.surfaceSubtle;
    switch (variant) {
      case 'primary':
        return theme.primary;
      case 'glass':
        return reduceTransparency ? theme.glassSurfaceSolidFallback : theme.glassSurfaceFloating;
      case 'secondary':
        return theme.cardBackground;
      case 'outline':
        return 'transparent';
      case 'danger':
        return theme.danger;
      case 'ghost':
        return 'transparent';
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
      case 'glass':
        return theme.textPrimary;
      case 'outline':
      case 'ghost':
        return theme.primary;
      default:
        return '#FFFFFF';
    }
  };

  const getBorderColor = () => {
    if (disabled) return theme.border;
    switch (variant) {
      case 'outline':
        return theme.primary;
      case 'glass':
        return theme.glassOuterBorder;
      case 'secondary':
        return theme.border;
      case 'primary':
      case 'danger':
      case 'ghost':
      default:
        return 'transparent';
    }
  };

  const getMinHeight = () => {
    switch (size) {
      case 'sm':
        return 36;
      case 'lg':
        return 48;
      case 'md':
      default:
        return Layout.minTouchTarget;
    }
  };

  const getPaddingHorizontal = () => {
    switch (size) {
      case 'sm':
        return Spacing.md;
      case 'lg':
        return Spacing.xl;
      case 'md':
      default:
        return Spacing.lg;
    }
  };

  const flattenedStyle = StyleSheet.flatten(style) || {};
  const needsBorder =
    variant === 'outline' || variant === 'secondary' || variant === 'glass' || !!flattenedStyle.borderColor;
  const borderRadius = isGlass ? Radii.pill : Radii.sm + 2;
  const resolvedBorderColor = flattenedStyle.borderColor ?? getBorderColor();
  const resolvedBgColor = flattenedStyle.backgroundColor ?? getBackgroundColor();

  const shimmerTranslateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-24, 24],
  });
  const shimmerOpacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 1],
  });

  const animatedBoxStyle = {
    minHeight: getMinHeight(),
    paddingHorizontal: getPaddingHorizontal(),
    backgroundColor: resolvedBgColor,
    borderRadius,
    borderColor: resolvedBorderColor,
    transform: [{ scale: scaleAnim }],
  };

  return (
    <Pressable
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      hitSlop={size === 'sm' ? 4 : 0}
      pressRetentionOffset={{ top: 10, bottom: 10, left: 10, right: 10 }}
      style={style}
    >
      <Animated.View
        style={[
          styles.button,
          needsBorder && styles.bordered,
          disabled && styles.disabled,
          animatedBoxStyle,
        ]}
      >
        {/* Interactive Liquid Glass refraction shimmer (Android-safe hex + numeric stopOpacity) */}
        {isGlass && !disabled && !reduceTransparency && (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.glassSheenLayer,
              {
                borderRadius,
                opacity: shimmerOpacity,
                transform: [{ translateX: shimmerTranslateX }],
              },
            ]}
          >
            <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
              <Defs>
                <LinearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
                  <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.16 : 0.6} />
                  <Stop offset="50%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.04 : 0.14} />
                  <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100" height="100" fill={`url(#${sheenId})`} />
            </Svg>
          </Animated.View>
        )}

        {loading ? (
          <ActivityIndicator color={getTextColor()} size="small" />
        ) : (
          <View style={styles.contentRow}>
            {leftIcon ? <View style={styles.iconSlot}>{leftIcon}</View> : null}
            <Text
              numberOfLines={1}
              style={[
                styles.text,
                { color: getTextColor() },
                size === 'sm' && styles.textSm,
                size === 'lg' && styles.textLg,
                textStyle,
              ]}
            >
              {title}
            </Text>
            {rightIcon ? <View style={styles.iconSlot}>{rightIcon}</View> : null}
          </View>
        )}
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    position: 'relative',
  },
  bordered: {
    borderWidth: 1,
  },
  disabled: {
    opacity: 0.6,
  },
  glassSheenLayer: {
    ...StyleSheet.absoluteFill,
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs + 2,
  },
  iconSlot: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: {
    ...Typography.subhead,
    fontWeight: '600',
    textAlign: 'center',
  },
  textSm: {
    ...Typography.footnote,
    fontWeight: '600',
  },
  textLg: {
    ...Typography.headline,
    fontWeight: '600',
  },
});
