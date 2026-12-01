import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { salesRepo } from '../../data/repositories/salesRepo';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { GlassFilterBar } from '../../components/ui/GlassFilterBar';
import { SearchBar } from '../../components/ui/SearchBar';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Receipt } from 'lucide-react-native';

const PAYMENT_FILTERS = [
  { label: 'All modes', value: 'all' },
  { label: 'UPI', value: 'upi' },
  { label: 'Cash', value: 'cash' },
  { label: 'Card', value: 'card' },
];

export const BillHistoryScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const state = useDatabaseState();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'cash' | 'upi' | 'card'>('all');

  const allSales = salesRepo.getAllSales();
  const totalRevenue = allSales.reduce((sum, b) => sum + b.total, 0);
  const totalBillsCount = allSales.length;

  const filteredSales = allSales.filter(bill => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      bill.billNumber.toLowerCase().includes(q) ||
      (bill.customerName && bill.customerName.toLowerCase().includes(q)) ||
      (bill.customerPhone && bill.customerPhone.includes(q));

    const matchesFilter =
      selectedFilter === 'all' || bill.paymentMode.toLowerCase() === selectedFilter;

    return matchesSearch && matchesFilter;
  });

  return (
    <GlassBackground>
      <FlatList
        data={filteredSales}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listPadding,
          { paddingBottom: insets.bottom + Layout.tabBarClearance },
        ]}
        ListHeaderComponent={
          <View>
            <GlassSurface variant="regular" radius={Radii.md} style={styles.kpiWrap} contentStyle={styles.kpiCard}>
              <Text style={[styles.kpiTitle, { color: theme.textSecondary }]}>
                All-time billing revenue
              </Text>
              <Text style={[styles.kpiValue, { color: theme.textPrimary }]}>
                {formatCurrency(totalRevenue, state.settings.currencySymbol)}
              </Text>
              <Text style={[styles.kpiSub, { color: theme.textTertiary }]}>
                {totalBillsCount} total bills recorded
              </Text>
            </GlassSurface>

            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search by bill #, customer, phone..."
            />

            <GlassFilterBar
              options={PAYMENT_FILTERS}
              selectedValue={selectedFilter}
              onChange={val => setSelectedFilter(val as any)}
              style={styles.filterBar}
            />
          </View>
        }
        renderItem={({ item }) => (
          <ListGroup style={styles.cardMargin}>
            <ListRow
              label={`Bill #${item.billNumber}`}
              subLabel={`${item.customerName || 'Walk-in'} • ${item.items.length} item(s) • ${formatDate(item.createdAt, 'dd MMM, hh:mm a')}`}
              value={formatCurrency(item.total, state.settings.currencySymbol)}
              accessoryRight={<Badge label={item.paymentMode.toUpperCase()} variant="info" size="sm" />}
              onPress={() => navigation.navigate('InvoicePreview', { billId: item.id })}
            />
          </ListGroup>
        )}
        ListEmptyComponent={
          <GlassSurface variant="regular" radius={Radii.md} contentStyle={styles.emptyBox}>
            <Receipt size={32} color={theme.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
              No sales bills recorded
            </Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Counter bills created in Point of Sale will appear here automatically.
            </Text>
          </GlassSurface>
        }
      />
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  listPadding: {
    padding: Spacing.lg,
  },
  kpiWrap: {
    marginBottom: Spacing.md,
  },
  kpiCard: {
    padding: Spacing.lg,
  },
  kpiTitle: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  kpiValue: {
    ...Typography.largeTitle,
    ...Typography.tabular,
    marginTop: 4,
  },
  kpiSub: {
    ...Typography.caption1,
    marginTop: 2,
  },
  filterBar: {
    marginBottom: Spacing.xs,
  },
  cardMargin: {
    marginVertical: Spacing.xs,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.md,
  },
  emptyTitle: {
    ...Typography.headline,
    marginTop: Spacing.md,
  },
  emptySub: {
    ...Typography.footnote,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});
