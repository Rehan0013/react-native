import React from 'react';
import { View, TouchableOpacity, Text, StyleSheet } from 'react-native';
import { FilterType, TodoStats } from '../../types/todo';
import { ThemeTokens } from '../../theme/colors';

interface FilterTabsProps {
  theme: ThemeTokens;
  activeFilter: FilterType;
  onSelectFilter: (filter: FilterType) => void;
  stats: TodoStats;
}

export const FilterTabs: React.FC<FilterTabsProps> = ({
  theme,
  activeFilter,
  onSelectFilter,
  stats,
}) => {
  const tabs: { key: FilterType; label: string; count: number }[] = [
    { key: 'all', label: 'All', count: stats.total },
    { key: 'active', label: 'Active', count: stats.active },
    { key: 'completed', label: 'Done', count: stats.completed },
    { key: 'starred', label: 'Starred', count: stats.starred },
  ];

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
          borderBottomColor: theme.border,
        },
      ]}
    >
      {tabs.map(tab => {
        const isSelected = activeFilter === tab.key;
        return (
          <TouchableOpacity
            key={tab.key}
            style={[
              styles.tab,
              isSelected && {
                borderBottomColor: theme.primary,
                borderBottomWidth: 2,
              },
            ]}
            onPress={() => onSelectFilter(tab.key)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.tabLabel,
                {
                  color: isSelected ? theme.primary : theme.textSecondary,
                  fontWeight: isSelected ? '700' : '500',
                },
              ]}
            >
              {tab.label}
            </Text>

            <View
              style={[
                styles.countBadge,
                {
                  backgroundColor: isSelected
                    ? theme.primaryLight
                    : theme.surfaceSubtle,
                },
              ]}
            >
              <Text
                style={[
                  styles.countText,
                  {
                    color: isSelected ? theme.primary : theme.textMuted,
                  },
                ]}
              >
                {tab.count}
              </Text>
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 12,
    borderBottomWidth: 1,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 10,
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabLabel: {
    fontSize: 13,
  },
  countBadge: {
    marginLeft: 6,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 8,
  },
  countText: {
    fontSize: 11,
    fontWeight: '700',
  },
});
