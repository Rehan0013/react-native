import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '../../hooks/useDatabase';
import { Radii, Typography, Spacing } from '../../theme/tokens';

interface SegmentedControlProps<T extends string> {
  values: { label: string; value: T }[];
  selectedValue: T;
  onChange: (value: T) => void;
}

export function SegmentedControl<T extends string>({
  values,
  selectedValue,
  onChange,
}: SegmentedControlProps<T>) {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.segmentedBackground }]}>
      {values.map(item => {
        const isSelected = item.value === selectedValue;
        return (
          <Pressable
            key={item.value}
            onPress={() => onChange(item.value)}
            style={[
              styles.segment,
              isSelected && [
                styles.selectedSegment,
                { backgroundColor: theme.segmentedActiveBackground, shadowColor: '#000' },
              ],
            ]}
          >
            <Text
              style={[
                styles.label,
                { color: isSelected ? theme.textPrimary : theme.textSecondary },
                isSelected && { fontWeight: '600' },
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: Radii.md,
    padding: 3,
    marginVertical: Spacing.sm,
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.xs + 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: Radii.sm,
  },
  selectedSegment: {
    elevation: 2,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
  },
  label: {
    ...Typography.footnote,
  },
});
