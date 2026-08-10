import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { supplierOrderRepo } from '../../data/repositories/supplierOrderRepo';
import { SupplierOrderPlan } from '../../data/models/types';
import { formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { Button } from '../../components/ui/Button';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Plus, ShoppingBag, FileText, CheckCircle2 } from 'lucide-react-native';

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
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={{ color: theme.textPrimary, padding: 20 }}>Supplier not found.</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <FlatList
        data={drafts}
        keyExtractor={item => item.id}
        contentContainerStyle={[styles.listPadding, { paddingBottom: insets.bottom + Spacing.xxxl }]}
        ListHeaderComponent={
          <View style={styles.headerBox}>
            <View style={styles.rowBetween}>
              <View style={styles.flex1}>
                <Text style={[styles.title, { color: theme.textPrimary }]}>Order Drafts</Text>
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
              subLabel={`${item.items.length} item(s) • Last updated ${formatDate(item.updatedAt, 'dd MMM yyyy, hh:mm a')}`}
              accessoryRight={
                <Badge
                  label={item.status === 'converted' ? 'STOCK-IN COMPLETE' : 'DRAFT'}
                  variant={item.status === 'converted' ? 'success' : 'info'}
                  size="sm"
                />
              }
              onPress={() => navigation.navigate('SupplierReorderPlan', { draftId: item.id, supplierId })}
            />
          </ListGroup>
        )}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <ShoppingBag size={48} color={theme.textTertiary} />
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Saved Drafts Yet</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              Create purchase order drafts for {supplier.name} to plan next stock orders.
            </Text>
            <Button
              title="Create First Order Draft"
              leftIcon={<Plus size={18} color="#FFFFFF" />}
              onPress={handleCreateNewDraft}
              style={{ marginTop: Spacing.md }}
            />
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
  headerBox: {
    marginBottom: Spacing.md,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
  },
  title: {
    ...Typography.title1,
  },
  subtitle: {
    ...Typography.footnote,
    marginTop: 2,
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
