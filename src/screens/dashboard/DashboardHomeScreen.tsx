import React from 'react';
import { View, Text, StyleSheet, ScrollView, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Rect } from 'react-native-svg';
import { useTheme, useDashboardData } from '../../hooks/useDatabase';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { ShoppingCart, Plus, Barcode, Sun, Moon, ChevronRight } from 'lucide-react-native';

export const DashboardHomeScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme, isDark, toggleTheme } = useTheme();
  const {
    todaySalesTotal,
    todayBillCount,
    lowStockCount,
    expiringSoonCount,
    lowStockItems,
    recentSales,
    currencySymbol,
  } = useDashboardData();

  return (
    <GlassBackground>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + Spacing.md,
            paddingBottom: insets.bottom + Layout.tabBarClearance,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        {/* Product Mark & Header */}
        <View style={styles.header}>
          <View style={styles.brandRow}>
            <Svg width={20} height={20} viewBox="0 0 20 20">
              <Rect x="8" y="2" width="4" height="16" rx="1.5" fill={theme.primary} />
              <Rect x="2" y="8" width="16" height="4" rx="1.5" fill={theme.primary} />
            </Svg>
            <View>
              <Text style={[styles.title, { color: theme.textPrimary }]}>Medmity</Text>
              <Text style={[styles.subHeader, { color: theme.textSecondary }]}>
                {formatDate(new Date().toISOString(), 'EEE, dd MMM yyyy')}
              </Text>
            </View>
          </View>

          <Pressable
            onPress={toggleTheme}
            hitSlop={8}
            accessibilityLabel="Toggle color theme"
            style={({ pressed }) => [
              styles.themeBtnWrap,
              { transform: [{ scale: pressed ? 0.94 : 1 }] },
            ]}
          >
            <GlassSurface variant="prominent" radius={Radii.pill} contentStyle={styles.themeBtn}>
              {isDark ? (
                <Sun size={18} color={theme.textPrimary} />
              ) : (
                <Moon size={18} color={theme.textPrimary} />
              )}
            </GlassSurface>
          </Pressable>
        </View>

        {/* Primary Counter Summary Strip (One container divided by 1px rules) */}
        <GlassSurface variant="regular" radius={Radii.md} style={styles.summaryWrap}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                Today&apos;s sales
              </Text>
              <Text style={[styles.heroValue, { color: theme.textPrimary }]}>
                {formatCurrency(todaySalesTotal, currencySymbol)}
              </Text>
            </View>
            <View style={styles.billsMeta}>
              <Text style={[styles.billsCount, { color: theme.textPrimary }]}>{todayBillCount}</Text>
              <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>
                {todayBillCount === 1 ? 'bill' : 'bills'}
              </Text>
            </View>
          </View>

          <View style={[styles.stripDivider, { backgroundColor: theme.divider }]} />

          <View style={styles.stripRow}>
            <Pressable
              onPress={() => navigation.navigate('Reports', { screen: 'LowStock' })}
              style={({ pressed }) => [
                styles.stripCell,
                pressed && { backgroundColor: theme.surfaceSubtle },
              ]}
            >
              <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Low stock</Text>
              <View style={styles.stripValueRow}>
                <Text
                  style={[
                    styles.stripValue,
                    { color: lowStockCount > 0 ? theme.warning : theme.textPrimary },
                  ]}
                >
                  {lowStockCount}
                </Text>
                <ChevronRight size={15} color={theme.textTertiary} />
              </View>
            </Pressable>

            <View style={[styles.verticalDivider, { backgroundColor: theme.divider }]} />

            <Pressable
              onPress={() => navigation.navigate('Reports', { screen: 'ExpiringSoon' })}
              style={({ pressed }) => [
                styles.stripCell,
                pressed && { backgroundColor: theme.surfaceSubtle },
              ]}
            >
              <Text style={[styles.metricLabel, { color: theme.textSecondary }]}>Expiring</Text>
              <View style={styles.stripValueRow}>
                <Text
                  style={[
                    styles.stripValue,
                    { color: expiringSoonCount > 0 ? theme.danger : theme.textPrimary },
                  ]}
                >
                  {expiringSoonCount}
                </Text>
                <ChevronRight size={15} color={theme.textTertiary} />
              </View>
            </Pressable>
          </View>
        </GlassSurface>

        {/* Counter Actions (1 primary, secondary tonal, scan) */}
        <View style={styles.actionGrid}>
          <Button
            title="New sale"
            leftIcon={<ShoppingCart size={17} color="#FFFFFF" />}
            onPress={() => navigation.navigate('Billing', { screen: 'POSCart' })}
            style={styles.actionBtn}
          />
          <Button
            title="Add stock"
            variant="glass"
            leftIcon={<Plus size={17} color={theme.textPrimary} />}
            onPress={() => navigation.navigate('Inventory', { screen: 'AddStock' })}
            style={styles.actionBtn}
          />
          <Pressable
            onPress={() => navigation.navigate('BarcodeScanner')}
            accessibilityLabel="Scan barcode"
            style={({ pressed }) => [
              styles.scanBtnWrap,
              { transform: [{ scale: pressed ? 0.94 : 1 }] },
            ]}
          >
            <GlassSurface variant="prominent" radius={Radii.pill} contentStyle={styles.scanBtn}>
              <Barcode size={20} color={theme.textPrimary} />
            </GlassSurface>
          </Pressable>
        </View>

        {/* Low Stock Attention */}
        {lowStockItems.length > 0 && (
          <ListGroup header={`Low stock (${lowStockItems.length})`}>
            {lowStockItems.slice(0, 3).map(item => (
              <ListRow
                key={item.medicine.id}
                label={item.medicine.name}
                subLabel={`Rack ${item.medicine.rackLocation} • Min ${item.threshold}`}
                accessoryRight={
                  <Badge label={`${item.totalQuantity} left`} variant="warning" size="sm" />
                }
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

        {/* Recent Counter Bills */}
        <ListGroup header="Recent bills">
          {recentSales.length === 0 ? (
            <ListRow
              label="No sales recorded today"
              subLabel="Start a bill with New sale above"
            />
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
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  content: {
    paddingHorizontal: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.lg,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  title: {
    ...Typography.title1,
  },
  subHeader: {
    ...Typography.footnote,
    marginTop: 1,
  },
  themeBtnWrap: {
    width: Layout.minTouchTarget,
    height: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
  themeBtn: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryWrap: {
    marginBottom: Spacing.md,
  },
  summaryTop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    padding: Spacing.lg,
  },
  metricLabel: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  heroValue: {
    ...Typography.largeTitle,
    ...Typography.tabular,
    fontSize: 32,
    lineHeight: 38,
    marginTop: 4,
  },
  billsMeta: {
    alignItems: 'flex-end',
  },
  billsCount: {
    ...Typography.title2,
    ...Typography.tabular,
  },
  stripDivider: {
    height: 1,
  },
  stripRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  stripCell: {
    flex: 1,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  verticalDivider: {
    width: 1,
  },
  stripValueRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  stripValue: {
    ...Typography.title2,
    ...Typography.tabular,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  actionBtn: {
    flex: 1,
  },
  scanBtnWrap: {
    width: Layout.minTouchTarget,
    height: Layout.minTouchTarget,
  },
  scanBtn: {
    width: Layout.minTouchTarget,
    height: Layout.minTouchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
