import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TodoStats } from '../../types/todo';
import { ThemeTokens } from '../../theme/colors';
import { ProgressBar } from '../common/ProgressBar';

interface TodoStatsCardProps {
  theme: ThemeTokens;
  stats: TodoStats;
  onViewAnalytics?: () => void;
}

export const TodoStatsCard: React.FC<TodoStatsCardProps> = ({
  theme,
  stats,
}) => {
  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surface,
          borderColor: theme.border,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View>
          <Text style={[styles.cardTag, { color: theme.primary }]}>EXECUTIVE SUMMARY</Text>
          <Text style={[styles.cardTitle, { color: theme.textPrimary }]}>Weekly Progress</Text>
        </View>
        
        <View style={[styles.streakBadge, { backgroundColor: theme.primaryLight }]}>
          <Text style={[styles.streakIcon]}>🔥</Text>
          <Text style={[styles.streakText, { color: theme.primary }]}>
            {stats.streakDays} Day Streak
          </Text>
        </View>
      </View>

      <View style={styles.metricRow}>
        <View style={styles.metricItem}>
          <Text style={[styles.metricValue, { color: theme.textPrimary }]}>
            {stats.completed}
            <Text style={[styles.metricTotal, { color: theme.textMuted }]}>/{stats.total}</Text>
          </Text>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            Tasks Completed
          </Text>
        </View>

        <View style={styles.divider} />

        <View style={styles.metricItem}>
          <Text style={[styles.metricValue, { color: theme.primary }]}>
            {stats.completionRate}%
          </Text>
          <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
            Target Achieved
          </Text>
        </View>
      </View>

      <View style={styles.progressContainer}>
        <ProgressBar theme={theme} percentage={stats.completionRate} height={6} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    marginHorizontal: 20,
    marginTop: 4,
    marginBottom: 14,
    padding: 16,
    borderRadius: 8, // Executive soft geometry
    borderWidth: 1,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 2,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  streakIcon: {
    fontSize: 12,
    marginRight: 4,
  },
  streakText: {
    fontSize: 12,
    fontWeight: '700',
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 8,
  },
  metricItem: {
    flex: 1,
  },
  metricValue: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  metricTotal: {
    fontSize: 16,
    fontWeight: '600',
  },
  metricLabel: {
    fontSize: 12,
    fontWeight: '500',
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(150, 150, 150, 0.2)',
    marginHorizontal: 16,
  },
  progressContainer: {
    marginTop: 8,
  },
});
