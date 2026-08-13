import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Switch } from 'react-native';
import { useTheme } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { salesRepo } from '../../data/repositories/salesRepo';
import { SaleLineItem, PaymentMode } from '../../data/models/types';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Button } from '../../components/ui/Button';
import { CreditCard, CheckCircle, ShieldAlert } from 'lucide-react-native';

export const CheckoutScreen = ({ route, navigation }: any) => {
  const { cartItems, total } = route.params || { cartItems: [], total: 0 };
  const { theme } = useTheme();
  const { showSuccess, showError, showWarning } = useAlert();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [prescriptionAttached, setPrescriptionAttached] = useState(false);
  const [loading, setLoading] = useState(false);

  const hasRxItems = cartItems.some((item: SaleLineItem) => {
    // Check if item generic requires Rx
    return item.medicineName.toLowerCase().includes('azithromycin') || item.medicineName.toLowerCase().includes('amoxicillin');
  });

  const handleCompleteSale = async () => {
    if (hasRxItems && !prescriptionAttached) {
      showWarning(
        'Prescription Required',
        'This bill contains Prescription-Only (Rx) medicines. Please verify doctor prescription and enable the Rx toggle before proceeding.'
      );
      return;
    }

    setLoading(true);
    try {
      const createdBill = await salesRepo.createSaleBill({
        customerName: customerName.trim(),
        customerPhone: customerPhone.trim(),
        items: cartItems,
        paymentMode,
        prescriptionAttached,
      });

      setLoading(false);
      showSuccess(
        'Sale Completed!',
        `Bill #${createdBill.billNumber} generated successfully.`,
        () => navigation.replace('InvoicePreview', { billId: createdBill.id, isNewSale: true })
      );
    } catch (err: any) {
      setLoading(false);
      showError('Transaction Error', err?.message || 'Failed to complete sale bill.');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.formPadding}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Checkout & Payment</Text>

        {/* Amount Header */}
        <View style={[styles.totalCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Total Amount Payable</Text>
          <Text style={[styles.totalValue, { color: theme.primary }]}>{formatCurrency(total)}</Text>
          <Text style={[styles.totalSub, { color: theme.textTertiary }]}>{cartItems.length} line item(s)</Text>
        </View>

        {/* Customer Details */}
        <ListGroup header="Customer Information (Optional)">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Customer Name</Text>
            <TextInput
              value={customerName}
              onChangeText={setCustomerName}
              placeholder="e.g. Walk-in Customer"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Phone Number</Text>
            <TextInput
              value={customerPhone}
              onChangeText={setCustomerPhone}
              keyboardType="phone-pad"
              placeholder="e.g. 9876543210"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        {/* Payment Mode Selection */}
        <ListGroup header="Payment Mode">
          <View style={styles.segmentedPadding}>
            <SegmentedControl
              values={[
                { label: 'UPI / QR', value: 'UPI' },
                { label: 'Cash', value: 'cash' },
                { label: 'Card', value: 'card' },
              ]}
              selectedValue={paymentMode}
              onChange={setPaymentMode as any}
            />
          </View>
        </ListGroup>

        {/* Prescription Verification */}
        <ListGroup header="Compliance & Prescription">
          <View style={styles.switchRow}>
            <View style={styles.flex1}>
              <Text style={[styles.switchLabel, { color: theme.textPrimary }]}>
                Doctor Prescription (Rx) Verified
              </Text>
              <Text style={[styles.switchSub, { color: theme.textSecondary }]}>
                Mandatory for Schedule H & Rx antibiotics
              </Text>
            </View>
            <Switch
              value={prescriptionAttached}
              onValueChange={setPrescriptionAttached}
              trackColor={{ false: theme.inputBackground, true: theme.primary }}
            />
          </View>
        </ListGroup>

        {hasRxItems && !prescriptionAttached && (
          <View style={[styles.warningBox, { backgroundColor: theme.dangerLight, borderColor: theme.danger }]}>
            <ShieldAlert size={20} color={theme.danger} />
            <Text style={[styles.warningText, { color: theme.danger }]}>
              Warning: Bill includes Rx-only medicines. Verify prescription before checkout.
            </Text>
          </View>
        )}

        <Button
          title={`Complete Sale (${formatCurrency(total)})`}
          size="lg"
          loading={loading}
          onPress={handleCompleteSale}
          style={styles.submitBtn}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formPadding: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  title: {
    ...Typography.title1,
    marginBottom: Spacing.md,
  },
  totalCard: {
    alignItems: 'center',
    padding: Spacing.lg,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.lg,
  },
  totalLabel: {
    ...Typography.footnote,
    fontWeight: '500',
    textTransform: 'uppercase',
  },
  totalValue: {
    ...Typography.largeTitle,
    marginVertical: Spacing.xs,
  },
  totalSub: {
    ...Typography.caption1,
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: 'rgba(60, 60, 67, 0.12)',
  },
  fieldLabel: {
    ...Typography.body,
    width: 140,
  },
  input: {
    flex: 1,
    ...Typography.body,
    paddingVertical: 2,
    textAlign: 'right',
  },
  segmentedPadding: {
    padding: Spacing.sm,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  flex1: {
    flex: 1,
    marginRight: Spacing.md,
  },
  switchLabel: {
    ...Typography.body,
  },
  switchSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
    marginVertical: Spacing.md,
  },
  warningText: {
    ...Typography.footnote,
    flex: 1,
    fontWeight: '500',
  },
  submitBtn: {
    marginTop: Spacing.lg,
  },
});
