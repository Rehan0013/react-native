import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { ThemeTokens } from '../theme/colors';
import { useTodos } from '../hooks/useTodos';
import { CATEGORIES, CATEGORY_ICONS } from '../constants/categories';
import { ProgressBar } from '../components/common/ProgressBar';

interface AnalyticsScreenProps {
  theme: ThemeTokens;
  onBack: () => void;
}

export const AnalyticsScreen: React.FC<AnalyticsScreenProps> = ({
  theme,
  onBack,
}) => {
  const { allTodos, stats } = useTodos();

  // Breakdown by priority
  const highTotal = allTodos.filter(t => t.priority === 'high').length;
  const highDone = allTodos.filter(t => t.priority === 'high' && t.isCompleted).length;
  const medTotal = allTodos.filter(t => t.priority === 'medium').length;
  const medDone = allTodos.filter(t => t.priority === 'medium' && t.isCompleted).length;
  const lowTotal = allTodos.filter(t => t.priority === 'low').length;
  const lowDone = allTodos.filter(t => t.priority === 'low' && t.isCompleted).length;

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      {/* Executive Analytics Top Bar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={onBack}>
          <Text style={[styles.backText, { color: theme.primary }]}>← Back</Text>
        </TouchableOpacity>
        <Text style={[styles.screenTitle, { color: theme.textPrimary }]}>
          Productivity Insights
        </Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Main Metric Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.cardTag, { color: theme.primary }]}>
            PERFORMANCE OVERVIEW
          </Text>
          <View style={styles.mainRateRow}>
            <Text style={[styles.bigPercent, { color: theme.primary }]}>
              {stats.completionRate}%
            </Text>
            <View style={styles.rateDetail}>
              <Text style={[styles.rateTitle, { color: theme.textPrimary }]}>
                {stats.completed} of {stats.total} Tasks Completed
              </Text>
              <Text style={[styles.rateSub, { color: theme.textMuted }]}>
                {stats.active} tasks pending in pipeline
              </Text>
            </View>
          </View>
          <ProgressBar theme={theme} percentage={stats.completionRate} height={8} />
        </View>

        {/* Priority Breakdown Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.cardTag, { color: theme.primary }]}>
            PRIORITY DISTRIBUTION
          </Text>

          <View style={styles.priorityItem}>
            <View style={styles.priorityHeader}>
              <Text style={[styles.priorityName, { color: theme.priorityHigh }]}>
                High Priority
              </Text>
              <Text style={[styles.priorityCount, { color: theme.textSecondary }]}>
                {highDone}/{highTotal} done
              </Text>
            </View>
            <ProgressBar
              theme={theme}
              percentage={highTotal > 0 ? Math.round((highDone / highTotal) * 100) : 0}
              height={5}
            />
          </View>

          <View style={styles.priorityItem}>
            <View style={styles.priorityHeader}>
              <Text style={[styles.priorityName, { color: theme.priorityMedium }]}>
                Medium Priority
              </Text>
              <Text style={[styles.priorityCount, { color: theme.textSecondary }]}>
                {medDone}/{medTotal} done
              </Text>
            </View>
            <ProgressBar
              theme={theme}
              percentage={medTotal > 0 ? Math.round((medDone / medTotal) * 100) : 0}
              height={5}
            />
          </View>

          <View style={styles.priorityItem}>
            <View style={styles.priorityHeader}>
              <Text style={[styles.priorityName, { color: theme.priorityLow }]}>
                Low Priority
              </Text>
              <Text style={[styles.priorityCount, { color: theme.textSecondary }]}>
                {lowDone}/{lowTotal} done
              </Text>
            </View>
            <ProgressBar
              theme={theme}
              percentage={lowTotal > 0 ? Math.round((lowDone / lowTotal) * 100) : 0}
              height={5}
            />
          </View>
        </View>

        {/* Category Breakdown Card */}
        <View
          style={[
            styles.card,
            { backgroundColor: theme.surface, borderColor: theme.border },
          ]}
        >
          <Text style={[styles.cardTag, { color: theme.primary }]}>
            CATEGORY DISTRIBUTION
          </Text>

          {CATEGORIES.map(cat => {
            const catTotal = allTodos.filter(t => t.category === cat).length;
            const catDone = allTodos.filter(t => t.category === cat && t.isCompleted).length;
            const pct = catTotal > 0 ? Math.round((catDone / catTotal) * 100) : 0;

            return (
              <View key={cat} style={styles.catItem}>
                <View style={styles.catHeader}>
                  <View style={styles.catTitleRow}>
                    <Text style={styles.catIcon}>{CATEGORY_ICONS[cat]}</Text>
                    <Text style={[styles.catName, { color: theme.textPrimary }]}>
                      {cat}
                    </Text>
                  </View>
                  <Text style={[styles.catCount, { color: theme.textMuted }]}>
                    {catDone}/{catTotal} ({pct}%)
                  </Text>
                </View>
                <ProgressBar theme={theme} percentage={pct} height={4} />
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  backBtn: {
    paddingVertical: 4,
  },
  backText: {
    fontSize: 15,
    fontWeight: '700',
  },
  screenTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  placeholder: {
    width: 50,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  card: {
    padding: 16,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 16,
  },
  cardTag: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 12,
  },
  mainRateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  bigPercent: {
    fontSize: 36,
    fontWeight: '900',
    marginRight: 16,
  },
  rateDetail: {
    flex: 1,
  },
  rateTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  rateSub: {
    fontSize: 13,
    marginTop: 2,
  },
  priorityItem: {
    marginBottom: 14,
  },
  priorityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  priorityName: {
    fontSize: 13,
    fontWeight: '700',
  },
  priorityCount: {
    fontSize: 12,
    fontWeight: '500',
  },
  catItem: {
    marginBottom: 14,
  },
  catHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  catTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  catIcon: {
    fontSize: 14,
    marginRight: 6,
  },
  catName: {
    fontSize: 14,
    fontWeight: '600',
  },
  catCount: {
    fontSize: 12,
    fontWeight: '500',
  },
});
