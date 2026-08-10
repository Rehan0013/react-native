import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDashboardData } from '../../hooks/useDatabase';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ShoppingCart, PlusCircle, Barcode, AlertTriangle, Calendar, TrendingUp, ChevronRight } from 'lucide-react-native';

export const DashboardHomeScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const {
    todaySalesTotal,
    todayBillCount,
    lowStockCount,
    expiringSoonCount,
    lowStockItems,
    expiringItems,
    recentSales,
    currencySymbol,
  } = useDashboardData();

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.xxxl }]}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={[styles.subHeader, { color: theme.textSecondary }]}>
              {formatDate(new Date().toISOString(), 'EEEE, dd MMMM')}
            </Text>
            <Text style={[styles.title, { color: theme.textPrimary }]}>Medmity Dashboard</Text>
          </View>
        </View>

        {/* Quick Action Buttons */}
        <View style={styles.actionGrid}>
          <Button
            title="New Sale"
            leftIcon={<ShoppingCart size={18} color="#FFFFFF" />}
            onPress={() => navigation.navigate('Billing', { screen: 'POSCart' })}
            style={styles.actionBtn}
          />
          <Button
            title="Add Stock"
            variant="secondary"
            leftIcon={<PlusCircle size={18} color={theme.primary} />}
            onPress={() => navigation.navigate('Inventory', { screen: 'AddStock' })}
            style={styles.actionBtn}
          />
          <Button
            title="Scan"
            variant="outline"
            leftIcon={<Barcode size={18} color={theme.primary} />}
            onPress={() => navigation.navigate('BarcodeScanner')}
            style={styles.scanBtn}
          />
        </View>

        {/* Primary KPI Cards */}
        <View style={styles.kpiRow}>
          <View style={[styles.kpiCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
            <View style={styles.kpiHeader}>
              <TrendingUp size={20} color={theme.success} />
              <Text style={[styles.kpiTitle, { color: theme.textSecondary }]}>Today's Sales</Text>
            </View>
            <Text style={[styles.kpiValue, { color: theme.textPrimary }]}>
              {formatCurrency(todaySalesTotal, currencySymbol)}
            </Text>
            <Text style={[styles.kpiSub, { color: theme.textTertiary }]}>{todayBillCount} Bills Issued</Text>
          </View>

          <Pressable
            onPress={() => navigation.navigate('Reports', { screen: 'LowStock' })}
            style={[styles.kpiCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}
          >
            <View style={styles.kpiHeader}>
              <AlertTriangle size={20} color={lowStockCount > 0 ? theme.warning : theme.success} />
              <Text style={[styles.kpiTitle, { color: theme.textSecondary }]}>Low Stock</Text>
            </View>
            <Text
              style={[
                styles.kpiValue,
                { color: lowStockCount > 0 ? theme.warning : theme.textPrimary },
              ]}
            >
              {lowStockCount} Items
            </Text>
            <Text style={[styles.kpiSub, { color: theme.primary }]}>Tap to view list &rarr;</Text>
          </Pressable>
        </View>

        {/* Expiring Alert Banner / Card */}
        <Pressable
          onPress={() => navigation.navigate('Reports', { screen: 'ExpiringSoon' })}
          style={[
            styles.alertCard,
            {
              backgroundColor: expiringSoonCount > 0 ? theme.dangerLight : theme.cardBackground,
              borderColor: expiringSoonCount > 0 ? theme.danger : theme.border,
            },
          ]}
        >
          <View style={styles.alertContent}>
            <Calendar size={22} color={expiringSoonCount > 0 ? theme.danger : theme.info} />
            <View style={styles.alertTextGroup}>
              <Text
                style={[
                  styles.alertTitle,
                  { color: expiringSoonCount > 0 ? theme.danger : theme.textPrimary },
                ]}
              >
                Expiring Medicines Alert
              </Text>
              <Text style={[styles.alertSub, { color: theme.textSecondary }]}>
                {expiringSoonCount > 0
                  ? `${expiringSoonCount} batch(es) expiring within alert window`
                  : 'All inventory batches are healthy'}
              </Text>
            </View>
            <ChevronRight size={20} color={theme.textTertiary} />
          </View>
        </Pressable>

        {/* Low Stock Highlight */}
        {lowStockItems.length > 0 && (
          <ListGroup header={`Low Stock Items (${lowStockItems.length})`}>
            {lowStockItems.slice(0, 3).map(item => (
              <ListRow
                key={item.medicine.id}
                label={item.medicine.name}
                subLabel={`Rack: ${item.medicine.rackLocation} | Threshold: ${item.threshold}`}
                accessoryRight={<Badge label={`${item.totalQuantity} left`} variant="warning" />}
                onPress={() =>
                  navigation.navigate('Inventory', {
                    screen: 'MedicineDetail',
                    params: { medicineId: item.medicine.id },
                  })
                }
              />
            ))}
          </ListGroup>
        )}

        {/* Recent Sales History */}
        <ListGroup header="Recent Counter Bills">
          {recentSales.length === 0 ? (
            <ListRow label="No sales recorded today" subLabel="Start a new bill using New Sale button" />
          ) : (
            recentSales.map(bill => (
              <ListRow
                key={bill.id}
                label={`Bill #${bill.billNumber}`}
                subLabel={`${bill.items.length} item(s) • ${bill.paymentMode.toUpperCase()}`}
                value={formatCurrency(bill.total, currencySymbol)}
                onPress={() =>
                  navigation.navigate('Billing', {
                    screen: 'InvoicePreview',
                    params: { billId: bill.id },
                  })
                }
              />
            ))
          )}
        </ListGroup>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: Spacing.lg,
  },
  header: {
    marginBottom: Spacing.lg,
  },
  subHeader: {
    ...Typography.footnote,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  title: {
    ...Typography.largeTitle,
    marginTop: Spacing.xs,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  actionBtn: {
    flex: 1,
  },
  scanBtn: {
    width: 90,
  },
  kpiRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  kpiCard: {
    flex: 1,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  kpiTitle: {
    ...Typography.footnote,
    fontWeight: '600',
  },
  kpiValue: {
    ...Typography.title2,
    marginVertical: Spacing.xs,
  },
  kpiSub: {
    ...Typography.caption1,
    fontWeight: '500',
  },
  alertCard: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: 1,
  },
  alertContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  alertTextGroup: {
    flex: 1,
  },
  alertTitle: {
    ...Typography.headline,
  },
  alertSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
});
