import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { MedicineCategory, MedicineUnit } from '../../data/models/types';
import { Typography, Spacing, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { Button } from '../../components/ui/Button';
import { ListGroup } from '../../components/ui/ListGroup';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { FormFieldRow } from '../../components/ui/FormFieldRow';
import { LiquidGlassSwitch } from '../../components/ui/LiquidGlassSwitch';

export const AddEditMedicineScreen = ({ route, navigation }: any) => {
  const { medicineId } = route.params || {};
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showConfirm, showSuccess, showError, showWarning } = useAlert();

  const isEditing = !!medicineId;

  const [name, setName] = useState('');
  const [genericName, setGenericName] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [category, setCategory] = useState<MedicineCategory>('tablet');
  const [unit, setUnit] = useState<MedicineUnit>('strip');
  const [hsnCode, setHsnCode] = useState('30049060');
  const [gstPercent, setGstPercent] = useState('12');
  const [rackLocation, setRackLocation] = useState('Rack A-01');
  const [minStockThreshold, setMinStockThreshold] = useState('20');
  const [barcode, setBarcode] = useState('');
  const [requiresPrescription, setRequiresPrescription] = useState(false);

  useEffect(() => {
    if (isEditing) {
      const existing = medicineRepo.getMedicineById(medicineId);
      if (existing) {
        setName(existing.name);
        setGenericName(existing.genericName);
        setManufacturer(existing.manufacturer);
        setCategory(existing.category);
        setUnit(existing.unit);
        setHsnCode(existing.hsnCode);
        setGstPercent(existing.gstPercent.toString());
        setRackLocation(existing.rackLocation);
        setMinStockThreshold(existing.minStockThreshold.toString());
        setBarcode(existing.barcode);
        setRequiresPrescription(existing.requiresPrescription);
      }
    }
  }, [isEditing, medicineId]);

  const handleSave = async () => {
    if (!name.trim()) {
      showWarning('Required Field', 'Please enter medicine name.');
      return;
    }
    if (!genericName.trim()) {
      showWarning('Required Field', 'Please enter generic name.');
      return;
    }

    try {
      if (isEditing) {
        await medicineRepo.updateMedicine(medicineId, {
          name: name.trim(),
          genericName: genericName.trim(),
          manufacturer: manufacturer.trim() || 'Generic Pharma',
          category,
          unit,
          hsnCode: hsnCode.trim(),
          gstPercent: parseFloat(gstPercent) || 12,
          rackLocation: rackLocation.trim(),
          minStockThreshold: parseInt(minStockThreshold, 10) || 20,
          barcode: barcode.trim(),
          requiresPrescription,
        });
        showSuccess('Success', 'Medicine updated successfully.', () => {
          navigation.goBack();
        });
      } else {
        await medicineRepo.addMedicine({
          name: name.trim(),
          genericName: genericName.trim(),
          manufacturer: manufacturer.trim() || 'Generic Pharma',
          category,
          unit,
          hsnCode: hsnCode.trim(),
          gstPercent: parseFloat(gstPercent) || 12,
          rackLocation: rackLocation.trim(),
          minStockThreshold: parseInt(minStockThreshold, 10) || 20,
          barcode: barcode.trim() || Date.now().toString(),
          requiresPrescription,
        });
        showSuccess('Success', 'New medicine added to inventory.', () => {
          navigation.goBack();
        });
      }
    } catch (err: any) {
      showError('Error', err?.message || 'Failed to save medicine');
    }
  };

  const handleDelete = () => {
    if (!medicineId) return;
    showConfirm({
      title: 'Delete Medicine',
      message: `Are you sure you want to delete "${name}"? This will permanently remove this medicine and all its stock batches.`,
      confirmText: 'Delete',
      type: 'danger',
      onConfirm: async () => {
        try {
          await medicineRepo.deleteMedicine(medicineId);
          showSuccess('Deleted', `"${name}" has been deleted.`, () => {
            navigation.popToTop();
          });
        } catch (err: any) {
          showError('Error', err?.message || 'Failed to delete medicine');
        }
      },
    });
  };

  return (
    <GlassBackground variant="modal">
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
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {isEditing ? 'Edit Medicine' : 'Add New Medicine'}
        </Text>

        <ListGroup header="Basic Information">
          <FormFieldRow
            label="Brand Name"
            required
            value={name}
            onChangeText={setName}
            placeholder="e.g. Paracetamol 500mg"
          />
          <FormFieldRow
            label="Generic Name"
            required
            value={genericName}
            onChangeText={setGenericName}
            placeholder="e.g. Paracetamol"
          />
          <FormFieldRow
            label="Manufacturer"
            value={manufacturer}
            onChangeText={setManufacturer}
            placeholder="e.g. GSK Pharma"
          />
        </ListGroup>

        <ListGroup header="Form Category & Unit">
          <View style={styles.paddingGroup}>
            <Text style={[styles.groupSubLabel, { color: theme.textSecondary }]}>Form Category</Text>
            <SegmentedControl
              values={[
                { label: 'Tablet', value: 'tablet' },
                { label: 'Capsule', value: 'capsule' },
                { label: 'Syrup', value: 'syrup' },
                { label: 'Ointment', value: 'ointment' },
              ]}
              selectedValue={category}
              onChange={setCategory as any}
            />

            <Text style={[styles.groupSubLabel, styles.groupSubLabelGap, { color: theme.textSecondary }]}>
              Unit Packaging
            </Text>
            <SegmentedControl
              values={[
                { label: 'Strip', value: 'strip' },
                { label: 'Bottle', value: 'bottle' },
                { label: 'Box', value: 'box' },
                { label: 'Piece', value: 'piece' },
              ]}
              selectedValue={unit}
              onChange={setUnit as any}
            />
          </View>
        </ListGroup>

        <ListGroup header="Location & Inventory Rules">
          <FormFieldRow
            label="Rack / Shelf"
            value={rackLocation}
            onChangeText={setRackLocation}
            placeholder="e.g. Rack A-02"
          />
          <FormFieldRow
            label="Low Stock Limit"
            value={minStockThreshold}
            onChangeText={setMinStockThreshold}
            keyboardType="number-pad"
            placeholder="20"
          />
          <FormFieldRow
            label="Barcode"
            value={barcode}
            onChangeText={setBarcode}
            placeholder="e.g. 8901234567890"
          />
        </ListGroup>

        <ListGroup header="GST & Prescription">
          <FormFieldRow
            label="HSN Code"
            value={hsnCode}
            onChangeText={setHsnCode}
            placeholder="30049060"
          />
          <FormFieldRow
            label="GST %"
            value={gstPercent}
            onChangeText={setGstPercent}
            keyboardType="numeric"
            placeholder="12"
          />
          <View style={styles.switchRow}>
            <Text style={[styles.switchLabel, { color: theme.textPrimary }]}>
              Requires Doctor Prescription (Rx)
            </Text>
            <LiquidGlassSwitch
              value={requiresPrescription}
              onValueChange={setRequiresPrescription}
              accessibilityLabel="Requires doctor prescription"
            />
          </View>
        </ListGroup>

        <Button
          title={isEditing ? 'Save Changes' : 'Create Medicine'}
          size="lg"
          onPress={handleSave}
          style={styles.submitBtn}
        />

        {isEditing && (
          <Button
            title="Delete Medicine"
            variant="danger"
            onPress={handleDelete}
            style={styles.deleteBtn}
          />
        )}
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
  title: {
    ...Typography.title1,
    marginBottom: Spacing.sm,
  },
  paddingGroup: {
    padding: Spacing.lg,
  },
  groupSubLabel: {
    ...Typography.caption1,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  groupSubLabelGap: {
    marginTop: Spacing.md,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    gap: Spacing.md,
  },
  switchLabel: {
    ...Typography.subhead,
    fontWeight: '500',
    flex: 1,
  },
  submitBtn: {
    marginTop: Spacing.lg,
  },
  deleteBtn: {
    marginTop: Spacing.md,
  },
});
