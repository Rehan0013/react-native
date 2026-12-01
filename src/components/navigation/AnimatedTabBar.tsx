import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Animated,
  LayoutChangeEvent,
  PanResponder,
} from 'react-native';
import Svg, { Defs, LinearGradient, Stop, Rect } from 'react-native-svg';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { GlassSurface } from '../ui/GlassSurface';
import { Layout, Radii, Typography } from '../../theme/tokens';

interface TabItemProps {
  routeName: string;
  isFocused: boolean;
  isHovered: boolean;
  options: any;
}

const TabItem: React.FC<TabItemProps> = ({
  routeName,
  isFocused,
  isHovered,
  options,
}) => {
  const { theme, reduceMotion } = useTheme();
  const focusAnim = useRef(new Animated.Value(isFocused || isHovered ? 1 : 0)).current;

  useEffect(() => {
    const target = isFocused || isHovered ? 1 : 0;
    if (reduceMotion) {
      focusAnim.setValue(target);
      return;
    }
    Animated.spring(focusAnim, {
      toValue: target,
      damping: 20,
      stiffness: 300,
      mass: 0.8,
      useNativeDriver: true,
    }).start();
  }, [isFocused, isHovered, reduceMotion, focusAnim]);

  const label =
    options.tabBarLabel !== undefined
      ? options.tabBarLabel
      : options.title !== undefined
      ? options.title
      : routeName;

  const isHighlighted = isFocused || isHovered;
  const activeColor = theme.primary;
  const inactiveColor = theme.textSecondary;
  const iconColor = isHighlighted ? activeColor : inactiveColor;

  const iconScale = focusAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  return (
    <View
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel || (typeof label === 'string' ? label : routeName)}
      testID={options.tabBarButtonTestID}
      style={styles.tabButton}
      pointerEvents="none"
    >
      <View style={styles.tabContent}>
        <Animated.View style={[styles.iconWrapper, { transform: [{ scale: iconScale }] }]}>
          {options.tabBarIcon
            ? options.tabBarIcon({
                focused: isHighlighted,
                color: iconColor,
                size: 20,
              })
            : null}

          {options.tabBarBadge !== undefined && options.tabBarBadge !== null && (
            <View style={[styles.badge, { backgroundColor: theme.danger }]}>
              <Text style={styles.badgeText}>
                {typeof options.tabBarBadge === 'number' && options.tabBarBadge > 99
                  ? '99+'
                  : options.tabBarBadge}
              </Text>
            </View>
          )}
        </Animated.View>

        <Text
          numberOfLines={1}
          style={[
            styles.tabLabel,
            { color: isHighlighted ? theme.textPrimary : inactiveColor },
            isHighlighted ? styles.tabLabelActive : styles.tabLabelInactive,
          ]}
        >
          {label}
        </Text>
      </View>
    </View>
  );
};

