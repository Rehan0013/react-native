import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDashboardData } from '../../hooks/useDatabase';
import { settingsRepo } from '../../data/repositories/settingsRepo';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Calendar, AlertTriangle, TrendingUp, PieChart, Receipt } from 'lucide-react-native';

export const ReportsHomeScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { lowStockCount, expiringSoonCount, todaySalesTotal } = useDashboardData();
  const valuation = settingsRepo.getInventoryValuation();

  return (
    <GlassBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.padding,
          {
            paddingTop: insets.top + Spacing.md,
            paddingBottom: insets.bottom + Layout.tabBarClearance,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.textPrimary }]}>Reports</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Audits, billing history, and inventory valuation
        </Text>

        <ListGroup header="Billing & sales history">
          <ListRow
            label="All bills & invoices"
            subLabel="View past customer receipts, print or share invoices"
            leftIcon={<Receipt size={18} color={theme.textSecondary} />}
            onPress={() => navigation.navigate('BillHistory')}
          />
        </ListGroup>

        <ListGroup header="Inventory alerts & audits">
          <ListRow
            label="Expiring medicines"
            subLabel="Batches expiring within alert window"
            leftIcon={<Calendar size={18} color={expiringSoonCount > 0 ? theme.danger : theme.textSecondary} />}
            accessoryRight={
              <Badge
                label={`${expiringSoonCount} Batches`}
                variant={expiringSoonCount > 0 ? 'danger' : 'success'}
                size="sm"
              />
            }
            onPress={() => navigation.navigate('ExpiringSoon')}
          />
          <ListRow
            label="Low stock report"
            subLabel="Medicines below minimum threshold"
            leftIcon={<AlertTriangle size={18} color={lowStockCount > 0 ? theme.warning : theme.textSecondary} />}
            accessoryRight={
              <Badge
                label={`${lowStockCount} Items`}
                variant={lowStockCount > 0 ? 'warning' : 'success'}
                size="sm"
              />
            }
            onPress={() => navigation.navigate('LowStock')}
          />
        </ListGroup>

        <ListGroup header="Financial & stock valuation">
          <ListRow
            label="Sales trends & revenue"
            subLabel="Daily revenue graphs and bill summaries"
            leftIcon={<TrendingUp size={18} color={theme.textSecondary} />}
            value={formatCurrency(todaySalesTotal)}
            onPress={() => navigation.navigate('SalesReport')}
          />
          <ListRow
            label="Stock valuation report"
            subLabel="Inventory value at cost vs MRP"
            leftIcon={<PieChart size={18} color={theme.textSecondary} />}
            value={formatCurrency(valuation.totalCostValue)}
            onPress={() => navigation.navigate('StockValuation')}
          />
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
    paddingHorizontal: Spacing.lg,
  },
  title: {
    ...Typography.title1,
  },
  subtitle: {
    ...Typography.footnote,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
});
