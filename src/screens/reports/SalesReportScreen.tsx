import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { salesRepo } from '../../data/repositories/salesRepo';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { SalesChart } from '../../components/ui/SalesChart';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';

export const SalesReportScreen = () => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const state = useDatabaseState();

  const trendData = salesRepo.getSalesRangeSummary(7);
  const totalPeriodRevenue = trendData.reduce((sum, d) => sum + d.revenue, 0);
  const totalPeriodBills = trendData.reduce((sum, d) => sum + d.billsCount, 0);

  return (
    <GlassBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.padding,
          { paddingBottom: insets.bottom + Layout.tabBarClearance },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          7-day revenue analytics and daily bill counters.
        </Text>

        <View style={styles.kpiRow}>
          <GlassSurface variant="elevated" radius={Radii.lg} style={styles.kpiWrap} contentStyle={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>7-Day Revenue</Text>
            <Text style={[styles.kpiVal, { color: theme.primary }]}>
              {formatCurrency(totalPeriodRevenue, state.settings.currencySymbol)}
            </Text>
          </GlassSurface>

          <GlassSurface variant="elevated" radius={Radii.lg} style={styles.kpiWrap} contentStyle={styles.kpiCard}>
            <Text style={[styles.kpiLabel, { color: theme.textSecondary }]}>Total Bills</Text>
            <Text style={[styles.kpiVal, { color: theme.textPrimary }]}>{totalPeriodBills}</Text>
          </GlassSurface>
        </View>

        <SalesChart data={trendData} height={206} currencySymbol={state.settings.currencySymbol} />

        <ListGroup header="Daily Revenue Breakdown">
          {trendData.map((item, idx) => (
            <ListRow
              key={idx}
              label={item.displayDate}
              subLabel={`${item.billsCount} counter bill(s)`}
              value={formatCurrency(item.revenue, state.settings.currencySymbol)}
            />
          ))}
        </ListGroup>
      </ScrollView>
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padding: {
    padding: Spacing.lg,
  },
  subtitle: {
    ...Typography.footnote,
    marginBottom: Spacing.md,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.xs,
  },
  kpiWrap: {
    flex: 1,
  },
  kpiCard: {
    padding: Spacing.md + 2,
  },
  kpiLabel: {
    ...Typography.caption1,
    fontWeight: '600',
  },
  kpiVal: {
    ...Typography.title2,
    ...Typography.tabular,
    marginTop: 4,
  },
});
