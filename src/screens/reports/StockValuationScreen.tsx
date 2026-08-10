import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { settingsRepo } from '../../data/repositories/settingsRepo';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';

export const StockValuationScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  useDatabaseState();

  const valuation = settingsRepo.getInventoryValuation();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.padding}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Stock Valuation</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Total financial value of pharmacy inventory calculated at purchase cost vs retail MRP.
        </Text>

        <View style={[styles.highlightCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <Text style={[styles.hlLabel, { color: theme.textSecondary }]}>Total Inventory Value (Cost)</Text>
          <Text style={[styles.hlValue, { color: theme.primary }]}>{formatCurrency(valuation.totalCostValue)}</Text>

          <View style={[styles.hlDivider, { backgroundColor: theme.divider }]} />

          <View style={styles.hlRow}>
            <View>
              <Text style={[styles.subLabel, { color: theme.textSecondary }]}>Value at MRP</Text>
              <Text style={[styles.subValue, { color: theme.textPrimary }]}>{formatCurrency(valuation.totalMrpValue)}</Text>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.subLabel, { color: theme.textSecondary }]}>Potential Profit</Text>
              <Text style={[styles.subValue, { color: theme.success }]}>{formatCurrency(valuation.totalPotentialProfit)}</Text>
            </View>
          </View>
        </View>

        <ListGroup header="Inventory Statistics">
          <ListRow label="Total Unique Medicines" value={valuation.totalMedicinesCount} />
          <ListRow label="Total Active Stock Batches" value={valuation.totalBatchesCount} />
          <ListRow label="Total Stock Units On Hand" value={`${valuation.totalStockUnits} units`} />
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
  highlightCard: {
    padding: Spacing.lg,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.md,
  },
  hlLabel: {
    ...Typography.footnote,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  hlValue: {
    ...Typography.largeTitle,
    marginVertical: Spacing.xs,
  },
  hlDivider: {
    height: StyleSheet.hairlineWidth,
    marginVertical: Spacing.md,
  },
  hlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  subLabel: {
    ...Typography.caption1,
  },
  subValue: {
    ...Typography.headline,
    marginTop: 2,
  },
});
