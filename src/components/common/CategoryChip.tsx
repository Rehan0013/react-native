import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { Category } from '../../types/todo';
import { CATEGORY_ICONS } from '../../constants/categories';
import { ThemeTokens } from '../../theme/colors';

interface CategoryChipProps {
  theme: ThemeTokens;
  category: Category | 'All';
  selected: boolean;
  onPress: () => void;
  count?: number;
}

export const CategoryChip: React.FC<CategoryChipProps> = ({
  theme,
  category,
  selected,
  onPress,
  count,
}) => {
  const icon = category !== 'All' ? CATEGORY_ICONS[category] : '📌';

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? theme.primary : theme.surface,
          borderColor: selected ? theme.primary : theme.border,
        },
      ]}
    >
      <Text style={styles.icon}>{icon}</Text>
      <Text
        style={[
          styles.label,
          {
            color: selected ? theme.onPrimary : theme.textSecondary,
            fontWeight: selected ? '700' : '500',
          },
        ]}
      >
        {category}
      </Text>
      {count !== undefined && count > 0 && (
        <Text
          style={[
            styles.count,
            {
              backgroundColor: selected ? 'rgba(255,255,255,0.25)' : theme.surfaceSubtle,
              color: selected ? theme.onPrimary : theme.textMuted,
            },
          ]}
        >
          {count}
        </Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 8,
  },
  icon: {
    fontSize: 13,
    marginRight: 6,
  },
  label: {
    fontSize: 13,
  },
  count: {
    marginLeft: 6,
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
  },
});
