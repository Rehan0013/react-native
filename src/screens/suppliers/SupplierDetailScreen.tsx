import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { supplierOrderRepo } from '../../data/repositories/supplierOrderRepo';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Edit, Phone, Mail, MapPin, FileText, ShoppingBag } from 'lucide-react-native';

export const SupplierDetailScreen = ({ route, navigation }: any) => {
  const { supplierId } = route.params || {};
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  useDatabaseState();

  const supplier = supplierRepo.getSupplierById(supplierId);
  const purchaseOrders = supplierRepo.getPurchaseOrdersForSupplier(supplierId);
  const outstanding = supplierRepo.getOutstandingPaymentsForSupplier(supplierId);
  const drafts = supplierOrderRepo.getAllDraftsForSupplier(supplierId);

  if (!supplier) {
    return (
      <GlassBackground>
        <View style={styles.emptyCenter}>
          <Text style={[styles.errorText, { color: theme.textPrimary }]}>Supplier not found.</Text>
        </View>
      </GlassBackground>
    );
  }

  return (
    <GlassBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.padding,
          { paddingBottom: insets.bottom + Layout.tabBarClearance },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <GlassSurface variant="elevated" radius={Radii.xl} style={styles.profileWrap} contentStyle={styles.profileCard}>
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>{supplier.name}</Text>
              <Text style={[styles.contact, { color: theme.textSecondary }]}>
                Contact: {supplier.contactPerson}
              </Text>
            </View>
            <Badge
              label={outstanding > 0 ? `Due ${formatCurrency(outstanding)}` : 'No Dues'}
              variant={outstanding > 0 ? 'warning' : 'success'}
              size="sm"
            />
          </View>

          <Button
            title="Edit Supplier Info"
            variant="glass"
            size="sm"
            leftIcon={<Edit size={15} color={theme.primary} />}
            onPress={() => navigation.navigate('AddEditSupplier', { supplierId: supplier.id })}
            style={styles.editBtn}
          />
        </GlassSurface>

        <ListGroup header="Next Order Planning & Drafts">
          <ListRow
            label="Order Drafts & Wishlists"
            subLabel={
              drafts.length > 0
                ? `${drafts.length} saved draft(s) for this supplier`
                : 'No saved drafts yet. Tap to create'
            }
            leftIcon={<ShoppingBag size={18} color={theme.primary} />}
            accessoryRight={
              <Badge
                label={drafts.length > 0 ? `${drafts.length} Drafts` : 'Create'}
                variant={drafts.length > 0 ? 'info' : 'neutral'}
                size="sm"
              />
            }
            onPress={() => navigation.navigate('SupplierDraftsList', { supplierId: supplier.id })}
          />
        </ListGroup>

        <ListGroup header="Contact Details & Tax Info">
          <ListRow
            label="Phone"
            value={supplier.phone}
            leftIcon={<Phone size={17} color={theme.textSecondary} />}
          />
          <ListRow
            label="Email"
            value={supplier.email}
            leftIcon={<Mail size={17} color={theme.textSecondary} />}
          />
          <ListRow
            label="Address"
            value={supplier.address}
            leftIcon={<MapPin size={17} color={theme.textSecondary} />}
          />
          <ListRow
            label="GSTIN"
            value={supplier.gstNumber}
            leftIcon={<FileText size={17} color={theme.textSecondary} />}
          />
        </ListGroup>

        <ListGroup header={`Purchase Orders (${purchaseOrders.length})`}>
          {purchaseOrders.length === 0 ? (
            <ListRow label="No purchase orders for this supplier" />
          ) : (
            purchaseOrders.map(po => (
              <ListRow
                key={po.id}
                label={`Invoice #${po.invoiceNumber}`}
                subLabel={`${formatDate(po.date)} • ${po.items.length} item(s)`}
                value={formatCurrency(po.totalAmount)}
                accessoryRight={
                  <Badge
                    label={po.paymentStatus.toUpperCase()}
                    variant={po.paymentStatus === 'paid' ? 'success' : 'warning'}
                    size="sm"
                  />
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
  container: {
    flex: 1,
  },
  emptyCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  padding: {
    padding: Spacing.lg,
  },
  profileWrap: {
    marginBottom: Spacing.sm,
  },
  profileCard: {
    padding: Spacing.lg,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  flex1: {
    flex: 1,
    marginRight: Spacing.sm,
  },
  title: {
    ...Typography.title2,
  },
  contact: {
    ...Typography.subhead,
    marginTop: 2,
  },
  editBtn: {
    marginTop: Spacing.md,
  },
  errorText: {
    ...Typography.headline,
    padding: Spacing.xl,
    textAlign: 'center',
  },
});
