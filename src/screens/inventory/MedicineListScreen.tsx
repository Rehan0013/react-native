import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { Medicine } from '../../data/models/types';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { SearchBar } from '../../components/ui/SearchBar';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Plus, Package, MapPin, ChevronRight, AlertCircle } from 'lucide-react-native';

const CATEGORIES = [
  { label: 'All', value: 'all' },
  { label: 'Tablets', value: 'tablet' },
  { label: 'Capsules', value: 'capsule' },
  { label: 'Syrups', value: 'syrup' },
  { label: 'Ointments', value: 'ointment' },
  { label: 'Injections', value: 'injection' },
];

export const MedicineListScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  useDatabaseState();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredMedicines = medicineRepo.searchMedicines(searchQuery, selectedCategory);

  const renderItem = ({ item }: { item: Medicine }) => {
    const totalQty = medicineRepo.getTotalQuantityForMedicine(item.id);
    const threshold = item.minStockThreshold || 20;

    let badgeVariant: 'success' | 'warning' | 'danger' = 'success';
    let stockText = `${totalQty} ${item.unit}s`;

    if (totalQty === 0) {
      badgeVariant = 'danger';
      stockText = 'Out of Stock';
    } else if (totalQty <= threshold) {
      badgeVariant = 'warning';
      stockText = `Low (${totalQty})`;
    }

    return (
      <Pressable
        onPress={() => navigation.navigate('MedicineDetail', { medicineId: item.id })}
        style={({ pressed }) => [
          styles.card,
          {
            backgroundColor: theme.cardBackground,
            borderColor: theme.border,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.cardHeader}>
          <View style={styles.titleArea}>
            <Text style={[styles.nameText, { color: theme.textPrimary }]}>{item.name}</Text>
            <Text style={[styles.genericText, { color: theme.textSecondary }]}>
              {item.genericName} • {item.manufacturer}
            </Text>
          </View>
          <Badge label={stockText} variant={badgeVariant} />
        </View>

        <View style={[styles.cardFooter, { borderTopColor: theme.divider }]}>
          <View style={styles.footerInfo}>
            <MapPin size={14} color={theme.textTertiary} />
            <Text style={[styles.metaText, { color: theme.textTertiary }]}>{item.rackLocation}</Text>
          </View>

          <View style={styles.footerInfo}>
            <Package size={14} color={theme.textTertiary} />
            <Text style={[styles.metaText, { color: theme.textTertiary }]}>GST: {item.gstPercent}%</Text>
          </View>

          <ChevronRight size={18} color={theme.textTertiary} style={styles.chevron} />
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      {/* Top Header */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Inventory</Text>
        <Button
          title="Add Medicine"
          size="sm"
          leftIcon={<Plus size={16} color="#FFFFFF" />}
          onPress={() => navigation.navigate('AddEditMedicine')}
        />
      </View>

      {/* Search Bar */}
      <View style={styles.searchPadding}>
        <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
        <SegmentedControl
          values={CATEGORIES}
          selectedValue={selectedCategory}
          onChange={setSelectedCategory}
        />
      </View>

      {/* Medicines List */}
      <FlatList
        data={filteredMedicines}
        keyExtractor={item => item.id}
        renderItem={renderItem}
        contentContainerStyle={[styles.listContent, { paddingBottom: insets.bottom + Spacing.xxxl }]}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <AlertCircle size={40} color={theme.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Medicines Found</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Try adjusting your search query or add a new medicine to inventory.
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
  },
  title: {
    ...Typography.title1,
  },
  searchPadding: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
  },
  listContent: {
    padding: Spacing.lg,
  },
  card: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm,
  },
  titleArea: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  nameText: {
    ...Typography.headline,
  },
  genericText: {
    ...Typography.footnote,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    gap: Spacing.md,
  },
  footerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    ...Typography.caption1,
  },
  chevron: {
    marginLeft: 'auto',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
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
