import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { salesRepo } from '../../data/repositories/salesRepo';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { SalesChart } from '../../components/ui/SalesChart';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { TrendingUp, ShoppingBag, DollarSign } from 'lucide-react-native';

export const SalesReportScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  useDatabaseState();

  const trendData = salesRepo.getSalesRangeSummary(7);
  const totalPeriodRevenue = trendData.reduce((sum, d) => sum + d.revenue, 0);
  const totalPeriodBills = trendData.reduce((sum, d) => sum + d.billsCount, 0);

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.padding}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Sales Performance</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Revenue analytics and daily bill counters.
        </Text>

        {/* Overview KPI Row */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
            <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>7-Day Revenue</Text>
            <Text style={[styles.kpiVal, { color: theme.primary }]}>{formatCurrency(totalPeriodRevenue)}</Text>
          </View>

          <View style={[styles.kpiCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
            <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>Total Bills</Text>
            <Text style={[styles.kpiVal, { color: theme.textPrimary }]}>{totalPeriodBills}</Text>
          </View>
        </View>

        {/* Flat SVG Chart */}
        <SalesChart data={trendData} height={200} />

        {/* Daily Breakdown List */}
        <ListGroup header="Daily Revenue Breakdown">
          {trendData.map((item, idx) => (
            <ListRow
              key={idx}
              label={item.displayDate}
              subLabel={`${item.billsCount} counter bill(s)`}
              value={formatCurrency(item.revenue)}
            />
          ))}
        </ListGroup>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padding: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  title: {
    ...Typography.title1,
  },
  subtitle: {
    ...Typography.footnote,
    marginTop: 4,
    marginBottom: Spacing.md,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.sm,
  },
  kpiCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  kpiLabel: {
    ...Typography.footnote,
  },
  kpiVal: {
    ...Typography.title2,
    marginTop: 4,
  },
});
