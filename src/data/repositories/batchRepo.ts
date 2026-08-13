import { db } from '../database/db';
import { Batch } from '../models/types';

export const batchRepo = {
  getAllBatches(): Batch[] {
    return db.getState().batches;
  },

  getBatchById(id: string): Batch | undefined {
    return db.getState().batches.find(b => b.id === id);
  },

  getBatchesForMedicine(medicineId: string): Batch[] {
    return db.getState().batches.filter(b => b.medicineId === medicineId);
  },

  /**
   * FEFO (First Expired First Out) Selection:
   * Returns active batches (quantity > 0) sorted by expiry date ASC (closest to expiry first).
   */
  getBatchesForMedicineFEFO(medicineId: string): Batch[] {
    const today = new Date().toISOString().split('T')[0];
    return db
      .getState()
      .batches.filter(b => b.medicineId === medicineId && b.quantityAvailable > 0)
      .sort((a, b) => {
        // Expired batches or closest to expiry come first
        return a.expiryDate.localeCompare(b.expiryDate);
      });
  },

  getBestFEFOBatch(medicineId: string): Batch | undefined {
    const fefoBatches = this.getBatchesForMedicineFEFO(medicineId);
    return fefoBatches[0];
  },

  async addBatch(batchData: Omit<Batch, 'id'>): Promise<Batch> {
    const newBatch: Batch = {
      ...batchData,
      id: 'batch_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
    };

    await db.runTransaction(draft => {
      draft.batches.push(newBatch);
      // Write to ledger
      draft.ledger.push({
        id: 'led_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        medicineId: newBatch.medicineId,
        batchId: newBatch.id,
        changeType: 'stock_in',
        quantityChange: newBatch.quantityAvailable,
        reason: 'New batch manual stock addition',
        createdAt: new Date().toISOString(),
      });
    });

    return newBatch;
  },

  async removeExpiredStock(batchId: string, quantity: number, reason: string): Promise<void> {
    await db.runTransaction(draft => {
      const batch = draft.batches.find(b => b.id === batchId);
      if (!batch) throw new Error('Batch not found');

      const deductQty = Math.min(batch.quantityAvailable, quantity);
      batch.quantityAvailable -= deductQty;

      draft.ledger.push({
        id: 'led_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        medicineId: batch.medicineId,
        batchId: batch.id,
        changeType: 'expired_removal',
        quantityChange: -deductQty,
        reason: reason || 'Expired stock disposal',
        createdAt: new Date().toISOString(),
      });
    });
  },

  async updateBatchQuantity(batchId: string, delta: number, reason: string): Promise<void> {
    await db.runTransaction(draft => {
      const batch = draft.batches.find(b => b.id === batchId);
      if (!batch) throw new Error('Batch not found');

      batch.quantityAvailable += delta;
      if (batch.quantityAvailable < 0) batch.quantityAvailable = 0;

      draft.ledger.push({
        id: 'led_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
        medicineId: batch.medicineId,
        batchId: batch.id,
        changeType: delta >= 0 ? 'adjustment' : 'adjustment',
        quantityChange: delta,
        reason: reason || 'Manual stock adjustment',
        createdAt: new Date().toISOString(),
      });
    });
  },

  async updateBatch(
    batchId: string,
    updates: Partial<Omit<Batch, 'id' | 'medicineId'>>,
    reason?: string
  ): Promise<Batch> {
    let updatedBatch: Batch | undefined;

    await db.runTransaction(draft => {
      const idx = draft.batches.findIndex(b => b.id === batchId);
      if (idx === -1) throw new Error('Batch not found');

      const existingBatch = draft.batches[idx];
      const oldQty = existingBatch.quantityAvailable;

      draft.batches[idx] = {
        ...existingBatch,
        ...updates,
      };
      updatedBatch = draft.batches[idx];

      const newQty = updatedBatch.quantityAvailable;
      if (newQty !== oldQty) {
        const delta = newQty - oldQty;
        draft.ledger.push({
          id: 'led_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          medicineId: updatedBatch.medicineId,
          batchId: updatedBatch.id,
          changeType: 'adjustment',
          quantityChange: delta,
          reason: reason || `Manual batch stock edit (${delta > 0 ? '+' : ''}${delta})`,
          createdAt: new Date().toISOString(),
        });
      }
    });

    return updatedBatch!;
  },

  async deleteBatch(batchId: string, reason?: string): Promise<void> {
    await db.runTransaction(draft => {
      const batch = draft.batches.find(b => b.id === batchId);
      if (batch) {
        if (batch.quantityAvailable > 0) {
          draft.ledger.push({
            id: 'led_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
            medicineId: batch.medicineId,
            batchId: batch.id,
            changeType: 'adjustment',
            quantityChange: -batch.quantityAvailable,
            reason: reason || `Batch ${batch.batchNumber} deleted`,
            createdAt: new Date().toISOString(),
          });
        }
      }
      draft.batches = draft.batches.filter(b => b.id !== batchId);
    });
  },
};
