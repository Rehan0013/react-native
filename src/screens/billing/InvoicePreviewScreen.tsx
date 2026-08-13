import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Share } from 'react-native';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { salesRepo } from '../../data/repositories/salesRepo';
import { settingsRepo } from '../../data/repositories/settingsRepo';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { generateInvoiceHTML } from '../../utils/invoiceGenerator';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Printer, Share2, ArrowLeft } from 'lucide-react-native';

export const InvoicePreviewScreen = ({ route, navigation }: any) => {
  const { billId, isNewSale } = route.params || {};
  const { theme } = useTheme();
  const { showError } = useAlert();
  useDatabaseState();

  const bill = salesRepo.getSaleById(billId);
  const settings = settingsRepo.getSettings();

  if (!bill) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <Text style={[styles.errorText, { color: theme.textPrimary }]}>Invoice not found.</Text>
      </View>
    );
  }

  const handleShareInvoice = async () => {
    try {
      const htmlContent = generateInvoiceHTML(bill, settings);
      await Share.share({
        title: `Invoice #${bill.billNumber}`,
        message: `Pharmacy Invoice #${bill.billNumber}\nShop: ${settings.shopName}\nCustomer: ${bill.customerName || 'Walk-in'}\nTotal Amount: ${formatCurrency(bill.total, settings.currencySymbol)}\nDate: ${formatDate(bill.createdAt)}`,
      });
    } catch (err: any) {
      showError('Share Error', err?.message || 'Could not share invoice');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.contentPadding}>
        {/* Printable Card */}
        <View style={[styles.invoiceCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          {/* Shop Header */}
          <View style={[styles.shopHeader, { borderBottomColor: theme.primary }]}>
            <Text style={[styles.shopTitle, { color: theme.primary }]}>{settings.shopName}</Text>
            <Text style={[styles.shopSub, { color: theme.textSecondary }]}>{settings.shopAddress}</Text>
            <Text style={[styles.shopSub, { color: theme.textTertiary }]}>
              GSTIN: {settings.shopGstNumber} • Ph: {settings.shopPhone}
            </Text>
          </View>

          {/* Invoice Meta */}
          <View style={styles.metaRow}>
            <View>
              <Text style={[styles.metaLabel, { color: theme.textSecondary }]}>Bill Number</Text>
              <Text style={[styles.metaVal, { color: theme.textPrimary }]}>{bill.billNumber}</Text>
            </View>

            <View style={{ alignItems: 'flex-end' }}>
              <Text style={[styles.metaLabel, { color: theme.textSecondary }]}>Date & Time</Text>
              <Text style={[styles.metaVal, { color: theme.textPrimary }]}>
                {formatDate(bill.createdAt, 'dd MMM yyyy, hh:mm a')}
              </Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <View>
              <Text style={[styles.metaLabel, { color: theme.textSecondary }]}>Customer</Text>
              <Text style={[styles.metaVal, { color: theme.textPrimary }]}>
                {bill.customerName || 'Walk-in Customer'}
              </Text>
            </View>

            <View style={{ alignItems: 'flex-end' }}>
              <Badge label={bill.paymentMode.toUpperCase()} variant="info" />
            </View>
          </View>

          {/* Items Table */}
          <ListGroup header="Purchased Medicines">
            {bill.items.map(item => (
              <ListRow
                key={`${item.medicineId}_${item.batchId}`}
                label={item.medicineName}
                subLabel={`Batch: ${item.batchNumber} | Exp: ${formatDate(item.expiryDate, 'MM/yy')} | GST: ${item.gstPercent}%`}
                value={`${item.quantity} x ${formatCurrency(item.price)}`}
              />
            ))}
          </ListGroup>

          {/* Financial Totals */}
          <View style={[styles.totalsBox, { backgroundColor: theme.inputBackground }]}>
            <View style={styles.totalLine}>
              <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Subtotal:</Text>
              <Text style={[styles.totalVal, { color: theme.textPrimary }]}>
                {formatCurrency(bill.subtotal, settings.currencySymbol)}
              </Text>
            </View>

            {bill.discountTotal > 0 && (
              <View style={styles.totalLine}>
                <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Discount:</Text>
                <Text style={[styles.totalVal, { color: theme.success }]}>
                  -{formatCurrency(bill.discountTotal, settings.currencySymbol)}
                </Text>
              </View>
            )}

            <View style={styles.totalLine}>
              <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Tax (GST):</Text>
              <Text style={[styles.totalVal, { color: theme.textPrimary }]}>
                {formatCurrency(bill.gstAmount, settings.currencySymbol)}
              </Text>
            </View>

            <View style={[styles.totalLine, styles.grandTotalLine, { borderTopColor: theme.divider }]}>
              <Text style={[styles.grandLabel, { color: theme.textPrimary }]}>Grand Total:</Text>
              <Text style={[styles.grandVal, { color: theme.primary }]}>
                {formatCurrency(bill.total, settings.currencySymbol)}
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.btnGrid}>
          <Button
            title="Share PDF / Invoice"
            leftIcon={<Share2 size={18} color="#FFFFFF" />}
            onPress={handleShareInvoice}
            style={styles.flex1}
          />

          {isNewSale && (
            <Button
              title="Done (Back to POS)"
              variant="secondary"
              onPress={() => navigation.popToTop()}
              style={styles.flex1}
            />
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentPadding: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  invoiceCard: {
    borderRadius: Radii.md,
    padding: Spacing.lg,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.lg,
  },
  shopHeader: {
    alignItems: 'center',
    paddingBottom: Spacing.md,
    marginBottom: Spacing.md,
    borderBottomWidth: 2,
  },
  shopTitle: {
    ...Typography.title2,
    fontWeight: '700',
  },
  shopSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  metaLabel: {
    ...Typography.caption1,
  },
  metaVal: {
    ...Typography.subhead,
    fontWeight: '600',
    marginTop: 2,
  },
  totalsBox: {
    padding: Spacing.md,
    borderRadius: Radii.sm,
    marginTop: Spacing.md,
  },
  totalLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  totalLabel: {
    ...Typography.footnote,
  },
  totalVal: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  grandTotalLine: {
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  grandLabel: {
    ...Typography.headline,
  },
  grandVal: {
    ...Typography.title2,
  },
  btnGrid: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  flex1: {
    flex: 1,
  },
  errorText: {
    ...Typography.headline,
    padding: Spacing.xl,
    textAlign: 'center',
  },
});
