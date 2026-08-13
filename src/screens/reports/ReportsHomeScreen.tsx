import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDashboardData } from '../../hooks/useDatabase';
import { settingsRepo } from '../../data/repositories/settingsRepo';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing } from '../../theme/tokens';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Calendar, AlertTriangle, TrendingUp, PieChart, Receipt } from 'lucide-react-native';

export const ReportsHomeScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { lowStockCount, expiringSoonCount, todaySalesTotal } = useDashboardData();
  const valuation = settingsRepo.getInventoryValuation();

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.padding, { paddingBottom: insets.bottom + Spacing.xxxl }]}
      >
        <Text style={[styles.title, { color: theme.textPrimary }]}>Alerts & Reports</Text>

        <ListGroup header="Billing & Sales History">
          <ListRow
            label="All Bills & Invoices"
            subLabel="View past customer receipts, print or share invoices"
            leftIcon={<Receipt size={20} color={theme.primary} />}
            onPress={() => navigation.navigate('BillHistory')}
          />
        </ListGroup>

        <ListGroup header="Inventory Alerts & Audits">
          <ListRow
            label="Expiring Medicines"
            subLabel="Batches expiring within alert window"
            leftIcon={<Calendar size={20} color={expiringSoonCount > 0 ? theme.danger : theme.success} />}
            accessoryRight={
              <Badge
                label={`${expiringSoonCount} Batches`}
                variant={expiringSoonCount > 0 ? 'danger' : 'success'}
              />
            }
            onPress={() => navigation.navigate('ExpiringSoon')}
          />
          <ListRow
            label="Low Stock Alert Report"
            subLabel="Medicines below minimum threshold"
            leftIcon={<AlertTriangle size={20} color={lowStockCount > 0 ? theme.warning : theme.success} />}
            accessoryRight={
              <Badge
                label={`${lowStockCount} Items`}
                variant={lowStockCount > 0 ? 'warning' : 'success'}
              />
            }
            onPress={() => navigation.navigate('LowStock')}
          />
        </ListGroup>

        <ListGroup header="Financial & Stock Valuation">
          <ListRow
            label="Sales Trends & Revenue"
            subLabel="Daily revenue graphs and bill summaries"
            leftIcon={<TrendingUp size={20} color={theme.primary} />}
            value={formatCurrency(todaySalesTotal)}
            onPress={() => navigation.navigate('SalesReport')}
          />
          <ListRow
            label="Stock Valuation Report"
            subLabel="Inventory value at cost vs MRP"
            leftIcon={<PieChart size={20} color={theme.info} />}
            value={formatCurrency(valuation.totalCostValue)}
            onPress={() => navigation.navigate('StockValuation')}
          />
        </ListGroup>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padding: {
    padding: Spacing.lg,
  },
  title: {
    ...Typography.title1,
    marginBottom: Spacing.md,
  },
});
