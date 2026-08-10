import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { salesRepo } from '../../data/repositories/salesRepo';
import { SaleBill } from '../../data/models/types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { SearchBar } from '../../components/ui/SearchBar';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Receipt, TrendingUp, Filter } from 'lucide-react-native';

export const BillHistoryScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const state = useDatabaseState();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'cash' | 'upi' | 'card'>('all');

  const allSales = salesRepo.getAllSales();

  // Metrics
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
      selectedFilter === 'all' ||
      bill.paymentMode.toLowerCase() === selectedFilter;

    return matchesSearch && matchesFilter;
  });

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={filteredSales}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.listPadding, { paddingBottom: insets.bottom + Spacing.xl }]}
        ListHeaderComponent={
          <View>
            <Text style={[styles.title, { color: theme.textPrimary }]}>All Sales Bills ({totalBillsCount})</Text>

            {/* Overall Revenue Summary Card */}
            <View style={[styles.kpiCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
              <View style={styles.kpiHeader}>
                <TrendingUp size={20} color={theme.success} />
                <Text style={[styles.kpiTitle, { color: theme.textSecondary }]}>Total All-Time Billing Revenue</Text>
              </View>
              <Text style={[styles.kpiValue, { color: theme.textPrimary }]}>
                {formatCurrency(totalRevenue, state.settings.currencySymbol)}
              </Text>
              <Text style={[styles.kpiSub, { color: theme.textTertiary }]}>{totalBillsCount} total sales recorded</Text>
            </View>

            {/* Search */}
            <View style={styles.searchBox}>
              <SearchBar
                value={searchQuery}
                onChangeText={setSearchQuery}
                placeholder="Search by bill #, customer, phone..."
              />
            </View>

            {/* Payment Mode Filter Chips */}
            <View style={styles.filterRow}>
              {(['all', 'cash', 'upi', 'card'] as const).map(mode => (
                <Pressable
                  key={mode}
                  onPress={() => setSelectedFilter(mode)}
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: selectedFilter === mode ? theme.primary : theme.inputBackground,
                      borderColor: selectedFilter === mode ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: selectedFilter === mode ? '#FFFFFF' : theme.textPrimary },
                    ]}
                  >
                    {mode.toUpperCase()}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <ListGroup style={styles.cardMargin}>
            <ListRow
              label={`Bill #${item.billNumber}`}
              subLabel={`${item.customerName || 'Walk-in Customer'} • ${item.items.length} item(s) • ${formatDate(item.createdAt, 'dd MMM yyyy, hh:mm a')}`}
              value={formatCurrency(item.total, state.settings.currencySymbol)}
              accessoryRight={<Badge label={item.paymentMode.toUpperCase()} variant="info" size="sm" />}
              onPress={() => navigation.navigate('InvoicePreview', { billId: item.id })}
            />
          </ListGroup>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Receipt size={48} color={theme.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Sales Bills Recorded</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Counter bills created in Point of Sale will automatically be saved and listed here.
            </Text>
          </View>
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  listPadding: {
    padding: Spacing.lg,
  },
  title: {
    ...Typography.title1,
    marginBottom: Spacing.md,
  },
  kpiCard: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.md,
  },
  kpiHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: 4,
  },
  kpiTitle: {
    ...Typography.footnote,
  },
  kpiValue: {
    ...Typography.title1,
  },
  kpiSub: {
    ...Typography.caption1,
    marginTop: 2,
  },
  searchBox: {
    marginBottom: Spacing.xs,
  },
  filterRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    marginBottom: Spacing.md,
    marginTop: Spacing.xs,
  },
  filterChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs + 2,
    borderRadius: Radii.pill,
    borderWidth: StyleSheet.hairlineWidth,
  },
  chipText: {
    ...Typography.caption1,
    fontWeight: '600',
  },
  cardMargin: {
    marginVertical: Spacing.xs,
  },
  emptyBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl * 2,
  },
  emptyTitle: {
    ...Typography.headline,
    marginTop: Spacing.md,
  },
  emptySub: {
    ...Typography.footnote,
    textAlign: 'center',
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.xl,
  },
});
