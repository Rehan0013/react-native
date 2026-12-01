import React, { useId } from 'react';
import { View, StyleSheet, StyleProp, ViewStyle, Platform } from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';
import { Radii } from '../../theme/tokens';

export type GlassVariant = 'regular' | 'elevated' | 'subtle' | 'prominent' | 'tinted';

interface GlassSurfaceProps {
  children: React.ReactNode;
  variant?: GlassVariant;
  tintColor?: string;
  radius?: number;
  noShadow?: boolean;
  noBorder?: boolean;
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
}

/**
 * Surface container honoring liquid-glass skill architecture:
 * - Resting content ('regular' | 'elevated' | 'subtle' | 'tinted'): solid tonal surface + 1px border (glass is never applied to content blocks).
 * - Floating chrome ('prominent'): translucent Liquid Glass layer with Android-safe hex+opacity SVG refraction sheen and specular top/bottom rim.
 */
export const GlassSurface: React.FC<GlassSurfaceProps> = ({
  children,
  variant = 'regular',
  tintColor,
  radius = Radii.md,
  noShadow = false,
  noBorder = false,
  style,
  contentStyle,
}) => {
  const { theme, isDark, reduceTransparency } = useTheme();
  const isFloating = variant === 'prominent';
  const sheenId = useId().replace(/:/g, '_');

  const getBackgroundColor = () => {
    if (tintColor) return tintColor;
    if (isFloating) {
      return reduceTransparency ? theme.glassSurfaceSolidFallback : theme.glassSurfaceFloating;
    }
    switch (variant) {
      case 'subtle':
        return theme.surfaceSubtle;
      case 'tinted':
        return theme.primaryLight;
      case 'elevated':
      case 'regular':
      default:
        return theme.cardBackground;
    }
  };

  const floatingShadow: ViewStyle =
    isFloating && !noShadow
      ? Platform.select({
          ios: {
            shadowColor: theme.shadowColor,
            shadowOffset: { width: 0, height: 10 },
            shadowOpacity: isDark ? 0.44 : 0.14,
            shadowRadius: 20,
          },
          android: {},
        }) || {}
      : {};

  return (
    <View
      style={[
        styles.outer,
        {
          borderRadius: radius,
          backgroundColor: getBackgroundColor(),
        },
        !noBorder && styles.bordered,
        !noBorder && {
          borderColor: isFloating && !reduceTransparency ? theme.glassOuterBorder : theme.border,
        },
        floatingShadow,
        style,
      ]}
    >
      <View style={[styles.innerClip, { borderRadius: Math.max(0, radius - 1) }]}>
        {/* Android-safe SVG refraction sheen (strictly hex stopColor + numeric stopOpacity) */}
        {isFloating && !reduceTransparency && (
          <View style={styles.sheenLayer} pointerEvents="none">
            <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
              <Defs>
                <LinearGradient id={sheenId} x1="0%" y1="0%" x2="85%" y2="100%">
                  <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.09 : 0.42} />
                  <Stop offset="45%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.02 : 0.08} />
                  <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
                </LinearGradient>
              </Defs>
              <Rect x="0" y="0" width="100" height="100" fill={`url(#${sheenId})`} />
            </Svg>
          </View>
        )}

        {isFloating && !noBorder && !reduceTransparency && (
          <View
            pointerEvents="none"
            style={[
              styles.specularTopLine,
              { backgroundColor: theme.glassSpecularTop },
            ]}
          />
        )}
        <View style={contentStyle}>{children}</View>
      </View>
    </View>
  );
};

export const GlassDivider: React.FC<{ style?: StyleProp<ViewStyle> }> = ({ style }) => {
  const { theme } = useTheme();
  return <View style={[styles.divider, { backgroundColor: theme.divider }, style]} />;
};

const styles = StyleSheet.create({
  outer: {
    position: 'relative',
  },
  bordered: {
    borderWidth: 1,
  },
  innerClip: {
    overflow: 'hidden',
    position: 'relative',
  },
  sheenLayer: {
    ...StyleSheet.absoluteFill,
  },
  specularTopLine: {
    position: 'absolute',
    top: 0,
    left: 14,
    right: 14,
    height: 1,
    zIndex: 10,
  },
  divider: {
    height: 1,
    width: '100%',
  },
});
