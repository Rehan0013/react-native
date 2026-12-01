import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, Pressable, TextInput, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { batchRepo } from '../../data/repositories/batchRepo';
import { Medicine, Batch, SaleLineItem } from '../../data/models/types';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { SearchBar } from '../../components/ui/SearchBar';
import { Button } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Badge';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { ShoppingCart, Plus, Minus, Trash2, Barcode, ChevronDown } from 'lucide-react-native';

export type DiscountType = 'percent' | 'amount';

export const POSCartScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showWarning } = useAlert();
  useDatabaseState();

  const [cartItems, setCartItems] = useState<SaleLineItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [showBatchModal, setShowBatchModal] = useState(false);
  const [selectedCartItemForBatch, setSelectedCartItemForBatch] = useState<SaleLineItem | null>(null);

  const [discountType, setDiscountType] = useState<DiscountType>('percent');
  const [discountInput, setDiscountInput] = useState<string>('0');

  const searchResults = searchQuery.trim()
    ? medicineRepo.searchMedicines(searchQuery)
    : [];

  const calculateLineTotal = (price: number, qty: number, discount: number, gst: number): number => {
    const gross = price * qty;
    const disc = gross * (discount / 100);
    const discounted = gross - disc;
    const tax = discounted * (gst / 100);
    return Math.round((discounted + tax) * 100) / 100;
  };

  const handleAddToCart = (medicine: Medicine) => {
    const bestBatch = batchRepo.getBestFEFOBatch(medicine.id);

    if (!bestBatch) {
      showWarning('Out of Stock', `No active batches with available stock found for ${medicine.name}.`);
      return;
    }

    const existingIndex = cartItems.findIndex(
      item => item.medicineId === medicine.id && item.batchId === bestBatch.id
    );

    if (existingIndex !== -1) {
      const existing = cartItems[existingIndex];
      if (existing.quantity + 1 > bestBatch.quantityAvailable) {
        showWarning(
          'Stock Limit',
          `Cannot add more than ${bestBatch.quantityAvailable} available in batch ${bestBatch.batchNumber}.`
        );
        return;
      }
      const updated = [...cartItems];
      updated[existingIndex] = {
        ...existing,
        quantity: existing.quantity + 1,
        lineTotal: calculateLineTotal(
          existing.price,
          existing.quantity + 1,
          existing.discountPercent,
          existing.gstPercent
        ),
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
      showWarning('Stock Limit', `Only ${maxQty} units available in batch ${item.batchNumber}.`);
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
      item =>
        item.medicineId === selectedCartItemForBatch.medicineId &&
        item.batchId === selectedCartItemForBatch.batchId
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
        lineTotal: calculateLineTotal(
          newBatch.sellingPrice,
          qty,
          updated[idx].discountPercent,
          updated[idx].gstPercent
        ),
      };
      setCartItems(updated);
    }

    setShowBatchModal(false);
    setSelectedCartItemForBatch(null);
  };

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

  const discountRatio = grossSubtotal > 0 ? netSubtotal / grossSubtotal : 1;
  const netGst = Math.round(totalGst * discountRatio * 100) / 100;
  const grandTotal = Math.round((netSubtotal + netGst) * 100) / 100;

  const dockClearance =
    Math.max(insets.bottom, Layout.tabBarBottomOffset) + Layout.tabBarHeight + Spacing.md;

  return (
    <GlassBackground>
      <View style={[styles.container, { paddingTop: insets.top + Spacing.sm }]}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.title, { color: theme.textPrimary }]} numberOfLines={1}>
              Point of Sale
            </Text>
            <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
              {cartItems.length > 0
                ? `${cartItems.length} line item(s)`
                : 'FEFO batch auto-selection'}
            </Text>
          </View>
          <Button
            title="Scan"
            variant="glass"
            size="sm"
            leftIcon={<Barcode size={16} color={theme.textPrimary} />}
            onPress={() =>
              navigation.navigate('BarcodeScanner', {
                onScanSuccess: (medicine: Medicine) => {
                  handleAddToCart(medicine);
                },
              })
            }
          />
        </View>

        <View style={styles.searchAnchor}>
          <SearchBar
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="Search medicine to add to bill..."
          />

          {searchQuery.trim().length > 0 && (
            <GlassSurface variant="prominent" radius={Radii.md} style={styles.searchResultsWrap}>
              <ScrollView
                style={styles.searchResultsScroll}
                keyboardShouldPersistTaps="handled"
                nestedScrollEnabled
              >
                {searchResults.length === 0 ? (
                  <Text style={[styles.noResultText, { color: theme.textSecondary }]}>
                    No matching medicines found
                  </Text>
                ) : (
                  searchResults.map((med, idx) => {
                    const totalStock = medicineRepo.getTotalQuantityForMedicine(med.id);
                    const isLast = idx === searchResults.length - 1;
                    return (
                      <Pressable
                        key={med.id}
                        onPress={() => handleAddToCart(med)}
                        style={({ pressed }) => [
                          styles.searchRow,
                          !isLast && { borderBottomWidth: 1, borderBottomColor: theme.divider },
                          pressed && { backgroundColor: theme.surfaceSubtle },
                        ]}
                      >
                        <View style={styles.flex1}>
                          <Text style={[styles.searchMedName, { color: theme.textPrimary }]}>{med.name}</Text>
                          <Text style={[styles.searchMedSub, { color: theme.textSecondary }]}>
                            Rack {med.rackLocation} • {med.genericName}
                          </Text>
                        </View>
                        <Badge
                          label={`${totalStock} left`}
                          variant={totalStock > 0 ? 'success' : 'danger'}
                          size="sm"
                        />
                      </Pressable>
                    );
                  })
                )}
              </ScrollView>
            </GlassSurface>
          )}
        </View>

        <FlatList
          data={cartItems}
          keyExtractor={(item, index) => `${item.medicineId}_${item.batchId}_${index}`}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[
            styles.listPadding,
            {
              paddingBottom:
                cartItems.length > 0 ? Spacing.md : insets.bottom + Layout.tabBarClearance,
            },
          ]}
          renderItem={({ item, index }) => {
            return (
              <GlassSurface variant="regular" radius={Radii.md} style={styles.cartCardWrap} contentStyle={styles.cartCard}>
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
                        Batch #{item.batchNumber} (Exp {formatDate(item.expiryDate, 'MM/yy')})
                      </Text>
                      <ChevronDown size={14} color={theme.primary} />
                    </Pressable>
                  </View>

                  <Pressable
                    onPress={() => removeFromCart(index)}
                    hitSlop={10}
                    style={({ pressed }) => [styles.trashBtn, { opacity: pressed ? 0.6 : 1 }]}
                  >
                    <Trash2 size={17} color={theme.danger} />
                  </Pressable>
                </View>

                <View style={[styles.cartCardFooter, { borderTopColor: theme.divider }]}>
                  <View style={styles.qtyControl}>
                    <Pressable
                      onPress={() => updateQuantity(index, -1)}
                      hitSlop={6}
                      style={({ pressed }) => [
                        styles.qtyBtn,
                        { backgroundColor: theme.surfaceSubtle, opacity: pressed ? 0.7 : 1 },
                      ]}
                    >
                      <Minus size={15} color={theme.textPrimary} />
                    </Pressable>

                    <Text style={[styles.qtyText, { color: theme.textPrimary }]}>
                      {item.quantity} {item.unit}
                    </Text>

                    <Pressable
                      onPress={() => updateQuantity(index, 1)}
                      hitSlop={6}
                      style={({ pressed }) => [
                        styles.qtyBtn,
                        { backgroundColor: theme.surfaceSubtle, opacity: pressed ? 0.7 : 1 },
                      ]}
                    >
                      <Plus size={15} color={theme.textPrimary} />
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
              </GlassSurface>
            );
          }}
          ListEmptyComponent={
            <GlassSurface variant="regular" radius={Radii.md} contentStyle={styles.emptyCartBox}>
              <ShoppingCart size={28} color={theme.textTertiary} />
              <Text style={[styles.emptyCartTitle, { color: theme.textPrimary }]}>
                No items in bill
              </Text>
              <Text style={[styles.emptyCartSub, { color: theme.textSecondary }]}>
                Search for medicines above or tap Scan to start a bill.
              </Text>
            </GlassSurface>
          }
        />

        {/* Floating Liquid Glass Checkout Summary Above Tab Dock */}
        {cartItems.length > 0 && (
          <GlassSurface
            variant="prominent"
            radius={Radii.xl}
            style={[styles.footerWrap, { marginBottom: dockClearance }]}
            contentStyle={styles.footerCard}
          >
            <View style={styles.discountSection}>
              <Text style={[styles.discountHeaderTitle, { color: theme.textSecondary }]}>
                Bill discount
              </Text>

              <View style={styles.discountControlsRow}>
                <View style={styles.segmentedFlex}>
                  <SegmentedControl
                    values={[
                      { label: 'Percent (%)', value: 'percent' },
                      { label: 'Flat (₹)', value: 'amount' },
                    ]}
                    selectedValue={discountType}
                    onChange={setDiscountType as any}
                  />
                </View>

                <View
                  style={[
                    styles.discountInputBox,
                    { backgroundColor: theme.inputBackground, borderColor: theme.border },
                  ]}
                >
                  <Text style={[styles.discountPrefix, { color: theme.textSecondary }]}>
                    {discountType === 'percent' ? '%' : '₹'}
                  </Text>
                  <TextInput
                    value={discountInput}
                    onChangeText={setDiscountInput}
                    keyboardType="numeric"
                    placeholder="0"
                    placeholderTextColor={theme.textTertiary}
                    selectionColor={theme.primary}
                    style={[styles.discountInputText, { color: theme.textPrimary }]}
                  />
                </View>
              </View>
            </View>

            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Gross subtotal</Text>
              <Text style={[styles.summaryValue, { color: theme.textPrimary }]}>
                {formatCurrency(grossSubtotal)}
              </Text>
            </View>

            {totalDiscountAmount > 0 && (
              <View style={styles.summaryRow}>
                <Text style={[styles.summaryLabel, { color: theme.success }]}>
                  Discount ({discountType === 'percent' ? `${discountInput}%` : `Flat ₹${discountInput}`})
                </Text>
                <Text style={[styles.summaryValue, { color: theme.success }]}>
                  -{formatCurrency(totalDiscountAmount)}
                </Text>
              </View>
            )}

            <View style={styles.summaryRow}>
              <Text style={[styles.summaryLabel, { color: theme.textSecondary }]}>Tax (GST)</Text>
              <Text style={[styles.summaryValue, { color: theme.textPrimary }]}>
                {formatCurrency(netGst)}
              </Text>
            </View>

            <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: theme.divider }]}>
              <Text style={[styles.grandTotalLabel, { color: theme.textPrimary }]}>Grand total</Text>
              <Text style={[styles.grandTotalValue, { color: theme.primary }]}>
                {formatCurrency(grandTotal)}
              </Text>
            </View>

            <Button
              title={`Checkout (${cartItems.length} ${cartItems.length === 1 ? 'item' : 'items'})`}
              size="lg"
              onPress={() => navigation.navigate('Checkout', { cartItems, total: grandTotal })}
              style={styles.checkoutBtn}
            />
          </GlassSurface>
        )}

        <BottomSheet
          visible={showBatchModal}
          onClose={() => setShowBatchModal(false)}
          title="Select batch (FEFO override)"
        >
          {selectedCartItemForBatch && (
            <View>
              <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
                Available active batches for {selectedCartItemForBatch.medicineName}:
              </Text>
              {batchRepo.getBatchesForMedicineFEFO(selectedCartItemForBatch.medicineId).map(batch => {
                const isCurrent = batch.id === selectedCartItemForBatch.batchId;
                return (
                  <Pressable
                    key={batch.id}
                    onPress={() => handleChangeBatch(batch)}
                    style={({ pressed }) => [
                      styles.batchOptionRow,
                      {
                        backgroundColor: isCurrent ? theme.primaryLight : theme.surfaceSubtle,
                        borderColor: isCurrent ? theme.primary : theme.border,
                        opacity: pressed ? 0.8 : 1,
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
                );
              })}
            </View>
          )}
        </BottomSheet>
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
    paddingTop: Spacing.xs,
  },
  title: {
    ...Typography.title1,
  },
  subtitle: {
    ...Typography.footnote,
    marginTop: 2,
  },
  searchAnchor: {
    paddingHorizontal: Spacing.lg,
    marginTop: Spacing.sm,
    position: 'relative',
    zIndex: 50,
  },
  searchResultsWrap: {
    position: 'absolute',
    top: 54,
    left: Spacing.lg,
    right: Spacing.lg,
    zIndex: 99,
  },
  searchResultsScroll: {
    maxHeight: 230,
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md + 2,
    paddingVertical: Spacing.md,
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
    padding: Spacing.lg,
    textAlign: 'center',
  },
  listPadding: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
  },
  cartCardWrap: {
    marginBottom: Spacing.md,
  },
  cartCard: {
    padding: Spacing.md + 2,
  },
  cartCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: Spacing.sm,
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
  trashBtn: {
    padding: 4,
  },
  cartCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
    paddingTop: Spacing.sm + 2,
    borderTopWidth: 1,
  },
  qtyControl: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: Radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyText: {
    ...Typography.subhead,
    fontWeight: '600',
    ...Typography.tabular,
    minWidth: 46,
    textAlign: 'center',
  },
  priceColumn: {
    alignItems: 'flex-end',
  },
  unitPriceText: {
    ...Typography.caption1,
    ...Typography.tabular,
  },
  lineTotalText: {
    ...Typography.headline,
    ...Typography.tabular,
    marginTop: 2,
  },
  emptyCartBox: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.md,
  },
  emptyCartTitle: {
    ...Typography.headline,
    marginTop: Spacing.md,
  },
  emptyCartSub: {
    ...Typography.footnote,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
  footerWrap: {
    marginHorizontal: Spacing.md,
  },
  footerCard: {
    padding: Spacing.md + 2,
  },
  discountSection: {
    marginBottom: Spacing.sm,
  },
  discountHeaderTitle: {
    ...Typography.footnote,
    fontWeight: '600',
    marginBottom: 2,
  },
  discountControlsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  segmentedFlex: {
    flex: 1,
  },
  discountInputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.sm + 2,
    height: 40,
    borderRadius: Radii.sm + 2,
    borderWidth: 1,
    width: 84,
  },
  discountPrefix: {
    ...Typography.footnote,
    fontWeight: '600',
    marginRight: 4,
  },
  discountInputText: {
    flex: 1,
    ...Typography.subhead,
    fontWeight: '600',
    ...Typography.tabular,
    paddingVertical: 0,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  summaryLabel: {
    ...Typography.footnote,
  },
  summaryValue: {
    ...Typography.footnote,
    fontWeight: '600',
    ...Typography.tabular,
  },
  totalRow: {
    marginTop: Spacing.xs,
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  grandTotalLabel: {
    ...Typography.headline,
  },
  grandTotalValue: {
    ...Typography.title2,
    ...Typography.tabular,
  },
  checkoutBtn: {
    marginTop: Spacing.sm + 2,
  },
  modalSub: {
    ...Typography.footnote,
    marginBottom: Spacing.md,
  },
  batchOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    borderRadius: Radii.sm + 2,
    borderWidth: 1,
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
    ...Typography.tabular,
  },
});
