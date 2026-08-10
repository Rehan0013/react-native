import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { Supplier } from '../../data/models/types';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { Button } from '../../components/ui/Button';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Plus, Truck, Phone, ChevronRight } from 'lucide-react-native';

export const SuppliersListScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  useDatabaseState();

  const suppliers = supplierRepo.getAllSuppliers();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Suppliers</Text>
        <Button
          title="Add Supplier"
          size="sm"
          leftIcon={<Plus size={16} color="#FFFFFF" />}
          onPress={() => navigation.navigate('AddEditSupplier')}
        />
      </View>

      <FlatList
        data={suppliers}
        keyExtractor={item => item.id}
        contentContainerStyle={styles.listPadding}
        renderItem={({ item }) => {
          const poCount = supplierRepo.getPurchaseOrdersForSupplier(item.id).length;
          const outstanding = supplierRepo.getOutstandingPaymentsForSupplier(item.id);

          return (
            <Pressable
              onPress={() => navigation.navigate('SupplierDetail', { supplierId: item.id })}
              style={({ pressed }) => [
                styles.card,
                {
                  backgroundColor: theme.cardBackground,
                  borderColor: theme.border,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <View style={styles.rowBetween}>
                <View style={styles.flex1}>
                  <Text style={[styles.supplierName, { color: theme.textPrimary }]}>{item.name}</Text>
                  <Text style={[styles.contactPerson, { color: theme.textSecondary }]}>
                    Contact: {item.contactPerson} • {item.phone}
                  </Text>
                </View>
                <ChevronRight size={18} color={theme.textTertiary} />
              </View>

              <View style={[styles.cardFooter, { borderTopColor: theme.divider }]}>
                <Badge label={`${poCount} Purchase Order(s)`} variant="neutral" size="sm" />
                {outstanding > 0 ? (
                  <Badge label={`Due: ${formatCurrency(outstanding)}`} variant="warning" size="sm" />
                ) : (
                  <Badge label="All Settled" variant="success" size="sm" />
                )}
              </View>
            </Pressable>
          );
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.md,
    marginBottom: Spacing.sm,
  },
  title: {
    ...Typography.title1,
  },
  listPadding: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  card: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
  },
  supplierName: {
    ...Typography.headline,
  },
  contactPerson: {
    ...Typography.footnote,
    marginTop: 2,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.sm,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
