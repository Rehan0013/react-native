import React from 'react';
import { View, Text, StyleSheet, FlatList, Pressable } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Plus, ChevronRight } from 'lucide-react-native';

export const SuppliersListScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  useDatabaseState();

  const suppliers = supplierRepo.getAllSuppliers();

  return (
    <GlassBackground>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {suppliers.length} active distributors
          </Text>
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
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listPadding,
            { paddingBottom: insets.bottom + Layout.tabBarClearance },
          ]}
          renderItem={({ item }) => {
            const poCount = supplierRepo.getPurchaseOrdersForSupplier(item.id).length;
            const outstanding = supplierRepo.getOutstandingPaymentsForSupplier(item.id);

            return (
              <Pressable
                onPress={() => navigation.navigate('SupplierDetail', { supplierId: item.id })}
                style={({ pressed }) => [
                  styles.cardWrap,
                  { transform: [{ scale: pressed ? 0.985 : 1 }] },
                ]}
              >
                <GlassSurface variant="regular" radius={Radii.lg} contentStyle={styles.card}>
                  <View style={styles.rowBetween}>
                    <View style={styles.flex1}>
                      <Text style={[styles.supplierName, { color: theme.textPrimary }]}>{item.name}</Text>
                      <Text style={[styles.contactPerson, { color: theme.textSecondary }]}>
                        {item.contactPerson} • {item.phone}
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
                </GlassSurface>
              </Pressable>
            );
          }}
        />
      </View>
    </GlassBackground>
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
    paddingTop: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  subtitle: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  listPadding: {
    padding: Spacing.lg,
  },
  cardWrap: {
    marginBottom: Spacing.md,
  },
  card: {
    padding: Spacing.md + 2,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
    marginRight: Spacing.sm,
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
    marginTop: Spacing.sm + 2,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
});
