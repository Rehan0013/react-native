import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Platform,
} from 'react-native';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';

interface TabItemProps {
  route: any;
  index: number;
  isFocused: boolean;
  options: any;
  onPress: () => void;
  onLongPress: () => void;
}

const TabItem: React.FC<TabItemProps> = ({
  route,
  index: _index,
  isFocused,
  options,
  onPress,
  onLongPress,
}) => {
  const { theme, isDark } = useTheme();

  // Animation values
  const scaleAnim = useRef(new Animated.Value(isFocused ? 1.12 : 1)).current;
  const pillScaleAnim = useRef(new Animated.Value(isFocused ? 1 : 0)).current;
  const labelOpacityAnim = useRef(new Animated.Value(isFocused ? 1 : 0.65)).current;
  const labelTranslateYAnim = useRef(new Animated.Value(isFocused ? 0 : 2)).current;
  const touchScaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: isFocused ? 1.12 : 1,
        friction: 6,
        tension: 100,
        useNativeDriver: true,
      }),
      Animated.spring(pillScaleAnim, {
        toValue: isFocused ? 1 : 0,
        friction: 7,
        tension: 90,
        useNativeDriver: true,
      }),
      Animated.timing(labelOpacityAnim, {
        toValue: isFocused ? 1 : 0.65,
        duration: 200,
        useNativeDriver: true,
      }),
      Animated.spring(labelTranslateYAnim, {
        toValue: isFocused ? 0 : 2,
        friction: 8,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
  }, [isFocused]);

  const handlePressIn = () => {
    Animated.spring(touchScaleAnim, {
      toValue: 0.88,
      friction: 6,
      tension: 150,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(touchScaleAnim, {
      toValue: 1,
      friction: 5,
      tension: 120,
      useNativeDriver: true,
    }).start();
  };

  const label =
    options.tabBarLabel !== undefined
      ? options.tabBarLabel
      : options.title !== undefined
      ? options.title
      : route.name;

  const activeColor = theme.primary;
  const inactiveColor = isDark ? 'rgba(235, 235, 245, 0.5)' : '#8E8E93';
  const pillBgColor = isDark
    ? 'rgba(10, 132, 255, 0.18)'
    : 'rgba(0, 122, 255, 0.12)';

  const iconColor = isFocused ? activeColor : inactiveColor;

  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={isFocused ? { selected: true } : {}}
      accessibilityLabel={options.tabBarAccessibilityLabel || (typeof label === 'string' ? label : route.name)}
      testID={options.tabBarButtonTestID}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      activeOpacity={1}
      style={styles.tabButton}
    >
      <Animated.View
        style={[
          styles.tabContent,
          {
            transform: [{ scale: touchScaleAnim }],
          },
        ]}
      >
        {/* Animated Capsule/Pill Background */}
        <Animated.View
          style={[
            styles.pillIndicator,
            {
              backgroundColor: pillBgColor,
              opacity: pillScaleAnim,
              transform: [
                {
                  scaleX: pillScaleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1],
                  }),
                },
                {
                  scaleY: pillScaleAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [0.5, 1],
                  }),
                },
              ],
            },
          ]}
        />

        {/* Animated Icon */}
        <Animated.View
          style={[
            styles.iconWrapper,
            {
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {options.tabBarIcon ? (
            options.tabBarIcon({
              focused: isFocused,
              color: iconColor,
              size: 22,
            })
          ) : null}

          {/* Optional Tab Badge */}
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

        {/* Animated Label */}
        <Animated.View
          style={{
            opacity: labelOpacityAnim,
            transform: [{ translateY: labelTranslateYAnim }],
          }}
        >
          <Text
            numberOfLines={1}
            style={[
              styles.tabLabel,
              {
                color: isFocused ? activeColor : inactiveColor,
                fontWeight: isFocused ? '600' : '500',
              },
            ]}
          >
            {label}
          </Text>
        </Animated.View>

        {/* Active Dot Accent */}
        {isFocused && (
          <View
            style={[
              styles.activeDot,
              {
                backgroundColor: activeColor,
              },
            ]}
          />
        )}
      </Animated.View>
    </TouchableOpacity>
  );
};

export const AnimatedTabBar: React.FC<BottomTabBarProps> = ({
  state,
  descriptors,
  navigation,
}) => {
  const { theme, isDark } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.tabBarContainer,
        {
          backgroundColor: theme.cardBackground,
          borderTopColor: isDark ? 'rgba(255, 255, 255, 0.08)' : theme.border,
          paddingBottom: Math.max(insets.bottom, 6),
          ...Platform.select({
            ios: {
              shadowColor: '#000',
              shadowOffset: { width: 0, height: -3 },
              shadowOpacity: isDark ? 0.35 : 0.06,
              shadowRadius: 8,
            },
            android: {
              elevation: 12,
            },
          }),
        },
      ]}
    >
      <View style={styles.tabBarInner}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });

            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name, route.params);
            }
          };

          const onLongPress = () => {
            navigation.emit({
              type: 'tabLongPress',
              target: route.key,
            });
          };

          return (
            <TabItem
              key={route.key}
              route={route}
              index={index}
              isFocused={isFocused}
              options={options}
              onPress={onPress}
              onLongPress={onLongPress}
            />
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  tabBarContainer: {
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 6,
  },
  tabBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    height: 56,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 2,
  },
  tabContent: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    position: 'relative',
    minWidth: 64,
  },
  pillIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    borderRadius: 16,
  },
  iconWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 2,
  },
  tabLabel: {
    fontSize: 11,
    letterSpacing: -0.2,
    textAlign: 'center',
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
  activeDot: {
    position: 'absolute',
    bottom: -2,
    width: 4,
    height: 4,
    borderRadius: 2,
  },
});
