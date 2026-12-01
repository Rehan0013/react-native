import React from 'react';
import { ScrollView, Pressable, Text, StyleSheet, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Radii, Spacing, Typography } from '../../theme/tokens';

export interface FilterOption<T extends string> {
  label: string;
  value: T;
  count?: number;
}

interface GlassFilterBarProps<T extends string> {
  options: FilterOption<T>[];
  selectedValue: T;
  onChange: (value: T) => void;
  style?: StyleProp<ViewStyle>;
}

export function GlassFilterBar<T extends string>({
  options,
  selectedValue,
  onChange,
  style,
}: GlassFilterBarProps<T>) {
  const { theme } = useTheme();

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={[styles.scrollContent, style]}
    >
      {options.map(option => {
        const isSelected = option.value === selectedValue;
        const labelColorStyle = isSelected ? styles.labelColorActive : { color: theme.textSecondary };
        return (
          <Pressable
            key={option.value}
            onPress={() => onChange(option.value)}
            style={({ pressed }) => [
              styles.pill,
              {
                backgroundColor: isSelected ? theme.primary : theme.cardBackground,
                borderColor: isSelected ? theme.primary : theme.border,
                transform: [{ scale: pressed ? 0.96 : 1 }],
              },
            ]}
          >
            <Text
              numberOfLines={1}
              style={[styles.label, labelColorStyle, isSelected && styles.labelActive]}
            >
              {option.count !== undefined ? `${option.label} (${option.count})` : option.label}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingVertical: Spacing.xs,
    gap: Spacing.sm,
  },
  pill: {
    minHeight: 34,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  labelColorActive: {
    color: '#FFFFFF',
  },
  labelActive: {
    fontWeight: '600',
  },
});
