import { db } from '../database/db';
import { Supplier, PurchaseOrder } from '../models/types';

export const supplierRepo = {
  getAllSuppliers(): Supplier[] {
    return db.getState().suppliers;
  },

  getSupplierById(id: string): Supplier | undefined {
    return db.getState().suppliers.find(s => s.id === id);
  },

  getPurchaseOrdersForSupplier(supplierId: string): PurchaseOrder[] {
    return db.getState().purchaseOrders.filter(p => p.supplierId === supplierId);
  },

  getOutstandingPaymentsForSupplier(supplierId: string): number {
    const pos = this.getPurchaseOrdersForSupplier(supplierId);
    return pos
      .filter(p => p.paymentStatus === 'pending' || p.paymentStatus === 'partial')
      .reduce((sum, p) => sum + p.totalAmount, 0);
  },

  async addSupplier(data: Omit<Supplier, 'id' | 'createdAt'>): Promise<Supplier> {
    const newSup: Supplier = {
      ...data,
      id: 'sup_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      createdAt: new Date().toISOString(),
    };

    await db.runTransaction(draft => {
      draft.suppliers.push(newSup);
    });

    return newSup;
  },

  async updateSupplier(id: string, updates: Partial<Omit<Supplier, 'id' | 'createdAt'>>): Promise<Supplier> {
    let updated: Supplier | undefined;

    await db.runTransaction(draft => {
      const idx = draft.suppliers.findIndex(s => s.id === id);
      if (idx === -1) throw new Error('Supplier not found');
      draft.suppliers[idx] = {
        ...draft.suppliers[idx],
        ...updates,
      };
      updated = draft.suppliers[idx];
    });

    return updated!;
  },

  async deleteSupplier(id: string): Promise<void> {
    await db.runTransaction(draft => {
      draft.suppliers = draft.suppliers.filter(s => s.id !== id);
    });
  },
};
