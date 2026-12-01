import React from 'react';
import { View, Text, StyleSheet, ScrollView, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { salesRepo } from '../../data/repositories/salesRepo';
import { settingsRepo } from '../../data/repositories/settingsRepo';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { generateInvoiceHTML } from '../../utils/invoiceGenerator';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { Share2 } from 'lucide-react-native';

export const InvoicePreviewScreen = ({ route, navigation }: any) => {
  const { billId, isNewSale } = route.params || {};
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showError } = useAlert();
  useDatabaseState();

  const bill = salesRepo.getSaleById(billId);
  const settings = settingsRepo.getSettings();

  if (!bill) {
    return (
      <GlassBackground>
        <View style={styles.emptyCenter}>
          <Text style={[styles.errorText, { color: theme.textPrimary }]}>Invoice not found.</Text>
        </View>
      </GlassBackground>
    );
  }

  const handleShareInvoice = async () => {
    try {
      generateInvoiceHTML(bill, settings);
      await Share.share({
        title: `Invoice #${bill.billNumber}`,
        message: `Pharmacy Invoice #${bill.billNumber}\nShop: ${settings.shopName}\nCustomer: ${bill.customerName || 'Walk-in'}\nTotal Amount: ${formatCurrency(bill.total, settings.currencySymbol)}\nDate: ${formatDate(bill.createdAt)}`,
      });
    } catch (err: any) {
      showError('Share Error', err?.message || 'Could not share invoice');
    }
  };

  return (
    <GlassBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.contentPadding,
          {
            paddingBottom:
              Math.max(insets.bottom, Layout.tabBarBottomOffset) + Layout.tabBarClearance,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <GlassSurface variant="elevated" radius={Radii.xl} style={styles.invoiceWrap} contentStyle={styles.invoiceCard}>
          <View style={[styles.shopHeader, { borderBottomColor: theme.divider }]}>
            <Text style={[styles.shopTitle, { color: theme.primary }]}>{settings.shopName}</Text>
            <Text style={[styles.shopSub, { color: theme.textSecondary }]}>{settings.shopAddress}</Text>
            <Text style={[styles.shopSub, { color: theme.textTertiary }]}>
              GSTIN: {settings.shopGstNumber} • Ph: {settings.shopPhone}
            </Text>
          </View>

          <View style={styles.metaRow}>
            <View>
              <Text style={[styles.metaLabel, { color: theme.textSecondary }]}>Bill Number</Text>
              <Text style={[styles.metaVal, { color: theme.textPrimary }]}>{bill.billNumber}</Text>
            </View>

            <View style={styles.alignRight}>
              <Text style={[styles.metaLabel, { color: theme.textSecondary }]}>Date &amp; Time</Text>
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

            <View style={styles.alignRight}>
              <Badge label={bill.paymentMode.toUpperCase()} variant="info" size="sm" />
            </View>
          </View>

          <ListGroup header="Purchased Medicines">
            {bill.items.map(item => (
              <ListRow
                key={`${item.medicineId}_${item.batchId}`}
                label={item.medicineName}
                subLabel={`Batch: ${item.batchNumber} • Exp: ${formatDate(item.expiryDate, 'MM/yy')} • GST: ${item.gstPercent}%`}
                value={`${item.quantity} x ${formatCurrency(item.price)}`}
              />
            ))}
          </ListGroup>

          <View style={[styles.totalsBox, { backgroundColor: theme.inputBackground }]}>
            <View style={styles.totalLine}>
              <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Subtotal</Text>
              <Text style={[styles.totalVal, { color: theme.textPrimary }]}>
                {formatCurrency(bill.subtotal, settings.currencySymbol)}
              </Text>
            </View>

            {bill.discountTotal > 0 && (
              <View style={styles.totalLine}>
                <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Discount</Text>
                <Text style={[styles.totalVal, { color: theme.success }]}>
                  -{formatCurrency(bill.discountTotal, settings.currencySymbol)}
                </Text>
              </View>
            )}

            <View style={styles.totalLine}>
              <Text style={[styles.totalLabel, { color: theme.textSecondary }]}>Tax (GST)</Text>
              <Text style={[styles.totalVal, { color: theme.textPrimary }]}>
                {formatCurrency(bill.gstAmount, settings.currencySymbol)}
              </Text>
            </View>

            <View style={[styles.totalLine, styles.grandTotalLine, { borderTopColor: theme.divider }]}>
              <Text style={[styles.grandLabel, { color: theme.textPrimary }]}>Grand Total</Text>
              <Text style={[styles.grandVal, { color: theme.primary }]}>
                {formatCurrency(bill.total, settings.currencySymbol)}
              </Text>
            </View>
          </View>
        </GlassSurface>

        <View style={styles.btnGrid}>
          <Button
            title="Share Invoice"
            size="lg"
            leftIcon={<Share2 size={18} color="#FFFFFF" />}
            onPress={handleShareInvoice}
            style={styles.flex1}
          />

          {isNewSale && (
            <Button
              title="Done"
              variant="glass"
              size="lg"
              onPress={() => navigation.popToTop()}
              style={styles.flex1}
            />
          )}
        </View>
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
  contentPadding: {
    padding: Spacing.lg,
  },
  invoiceWrap: {
    marginBottom: Spacing.lg,
  },
  invoiceCard: {
    padding: Spacing.lg,
  },
  shopHeader: {
    alignItems: 'center',
    paddingBottom: Spacing.md,
    marginBottom: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  shopTitle: {
    ...Typography.title2,
    fontWeight: '700',
  },
  shopSub: {
    ...Typography.footnote,
    marginTop: 2,
    textAlign: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  metaLabel: {
    ...Typography.caption1,
  },
  metaVal: {
    ...Typography.subhead,
    fontWeight: '600',
    ...Typography.tabular,
    marginTop: 2,
  },
  totalsBox: {
    padding: Spacing.md,
    borderRadius: Radii.md,
    marginTop: Spacing.sm,
  },
  totalLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  totalLabel: {
    ...Typography.footnote,
  },
  totalVal: {
    ...Typography.footnote,
    fontWeight: '600',
    ...Typography.tabular,
  },
  grandTotalLine: {
    marginTop: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
    alignItems: 'center',
    marginBottom: 0,
  },
  grandLabel: {
    ...Typography.headline,
  },
  grandVal: {
    ...Typography.title2,
    ...Typography.tabular,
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
