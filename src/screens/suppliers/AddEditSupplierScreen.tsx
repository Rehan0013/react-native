import React, { useState, useEffect } from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { Typography, Spacing, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { ListGroup } from '../../components/ui/ListGroup';
import { Button } from '../../components/ui/Button';
import { FormFieldRow } from '../../components/ui/FormFieldRow';

export const AddEditSupplierScreen = ({ route, navigation }: any) => {
  const { supplierId } = route.params || {};
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showSuccess, showError, showWarning } = useAlert();

  const isEditing = !!supplierId;

  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [gstNumber, setGstNumber] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (isEditing) {
      const existing = supplierRepo.getSupplierById(supplierId);
      if (existing) {
        setName(existing.name);
        setContactPerson(existing.contactPerson);
        setPhone(existing.phone);
        setEmail(existing.email);
        setAddress(existing.address);
        setGstNumber(existing.gstNumber);
        setNotes(existing.notes);
      }
    }
  }, [isEditing, supplierId]);

  const handleSave = async () => {
    if (!name.trim()) {
      showWarning('Required Field', 'Please enter supplier name.');
      return;
    }

    try {
      if (isEditing) {
        await supplierRepo.updateSupplier(supplierId, {
          name: name.trim(),
          contactPerson: contactPerson.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          gstNumber: gstNumber.trim().toUpperCase(),
          notes: notes.trim(),
        });
        showSuccess('Success', 'Supplier profile updated.', () => {
          navigation.goBack();
        });
      } else {
        await supplierRepo.addSupplier({
          name: name.trim(),
          contactPerson: contactPerson.trim(),
          phone: phone.trim(),
          email: email.trim(),
          address: address.trim(),
          gstNumber: gstNumber.trim().toUpperCase(),
          notes: notes.trim(),
        });
        showSuccess('Success', 'New supplier added.', () => {
          navigation.goBack();
        });
      }
    } catch (err: any) {
      showError('Error', err?.message || 'Failed to save supplier');
    }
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
          {isEditing ? 'Edit Supplier' : 'Add New Supplier'}
        </Text>

        <ListGroup header="Supplier Profile">
          <FormFieldRow
            label="Company Name"
            required
            value={name}
            onChangeText={setName}
            placeholder="e.g. Apex Pharma Distributors"
          />
          <FormFieldRow
            label="Contact Person"
            value={contactPerson}
            onChangeText={setContactPerson}
            placeholder="e.g. Rajesh Sharma"
          />
        </ListGroup>

        <ListGroup header="Contact Details">
          <FormFieldRow
            label="Phone Number"
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
            placeholder="+91 98234 11223"
          />
          <FormFieldRow
            label="Email Address"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            placeholder="orders@apexpharma.com"
          />
          <FormFieldRow
            label="Address"
            value={address}
            onChangeText={setAddress}
            placeholder="Wholesale Market, Sector 4"
          />
        </ListGroup>

        <ListGroup header="Tax & Notes">
          <FormFieldRow
            label="GST Number"
            value={gstNumber}
            onChangeText={setGstNumber}
            placeholder="27AAACA1234F1Z8"
            autoCapitalize="characters"
          />
          <FormFieldRow
            label="Notes"
            value={notes}
            onChangeText={setNotes}
            placeholder="Payment terms, discount rules..."
          />
        </ListGroup>

        <Button
          title={isEditing ? 'Update Supplier' : 'Save Supplier'}
          size="lg"
          onPress={handleSave}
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
  title: {
    ...Typography.title1,
    marginBottom: Spacing.sm,
  },
  submitBtn: {
    marginTop: Spacing.lg,
  },
});
