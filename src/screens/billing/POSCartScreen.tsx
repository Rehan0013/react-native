import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput, Alert } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { batchRepo } from '../../data/repositories/batchRepo';
import { Medicine, Batch, SaleLineItem } from '../../data/models/types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { SearchBar } from '../../components/ui/SearchBar';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { ShoppingCart, Plus, Minus, Trash2, Barcode, ChevronDown, Percent, DollarSign, Tag, Receipt } from 'lucide-react-native';

export type DiscountType = 'percent' | 'amount';

export const POSCartScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  useDatabaseState();

  const [cartItems, setCartItems] = useState<SaleLineItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [selectedCartItemForBatch, setSelectedCartItemForBatch] = useState<SaleLineItem | null>(null);

  // Discount state
  const [discountType, setDiscountType] = useState<DiscountType>('percent');
  const [discountInput, setDiscountInput] = useState<string>('0');

  const searchResults = searchQuery.trim()
    ? medicineRepo.searchMedicines(searchQuery)
    : [];

  const handleAddToCart = (medicine: Medicine) => {
    const bestBatch = batchRepo.getBestFEFOBatch(medicine.id);

    if (!bestBatch) {
      Alert.alert('Out of Stock', `No active batches with available stock found for ${medicine.name}.`);
      return;
    }

    const existingIndex = cartItems.findIndex(
      item => item.medicineId === medicine.id && item.batchId === bestBatch.id
    );

    if (existingIndex !== -1) {
      const existing = cartItems[existingIndex];
      if (existing.quantity + 1 > bestBatch.quantityAvailable) {
        Alert.alert('Stock Limit', `Cannot add more than ${bestBatch.quantityAvailable} available in batch ${bestBatch.batchNumber}.`);
        return;
      }
      const updated = [...cartItems];
      updated[existingIndex] = {
        ...existing,
        quantity: existing.quantity + 1,
        lineTotal: calculateLineTotal(existing.price, existing.quantity + 1, existing.discountPercent, existing.gstPercent),
      };
      setCartItems(updated);
    } else {
      const newItem: SaleLineItem = {
        medicineId: medicine.id,
        medicineName: medicine.name,
        genericName: medicine.genericName,
        batchId: bestBatch.id,
        batchNumber: bestBatch.batchNumber,
        expiryDate: bestBatch.expiryDate,
        unit: medicine.unit,
        quantity: 1,
        price: bestBatch.sellingPrice,
        discountPercent: 0,
        gstPercent: medicine.gstPercent,
        lineTotal: calculateLineTotal(bestBatch.sellingPrice, 1, 0, medicine.gstPercent),
      };
      setCartItems([...cartItems, newItem]);
    }

    setSearchQuery('');
  };

  const calculateLineTotal = (price: number, qty: number, discount: number, gst: number): number => {
    const gross = price * qty;
    const disc = gross * (discount / 100);
    const discounted = gross - disc;
    const tax = discounted * (gst / 100);
    return Math.round((discounted + tax) * 100) / 100;
  };

  const updateQuantity = (index: number, delta: number) => {
    const item = cartItems[index];
    const batch = batchRepo.getBatchById(item.batchId);
    const maxQty = batch ? batch.quantityAvailable : 999;

    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      removeFromCart(index);
      return;
    }

    if (newQty > maxQty) {
      Alert.alert('Stock Limit', `Only ${maxQty} units available in batch ${item.batchNumber}.`);
      return;
    }

    const updated = [...cartItems];
    updated[index] = {
      ...item,
      quantity: newQty,
      lineTotal: calculateLineTotal(item.price, newQty, item.discountPercent, item.gstPercent),
    };
    setCartItems(updated);
  };

  const removeFromCart = (index: number) => {
    setCartItems(cartItems.filter((_, i) => i !== index));
  };

  const handleChangeBatch = (newBatch: Batch) => {
    if (!selectedCartItemForBatch) return;

    const idx = cartItems.findIndex(
      item => item.medicineId === selectedCartItemForBatch.medicineId && item.batchId === selectedCartItemForBatch.batchId
    );

    if (idx !== -1) {
      const updated = [...cartItems];
      const qty = Math.min(updated[idx].quantity, newBatch.quantityAvailable);
      updated[idx] = {
        ...updated[idx],
        batchId: newBatch.id,
        batchNumber: newBatch.batchNumber,
        expiryDate: newBatch.expiryDate,
        price: newBatch.sellingPrice,
        quantity: qty,
        lineTotal: calculateLineTotal(newBatch.sellingPrice, qty, updated[idx].discountPercent, updated[idx].gstPercent),
      };
      setCartItems(updated);
    }

    setShowBatchModal(false);
    setSelectedCartItemForBatch(null);
  };

  // Calculations with Percentage (%) vs Flat Amount (₹) Discount
  let grossSubtotal = 0;
  let totalGst = 0;

  cartItems.forEach(item => {
    const lineGross = item.price * item.quantity;
    const lineTax = lineGross * (item.gstPercent / 100);
    grossSubtotal += lineGross;
    totalGst += lineTax;
  });

  const parsedDiscountVal = parseFloat(discountInput) || 0;
  let totalDiscountAmount = 0;

  if (discountType === 'percent') {
    const pct = Math.min(Math.max(parsedDiscountVal, 0), 100);
    totalDiscountAmount = grossSubtotal * (pct / 100);
  } else {
    totalDiscountAmount = Math.min(Math.max(parsedDiscountVal, 0), grossSubtotal);
  }

  totalDiscountAmount = Math.round(totalDiscountAmount * 100) / 100;
  const netSubtotal = Math.max(0, grossSubtotal - totalDiscountAmount);
  
  // Recalculate tax proportionally after discount
  const discountRatio = grossSubtotal > 0 ? netSubtotal / grossSubtotal : 1;
  const netGst = Math.round(totalGst * discountRatio * 100) / 100;
  const grandTotal = Math.round((netSubtotal + netGst) * 100) / 100;

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Point of Sale (Billing)</Text>
        <View style={styles.headerBtnRow}>
          <Button
            title="History"
            variant="secondary"
            size="sm"
            leftIcon={<Receipt size={16} color={theme.primary} />}
            onPress={() => navigation.navigate('BillHistory')}
          />
          <Button
            title="Scan"
            variant="outline"
            size="sm"
            leftIcon={<Barcode size={16} color={theme.primary} />}
            onPress={() =>
              navigation.navigate('BarcodeScanner', {
                onScanSuccess: (medicine: Medicine) => {
                  handleAddToCart(medicine);
                },
              })
            }
          />
        </View>
      </View>

      {/* Search Medicine */}
      <View style={styles.searchPadding}>
        <SearchBar
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Search medicine to add to bill..."
        />
      </View>

      {/* Search Dropdown / Results Overlay */}
      {searchQuery.trim().length > 0 && (
        <View style={[styles.searchResultsBox, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          {searchResults.length === 0 ? (
            <Text style={[styles.noResultText, { color: theme.textSecondary }]}>No matching medicines found</Text>
          ) : (
            searchResults.map(med => {
              const totalStock = medicineRepo.getTotalQuantityForMedicine(med.id);
              return (
                <Pressable
                  key={med.id}
                  onPress={() => handleAddToCart(med)}
                  style={[styles.searchRow, { borderBottomColor: theme.divider }]}
                >
                  <View style={styles.flex1}>
                    <Text style={[styles.searchMedName, { color: theme.textPrimary }]}>{med.name}</Text>
                    <Text style={[styles.searchMedSub, { color: theme.textSecondary }]}>
                      Rack: {med.rackLocation} • Generic: {med.genericName}
                    </Text>
                  </View>
                  <Badge label={`${totalStock} left`} variant={totalStock > 0 ? 'success' : 'danger'} />
                </Pressable>
              );
            })
          )}
        </View>
      )}

      {/* Cart List */}
      <FlatList
        data={cartItems}
        keyExtractor={(item, index) => `${item.medicineId}_${item.batchId}_${index}`}
        contentContainerStyle={[styles.listPadding, { paddingBottom: insets.bottom + 220 }]}
        renderItem={({ item, index }) => {
          return (
            <View style={[styles.cartCard, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
              <View style={styles.cartCardHeader}>
                <View style={styles.flex1}>
                  <Text style={[styles.itemName, { color: theme.textPrimary }]}>{item.medicineName}</Text>
                  <Pressable
                    onPress={() => {
                      setSelectedCartItemForBatch(item);
                      setShowBatchModal(true);
                    }}
                    style={styles.batchSelectorBtn}
                  >
                    <Text style={[styles.batchText, { color: theme.primary }]}>
                      Batch #{item.batchNumber} (Exp: {formatDate(item.expiryDate, 'MM/yy')})
                    </Text>
                    <ChevronDown size={14} color={theme.primary} />
                  </Pressable>
                </View>

                <Pressable onPress={() => removeFromCart(index)} hitSlop={8}>
                  <Trash2 size={18} color={theme.danger} />
                </Pressable>
              </View>

              <View style={[styles.cartCardFooter, { borderTopColor: theme.divider }]}>
                <View style={styles.qtyControl}>
                  <Pressable
                    onPress={() => updateQuantity(index, -1)}
                    style={[styles.qtyBtn, { backgroundColor: theme.inputBackground }]}
                  >
                    <Minus size={16} color={theme.textPrimary} />
                  </Pressable>

                  <Text style={[styles.qtyText, { color: theme.textPrimary }]}>
                    {item.quantity} {item.unit}
                  </Text>

                  <Pressable
                    onPress={() => updateQuantity(index, 1)}
                    style={[styles.qtyBtn, { backgroundColor: theme.inputBackground }]}
                  >
                    <Plus size={16} color={theme.textPrimary} />
                  </Pressable>
                </View>

                <View style={styles.priceColumn}>
                  <Text style={[styles.unitPriceText, { color: theme.textSecondary }]}>
                    {formatCurrency(item.price)} / {item.unit}
                  </Text>
                  <Text style={[styles.lineTotalText, { color: theme.textPrimary }]}>
                    {formatCurrency(item.price * item.quantity)}
                  </Text>
                </View>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyCartBox}>
            <ShoppingCart size={48} color={theme.textTertiary} />
            <Text style={[styles.emptyCartTitle, { color: theme.textPrimary }]}>Billing Cart is Empty</Text>
            <Text style={[styles.emptyCartSub, { color: theme.textSecondary }]}>
              Search for medicines above or tap Scan to add items to this sale bill.
            </Text>
          </View>
        }
      />

      {/* Bill Footer & Discount Options */}
      {cartItems.length > 0 && (
        <View style={[styles.footerCard, { backgroundColor: theme.cardBackground, borderTopColor: theme.border, paddingBottom: insets.bottom + Spacing.md }]}>
          {/* Discount Mode & Input Controls */}
          <View style={styles.discountSection}>
            <View style={styles.discountHeaderRow}>
              <Tag size={16} color={theme.primary} />
              <Text style={[styles.discountHeaderTitle, { color: theme.textPrimary }]}>Bill Discount Option</Text>
            </View>

            <View style={styles.discountControlsRow}>
              <View style={styles.segmentedFlex}>
                <SegmentedControl
                  values={[
                    { label: 'Percentage (%)', value: 'percent' },
                    { label: 'Flat Amount (₹)', value: 'amount' },
                  ]}
                  selectedValue={discountType}
                  onChange={setDiscountType as any}
                />
              </View>

              <View style={[styles.discountInputBox, { backgroundColor: theme.inputBackground, borderColor: theme.border }]}>
                <Text style={[styles.discountPrefix, { color: theme.textSecondary }]}>
                  {discountType === 'percent' ? '%' : '₹'}
                </Text>
                <TextInput
                  value={discountInput}
                  onChangeText={setDiscountInput}
                  keyboardType="numeric"
                  placeholder="0"
                  placeholderTextColor={theme.textTertiary}
                  style={[styles.discountInputText, { color: theme.textPrimary }]}
                />
              </View>
            </View>
          </View>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Gross Subtotal:</Text>
            <Text style={[styles.summaryValue, { color: theme.textPrimary }]}>{formatCurrency(grossSubtotal)}</Text>
          </View>

          {totalDiscountAmount > 0 && (
            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.success }]}>
                Discount ({discountType === 'percent' ? `${discountInput}%` : `Flat ₹${discountInput}`}):
              </Text>
              <Text style={[styles.summaryValue, { color: theme.success }]}>
                -{formatCurrency(totalDiscountAmount)}
              </Text>
            </View>
          )}

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Estimated Tax (GST):</Text>
            <Text style={[styles.summaryValue, { color: theme.textPrimary }]}>{formatCurrency(netGst)}</Text>
          </View>

          <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: theme.divider }]}>
            <Text style={[styles.grandTotalLabel, { color: theme.textPrimary }]}>Grand Total:</Text>
            <Text style={[styles.grandTotalValue, { color: theme.primary }]}>{formatCurrency(grandTotal)}</Text>
          </View>

          <Button
            title={`Proceed to Checkout (${cartItems.length} items)`}
            size="lg"
            onPress={() => navigation.navigate('Checkout', { cartItems, total: grandTotal })}
            style={styles.checkoutBtn}
          />
        </View>
      )}

      {/* Manual Batch Selector Bottom Sheet */}
      <BottomSheet
        visible={showBatchModal}
        onClose={() => setShowBatchModal(false)}
        title="Select Batch (FEFO Override)"
      >
        {selectedCartItemForBatch && (
          <View>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              Available active batches for {selectedCartItemForBatch.medicineName}:
            </Text>
            {batchRepo.getBatchesForMedicineFEFO(selectedCartItemForBatch.medicineId).map(batch => (
              <Pressable
                key={batch.id}
                onPress={() => handleChangeBatch(batch)}
                style={[
                  styles.batchOptionRow,
                  {
                    backgroundColor:
                      batch.id === selectedCartItemForBatch.batchId
                        ? theme.primaryLight
                        : theme.cardBackground,
                    borderColor: theme.border,
                  },
                ]}
              >
                <View style={styles.flex1}>
                  <Text style={[styles.batchOptTitle, { color: theme.textPrimary }]}>
                    Batch #{batch.batchNumber}
                  </Text>
                  <Text style={[styles.batchOptSub, { color: theme.textSecondary }]}>
                    Exp: {formatDate(batch.expiryDate)} • Stock: {batch.quantityAvailable}
                  </Text>
                </View>
                <Text style={[styles.batchOptPrice, { color: theme.primary }]}>
                  {formatCurrency(batch.sellingPrice)}
                </Text>
              </Pressable>
            ))}
          </View>
        )}
      </BottomSheet>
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
  },
  headerBtnRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  title: {
    ...Typography.title1,
  },
  searchPadding: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.xs,
  },
  searchResultsBox: {
    position: 'absolute',
    top: 110,
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 999,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
    maxHeight: 220,
    elevation: 10,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  searchMedName: {
    ...Typography.headline,
  },
  searchMedSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
  noResultText: {
    ...Typography.footnote,
    padding: Spacing.md,
    textAlign: 'center',
  },
  listPadding: {
    padding: Spacing.lg,
  },
  cartCard: {
    borderRadius: Radii.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  cartCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  flex1: {
    flex: 1,
  },
  itemName: {
    ...Typography.headline,
  },
  batchSelectorBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 4,
  },
  batchText: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  cartCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  qtyBtn: {
    width: 32,
    height: 32,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    ...Typography.headline,
    minWidth: 40,
    textAlign: 'center',
  },
  priceColumn: {
    alignItems: 'flex-end',
  },
  unitPriceText: {
    ...Typography.caption1,
  },
  lineTotalText: {
    ...Typography.headline,
    marginTop: 2,
  },
  emptyCartBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl * 2,
  },
  emptyCartTitle: {
    ...Typography.headline,
    marginTop: Spacing.md,
  },
  emptyCartSub: {
    ...Typography.footnote,
    textAlign: 'center',
    marginTop: Spacing.xs,
    paddingHorizontal: Spacing.xl,
  },
  footerCard: {
    padding: Spacing.lg,
    borderTopWidth: StyleSheet.hairlineWidth,
    elevation: 10,
  },
  discountSection: {
    marginBottom: Spacing.md,
  },
  discountHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    marginBottom: Spacing.xs,
  },
  discountHeaderTitle: {
    ...Typography.footnote,
    fontWeight: '600',
  },
  discountControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  segmentedFlex: {
    flex: 1,
  },
  discountInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm,
    height: 36,
    borderRadius: Radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    width: 90,
  },
  discountPrefix: {
    ...Typography.footnote,
    fontWeight: '600',
    marginRight: 4,
  },
  discountInputText: {
    flex: 1,
    ...Typography.footnote,
    fontWeight: '600',
    paddingVertical: 0,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: Spacing.xs,
  },
  summaryLabel: {
    ...Typography.footnote,
  },
  summaryValue: {
    ...Typography.footnote,
    fontWeight: '500',
  },
  totalRow: {
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  grandTotalLabel: {
    ...Typography.headline,
  },
  grandTotalValue: {
    ...Typography.title2,
  },
  checkoutBtn: {
    marginTop: Spacing.md,
  },
  modalSub: {
    ...Typography.footnote,
    marginBottom: Spacing.md,
  },
  batchOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    marginBottom: Spacing.sm,
  },
  batchOptTitle: {
    ...Typography.headline,
  },
  batchOptSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
  batchOptPrice: {
    ...Typography.headline,
  },
});
