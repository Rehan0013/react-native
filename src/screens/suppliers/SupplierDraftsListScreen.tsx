import React from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { supplierOrderRepo } from '../../data/repositories/supplierOrderRepo';
import { formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { Button } from '../../components/ui/Button';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Plus, ShoppingBag } from 'lucide-react-native';

export const SupplierDraftsListScreen = ({ route, navigation }: any) => {
  const { supplierId } = route.params || {};
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  useDatabaseState();

  const supplier = supplierRepo.getSupplierById(supplierId);
  const drafts = supplierOrderRepo.getAllDraftsForSupplier(supplierId);

  const handleCreateNewDraft = async () => {
    const newDraft = await supplierOrderRepo.createDraft(supplierId);
    navigation.navigate('SupplierReorderPlan', { draftId: newDraft.id, supplierId });
  };

  if (!supplier) {
    return (
      <GlassBackground>
        <View style={styles.emptyCenter}>
          <Text style={[styles.notFoundText, { color: theme.textPrimary }]}>Supplier not found.</Text>
        </View>
      </GlassBackground>
    );
  }

  return (
    <GlassBackground>
      <FlatList
        data={drafts}
        keyExtractor={item => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.listPadding,
          { paddingBottom: insets.bottom + Layout.tabBarClearance },
        ]}
        ListHeaderComponent={
          <View style={styles.headerBox}>
            <View style={styles.rowBetween}>
              <View style={styles.flex1}>
                <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
                  Distributor: {supplier.name}
                </Text>
              </View>
              <Button
                title="New Draft"
                size="sm"
                leftIcon={<Plus size={16} color="#FFFFFF" />}
                onPress={handleCreateNewDraft}
              />
            </View>
          </View>
        }
        renderItem={({ item }) => (
          <ListGroup style={styles.cardMargin}>
            <ListRow
              label={item.orderTitle}
              subLabel={`${item.items.length} item(s) • Updated ${formatDate(item.updatedAt, 'dd MMM, hh:mm a')}`}
              accessoryRight={
                <Badge
                  label={item.status === 'converted' ? 'STOCK-IN DONE' : 'DRAFT'}
                  variant={item.status === 'converted' ? 'success' : 'info'}
                  size="sm"
                />
              }
              onPress={() =>
                navigation.navigate('SupplierReorderPlan', { draftId: item.id, supplierId })
              }
            />
          </ListGroup>
        )}
        ListEmptyComponent={
          <GlassSurface variant="subtle" radius={Radii.xl} contentStyle={styles.emptyBox}>
            <ShoppingBag size={40} color={theme.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Saved Drafts Yet</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Create purchase order drafts for {supplier.name} to plan next stock orders.
            </Text>
            <Button
              title="Create First Order Draft"
              leftIcon={<Plus size={18} color="#FFFFFF" />}
              onPress={handleCreateNewDraft}
              style={styles.createFirstBtn}
            />
          </GlassSurface>
        }
      />
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  emptyCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  notFoundText: {
    ...Typography.headline,
    padding: Spacing.lg,
  },
  listPadding: {
    padding: Spacing.lg,
  },
  headerBox: {
    marginBottom: Spacing.sm,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  flex1: {
    flex: 1,
  },
  subtitle: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  cardMargin: {
    marginVertical: Spacing.xs,
  },
  emptyBox: {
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
  createFirstBtn: {
    marginTop: Spacing.lg,
  },
});
