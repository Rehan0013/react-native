import { db } from '../database/db';
import { SupplierOrderPlan, SupplierOrderItem } from '../models/types';
import { supplierRepo } from './supplierRepo';
import { medicineRepo } from './medicineRepo';

const DRAFTS_KEY = 'supplier_order_drafts_v2';

export const supplierOrderRepo = {
  getAllDraftsForSupplier(supplierId: string): SupplierOrderPlan[] {
    const state = db.getState();
    const allDrafts: SupplierOrderPlan[] = (state as any)[DRAFTS_KEY] || [];
    return allDrafts.filter(d => d.supplierId === supplierId);
  },

  getDraftById(draftId: string): SupplierOrderPlan | undefined {
    const state = db.getState();
    const allDrafts: SupplierOrderPlan[] = (state as any)[DRAFTS_KEY] || [];
    return allDrafts.find(d => d.id === draftId);
  },

  async createDraft(supplierId: string, title?: string): Promise<SupplierOrderPlan> {
    const supplier = supplierRepo.getSupplierById(supplierId);
    const supplierName = supplier ? supplier.name : 'Supplier';
    const now = new Date().toISOString();

    const existingDrafts = this.getAllDraftsForSupplier(supplierId);
    const draftCount = existingDrafts.length + 1;

    const newDraft: SupplierOrderPlan = {
      id: `draft_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      supplierId,
      orderTitle: title || `Order Draft #${draftCount} (${supplierName})`,
      status: 'draft',
      items: [],
      notes: '',
      createdAt: now,
      updatedAt: now,
    };

    await this.saveDraft(newDraft);
    return newDraft;
  },

  async saveDraft(plan: SupplierOrderPlan): Promise<void> {
    await db.runTransaction(draft => {
      const existing: SupplierOrderPlan[] = (draft as any)[DRAFTS_KEY] || [];
      const idx = existing.findIndex(d => d.id === plan.id);
      const updatedPlan = { ...plan, updatedAt: new Date().toISOString() };

      if (idx !== -1) {
        existing[idx] = updatedPlan;
      } else {
        existing.unshift(updatedPlan);
      }
      (draft as any)[DRAFTS_KEY] = existing;
    });
  },

  async deleteDraft(draftId: string): Promise<void> {
    await db.runTransaction(draft => {
      const existing: SupplierOrderPlan[] = (draft as any)[DRAFTS_KEY] || [];
      (draft as any)[DRAFTS_KEY] = existing.filter(d => d.id !== draftId);
    });
  },

  async autoAddLowStockItemsToDraft(draftId: string): Promise<number> {
    const plan = this.getDraftById(draftId);
    if (!plan) return 0;

    const lowStockItems = medicineRepo.getLowStockSummary();
    let addedCount = 0;

    const existingMedicineIds = new Set(
      plan.items.map(item => item.medicineId).filter(Boolean)
    );

    lowStockItems.forEach(summary => {
      if (!existingMedicineIds.has(summary.medicine.id)) {
        const neededQty = Math.max(20, summary.threshold * 2 - summary.totalQuantity);
        plan.items.push({
          id: `item_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
          medicineId: summary.medicine.id,
          medicineName: summary.medicine.name,
          unit: summary.medicine.unit,
          requestedQuantity: neededQty,
          priority: 'high',
          notes: `Low stock alert (${summary.totalQuantity} remaining)`,
        });
        addedCount++;
      }
    });

    if (addedCount > 0) {
      await this.saveDraft(plan);
    }

    return addedCount;
  },

  formatOrderShareText(draftId: string): string {
    const plan = this.getDraftById(draftId);
    if (!plan) return '';

    const supplier = supplierRepo.getSupplierById(plan.supplierId);
    const state = db.getState();
    const settings = state.settings;

    let text = `📦 *PURCHASE ORDER DRAFT: ${plan.orderTitle.toUpperCase()}*\n`;
    text += `*To:* ${supplier?.name || 'Distributor'}\n`;
    text += `*From:* ${settings.shopName}\n`;
    if (settings.shopPhone) text += `*Contact:* ${settings.shopPhone}\n`;
    text += `*Date:* ${new Date().toLocaleDateString()}\n\n`;

    text += `*Requested Medicine Items:*\n`;
    if (plan.items.length === 0) {
      text += `(No items listed yet)\n`;
    } else {
      plan.items.forEach((item, index) => {
        const priorityTag = item.priority === 'high' ? ' 🚨 [URGENT]' : '';
        text += `${index + 1}. *${item.medicineName}* — ${item.requestedQuantity} ${item.unit}s${priorityTag}\n`;
        if (item.notes) text += `   Note: ${item.notes}\n`;
      });
    }

    if (plan.notes) {
      text += `\n*Order Instructions:* ${plan.notes}\n`;
    }

    text += `\nPlease confirm availability and expected delivery. Thank you!`;
    return text;
  },
};
