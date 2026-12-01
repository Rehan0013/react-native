import React, { useState } from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { settingsRepo } from '../../data/repositories/settingsRepo';
import { Spacing, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { ListGroup } from '../../components/ui/ListGroup';
import { Button } from '../../components/ui/Button';
import { FormFieldRow } from '../../components/ui/FormFieldRow';

export const ShopDetailsScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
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
        lowStockDefaultThreshold: parseInt(lowStockThreshold, 10) || 20,
        expiryAlertDaysBefore: parseInt(expiryAlertDays, 10) || 60,
      });

      showSuccess('Settings Saved', 'Shop details updated.', () => {
        navigation.goBack();
      });
    } catch (err: any) {
      showError('Error', err?.message || 'Failed to save settings');
    }
  };

  return (
    <GlassBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.padding,
          { paddingBottom: insets.bottom + Layout.tabBarClearance },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <ListGroup header="Header & Invoice Details">
          <FormFieldRow label="Shop Name" required value={shopName} onChangeText={setShopName} />
          <FormFieldRow label="Address" value={shopAddress} onChangeText={setShopAddress} />
          <FormFieldRow
            label="GST Number"
            value={shopGstNumber}
            onChangeText={setShopGstNumber}
            autoCapitalize="characters"
          />
          <FormFieldRow
            label="Phone Number"
            value={shopPhone}
            onChangeText={setShopPhone}
            keyboardType="phone-pad"
          />
          <FormFieldRow label="Invoice Prefix" value={invoicePrefix} onChangeText={setInvoicePrefix} />
        </ListGroup>

        <ListGroup header="Alert Thresholds">
          <FormFieldRow
            label="Low Stock Default"
            value={lowStockThreshold}
            onChangeText={setLowStockThreshold}
            keyboardType="number-pad"
          />
          <FormFieldRow
            label="Expiry Alert Days"
            value={expiryAlertDays}
            onChangeText={setExpiryAlertDays}
            keyboardType="number-pad"
          />
        </ListGroup>

        <Button title="Save Shop Settings" size="lg" onPress={handleSave} style={styles.saveBtn} />
      </ScrollView>
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padding: {
    padding: Spacing.lg,
  },
  saveBtn: {
    marginTop: Spacing.lg,
  },
});
