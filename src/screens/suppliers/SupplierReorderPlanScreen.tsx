import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Pressable, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { supplierRepo } from '../../data/repositories/supplierRepo';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { supplierOrderRepo } from '../../data/repositories/supplierOrderRepo';
import { SupplierOrderPlan, SupplierOrderItem, OrderPriority, Medicine } from '../../data/models/types';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { Button } from '../../components/ui/Button';
import { ListGroup } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { BottomSheet } from '../../components/ui/BottomSheet';
import { SearchBar } from '../../components/ui/SearchBar';
import { Plus, Minus, Trash2, Share2, Zap, PackageCheck, Save } from 'lucide-react-native';

export const SupplierReorderPlanScreen = ({ route, navigation }: any) => {
  const { draftId, supplierId } = route.params || {};
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showConfirm, showSuccess, showWarning, showError, showInfo } = useAlert();
  useDatabaseState();

  const [plan, setPlan] = useState<SupplierOrderPlan | null>(() => {
    if (draftId) {
      return supplierOrderRepo.getDraftById(draftId) || null;
    }
    const existing = supplierOrderRepo.getAllDraftsForSupplier(supplierId);
    return existing.length > 0 ? existing[0] : null;
  });

  const [orderTitle, setOrderTitle] = useState(plan ? plan.orderTitle : '');
  const [showAddSheet, setShowAddSheet] = useState(false);
  const [medSearch, setMedSearch] = useState('');
  const [customItemName, setCustomItemName] = useState('');
  const [customQty, setCustomQty] = useState('10');

  useEffect(() => {
    if (!plan && supplierId) {
      supplierOrderRepo.createDraft(supplierId).then(newDraft => {
        setPlan(newDraft);
        setOrderTitle(newDraft.orderTitle);
      });
    }
  }, [plan, supplierId]);

  const supplier = plan ? supplierRepo.getSupplierById(plan.supplierId) : null;
  const medicines = medicineRepo.getAllMedicines();
  const filteredMeds = medicines.filter(
    m =>
      m.name.toLowerCase().includes(medSearch.toLowerCase()) ||
      m.genericName.toLowerCase().includes(medSearch.toLowerCase())
  );

  if (!plan || !supplier) {
    return (
      <GlassBackground variant="modal">
        <View style={styles.loadingWrap}>
          <Text style={[styles.loadingText, { color: theme.textPrimary }]}>Loading draft...</Text>
        </View>
      </GlassBackground>
    );
  }

  const handleSaveDraft = async (updatedPlan?: SupplierOrderPlan) => {
    const target = updatedPlan || {
      ...plan,
      orderTitle: orderTitle.trim() || plan.orderTitle,
      updatedAt: new Date().toISOString(),
    };
    setPlan(target);
    await supplierOrderRepo.saveDraft(target);
  };

  const handleDeleteDraft = () => {
    showConfirm({
      title: 'Delete Order Draft',
      message: `Are you sure you want to delete "${plan.orderTitle}"? This cannot be undone.`,
      confirmText: 'Delete Draft',
      type: 'danger',
      onConfirm: async () => {
        await supplierOrderRepo.deleteDraft(plan.id);
        showSuccess('Deleted', 'Order draft removed.', () => {
          navigation.goBack();
        });
      },
    });
  };

  const handleAutoFillLowStock = async () => {
    const count = await supplierOrderRepo.autoAddLowStockItemsToDraft(plan.id);
    if (count > 0) {
      const refreshed = supplierOrderRepo.getDraftById(plan.id);
      if (refreshed) setPlan(refreshed);
      showSuccess('Auto-Filled', `Added ${count} low stock item(s) to this draft.`);
    } else {
      showInfo('No New Items', 'All current low stock medicines are already in this draft.');
    }
  };

  const handleAddMedicineItem = async (med: Medicine) => {
    const existingIndex = plan.items.findIndex(i => i.medicineId === med.id);
    let updatedItems: SupplierOrderItem[];

    if (existingIndex !== -1) {
      updatedItems = [...plan.items];
      updatedItems[existingIndex].requestedQuantity += 10;
    } else {
      const newItem: SupplierOrderItem = {
        id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
        medicineId: med.id,
        medicineName: med.name,
        unit: med.unit,
        requestedQuantity: 10,
        priority: 'normal',
      };
      updatedItems = [...plan.items, newItem];
    }

    await handleSaveDraft({ ...plan, items: updatedItems });
    setShowAddSheet(false);
    setMedSearch('');
  };

  const handleAddCustomItem = async () => {
    if (!customItemName.trim()) {
      showWarning('Required', 'Please enter item name.');
      return;
    }
    const qty = parseInt(customQty, 10) || 10;
    const newItem: SupplierOrderItem = {
      id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      medicineName: customItemName.trim(),
      unit: 'pack',
      requestedQuantity: qty,
      priority: 'normal',
    };
    await handleSaveDraft({ ...plan, items: [...plan.items, newItem] });
    setCustomItemName('');
    setShowAddSheet(false);
  };

  const updateQuantity = async (index: number, delta: number) => {
    const updatedItems = [...plan.items];
    const newQty = updatedItems[index].requestedQuantity + delta;

    if (newQty <= 0) {
      updatedItems.splice(index, 1);
    } else {
      updatedItems[index].requestedQuantity = newQty;
    }
    await handleSaveDraft({ ...plan, items: updatedItems });
  };

  const togglePriority = async (index: number) => {
    const updatedItems = [...plan.items];
    const current = updatedItems[index].priority;
    const next: OrderPriority = current === 'high' ? 'normal' : current === 'normal' ? 'low' : 'high';
    updatedItems[index].priority = next;
    await handleSaveDraft({ ...plan, items: updatedItems });
  };

  const removeItem = async (index: number) => {
    const updatedItems = [...plan.items];
    updatedItems.splice(index, 1);
    await handleSaveDraft({ ...plan, items: updatedItems });
  };

  const handleShareOrder = async () => {
    const shareText = supplierOrderRepo.formatOrderShareText(plan.id);
    try {
      await Share.share({
        title: `Order Request - ${supplier.name}`,
        message: shareText,
      });
    } catch (err: any) {
      showError('Share Error', err?.message || 'Failed to share order text');
    }
  };

  const handleConvertToStockIn = async () => {
    if (plan.items.length === 0) {
      showWarning('Empty Draft', 'Please add items to this draft before converting to Stock-In.');
      return;
    }

    showConfirm({
      title: 'Process Stock-In',
      message:
        'Stock received? This will take you to Stock-In entry where you can edit batch numbers, quantities, and prices before adding to inventory.',
      confirmText: 'Proceed to Stock-In',
      type: 'info',
      onConfirm: async () => {
        await handleSaveDraft({ ...plan, status: 'converted' });
        navigation.navigate('MainTabs', {
          screen: 'Inventory',
          params: {
            screen: 'AddStock',
            params: {
              supplierId: supplier.id,
              prefillItems: plan.items,
            },
          },
        });
      },
    });
  };

  return (
    <GlassBackground variant="modal">
      <ScrollView
        contentContainerStyle={[
          styles.padding,
          {
            paddingBottom:
              Math.max(insets.bottom, Layout.tabBarBottomOffset) + Layout.tabBarClearance,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <GlassSurface variant="elevated" radius={Radii.xl} style={styles.titleSectionWrap} contentStyle={styles.titleSection}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Draft Title</Text>
          <View style={styles.titleRow}>
            <TextInput
              value={orderTitle}
              onChangeText={setOrderTitle}
              onEndEditing={() => handleSaveDraft()}
              placeholder="Draft Name..."
              placeholderTextColor={theme.textTertiary}
              style={[
                styles.titleInput,
                { color: theme.textPrimary, backgroundColor: theme.inputBackground },
              ]}
            />
            <Badge
              label={plan.status === 'converted' ? 'DONE' : 'DRAFT'}
              variant={plan.status === 'converted' ? 'success' : 'info'}
              size="sm"
            />
          </View>
          <Text style={[styles.supplierText, { color: theme.textSecondary }]}>
            Distributor: {supplier.name} ({supplier.phone})
          </Text>
        </GlassSurface>

        <View style={styles.actionGrid}>
          <Button
            title="Auto-Fill"
            variant="glass"
            size="sm"
            leftIcon={<Zap size={15} color={theme.warning} />}
            onPress={handleAutoFillLowStock}
            style={styles.gridBtn}
          />
          <Button
            title="Add Item"
            variant="outline"
            size="sm"
            leftIcon={<Plus size={15} color={theme.primary} />}
            onPress={() => setShowAddSheet(true)}
            style={styles.gridBtn}
          />
          <Button
            title="Save"
            variant="glass"
            size="sm"
            leftIcon={<Save size={15} color={theme.primary} />}
            onPress={() => {
              handleSaveDraft();
              showSuccess('Draft Saved', 'Order draft updated successfully.');
            }}
            style={styles.gridBtn}
          />
        </View>

        <ListGroup header={`Order Items (${plan.items.length})`}>
          {plan.items.length === 0 ? (
            <View style={styles.emptyCard}>
              <Plus size={32} color={theme.textTertiary} />
              <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
                No Order Items Added Yet
              </Text>
              <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
                Tap Auto-Fill or Add Item to prepare next order draft.
              </Text>
            </View>
          ) : (
            <View style={styles.itemsListWrap}>
              {plan.items.map((item, index) => (
                <View
                  key={item.id}
                  style={[
                    styles.itemCard,
                    index < plan.items.length - 1 && {
                      borderBottomWidth: StyleSheet.hairlineWidth,
                      borderBottomColor: theme.divider,
                    },
                  ]}
                >
                  <View style={styles.itemHeader}>
                    <View style={styles.flex1}>
                      <Text style={[styles.itemName, { color: theme.textPrimary }]}>
                        {item.medicineName}
                      </Text>
                      {item.notes ? (
                        <Text style={[styles.itemNote, { color: theme.textSecondary }]}>
                          {item.notes}
                        </Text>
                      ) : null}
                    </View>

                    <Pressable onPress={() => togglePriority(index)}>
                      <Badge
                        label={item.priority.toUpperCase()}
                        variant={
                          item.priority === 'high'
                            ? 'danger'
                            : item.priority === 'normal'
                            ? 'info'
                            : 'neutral'
                        }
                        size="sm"
                      />
                    </Pressable>
                  </View>

                  <View style={styles.itemFooter}>
                    <View style={styles.qtyControls}>
                      <Pressable
                        onPress={() => updateQuantity(index, -1)}
                        style={[styles.qtyBtn, { backgroundColor: theme.inputBackground }]}
                      >
                        <Minus size={14} color={theme.textPrimary} />
                      </Pressable>
                      <Text style={[styles.qtyText, { color: theme.textPrimary }]}>
                        {item.requestedQuantity} {item.unit}s
                      </Text>
                      <Pressable
                        onPress={() => updateQuantity(index, 1)}
                        style={[styles.qtyBtn, { backgroundColor: theme.inputBackground }]}
                      >
                        <Plus size={14} color={theme.textPrimary} />
                      </Pressable>
                    </View>

                    <Pressable onPress={() => removeItem(index)} hitSlop={10}>
                      <Trash2 size={18} color={theme.danger} />
                    </Pressable>
                  </View>
                </View>
              ))}
            </View>
          )}
        </ListGroup>

        <ListGroup header="Order Notes / Delivery Instructions">
          <View style={styles.notesBox}>
            <TextInput
              value={plan.notes || ''}
              onChangeText={txt => setPlan({ ...plan, notes: txt })}
              onEndEditing={() => handleSaveDraft()}
              placeholder="e.g. Request Net 30 terms, deliver before Friday 2 PM..."
              placeholderTextColor={theme.textTertiary}
              multiline
              numberOfLines={3}
              style={[
                styles.notesInput,
                { color: theme.textPrimary, backgroundColor: theme.inputBackground },
              ]}
            />
          </View>
        </ListGroup>

        <View style={styles.footerActions}>
          {plan.items.length > 0 && (
            <>
              <Button
                title="Purchased — Add to Stock"
                variant="primary"
                size="lg"
                leftIcon={<PackageCheck size={18} color="#FFFFFF" />}
                onPress={handleConvertToStockIn}
              />

              <Button
                title="Share Order to Supplier"
                variant="glass"
                size="md"
                leftIcon={<Share2 size={18} color={theme.primary} />}
                onPress={handleShareOrder}
                style={styles.shareBtn}
              />
            </>
          )}

          <Button
            title="Delete Order Draft"
            variant="danger"
            size="md"
            leftIcon={<Trash2 size={18} color="#FFFFFF" />}
            onPress={handleDeleteDraft}
            style={styles.deleteBtn}
          />
        </View>
      </ScrollView>

      <BottomSheet
        visible={showAddSheet}
        onClose={() => setShowAddSheet(false)}
        title="Add Item to Order Draft"
      >
        <SearchBar
          value={medSearch}
          onChangeText={setMedSearch}
          placeholder="Search inventory medicine..."
        />

        <View style={styles.sheetContent}>
          <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
            Existing Medicines
          </Text>
          <ScrollView style={styles.sheetScroll}>
            {filteredMeds.map(m => (
              <Pressable
                key={m.id}
                onPress={() => handleAddMedicineItem(m)}
                style={[styles.sheetRow, { borderBottomColor: theme.divider }]}
              >
                <Text style={[styles.sheetTitle, { color: theme.textPrimary }]}>{m.name}</Text>
                <Text style={[styles.sheetSub, { color: theme.textSecondary }]}>
                  {m.category.toUpperCase()} • Unit: {m.unit}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={[styles.customBox, { borderTopColor: theme.divider }]}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>
              Or Add Custom Item
            </Text>
            <View style={styles.customRow}>
              <TextInput
                value={customItemName}
                onChangeText={setCustomItemName}
                placeholder="Item name (e.g. Surgical Gloves)"
                placeholderTextColor={theme.textTertiary}
                style={[
                  styles.customInput,
                  { color: theme.textPrimary, backgroundColor: theme.inputBackground },
                ]}
              />
              <TextInput
                value={customQty}
                onChangeText={setCustomQty}
                keyboardType="number-pad"
                placeholder="Qty"
                placeholderTextColor={theme.textTertiary}
                style={[
                  styles.qtyInput,
                  { color: theme.textPrimary, backgroundColor: theme.inputBackground },
                ]}
              />
              <Button title="Add" size="sm" onPress={handleAddCustomItem} />
            </View>
          </View>
        </View>
      </BottomSheet>
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    ...Typography.headline,
    padding: Spacing.lg,
  },
  padding: {
    padding: Spacing.lg,
  },
  titleSectionWrap: {
    marginBottom: Spacing.md,
  },
  titleSection: {
    padding: Spacing.lg,
  },
  sectionLabel: {
    ...Typography.footnote,
    fontWeight: '600',
    marginBottom: Spacing.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  titleInput: {
    flex: 1,
    ...Typography.title3,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
  },
  supplierText: {
    ...Typography.footnote,
    marginTop: Spacing.sm,
  },
  actionGrid: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  gridBtn: {
    flex: 1,
  },
  emptyCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.md,
  },
  emptyTitle: {
    ...Typography.headline,
    marginTop: Spacing.sm,
  },
  emptySub: {
    ...Typography.footnote,
    textAlign: 'center',
    marginTop: 4,
  },
  itemsListWrap: {
    width: '100%',
  },
  itemCard: {
    padding: Spacing.md + 2,
  },
  itemHeader: {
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
  itemNote: {
    ...Typography.footnote,
    marginTop: 2,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: Spacing.md,
  },
  qtyControls: {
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
    ...Typography.footnote,
    fontWeight: '600',
    ...Typography.tabular,
    minWidth: 54,
    textAlign: 'center',
  },
  notesBox: {
    padding: Spacing.md,
  },
  notesInput: {
    ...Typography.callout,
    padding: Spacing.md,
    borderRadius: Radii.md,
    textAlignVertical: 'top',
    minHeight: 74,
  },
  footerActions: {
    marginTop: Spacing.lg,
  },
  shareBtn: {
    marginTop: Spacing.sm,
  },
  deleteBtn: {
    marginTop: Spacing.md,
  },
  sheetContent: {
    marginTop: Spacing.md,
  },
  sheetScroll: {
    maxHeight: 200,
  },
  sheetRow: {
    paddingVertical: Spacing.sm + 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  sheetTitle: {
    ...Typography.headline,
  },
  sheetSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
  customBox: {
    marginTop: Spacing.md,
    paddingTop: Spacing.md,
    borderTopWidth: StyleSheet.hairlineWidth,
  },
  customRow: {
    flexDirection: 'row',
    gap: Spacing.xs,
    alignItems: 'center',
  },
  customInput: {
    flex: 2,
    ...Typography.callout,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
  },
  qtyInput: {
    width: 60,
    ...Typography.callout,
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.sm,
    borderRadius: Radii.md,
    textAlign: 'center',
  },
});
