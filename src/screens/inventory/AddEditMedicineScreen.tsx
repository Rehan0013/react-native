import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Switch } from 'react-native';
import { useTheme } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { MedicineCategory, MedicineUnit } from '../../data/models/types';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { Button } from '../../components/ui/Button';
import { ListGroup } from '../../components/ui/ListGroup';
import { SegmentedControl } from '../../components/ui/SegmentedControl';

export const AddEditMedicineScreen = ({ route, navigation }: any) => {
  const { medicineId } = route.params || {};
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
  }, [medicineId]);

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
          minStockThreshold: parseInt(minStockThreshold) || 20,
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
          minStockThreshold: parseInt(minStockThreshold) || 20,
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
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.formPadding}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {isEditing ? 'Edit Medicine' : 'Add New Medicine'}
        </Text>

        <ListGroup header="Basic Information">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Brand Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Paracetamol 500mg"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Generic Name *</Text>
            <TextInput
              value={genericName}
              onChangeText={setGenericName}
              placeholder="e.g. Paracetamol Trihydrate"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Manufacturer</Text>
            <TextInput
              value={manufacturer}
              onChangeText={setManufacturer}
              placeholder="e.g. GSK Pharmaceuticals"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        <ListGroup header="Form Category & Unit">
          <View style={styles.paddingGroup}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginBottom: Spacing.xs }]}>
              Form Category
            </Text>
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

            <Text style={[styles.fieldLabel, { color: theme.textSecondary, marginTop: Spacing.md, marginBottom: Spacing.xs }]}>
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
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Rack / Shelf Location</Text>
            <TextInput
              value={rackLocation}
              onChangeText={setRackLocation}
              placeholder="e.g. Rack A-02"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Low Stock Threshold</Text>
            <TextInput
              value={minStockThreshold}
              onChangeText={setMinStockThreshold}
              keyboardType="number-pad"
              placeholder="20"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Barcode (Optional)</Text>
            <TextInput
              value={barcode}
              onChangeText={setBarcode}
              placeholder="e.g. 8901234567890"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        <ListGroup header="GST & Prescription">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>HSN Code</Text>
            <TextInput
              value={hsnCode}
              onChangeText={setHsnCode}
              placeholder="30049060"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>GST %</Text>
            <TextInput
              value={gstPercent}
              onChangeText={setGstPercent}
              keyboardType="numeric"
              placeholder="12"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.switchRow}>
            <Text style={[styles.fieldLabel, { color: theme.textPrimary }]}>Requires Doctor Prescription (Rx)</Text>
            <Switch
              value={requiresPrescription}
              onValueChange={setRequiresPrescription}
              trackColor={{ false: theme.inputBackground, true: theme.primary }}
            />
          </View>
        </ListGroup>

        <Button
          title={isEditing ? 'Save Changes' : 'Create Medicine'}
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
  paddingGroup: {
    padding: Spacing.lg,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  submitBtn: {
    marginTop: Spacing.xl,
  },
  deleteBtn: {
    marginTop: Spacing.md,
  },
});
