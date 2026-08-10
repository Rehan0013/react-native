import { db } from '../database/db';
import { Medicine, Batch, ExpiringItemSummary, LowStockItemSummary } from '../models/types';

export const medicineRepo = {
  getAllMedicines(): Medicine[] {
    return db.getState().medicines;
  },

  getMedicineById(id: string): Medicine | undefined {
    return db.getState().medicines.find(m => m.id === id);
  },

  getMedicineByBarcode(barcode: string): Medicine | undefined {
    if (!barcode) return undefined;
    return db.getState().medicines.find(m => m.barcode.trim() === barcode.trim());
  },

  searchMedicines(query: string, category?: string): Medicine[] {
    const q = query.trim().toLowerCase();
    return db.getState().medicines.filter(m => {
      const matchesCategory = !category || category === 'all' || m.category === category;
      if (!matchesCategory) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.genericName.toLowerCase().includes(q) ||
        m.manufacturer.toLowerCase().includes(q) ||
        m.barcode.includes(q) ||
        m.rackLocation.toLowerCase().includes(q)
      );
    });
  },

  getTotalQuantityForMedicine(medicineId: string): number {
    return db
      .getState()
      .batches.filter(b => b.medicineId === medicineId)
      .reduce((sum, b) => sum + Math.max(0, b.quantityAvailable), 0);
  },

  getBatchesForMedicine(medicineId: string): Batch[] {
    return db.getState().batches.filter(b => b.medicineId === medicineId);
  },

  async addMedicine(medicineData: Omit<Medicine, 'id' | 'createdAt' | 'updatedAt'>): Promise<Medicine> {
    const newMed: Medicine = {
      ...medicineData,
      id: 'med_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    await db.runTransaction(draft => {
      draft.medicines.push(newMed);
    });

    return newMed;
  },

  async updateMedicine(id: string, updates: Partial<Omit<Medicine, 'id' | 'createdAt'>>): Promise<Medicine> {
    let updatedMed: Medicine | undefined;

    await db.runTransaction(draft => {
      const idx = draft.medicines.findIndex(m => m.id === id);
      if (idx === -1) throw new Error('Medicine not found');
      draft.medicines[idx] = {
        ...draft.medicines[idx],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      updatedMed = draft.medicines[idx];
    });

    return updatedMed!;
  },

  async deleteMedicine(id: string): Promise<void> {
    await db.runTransaction(draft => {
      draft.medicines = draft.medicines.filter(m => m.id !== id);
      draft.batches = draft.batches.filter(b => b.medicineId !== id);
    });
  },

  getLowStockSummary(): LowStockItemSummary[] {
    const medicines = db.getState().medicines;
    const batches = db.getState().batches;
    const defaultThreshold = db.getState().settings.lowStockDefaultThreshold;

    const result: LowStockItemSummary[] = [];

    for (const med of medicines) {
      const threshold = med.minStockThreshold || defaultThreshold;
      const totalQty = batches
        .filter(b => b.medicineId === med.id)
        .reduce((sum, b) => sum + Math.max(0, b.quantityAvailable), 0);

      if (totalQty <= threshold) {
        result.push({
          medicine: med,
          totalQuantity: totalQty,
          threshold,
        });
      }
    }

    return result.sort((a, b) => a.totalQuantity - b.totalQuantity);
  },

  getExpiringSoonSummary(): ExpiringItemSummary[] {
    const medicines = db.getState().medicines;
    const batches = db.getState().batches;
    const alertDays = db.getState().settings.expiryAlertDaysBefore || 60;
    const today = new Date();

    const medMap = new Map<string, Medicine>(medicines.map(m => [m.id, m]));
    const result: ExpiringItemSummary[] = [];

    for (const batch of batches) {
      if (batch.quantityAvailable <= 0) continue;
      const med = medMap.get(batch.medicineId);
      if (!med) continue;

      const expDate = new Date(batch.expiryDate);
      const diffTime = expDate.getTime() - today.getTime();
      const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (daysRemaining <= alertDays) {
        let urgency: 'expired' | 'within30' | 'within90' = 'within90';
        if (daysRemaining <= 0) {
          urgency = 'expired';
        } else if (daysRemaining <= 30) {
          urgency = 'within30';
        }

        result.push({
          batch,
          medicine: med,
          daysRemaining,
          urgency,
        });
      }
    }

    return result.sort((a, b) => a.daysRemaining - b.daysRemaining);
  },
};
