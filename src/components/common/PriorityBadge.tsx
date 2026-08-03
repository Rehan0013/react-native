import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Priority } from '../../types/todo';
import { PRIORITIES } from '../../constants/priorities';
import { ThemeTokens } from '../../theme/colors';

interface PriorityBadgeProps {
  theme: ThemeTokens;
  priority: Priority;
  compact?: boolean;
}

export const PriorityBadge: React.FC<PriorityBadgeProps> = ({
  theme,
  priority,
  compact = false,
}) => {
  const info = PRIORITIES[priority];

  const getColors = () => {
    switch (priority) {
      case 'high':
        return { bg: theme.priorityHighBg, text: theme.priorityHigh };
      case 'medium':
        return { bg: theme.priorityMediumBg, text: theme.priorityMedium };
      case 'low':
        return { bg: theme.priorityLowBg, text: theme.priorityLow };
    }
  };

  const colors = getColors();

  return (
    <View style={[styles.badge, { backgroundColor: colors.bg }]}>
      <Text style={[styles.text, { color: colors.text }]}>
        {compact ? info.shortCode : info.label}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    alignSelf: 'flex-start',
  },
  text: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
