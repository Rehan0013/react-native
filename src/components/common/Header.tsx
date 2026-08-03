import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { ThemeTokens } from '../../theme/colors';
import { getFormattedDate, getGreeting } from '../../utils/date';

interface HeaderProps {
  theme: ThemeTokens;
  isDark: boolean;
  onToggleTheme: () => void;
  activeCount: number;
  highPriorityCount: number;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  isDark,
  onToggleTheme,
  activeCount,
  highPriorityCount,
}) => {
  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.topRow}>
        <View>
          <Text style={[styles.brandLabel, { color: theme.primary }]}>
            EXECUTIVE TASKFLOW
          </Text>
          <Text style={[styles.title, { color: theme.textPrimary }]}>
            {getGreeting()}
          </Text>
        </View>

        <View style={styles.actionGroup}>
          {highPriorityCount > 0 && (
            <View style={[styles.alertChip, { backgroundColor: theme.priorityHighBg }]}>
              <Text style={[styles.alertDot, { color: theme.priorityHigh }]}>●</Text>
              <Text style={[styles.alertText, { color: theme.priorityHigh }]}>
                {highPriorityCount} Urgent
              </Text>
            </View>
          )}

          <TouchableOpacity
            style={[
              styles.themeToggle,
              {
                backgroundColor: theme.surface,
                borderColor: theme.border,
              },
            ]}
            onPress={onToggleTheme}
            activeOpacity={0.7}
          >
            <Text style={styles.themeIcon}>{isDark ? '☀️' : '🌙'}</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.subtitleRow}>
        <Text style={[styles.dateText, { color: theme.textSecondary }]}>
          {getFormattedDate()}
        </Text>
        <Text style={[styles.badgeText, { color: theme.textMuted }]}>
          {activeCount} pending tasks
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  brandLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginBottom: 2,
    fontFamily: 'System',
  },
  title: {
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  actionGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  alertChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    gap: 4,
  },
  alertDot: {
    fontSize: 8,
  },
  alertText: {
    fontSize: 12,
    fontWeight: '700',
  },
  themeToggle: {
    width: 40,
    height: 40,
    borderRadius: 8,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  themeIcon: {
    fontSize: 18,
  },
  subtitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  dateText: {
    fontSize: 14,
    fontWeight: '500',
  },
  badgeText: {
    fontSize: 13,
    fontWeight: '500',
  },
});
