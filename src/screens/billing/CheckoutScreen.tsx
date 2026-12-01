import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { salesRepo } from '../../data/repositories/salesRepo';
import { SaleLineItem, PaymentMode } from '../../data/models/types';
import { formatCurrency } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { ListGroup } from '../../components/ui/ListGroup';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Button } from '../../components/ui/Button';
import { FormFieldRow } from '../../components/ui/FormFieldRow';
import { LiquidGlassSwitch } from '../../components/ui/LiquidGlassSwitch';
import { ShieldAlert } from 'lucide-react-native';

export const CheckoutScreen = ({ route, navigation }: any) => {
  const { cartItems, total } = route.params || { cartItems: [], total: 0 };
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showSuccess, showError, showWarning } = useAlert();

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [prescriptionAttached, setPrescriptionAttached] = useState(false);
  const [loading, setLoading] = useState(false);

  const hasRxItems = cartItems.some((item: SaleLineItem) => {
    return (
      item.medicineName.toLowerCase().includes('azithromycin') ||
      item.medicineName.toLowerCase().includes('amoxicillin')
    );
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
    <GlassBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.formPadding,
          {
            paddingBottom:
              Math.max(insets.bottom, Layout.tabBarBottomOffset) + Layout.tabBarClearance,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <GlassSurface variant="regular" radius={Radii.md} style={styles.totalCardWrap} contentStyle={styles.totalCard}>
          <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Amount payable</Text>
          <Text style={[styles.totalValue, { color: theme.textPrimary }]}>{formatCurrency(total)}</Text>
          <Text style={[styles.totalSub, { color: theme.textTertiary }]}>
            {cartItems.length} line item(s)
          </Text>
        </GlassSurface>

        <ListGroup header="Customer information (optional)">
          <FormFieldRow
            label="Customer name"
            value={customerName}
            onChangeText={setCustomerName}
            placeholder="Walk-in customer"
          />
          <FormFieldRow
            label="Phone number"
            value={customerPhone}
            onChangeText={setCustomerPhone}
            keyboardType="phone-pad"
            placeholder="9876543210"
          />
        </ListGroup>

        <ListGroup header="Payment mode">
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

        <ListGroup header="Compliance">
          <View style={styles.switchRow}>
            <View style={styles.flex1}>
              <Text style={[styles.switchLabel, { color: theme.textPrimary }]}>
                Doctor prescription (Rx) verified
              </Text>
              <Text style={[styles.switchSub, { color: theme.textSecondary }]}>
                Required for Schedule H &amp; Rx antibiotics
              </Text>
            </View>
            <LiquidGlassSwitch
              value={prescriptionAttached}
              onValueChange={setPrescriptionAttached}
              accessibilityLabel="Doctor prescription verified"
            />
          </View>
        </ListGroup>

        {hasRxItems && !prescriptionAttached && (
          <GlassSurface
            variant="regular"
            radius={Radii.md}
            tintColor={theme.dangerLight}
            style={styles.warningWrap}
            contentStyle={styles.warningBox}
          >
            <ShieldAlert size={20} color={theme.danger} />
            <Text style={[styles.warningText, { color: theme.danger }]}>
              Bill includes Rx-only medicines. Verify prescription before checkout.
            </Text>
          </GlassSurface>
        )}

        <Button
          title={`Complete sale (${formatCurrency(total)})`}
          size="lg"
          loading={loading}
          onPress={handleCompleteSale}
          style={styles.submitBtn}
        />
      </ScrollView>
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  formPadding: {
    padding: Spacing.lg,
  },
  totalCardWrap: {
    marginBottom: Spacing.md,
  },
  totalCard: {
    alignItems: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.lg,
  },
  totalLabel: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  totalValue: {
    ...Typography.largeTitle,
    ...Typography.tabular,
    fontSize: 34,
    lineHeight: 40,
    marginVertical: Spacing.xs,
  },
  totalSub: {
    ...Typography.caption1,
  },
  segmentedPadding: {
    padding: Spacing.md,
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
    ...Typography.callout,
    fontWeight: '500',
  },
  switchSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
  warningWrap: {
    marginVertical: Spacing.sm,
  },
  warningBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
  },
  warningText: {
    ...Typography.footnote,
    flex: 1,
    fontWeight: '600',
  },
  submitBtn: {
    marginTop: Spacing.lg,
  },
});
