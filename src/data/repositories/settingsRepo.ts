import { db } from '../database/db';
import { AppSettings, InventoryValuation } from '../models/types';

export const settingsRepo = {
  getSettings(): AppSettings {
    return db.getState().settings;
  },

  async updateSettings(updates: Partial<AppSettings>): Promise<AppSettings> {
    let updated: AppSettings | undefined;

    await db.runTransaction(draft => {
      draft.settings = {
        ...draft.settings,
        ...updates,
      };
      updated = draft.settings;
    });

    return updated!;
  },

  getInventoryValuation(): InventoryValuation {
    const medicines = db.getState().medicines;
    const batches = db.getState().batches;

    let totalStockUnits = 0;
    let totalCostValue = 0;
    let totalMrpValue = 0;

    batches.forEach(b => {
      if (b.quantityAvailable > 0) {
        totalStockUnits += b.quantityAvailable;
        totalCostValue += b.quantityAvailable * (b.costPrice || 0);
        totalMrpValue += b.quantityAvailable * (b.mrp || 0);
      }
    });

    return {
      totalMedicinesCount: medicines.length,
      totalBatchesCount: batches.filter(b => b.quantityAvailable > 0).length,
      totalStockUnits,
      totalCostValue: Math.round(totalCostValue * 100) / 100,
      totalMrpValue: Math.round(totalMrpValue * 100) / 100,
      totalPotentialProfit: Math.round((totalMrpValue - totalCostValue) * 100) / 100,
    };
  },
};
