import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { supplierOrderRepo } from '../../data/repositories/supplierOrderRepo';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Edit, Phone, Mail, MapPin, FileText, ShoppingBag } from 'lucide-react-native';

export const SupplierDetailScreen = ({ route, navigation }: any) => {
  const { supplierId } = route.params || {};
  const { theme } = useTheme();
  useDatabaseState();

  const supplier = supplierRepo.getSupplierById(supplierId);
  const purchaseOrders = supplierRepo.getPurchaseOrdersForSupplier(supplierId);
  const outstanding = supplierRepo.getOutstandingPaymentsForSupplier(supplierId);
  const drafts = supplierOrderRepo.getAllDraftsForSupplier(supplierId);

  if (!supplier) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.textPrimary }]}>Supplier not found.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.padding}>
        {/* Header Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <View style={styles.rowBetween}>
            <View style={styles.flex1}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>{supplier.name}</Text>
              <Text style={[styles.contact, { color: theme.textSecondary }]}>
                Contact Person: {supplier.contactPerson}
              </Text>
            </View>
            <Badge
              label={outstanding > 0 ? `Due ${formatCurrency(outstanding)}` : 'No Dues'}
              variant={outstanding > 0 ? 'warning' : 'success'}
            />
          </View>

          <Button
            title="Edit Supplier Info"
            variant="outline"
            size="sm"
            leftIcon={<Edit size={16} color={theme.primary} />}
            onPress={() => navigation.navigate('AddEditSupplier', { supplierId: supplier.id })}
            style={styles.editBtn}
          />
        </View>

        {/* Order Wishlist & Planning Section */}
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

        {/* Contact Info ListGroup */}
        <ListGroup header="Contact Details & Tax Info">
          <ListRow
            label="Phone"
            value={supplier.phone}
            leftIcon={<Phone size={18} color={theme.textSecondary} />}
          />
          <ListRow
            label="Email"
            value={supplier.email}
            leftIcon={<Mail size={18} color={theme.textSecondary} />}
          />
          <ListRow
            label="Address"
            value={supplier.address}
            leftIcon={<MapPin size={18} color={theme.textSecondary} />}
          />
          <ListRow
            label="GSTIN"
            value={supplier.gstNumber}
            leftIcon={<FileText size={18} color={theme.textSecondary} />}
          />
        </ListGroup>

        {/* Purchase Orders History */}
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
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padding: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  profileCard: {
    padding: Spacing.lg,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.md,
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