export const AnimatedTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const { theme, isDark, reduceMotion, reduceTransparency } = useTheme();
  const insets = useSafeAreaInsets();
  const lensGradientId = useId().replace(/:/g, '_');

  const [innerWidth, setInnerWidth] = useState(0);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const pillTranslateX = useRef(new Animated.Value(0)).current;
  const lensMorph = useRef(new Animated.Value(0)).current;

  const horizontalPadding = 5;
  const tabCount = Math.max(1, state.routes.length);
  const slotWidth = innerWidth > 0 ? (innerWidth - horizontalPadding * 2) / tabCount : 0;

  const slotWidthRef = useRef(0);
  const tabCountRef = useRef(tabCount);
  const stateRef = useRef(state);
  const startXRef = useRef(0);
  const isScrubbingRef = useRef(false);

  slotWidthRef.current = slotWidth;
  tabCountRef.current = tabCount;
  stateRef.current = state;

  useEffect(() => {
    if (slotWidth <= 0 || isScrubbingRef.current) return;
    const targetX = state.index * slotWidth;
    if (reduceMotion) {
      pillTranslateX.setValue(targetX);
    } else {
      Animated.spring(pillTranslateX, {
        toValue: targetX,
        damping: 22,
        stiffness: 260,
        mass: 0.85,
        useNativeDriver: true,
      }).start();
    }
  }, [state.index, slotWidth, reduceMotion, pillTranslateX]);

  const setLensActive = (active: boolean) => {
    if (reduceMotion) {
      lensMorph.setValue(active ? 1 : 0);
      return;
    }
    Animated.spring(lensMorph, {
      toValue: active ? 1 : 0,
      damping: 16,
      stiffness: 300,
      mass: 0.75,
      useNativeDriver: true,
    }).start();
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => slotWidthRef.current > 0,
        onMoveShouldSetPanResponder: () => slotWidthRef.current > 0,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: evt => {
          const sw = slotWidthRef.current;
          const count = tabCountRef.current;
          if (sw <= 0) return;

          isScrubbingRef.current = true;
          const touchX = evt.nativeEvent.locationX - horizontalPadding;
          const touchedIdx = Math.max(0, Math.min(count - 1, Math.floor(touchX / sw)));
          startXRef.current = stateRef.current.index * sw;
          setHoverIndex(touchedIdx);
          setLensActive(true);

          // If tapping another tab directly, begin gliding toward touch immediately
          if (touchedIdx !== stateRef.current.index && !reduceMotion) {
            Animated.spring(pillTranslateX, {
              toValue: touchedIdx * sw,
              damping: 20,
              stiffness: 280,
              mass: 0.8,
              useNativeDriver: true,
            }).start();
            startXRef.current = touchedIdx * sw;
          }
        },
        onPanResponderMove: (evt, gestureState) => {
          const sw = slotWidthRef.current;
          const count = tabCountRef.current;
          if (sw <= 0) return;

          const maxTravel = (count - 1) * sw;
          const nextX = Math.max(0, Math.min(maxTravel, startXRef.current + gestureState.dx));
          pillTranslateX.setValue(nextX);

          const centerX = nextX + sw / 2;
          const activeIdx = Math.max(0, Math.min(count - 1, Math.floor(centerX / sw)));
          setHoverIndex(activeIdx);
        },
        onPanResponderRelease: (evt, gestureState) => {
          const sw = slotWidthRef.current;
          const count = tabCountRef.current;
          const currentState = stateRef.current;
          isScrubbingRef.current = false;
          setLensActive(false);

          if (sw <= 0) {
            setHoverIndex(null);
            return;
          }

          const isTap = Math.abs(gestureState.dx) < 8 && Math.abs(gestureState.dy) < 8;
          let targetIdx: number;
          if (isTap) {
            const touchX = evt.nativeEvent.locationX - horizontalPadding;
            targetIdx = Math.max(0, Math.min(count - 1, Math.floor(touchX / sw)));
          } else {
            const maxTravel = (count - 1) * sw;
            const releaseX = Math.max(0, Math.min(maxTravel, startXRef.current + gestureState.dx));
            const projectedX = Math.max(0, Math.min(maxTravel, releaseX + gestureState.vx * 36));
            targetIdx = Math.max(0, Math.min(count - 1, Math.round(projectedX / sw)));
          }

          setHoverIndex(null);
          const targetRoute = currentState.routes[targetIdx];
          if (targetRoute) {
            const event = navigation.emit({
              type: 'tabPress',
              target: targetRoute.key,
              canPreventDefault: true,
            });
            if (targetIdx !== currentState.index && !event.defaultPrevented) {
              navigation.navigate(targetRoute.name, targetRoute.params);
            } else if (!reduceMotion) {
              Animated.spring(pillTranslateX, {
                toValue: currentState.index * sw,
                damping: 22,
                stiffness: 260,
                mass: 0.85,
                useNativeDriver: true,
              }).start();
            } else {
              pillTranslateX.setValue(currentState.index * sw);
            }
          }
        },
        onPanResponderTerminate: () => {
          const sw = slotWidthRef.current;
          isScrubbingRef.current = false;
          setHoverIndex(null);
          setLensActive(false);
          if (sw > 0) {
            Animated.spring(pillTranslateX, {
              toValue: stateRef.current.index * sw,
              damping: 22,
              stiffness: 260,
              useNativeDriver: true,
            }).start();
          }
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [navigation, reduceMotion]
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w !== innerWidth) {
      setInnerWidth(w);
      const sw = (w - horizontalPadding * 2) / tabCount;
      pillTranslateX.setValue(state.index * sw);
    }
  };

  const bottomOffset = Math.max(insets.bottom, Layout.tabBarBottomOffset);
  const lensScaleX = lensMorph.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.07],
  });
  const lensScaleY = lensMorph.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.14],
  });
  const refractionOpacity = lensMorph.interpolate({
    inputRange: [0, 1],
    outputRange: [0.35, 1],
  });

  const pillSurfaceStyle = {
    width: slotWidth,
    backgroundColor: theme.glassTabLens,
    borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.85)',
    transform: [
      { translateX: pillTranslateX },
      { scaleX: lensScaleX },
      { scaleY: lensScaleY },
    ],
  };

  return (
    <View style={[styles.floatingHost, { bottom: bottomOffset }]} pointerEvents="box-none">
      <GlassSurface
        variant="prominent"
        radius={Radii.dock}
        tintColor={reduceTransparency ? theme.glassSurfaceSolidFallback : theme.glassTabDock}
        style={styles.dockWidth}
      >
        <View
          style={styles.tabBarInner}
          onLayout={handleLayout}
          {...panResponder.panHandlers}
        >
          {slotWidth > 0 && (
            <Animated.View pointerEvents="none" style={[styles.slidingGlassPill, pillSurfaceStyle]}>
              {!reduceTransparency && (
                <Animated.View style={[styles.lensRefraction, { opacity: refractionOpacity }]}>
                  <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
                    <Defs>
                      <LinearGradient id={lensGradientId} x1="0%" y1="0%" x2="100%" y2="100%">
                        <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.24 : 0.65} />
                        <Stop offset="50%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.04 : 0.12} />
                        <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.14 : 0.35} />
                      </LinearGradient>
                    </Defs>
                    <Rect x="0" y="0" width="100" height="100" fill={`url(#${lensGradientId})`} />
                  </Svg>
                </Animated.View>
              )}
            </Animated.View>
          )}

          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key];
            const isFocused = state.index === index;
            const isHovered = hoverIndex === index;

            return (
              <TabItem
                key={route.key}
                routeName={route.name}
                isFocused={isFocused}
                isHovered={isHovered}
                options={options}
              />
            );
          })}
        </View>
      </GlassSurface>
    </View>
  );
};

const styles = StyleSheet.create({
  floatingHost: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 100,
  },
  dockWidth: {
    width: '100%',
  },
  tabBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    height: Layout.tabBarHeight,
    paddingHorizontal: 5,
    position: 'relative',
  },
  slidingGlassPill: {
    position: 'absolute',
    top: 5,
    bottom: 5,
    left: 5,
    borderRadius: 23,
    borderWidth: 1,
    overflow: 'hidden',
  },
  lensRefraction: {
    ...StyleSheet.absoluteFill,
  },
  tabButton: {
    flex: 1,
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  tabLabel: {
    ...Typography.caption2,
    textAlign: 'center',
  },
  tabLabelActive: {
    fontWeight: '600',
  },
  tabLabelInactive: {
    fontWeight: '500',
  },
  badge: {
    position: 'absolute',
    top: -4,
    right: -10,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
});
