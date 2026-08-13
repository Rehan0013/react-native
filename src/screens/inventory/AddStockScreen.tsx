import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable } from 'react-native';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { stockInRepo } from '../../data/repositories/stockInRepo';
import { Medicine, Supplier } from '../../data/models/types';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { Button } from '../../components/ui/Button';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { SearchBar } from '../../components/ui/SearchBar';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { ChevronRight } from 'lucide-react-native';

export const AddStockScreen = ({ route, navigation }: any) => {
  const { medicineId: initialMedId } = route.params || {};
  const { theme } = useTheme();
  const { showSuccess, showError, showWarning } = useAlert();
  useDatabaseState();

  const medicines = medicineRepo.getAllMedicines();
  const suppliers = supplierRepo.getAllSuppliers();

  const [selectedMed, setSelectedMed] = useState<Medicine | undefined>(
    initialMedId ? medicineRepo.getMedicineById(initialMedId) : medicines[0]
  );
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | undefined>(suppliers[0]);

  const [batchNumber, setBatchNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [mfgDate, setMfgDate] = useState('');
  const [quantity, setQuantity] = useState('');
  const [costPrice, setCostPrice] = useState('');
  const [mrp, setMrp] = useState('');
  const [sellingPrice, setSellingPrice] = useState('');
  const [invoiceNumber, setInvoiceNumber] = useState('');

  const [showMedSheet, setShowMedSheet] = useState(false);
  const [showSupplierSheet, setShowSupplierSheet] = useState(false);
  const [medSearch, setMedSearch] = useState('');

  const filteredMeds = medicines.filter(
    m =>
      m.name.toLowerCase().includes(medSearch.toLowerCase()) ||
      m.genericName.toLowerCase().includes(medSearch.toLowerCase())
  );

  const handleSubmit = async () => {
    if (!selectedMed) {
      showWarning('Required', 'Please select a medicine.');
      return;
    }
    if (!batchNumber.trim()) {
      showWarning('Required', 'Please enter a batch number.');
      return;
    }
    if (!expiryDate.trim()) {
      showWarning('Required', 'Please enter expiry date (YYYY-MM-DD).');
      return;
    }

    const qtyNum = parseInt(quantity);
    if (isNaN(qtyNum) || qtyNum <= 0) {
      showWarning('Invalid Quantity', 'Please enter a valid stock quantity.');
      return;
    }

    try {
      await stockInRepo.createStockIn({
        supplierId: selectedSupplier?.id || 'sup_1',
        supplierName: selectedSupplier?.name || 'Apex Pharma Distributors',
        invoiceNumber: invoiceNumber.trim() || `PO-${Date.now()}`,
        date: new Date().toISOString().split('T')[0],
        items: [
          {
            medicineId: selectedMed.id,
            medicineName: selectedMed.name,
            batchNumber: batchNumber.trim().toUpperCase(),
            expiryDate: expiryDate.trim(),
            mfgDate: mfgDate.trim(),
            quantity: qtyNum,
            costPrice: parseFloat(costPrice) || 0,
            mrp: parseFloat(mrp) || 0,
            sellingPrice: parseFloat(sellingPrice) || 0,
          },
        ],
        paymentStatus: 'paid',
      });

      showSuccess(
        'Stock Added',
        `Successfully added ${qtyNum} ${selectedMed.unit}s to batch ${batchNumber.toUpperCase()}.`,
        () => navigation.goBack()
      );
    } catch (err: any) {
      showError('Error', err?.message || 'Failed to add stock');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.formPadding}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Stock In (Purchase Order)</Text>

        {/* Medicine Selection */}
        <ListGroup header="Target Medicine">
          <ListRow
            label={selectedMed ? selectedMed.name : 'Select Medicine'}
            subLabel={selectedMed ? `Rack: ${selectedMed.rackLocation} • Generic: ${selectedMed.genericName}` : undefined}
            value={selectedMed ? selectedMed.category.toUpperCase() : ''}
            onPress={() => setShowMedSheet(true)}
          />
        </ListGroup>

        {/* Batch & Expiry Details */}
        <ListGroup header="Batch & Expiry Info">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Batch Number *</Text>
            <TextInput
              value={batchNumber}
              onChangeText={setBatchNumber}
              placeholder="e.g. BATCH-990"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
              autoCapitalize="characters"
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Expiry Date *</Text>
            <TextInput
              value={expiryDate}
              onChangeText={setExpiryDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Mfg Date</Text>
            <TextInput
              value={mfgDate}
              onChangeText={setMfgDate}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        {/* Quantity & Pricing */}
        <ListGroup header="Quantity & Pricing">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Quantity Received *</Text>
            <TextInput
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="number-pad"
              placeholder="50"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Cost Price (₹)</Text>
            <TextInput
              value={costPrice}
              onChangeText={setCostPrice}
              keyboardType="numeric"
              placeholder="15.0"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Selling Price (₹)</Text>
            <TextInput
              value={sellingPrice}
              onChangeText={setSellingPrice}
              keyboardType="numeric"
              placeholder="28.0"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>MRP (₹)</Text>
            <TextInput
              value={mrp}
              onChangeText={setMrp}
              keyboardType="numeric"
              placeholder="32.0"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        {/* Supplier & Invoice */}
        <ListGroup header="Supplier & Reference">
          <ListRow
            label={selectedSupplier ? selectedSupplier.name : 'Select Supplier'}
            subLabel={selectedSupplier ? `Contact: ${selectedSupplier.contactPerson} (${selectedSupplier.phone})` : undefined}
            onPress={() => setShowSupplierSheet(true)}
          />
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Supplier Invoice #</Text>
            <TextInput
              value={invoiceNumber}
              onChangeText={setInvoiceNumber}
              placeholder="e.g. INV-99182"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        <Button title="Process Stock-In" onPress={handleSubmit} style={styles.submitBtn} />
      </View>

      {/* Select Medicine Bottom Sheet */}
      <BottomSheet visible={showMedSheet} onClose={() => setShowMedSheet(false)} title="Select Medicine">
        <SearchBar value={medSearch} onChangeText={setMedSearch} placeholder="Search medicine..." />
        <View style={styles.sheetList}>
          {filteredMeds.map(m => (
            <Pressable
              key={m.id}
              onPress={() => {
                setSelectedMed(m);
                setShowMedSheet(false);
              }}
              style={[styles.sheetRow, { borderBottomColor: theme.divider }]}
            >
              <Text style={[styles.sheetItemTitle, { color: theme.textPrimary }]}>{m.name}</Text>
              <Text style={[styles.sheetItemSub, { color: theme.textSecondary }]}>{m.genericName}</Text>
            </Pressable>
          ))}
        </View>
      </BottomSheet>

      {/* Select Supplier Bottom Sheet */}
      <BottomSheet visible={showSupplierSheet} onClose={() => setShowSupplierSheet(false)} title="Select Supplier">
        <View style={styles.sheetList}>
          {suppliers.map(s => (
            <Pressable
              key={s.id}
              onPress={() => {
                setSelectedSupplier(s);
                setShowSupplierSheet(false);
              }}
              style={[styles.sheetRow, { borderBottomColor: theme.divider }]}
            >
              <Text style={[styles.sheetItemTitle, { color: theme.textPrimary }]}>{s.name}</Text>
              <Text style={[styles.sheetItemSub, { color: theme.textSecondary }]}>
                {s.contactPerson} • {s.phone}
              </Text>
            </Pressable>
          ))}
        </View>
      </BottomSheet>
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
  submitBtn: {
    marginTop: Spacing.xl,
  },
  sheetList: {
    marginTop: Spacing.md,
  },
  sheetRow: {
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetItemTitle: {
    ...Typography.headline,
  },
  sheetItemSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
});
