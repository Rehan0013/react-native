import React, { useEffect, useId, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  StyleSheet,
  View,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { useTheme } from '../../theme/ThemeContext';

interface LiquidGlassSwitchProps {
  value: boolean;
  onValueChange: (nextValue: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
}

const TRACK_WIDTH = 60;
const TRACK_HEIGHT = 32;
const TRACK_PADDING = 2;
const THUMB_WIDTH = 34;
const THUMB_HEIGHT = 28;
const MAX_TRAVEL = TRACK_WIDTH - TRACK_PADDING * 2 - THUMB_WIDTH;

/**
 * iOS 26-inspired Liquid Glass Toggle Switch.
 * Pressing or dragging across the switch morphs the thumb into a translucent
 * refractive glass droplet that tracks the finger 1:1 and snaps with spring physics.
 */
export const LiquidGlassSwitch: React.FC<LiquidGlassSwitchProps> = ({
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
}) => {
  const { theme, isDark, reduceMotion, reduceTransparency } = useTheme();
  const sheenId = useId().replace(/:/g, '_');

  const progress = useRef(new Animated.Value(value ? 1 : 0)).current;
  const dropletMorph = useRef(new Animated.Value(0)).current;
  const currentProgressRef = useRef(value ? 1 : 0);
  const valueRef = useRef(value);
  const startProgressRef = useRef(value ? 1 : 0);
  const [isActiveGesture, setIsActiveGesture] = useState(false);

  valueRef.current = value;

  useEffect(() => {
    const id = progress.addListener(({ value: v }) => {
      currentProgressRef.current = v;
    });
    return () => progress.removeListener(id);
  }, [progress]);

  useEffect(() => {
    if (isActiveGesture) return;
    const target = value ? 1 : 0;
    if (reduceMotion) {
      progress.setValue(target);
    } else {
      Animated.spring(progress, {
        toValue: target,
        damping: 18,
        stiffness: 280,
        mass: 0.75,
        useNativeDriver: true,
      }).start();
    }
  }, [value, isActiveGesture, reduceMotion, progress]);

  const setMorphActive = (active: boolean) => {
    setIsActiveGesture(active);
    if (reduceMotion) {
      dropletMorph.setValue(active ? 1 : 0);
      return;
    }
    Animated.spring(dropletMorph, {
      toValue: active ? 1 : 0,
      damping: 16,
      stiffness: 320,
      mass: 0.7,
      useNativeDriver: true,
    }).start();
  };

  const commitValue = (nextVal: boolean) => {
    const target = nextVal ? 1 : 0;
    if (reduceMotion) {
      progress.setValue(target);
    } else {
      Animated.spring(progress, {
        toValue: target,
        damping: 17,
        stiffness: 290,
        mass: 0.75,
        useNativeDriver: true,
      }).start();
    }
    if (nextVal !== valueRef.current) {
      onValueChange(nextVal);
    }
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabled,
      onMoveShouldSetPanResponder: () => !disabled,
      onPanResponderTerminationRequest: () => false,
      onPanResponderGrant: () => {
        startProgressRef.current = currentProgressRef.current;
        setMorphActive(true);
      },
      onPanResponderMove: (_, gestureState) => {
        const deltaProgress = gestureState.dx / MAX_TRAVEL;
        const clamped = Math.max(0, Math.min(1, startProgressRef.current + deltaProgress));
        progress.setValue(clamped);
      },
      onPanResponderRelease: (_, gestureState) => {
        setMorphActive(false);
        const isTap = Math.abs(gestureState.dx) < 5 && Math.abs(gestureState.dy) < 5;
        if (isTap) {
          commitValue(!valueRef.current);
          return;
        }
        if (Math.abs(gestureState.vx) > 0.25) {
          commitValue(gestureState.vx > 0);
          return;
        }
        commitValue(currentProgressRef.current >= 0.5);
      },
      onPanResponderTerminate: () => {
        setMorphActive(false);
        commitValue(valueRef.current);
      },
    })
  ).current;

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, MAX_TRAVEL],
  });

  const thumbScaleX = dropletMorph.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.22],
  });

  const thumbScaleY = dropletMorph.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.18],
  });

  // Solid thumb when resting, refractive semi-clear glass droplet while hovering/dragging
  const glassDropletOpacity = reduceTransparency
    ? 0
    : dropletMorph.interpolate({
        inputRange: [0, 1],
        outputRange: [0, 1],
      });

  const solidThumbOpacity = reduceTransparency
    ? 1
    : dropletMorph.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0.18],
      });

  const offTrackBg = isDark ? '#252E3D' : '#D5DCE6';
  const onTrackBg = theme.success;
  const trackStyle = {
    backgroundColor: offTrackBg,
    borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,23,42,0.08)',
  };
  const bevelStyle = {
    borderColor: isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.5)',
  };
  const solidThumbStyle = {
    opacity: solidThumbOpacity,
    borderColor: isDark ? 'rgba(255,255,255,0.4)' : 'rgba(15,23,42,0.06)',
  };
  const glassDropletStyle = {
    opacity: glassDropletOpacity,
    backgroundColor: isDark ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.55)',
  };

  return (
    <View
      accessible
      accessibilityRole="switch"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ checked: value, disabled }}
      style={[styles.hitWrapper, disabled && styles.disabled]}
      {...panResponder.panHandlers}
    >
      <View style={[styles.track, trackStyle]}>
        {/* Active Track Layer (GPU opacity fade) */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.activeTrackFill,
            {
              backgroundColor: onTrackBg,
              opacity: progress,
            },
          ]}
        />

        {/* Subtle inner specular bevel on track */}
        <View pointerEvents="none" style={[styles.trackInnerBevel, bevelStyle]} />

        {/* Morphing Liquid Glass Thumb */}
        <Animated.View
          pointerEvents="none"
          style={[
            styles.thumbBase,
            {
              transform: [
                { translateX },
                { scaleX: thumbScaleX },
                { scaleY: thumbScaleY },
              ],
            },
          ]}
        >
          {/* Resting Crisp Capsule */}
          <Animated.View style={[styles.solidThumb, solidThumbStyle]} />

          {/* Interactive Refractive Glass Droplet Layer (visible while pressing / dragging) */}
          {!reduceTransparency && (
            <Animated.View style={[styles.glassDroplet, glassDropletStyle]}>
              <Svg width="100%" height="100%" preserveAspectRatio="none" viewBox="0 0 100 100">
                <Defs>
                  <LinearGradient id={sheenId} x1="0%" y1="0%" x2="80%" y2="100%">
                    <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={0.85} />
                    <Stop offset="45%" stopColor="#FFFFFF" stopOpacity={0.18} />
                    <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0.55} />
                  </LinearGradient>
                </Defs>
                <Rect x="0" y="0" width="100" height="100" fill={`url(#${sheenId})`} />
              </Svg>
            </Animated.View>
          )}
        </Animated.View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  hitWrapper: {
    paddingVertical: 6,
    paddingHorizontal: 2,
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.5,
  },
  track: {
    width: TRACK_WIDTH,
    height: TRACK_HEIGHT,
    borderRadius: TRACK_HEIGHT / 2,
    padding: TRACK_PADDING,
    justifyContent: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    overflow: 'visible',
  },
  activeTrackFill: {
    ...StyleSheet.absoluteFill,
    borderRadius: TRACK_HEIGHT / 2,
  },
  trackInnerBevel: {
    ...StyleSheet.absoluteFill,
    borderRadius: TRACK_HEIGHT / 2,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  thumbBase: {
    width: THUMB_WIDTH,
    height: THUMB_HEIGHT,
    borderRadius: THUMB_HEIGHT / 2,
    position: 'relative',
  },
  solidThumb: {
    ...StyleSheet.absoluteFill,
    borderRadius: THUMB_HEIGHT / 2,
    borderWidth: StyleSheet.hairlineWidth,
    backgroundColor: '#FFFFFF',
  },
  glassDroplet: {
    ...StyleSheet.absoluteFill,
    borderRadius: THUMB_HEIGHT / 2,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.92)',
    overflow: 'hidden',
  },
});
