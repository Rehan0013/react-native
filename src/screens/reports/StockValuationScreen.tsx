import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { settingsRepo } from '../../data/repositories/settingsRepo';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';

export const StockValuationScreen = () => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const state = useDatabaseState();

  const valuation = settingsRepo.getInventoryValuation();
  const currency = state.settings.currencySymbol;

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
          Total financial value of pharmacy inventory at purchase cost vs retail MRP.
        </Text>

        <GlassSurface variant="regular" radius={Radii.md} style={styles.highlightWrap} contentStyle={styles.highlightCard}>
          <Text style={[styles.hlLabel, { color: theme.textSecondary }]}>Inventory value (cost)</Text>
          <Text style={[styles.hlValue, { color: theme.textPrimary }]}>
            {formatCurrency(valuation.totalCostValue, currency)}
          </Text>

          <View style={[styles.hlDivider, { backgroundColor: theme.divider }]} />

          <View style={styles.hlRow}>
            <View>
              <Text style={[styles.subLabel, { color: theme.textSecondary }]}>Value at MRP</Text>
              <Text style={[styles.subValue, { color: theme.textPrimary }]}>
                {formatCurrency(valuation.totalMrpValue, currency)}
              </Text>
            </View>
            <View style={styles.alignRight}>
              <Text style={[styles.subLabel, { color: theme.textSecondary }]}>Potential profit</Text>
              <Text style={[styles.subValue, { color: theme.success }]}>
                {formatCurrency(valuation.totalPotentialProfit, currency)}
              </Text>
            </View>
          </View>
        </GlassSurface>

        <ListGroup header="Inventory statistics">
          <ListRow label="Unique medicines" value={valuation.totalMedicinesCount} />
          <ListRow label="Active stock batches" value={valuation.totalBatchesCount} />
          <ListRow label="Units on hand" value={`${valuation.totalStockUnits} units`} />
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
  highlightWrap: {
    marginBottom: Spacing.md,
  },
  highlightCard: {
    padding: Spacing.lg,
  },
  hlLabel: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  hlValue: {
    ...Typography.largeTitle,
    ...Typography.tabular,
    fontSize: 32,
    lineHeight: 38,
    marginVertical: Spacing.xs,
  },
  hlDivider: {
    height: 1,
    marginVertical: Spacing.md,
  },
  hlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  subLabel: {
    ...Typography.caption1,
  },
  subValue: {
    ...Typography.headline,
    ...Typography.tabular,
    marginTop: 2,
  },
});
