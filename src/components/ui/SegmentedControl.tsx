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
import { useTheme } from '../../theme/ThemeContext';
import { Radii, Typography, Spacing } from '../../theme/tokens';

interface SegmentedControlProps<T extends string> {
  values: { label: string; value: T }[];
  selectedValue: T;
  onChange: (value: T) => void;
}

/**
 * iOS 26-style Liquid Glass Segmented Control.
 * Supports tap and real-time horizontal finger scrubbing across segments
 * with a refractive glass capsule pill.
 */
export function SegmentedControl<T extends string>({
  values,
  selectedValue,
  onChange,
}: SegmentedControlProps<T>) {
  const { theme, isDark, reduceMotion, reduceTransparency } = useTheme();
  const sheenId = useId().replace(/:/g, '_');

  const [containerWidth, setContainerWidth] = useState(0);
  const [hoverIndex, setHoverIndex] = useState<number | null>(null);

  const selectedIndex = Math.max(0, values.findIndex(v => v.value === selectedValue));
  const translateX = useRef(new Animated.Value(0)).current;
  const pillMorph = useRef(new Animated.Value(0)).current;

  const padding = 3;
  const count = Math.max(1, values.length);
  const segmentWidth = containerWidth > 0 ? (containerWidth - padding * 2) / count : 0;

  const segWidthRef = useRef(0);
  const countRef = useRef(count);
  const valuesRef = useRef(values);
  const selectedIndexRef = useRef(selectedIndex);
  const startXRef = useRef(0);
  const isScrubbingRef = useRef(false);

  segWidthRef.current = segmentWidth;
  countRef.current = count;
  valuesRef.current = values;
  selectedIndexRef.current = selectedIndex;

  useEffect(() => {
    if (segmentWidth <= 0 || isScrubbingRef.current) return;
    const targetX = selectedIndex * segmentWidth;
    if (reduceMotion) {
      translateX.setValue(targetX);
    } else {
      Animated.spring(translateX, {
        toValue: targetX,
        damping: 22,
        stiffness: 280,
        mass: 0.8,
        useNativeDriver: true,
      }).start();
    }
  }, [selectedIndex, segmentWidth, reduceMotion, translateX]);

  const setMorphActive = (active: boolean) => {
    if (reduceMotion) {
      pillMorph.setValue(active ? 1 : 0);
      return;
    }
    Animated.spring(pillMorph, {
      toValue: active ? 1 : 0,
      damping: 18,
      stiffness: 320,
      mass: 0.75,
      useNativeDriver: true,
    }).start();
  };

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => segWidthRef.current > 0,
        onMoveShouldSetPanResponder: () => segWidthRef.current > 0,
        onPanResponderTerminationRequest: () => false,
        onPanResponderGrant: evt => {
          const sw = segWidthRef.current;
          const cnt = countRef.current;
          if (sw <= 0) return;

          isScrubbingRef.current = true;
          const touchX = evt.nativeEvent.locationX - padding;
          const touchedIdx = Math.max(0, Math.min(cnt - 1, Math.floor(touchX / sw)));
          startXRef.current = touchedIdx * sw;
          setHoverIndex(touchedIdx);
          setMorphActive(true);

          if (!reduceMotion) {
            Animated.spring(translateX, {
              toValue: touchedIdx * sw,
              damping: 20,
              stiffness: 300,
              mass: 0.75,
              useNativeDriver: true,
            }).start();
          }
        },
        onPanResponderMove: (_, gestureState) => {
          const sw = segWidthRef.current;
          const cnt = countRef.current;
          if (sw <= 0) return;

          const maxTravel = (cnt - 1) * sw;
          const nextX = Math.max(0, Math.min(maxTravel, startXRef.current + gestureState.dx));
          translateX.setValue(nextX);

          const centerX = nextX + sw / 2;
          const idx = Math.max(0, Math.min(cnt - 1, Math.floor(centerX / sw)));
          setHoverIndex(idx);
        },
        onPanResponderRelease: (evt, gestureState) => {
          const sw = segWidthRef.current;
          const cnt = countRef.current;
          isScrubbingRef.current = false;
          setMorphActive(false);

          if (sw <= 0) {
            setHoverIndex(null);
            return;
          }

          const isTap = Math.abs(gestureState.dx) < 6 && Math.abs(gestureState.dy) < 6;
          let targetIdx: number;
          if (isTap) {
            const touchX = evt.nativeEvent.locationX - padding;
            targetIdx = Math.max(0, Math.min(cnt - 1, Math.floor(touchX / sw)));
          } else {
            const maxTravel = (cnt - 1) * sw;
            const releaseX = Math.max(0, Math.min(maxTravel, startXRef.current + gestureState.dx));
            targetIdx = Math.max(0, Math.min(cnt - 1, Math.round(releaseX / sw)));
          }

          setHoverIndex(null);
          const chosen = valuesRef.current[targetIdx];
          if (chosen && targetIdx !== selectedIndexRef.current) {
            onChange(chosen.value);
          } else if (!reduceMotion) {
            Animated.spring(translateX, {
              toValue: selectedIndexRef.current * sw,
              damping: 22,
              stiffness: 280,
              useNativeDriver: true,
            }).start();
          } else {
            translateX.setValue(selectedIndexRef.current * sw);
          }
        },
        onPanResponderTerminate: () => {
          const sw = segWidthRef.current;
          isScrubbingRef.current = false;
          setHoverIndex(null);
          setMorphActive(false);
          if (sw > 0) {
            Animated.spring(translateX, {
              toValue: selectedIndexRef.current * sw,
              damping: 22,
              stiffness: 280,
              useNativeDriver: true,
            }).start();
          }
        },
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [reduceMotion]
  );

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w !== containerWidth) {
      setContainerWidth(w);
      const segW = (w - padding * 2) / count;
      translateX.setValue(selectedIndex * segW);
    }
  };

  const pillScaleX = pillMorph.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.04],
  });
  const pillScaleY = pillMorph.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.08],
  });

  const pillSurfaceStyle = {
    width: segmentWidth,
    backgroundColor: theme.segmentedActiveBackground,
    borderColor: isDark ? 'rgba(255, 255, 255, 0.16)' : 'rgba(255, 255, 255, 0.9)',
    transform: [{ translateX }, { scaleX: pillScaleX }, { scaleY: pillScaleY }],
  };

  return (
    <View
      onLayout={handleLayout}
      style={[
        styles.container,
        {
          backgroundColor: theme.segmentedBackground,
          borderColor: theme.border,
        },
      ]}
      {...panResponder.panHandlers}
    >
      {segmentWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={[styles.slidingPill, pillSurfaceStyle]}
        >
          {!reduceTransparency && (
            <View style={styles.pillSheen}>
              <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
                <Defs>
                  <LinearGradient id={sheenId} x1="0%" y1="0%" x2="90%" y2="100%">
                    <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.16 : 0.65} />
                    <Stop offset="55%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.02 : 0.1} />
                    <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100" height="100" fill={`url(#${sheenId})`} />
              </Svg>
            </View>
          )}
        </Animated.View>
      )}

      {values.map((item, idx) => {
        const isSelected = hoverIndex !== null ? hoverIndex === idx : item.value === selectedValue;
        return (
          <View key={item.value} style={styles.segment} pointerEvents="none">
            <Text
              numberOfLines={1}
              style={[
                styles.label,
                { color: isSelected ? theme.textPrimary : theme.textSecondary },
                isSelected && styles.selectedLabel,
              ]}
            >
              {item.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: Radii.md,
    borderWidth: 1,
    padding: 3,
    marginVertical: Spacing.xs,
    position: 'relative',
    minHeight: 40,
  },
  slidingPill: {
    position: 'absolute',
    top: 3,
    bottom: 3,
    left: 3,
    borderRadius: Radii.sm + 1,
    borderWidth: 1,
    overflow: 'hidden',
  },
  pillSheen: {
    ...StyleSheet.absoluteFill,
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.xs + 2,
    paddingHorizontal: Spacing.xs,
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  label: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  selectedLabel: {
    fontWeight: '600',
  },
});
