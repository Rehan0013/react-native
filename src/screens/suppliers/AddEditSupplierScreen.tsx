import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { useTheme } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { Typography, Spacing } from '../../theme/tokens';
import { ListGroup } from '../../components/ui/ListGroup';
import { Button } from '../../components/ui/Button';

export const AddEditSupplierScreen = ({ route, navigation }: any) => {
  const { supplierId } = route.params || {};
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
  }, [supplierId]);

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
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.formPadding}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>
          {isEditing ? 'Edit Supplier' : 'Add New Supplier'}
        </Text>

        <ListGroup header="Supplier Profile">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Company Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Apex Pharma Distributors"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Contact Person</Text>
            <TextInput
              value={contactPerson}
              onChangeText={setContactPerson}
              placeholder="e.g. Rajesh Sharma"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        <ListGroup header="Contact Details">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Phone Number</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              placeholder="+91 98234 11223"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              placeholder="orders@apexpharma.com"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Address</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Wholesale Market, Sector 4"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        <ListGroup header="Tax & Notes">
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>GST Number</Text>
            <TextInput
              value={gstNumber}
              onChangeText={setGstNumber}
              placeholder="27AAACA1234F1Z8"
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
              autoCapitalize="characters"
            />
          </View>
          <View style={styles.fieldRow}>
            <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>Notes</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Payment terms, special discount rules..."
              placeholderTextColor={theme.textTertiary}
              style={[styles.input, { color: theme.textPrimary }]}
            />
          </View>
        </ListGroup>

        <Button
          title={isEditing ? 'Update Supplier' : 'Save Supplier'}
          onPress={handleSave}
          style={styles.submitBtn}
        />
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
  submitBtn: {
    marginTop: Spacing.xl,
  },
});
