import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { Medicine } from '../../data/models/types';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { GlassFilterBar } from '../../components/ui/GlassFilterBar';
import { SearchBar } from '../../components/ui/SearchBar';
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
          styles.cardWrap,
          { transform: [{ scale: pressed ? 0.985 : 1 }] },
        ]}
      >
        <GlassSurface variant="regular" radius={Radii.lg} contentStyle={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.titleArea}>
              <Text style={[styles.nameText, { color: theme.textPrimary }]} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={[styles.genericText, { color: theme.textSecondary }]} numberOfLines={1}>
                {item.genericName} • {item.manufacturer}
              </Text>
            </View>
            <Badge label={stockText} variant={badgeVariant} size="sm" />
          </View>

          <View style={[styles.cardFooter, { borderTopColor: theme.divider }]}>
            <View style={styles.footerInfo}>
              <MapPin size={13} color={theme.textTertiary} />
              <Text style={[styles.metaText, { color: theme.textSecondary }]}>{item.rackLocation}</Text>
            </View>

            <View style={styles.footerInfo}>
              <Package size={13} color={theme.textTertiary} />
              <Text style={[styles.metaText, { color: theme.textSecondary }]}>GST {item.gstPercent}%</Text>
            </View>

            <ChevronRight size={17} color={theme.textTertiary} style={styles.chevron} />
          </View>
        </GlassSurface>
      </Pressable>
    );
  };

  return (
    <GlassBackground>
      <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
        {/* Top Header */}
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: theme.textPrimary }]}>Inventory</Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {filteredMedicines.length} {filteredMedicines.length === 1 ? 'medicine' : 'medicines'} shown
            </Text>
          </View>
          <Button
            title="Add Medicine"
            size="sm"
            leftIcon={<Plus size={16} color="#FFFFFF" />}
            onPress={() => navigation.navigate('AddEditMedicine')}
          />
        </View>

        {/* Search & Scrollable Category Filter */}
        <View style={styles.searchPadding}>
          <SearchBar value={searchQuery} onChangeText={setSearchQuery} />
          <GlassFilterBar
            options={CATEGORIES}
            selectedValue={selectedCategory}
            onChange={setSelectedCategory}
          />
        </View>

        {/* Medicines List */}
        <FlatList
          data={filteredMedicines}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listContent,
            { paddingBottom: insets.bottom + Layout.tabBarClearance },
          ]}
          ListEmptyComponent={
            <GlassSurface variant="subtle" radius={Radii.lg} contentStyle={styles.emptyContainer}>
              <AlertCircle size={36} color={theme.textTertiary} />
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Medicines Found</Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                Try adjusting your search query or add a new medicine to inventory.
              </Text>
            </GlassSurface>
          }
        />
      </View>
    </GlassBackground>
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
    paddingTop: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  title: {
    ...Typography.title1,
  },
  subtitle: {
    ...Typography.caption1,
    ...Typography.tabular,
    marginTop: 2,
  },
  searchPadding: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  cardWrap: {
    marginBottom: Spacing.md,
  },
  card: {
    padding: Spacing.md + 2,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.sm + 2,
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
    gap: 5,
  },
  metaText: {
    ...Typography.caption1,
    ...Typography.tabular,
  },
  chevron: {
    marginLeft: 'auto',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.lg,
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
