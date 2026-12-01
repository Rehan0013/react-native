import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { batchRepo } from '../../data/repositories/batchRepo';
import { ledgerRepo } from '../../data/repositories/ledgerRepo';
import { formatCurrency, formatDate, getDaysRemaining } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { Plus, Edit, Trash2, ArrowUpRight, ArrowDownLeft } from 'lucide-react-native';

export const MedicineDetailScreen = ({ route, navigation }: any) => {
  const { medicineId } = route.params || {};
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showConfirm, showSuccess, showError, showWarning } = useAlert();
  useDatabaseState();

  const [activeTab, setActiveTab] = useState<'batches' | 'ledger'>('batches');
  const [selectedBatchForDispose, setSelectedBatchForDispose] = useState<any>(null);

  const [editingBatch, setEditingBatch] = useState<any>(null);
  const [editBatchNum, setEditBatchNum] = useState('');
  const [editExpiryDate, setEditExpiryDate] = useState('');
  const [editQty, setEditQty] = useState('');
  const [editCostPrice, setEditCostPrice] = useState('');
  const [editSellingPrice, setEditSellingPrice] = useState('');
  const [editMrp, setEditMrp] = useState('');

  const medicine = medicineRepo.getMedicineById(medicineId);
  const batches = batchRepo.getBatchesForMedicine(medicineId);
  const ledgerEntries = ledgerRepo.getLedgerEntriesForMedicine(medicineId);
  const totalStock = medicineRepo.getTotalQuantityForMedicine(medicineId);

  if (!medicine) {
    return (
      <GlassBackground>
        <View style={styles.emptyCenter}>
          <Text style={[styles.errorText, { color: theme.textPrimary }]}>Medicine not found.</Text>
        </View>
      </GlassBackground>
    );
  }

  const handleDeleteMedicine = () => {
    showConfirm({
      title: 'Delete Medicine',
      message: `Are you sure you want to delete "${medicine.name}"? This will permanently remove this medicine and all its stock batches.`,
      confirmText: 'Delete',
      type: 'danger',
      onConfirm: async () => {
        try {
          await medicineRepo.deleteMedicine(medicine.id);
          showSuccess('Deleted', `"${medicine.name}" has been deleted.`, () => {
            navigation.goBack();
          });
        } catch (err: any) {
          showError('Error', err?.message || 'Failed to delete medicine');
        }
      },
    });
  };

  const handleDisposeExpired = async (batch: any) => {
    try {
      await batchRepo.removeExpiredStock(batch.id, batch.quantityAvailable, 'Expired stock disposal');
      setSelectedBatchForDispose(null);
      showSuccess('Disposed', `Disposed ${batch.quantityAvailable} expired units from batch ${batch.batchNumber}.`);
    } catch (err: any) {
      showError('Error', err?.message || 'Failed to dispose stock');
    }
  };

  const handleOpenEditBatchModal = (batch: any) => {
    setEditingBatch(batch);
    setEditBatchNum(batch.batchNumber);
    setEditExpiryDate(batch.expiryDate);
    setEditQty(batch.quantityAvailable.toString());
    setEditCostPrice(batch.costPrice.toString());
    setEditSellingPrice(batch.sellingPrice.toString());
    setEditMrp(batch.mrp.toString());
  };

  const handleSaveBatchEdit = async () => {
    if (!editingBatch) return;
    if (!editBatchNum.trim()) {
      showWarning('Required Field', 'Please enter a batch number.');
      return;
    }
    if (!editExpiryDate.trim()) {
      showWarning('Required Field', 'Please enter expiry date (YYYY-MM-DD).');
      return;
    }

    const newQty = parseInt(editQty, 10);
    if (isNaN(newQty) || newQty < 0) {
      showWarning('Invalid Quantity', 'Please enter a valid quantity.');
      return;
    }

    try {
      await batchRepo.updateBatch(editingBatch.id, {
        batchNumber: editBatchNum.trim().toUpperCase(),
        expiryDate: editExpiryDate.trim(),
        quantityAvailable: newQty,
        costPrice: parseFloat(editCostPrice) || 0,
        sellingPrice: parseFloat(editSellingPrice) || 0,
        mrp: parseFloat(editMrp) || 0,
      });

      setEditingBatch(null);
      showSuccess('Success', 'Batch details updated successfully.');
    } catch (err: any) {
      showError('Error', err?.message || 'Failed to update batch');
    }
  };

  const handleDeleteBatch = (batch: any) => {
    showConfirm({
      title: 'Delete Batch',
      message: `Are you sure you want to delete Batch #${batch.batchNumber}? This will remove its stock of ${batch.quantityAvailable} ${medicine.unit}s.`,
      confirmText: 'Delete',
      type: 'danger',
      onConfirm: async () => {
        try {
          await batchRepo.deleteBatch(batch.id);
          showSuccess('Deleted', `Batch #${batch.batchNumber} removed.`);
        } catch (err: any) {
          showError('Error', err?.message || 'Failed to delete batch');
        }
      },
    });
  };

  return (
    <GlassBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={{
          paddingBottom:
            Math.max(insets.bottom, Layout.tabBarBottomOffset) + Layout.tabBarClearance,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header Info Glass Card */}
        <GlassSurface variant="elevated" radius={Radii.xl} style={styles.headerCardWrap} contentStyle={styles.headerCard}>
          <View style={styles.titleRow}>
            <View style={styles.flex1}>
              <Text style={[styles.name, { color: theme.textPrimary }]}>{medicine.name}</Text>
              <Text style={[styles.generic, { color: theme.textSecondary }]}>
                {medicine.genericName} • {medicine.manufacturer}
              </Text>
            </View>
            <Badge
              label={`${totalStock} ${medicine.unit}s`}
              variant={totalStock <= (medicine.minStockThreshold || 20) ? 'warning' : 'success'}
            />
          </View>

          <View style={styles.tagRow}>
            <Badge label={medicine.category.toUpperCase()} variant="info" size="sm" />
            <Badge label={`Rack ${medicine.rackLocation}`} variant="neutral" size="sm" />
            <Badge label={`GST ${medicine.gstPercent}%`} variant="neutral" size="sm" />
            {medicine.requiresPrescription && <Badge label="Rx Required" variant="danger" size="sm" />}
          </View>

          <View style={styles.btnRow}>
            <Button
              title="Add Stock"
              size="sm"
              leftIcon={<Plus size={15} color="#FFFFFF" />}
              onPress={() => navigation.navigate('AddStock', { medicineId: medicine.id })}
              style={styles.flex1}
            />
            <Button
              title="Edit"
              variant="glass"
              size="sm"
              leftIcon={<Edit size={15} color={theme.primary} />}
              onPress={() => navigation.navigate('AddEditMedicine', { medicineId: medicine.id })}
              style={styles.flex1}
            />
            <Button
              title="Delete"
              variant="danger"
              size="sm"
              leftIcon={<Trash2 size={15} color="#FFFFFF" />}
              onPress={handleDeleteMedicine}
            />
          </View>
        </GlassSurface>

        {/* Tab Switcher */}
        <View style={styles.tabMargin}>
          <SegmentedControl
            values={[
              { label: `Batches (${batches.length})`, value: 'batches' },
              { label: `Stock Ledger (${ledgerEntries.length})`, value: 'ledger' },
            ]}
            selectedValue={activeTab}
            onChange={setActiveTab}
          />
        </View>

        {/* Tab Content 1: Batches */}
        {activeTab === 'batches' && (
          <View style={styles.sectionPadding}>
            {batches.length === 0 ? (
              <GlassSurface variant="subtle" radius={Radii.lg} contentStyle={styles.emptyBox}>
                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                  No active batches available for this medicine.
                </Text>
              </GlassSurface>
            ) : (
              batches.map((batch, index) => {
                const daysLeft = getDaysRemaining(batch.expiryDate);
                const isExpired = daysLeft <= 0;
                const isExpiringSoon = daysLeft > 0 && daysLeft <= 60;

                return (
                  <GlassSurface
                    key={batch.id}
                    variant="regular"
                    radius={Radii.lg}
                    tintColor={isExpired ? theme.dangerLight : undefined}
                    contentStyle={styles.batchCard}
                  >
                    <View style={styles.batchHeader}>
                      <View style={styles.flex1}>
                        <View style={styles.rowAlign}>
                          <Text style={[styles.batchNumber, { color: theme.textPrimary }]}>
                            Batch #{batch.batchNumber}
                          </Text>
                          {index === 0 && !isExpired && (
                            <Badge label="FEFO First" variant="info" size="sm" />
                          )}
                        </View>
                        <Text style={[styles.batchDates, { color: theme.textSecondary }]}>
                          Exp: {formatDate(batch.expiryDate)} ({daysLeft <= 0 ? 'Expired' : `${daysLeft}d left`})
                        </Text>
                      </View>

                      <Badge
                        label={isExpired ? 'EXPIRED' : isExpiringSoon ? 'EXPIRING' : 'HEALTHY'}
                        variant={isExpired ? 'danger' : isExpiringSoon ? 'warning' : 'success'}
                        size="sm"
                      />
                    </View>

                    <View style={[styles.priceGrid, { backgroundColor: theme.inputBackground }]}>
                      <View>
                        <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>Qty</Text>
                        <Text style={[styles.priceValue, { color: theme.textPrimary }]}>
                          {batch.quantityAvailable} {medicine.unit}s
                        </Text>
                      </View>
                      <View>
                        <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>Cost</Text>
                        <Text style={[styles.priceValue, { color: theme.textPrimary }]}>
                          {formatCurrency(batch.costPrice)}
                        </Text>
                      </View>
                      <View>
                        <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>Selling</Text>
                        <Text style={[styles.priceValue, { color: theme.primary }]}>
                          {formatCurrency(batch.sellingPrice)}
                        </Text>
                      </View>
                      <View>
                        <Text style={[styles.priceLabel, { color: theme.textSecondary }]}>MRP</Text>
                        <Text style={[styles.priceValue, { color: theme.textPrimary }]}>
                          {formatCurrency(batch.mrp)}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.batchActionRow}>
                      <Button
                        title="Edit Batch"
                        variant="glass"
                        size="sm"
                        leftIcon={<Edit size={14} color={theme.primary} />}
                        onPress={() => handleOpenEditBatchModal(batch)}
                        style={styles.flex1}
                      />
                      <Button
                        title="Delete"
                        variant="outline"
                        size="sm"
                        leftIcon={<Trash2 size={14} color={theme.danger} />}
                        onPress={() => handleDeleteBatch(batch)}
                        textStyle={{ color: theme.danger }}
                        style={[styles.flex1, { borderColor: theme.danger + '45' }]}
                      />
                    </View>

                    {isExpired && (
                      <Button
                        title="Dispose Expired Stock"
                        variant="danger"
                        size="sm"
                        leftIcon={<Trash2 size={14} color="#FFFFFF" />}
                        onPress={() => setSelectedBatchForDispose(batch)}
                        style={styles.disposeBtn}
                      />
                    )}
                  </GlassSurface>
                );
              })
            )}
          </View>
        )}

        {/* Tab Content 2: Stock Ledger Audit History */}
        {activeTab === 'ledger' && (
          <View style={styles.ledgerPad}>
            <ListGroup header="Audit Trail & Stock Ledger">
              {ledgerEntries.length === 0 ? (
                <ListRow label="No audit history recorded" />
              ) : (
                ledgerEntries.map(entry => (
                  <ListRow
                    key={entry.id}
                    label={entry.reason}
                    subLabel={`${formatDate(entry.createdAt, 'dd MMM yyyy, hh:mm a')} • ${entry.changeType.toUpperCase()}`}
                    leftIcon={
                      entry.quantityChange > 0 ? (
                        <ArrowDownLeft size={18} color={theme.success} />
                      ) : (
                        <ArrowUpRight size={18} color={theme.danger} />
                      )
                    }
                    value={`${entry.quantityChange > 0 ? '+' : ''}${entry.quantityChange}`}
                  />
                ))
              )}
            </ListGroup>
          </View>
        )}
      </ScrollView>

      {/* Edit Batch Bottom Sheet */}
      <BottomSheet
        visible={!!editingBatch}
        onClose={() => setEditingBatch(null)}
        title={`Edit Batch #${editingBatch?.batchNumber || ''}`}
      >
        {editingBatch && (
          <View style={styles.editBatchContainer}>
            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Batch Number</Text>
              <TextInput
                value={editBatchNum}
                onChangeText={setEditBatchNum}
                placeholder="e.g. BATCH-001"
                placeholderTextColor={theme.textTertiary}
                style={[styles.editInput, { color: theme.textPrimary, borderColor: theme.divider, backgroundColor: theme.inputBackground }]}
                autoCapitalize="characters"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Expiry Date (YYYY-MM-DD)</Text>
              <TextInput
                value={editExpiryDate}
                onChangeText={setEditExpiryDate}
                placeholder="2026-12-31"
                placeholderTextColor={theme.textTertiary}
                style={[styles.editInput, { color: theme.textPrimary, borderColor: theme.divider, backgroundColor: theme.inputBackground }]}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Stock Quantity ({medicine.unit}s)</Text>
              <TextInput
                value={editQty}
                onChangeText={setEditQty}
                keyboardType="number-pad"
                placeholder="50"
                placeholderTextColor={theme.textTertiary}
                style={[styles.editInput, { color: theme.textPrimary, borderColor: theme.divider, backgroundColor: theme.inputBackground }]}
              />
            </View>

            <View style={styles.rowTwoInputs}>
              <View style={[styles.inputGroup, styles.flex1]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Cost Price (₹)</Text>
                <TextInput
                  value={editCostPrice}
                  onChangeText={setEditCostPrice}
                  keyboardType="numeric"
                  placeholder="10.0"
                  placeholderTextColor={theme.textTertiary}
                  style={[styles.editInput, { color: theme.textPrimary, borderColor: theme.divider, backgroundColor: theme.inputBackground }]}
                />
              </View>
              <View style={[styles.inputGroup, styles.flex1]}>
                <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>Selling Price (₹)</Text>
                <TextInput
                  value={editSellingPrice}
                  onChangeText={setEditSellingPrice}
                  keyboardType="numeric"
                  placeholder="15.0"
                  placeholderTextColor={theme.textTertiary}
                  style={[styles.editInput, { color: theme.textPrimary, borderColor: theme.divider, backgroundColor: theme.inputBackground }]}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>MRP (₹)</Text>
              <TextInput
                value={editMrp}
                onChangeText={setEditMrp}
                keyboardType="numeric"
                placeholder="20.0"
                placeholderTextColor={theme.textTertiary}
                style={[styles.editInput, { color: theme.textPrimary, borderColor: theme.divider, backgroundColor: theme.inputBackground }]}
              />
            </View>

            <View style={styles.modalBtnRow}>
              <Button
                title="Cancel"
                variant="glass"
                onPress={() => setEditingBatch(null)}
                style={styles.flex1}
              />
              <Button
                title="Save Changes"
                onPress={handleSaveBatchEdit}
                style={styles.flex1}
              />
            </View>
          </View>
        )}
      </BottomSheet>

      {/* Dispose Confirmation Sheet */}
      <BottomSheet
        visible={!!selectedBatchForDispose}
        onClose={() => setSelectedBatchForDispose(null)}
        title="Dispose Expired Batch"
      >
        {selectedBatchForDispose && (
          <View>
            <Text style={[styles.modalText, { color: theme.textPrimary }]}>
              Dispose {selectedBatchForDispose.quantityAvailable} units from expired batch{' '}
              {selectedBatchForDispose.batchNumber}?
            </Text>
            <Text style={[styles.modalSub, { color: theme.textSecondary }]}>
              This logs an expired removal entry in the stock ledger and sets available quantity to 0.
            </Text>

            <View style={styles.modalBtnRow}>
              <Button
                title="Cancel"
                variant="glass"
                onPress={() => setSelectedBatchForDispose(null)}
                style={styles.flex1}
              />
              <Button
                title="Confirm Disposal"
                variant="danger"
                onPress={() => handleDisposeExpired(selectedBatchForDispose)}
                style={styles.flex1}
              />
            </View>
          </View>
        )}
      </BottomSheet>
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
  headerCardWrap: {
    marginHorizontal: Spacing.lg,
    marginTop: Spacing.md,
    marginBottom: Spacing.md,
  },
  headerCard: {
    padding: Spacing.lg,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: Spacing.sm,
  },
  flex1: {
    flex: 1,
  },
  name: {
    ...Typography.title2,
  },
  generic: {
    ...Typography.subhead,
    marginTop: 2,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginVertical: Spacing.md,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  tabMargin: {
    paddingHorizontal: Spacing.lg,
  },
  sectionPadding: {
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  ledgerPad: {
    paddingHorizontal: Spacing.lg,
  },
  batchCard: {
    padding: Spacing.md + 2,
  },
  batchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  rowAlign: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
    flexWrap: 'wrap',
  },
  batchNumber: {
    ...Typography.headline,
  },
  batchDates: {
    ...Typography.footnote,
    marginTop: 2,
  },
  priceGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: Spacing.md,
    borderRadius: Radii.md,
  },
  priceLabel: {
    ...Typography.caption2,
  },
  priceValue: {
    ...Typography.footnote,
    fontWeight: '600',
    ...Typography.tabular,
    marginTop: 2,
  },
  emptyBox: {
    paddingVertical: Spacing.xl,
    alignItems: 'center',
  },
  emptyText: {
    ...Typography.footnote,
  },
  errorText: {
    ...Typography.headline,
    padding: Spacing.xl,
    textAlign: 'center',
  },
  modalText: {
    ...Typography.body,
    marginBottom: Spacing.xs,
  },
  modalSub: {
    ...Typography.footnote,
    marginBottom: Spacing.lg,
  },
  modalBtnRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  batchActionRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.md,
  },
  disposeBtn: {
    marginTop: Spacing.sm,
  },
  editBatchContainer: {
    paddingVertical: Spacing.xs,
  },
  inputGroup: {
    marginBottom: Spacing.md,
  },
  inputLabel: {
    ...Typography.footnote,
    fontWeight: '500',
    marginBottom: 4,
  },
  editInput: {
    ...Typography.body,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm + 2,
    borderRadius: Radii.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  rowTwoInputs: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
});
