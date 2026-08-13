import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { settingsRepo } from '../../data/repositories/settingsRepo';
import { Typography, Spacing } from '../../theme/tokens';
import { ListGroup } from '../../components/ui/ListGroup';
import { Button } from '../../components/ui/Button';

export const ShopDetailsScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  const { showSuccess, showError, showWarning } = useAlert();
  const state = useDatabaseState();
  const settings = state.settings;

  const [shopName, setShopName] = useState(settings.shopName);
  const [shopAddress, setShopAddress] = useState(settings.shopAddress);
  const [shopGstNumber, setShopGstNumber] = useState(settings.shopGstNumber);
  const [shopPhone, setShopPhone] = useState(settings.shopPhone);
  const [invoicePrefix, setInvoicePrefix] = useState(settings.invoicePrefix);
  const [lowStockThreshold, setLowStockThreshold] = useState(
    settings.lowStockDefaultThreshold.toString()
  );
  const [expiryAlertDays, setExpiryAlertDays] = useState(
    settings.expiryAlertDaysBefore.toString()
  );

  const handleSave = async () => {
    if (!shopName.trim()) {
      showWarning('Required', 'Please enter shop name.');
      return;
    }

    try {
      await settingsRepo.updateSettings({
        shopName: shopName.trim(),
        shopAddress: shopAddress.trim(),
        shopGstNumber: shopGstNumber.trim().toUpperCase(),
        shopPhone: shopPhone.trim(),
        invoicePrefix: invoicePrefix.trim(),
        lowStockDefaultThreshold: parseInt(lowStockThreshold) || 20,
        expiryAlertDaysBefore: parseInt(expiryAlertDays) || 60,
      });

      showSuccess('Settings Saved', 'Shop details updated.', () => {
        navigation.goBack();
      });
    } catch (err: any) {
      showError('Error', err?.message || 'Failed to save settings');
    }
  };

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.padding}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Shop & Invoice Setup</Text>

        <ListGroup header="Header & Invoice Details">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Shop Name</Text>
            <TextInput
              value={shopName}
              onChangeText={setShopName}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Address</Text>
            <TextInput
              value={shopAddress}
              onChangeText={setShopAddress}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>GST Number</Text>
            <TextInput
              value={shopGstNumber}
              onChangeText={setShopGstNumber}
              style={[styles.input, { color: theme.textPrimary }]}
              autoCapitalize="characters"
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Phone Number</Text>
            <TextInput
              value={shopPhone}
              onChangeText={setShopPhone}
              keyboardType="phone-pad"
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Invoice Prefix</Text>
            <TextInput
              value={invoicePrefix}
              onChangeText={setInvoicePrefix}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        <ListGroup header="Alert Thresholds">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Default Low Stock Threshold</Text>
            <TextInput
              value={lowStockThreshold}
              onChangeText={setLowStockThreshold}
              keyboardType="number-pad"
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Expiry Alert Days Before</Text>
            <TextInput
              value={expiryAlertDays}
              onChangeText={setExpiryAlertDays}
              keyboardType="number-pad"
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        <Button title="Save Shop Settings" onPress={handleSave} style={styles.saveBtn} />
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
  saveBtn: {
    marginTop: Spacing.xl,
  },
});
