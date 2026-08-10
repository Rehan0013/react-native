import { db } from '../database/db';
import { StockLedgerEntry } from '../models/types';

export const ledgerRepo = {
  getAllLedgerEntries(): StockLedgerEntry[] {
    return db
      .getState()
      .ledger.slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getLedgerEntriesForMedicine(medicineId: string): StockLedgerEntry[] {
    return db
      .getState()
      .ledger.filter(l => l.medicineId === medicineId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getLedgerEntriesForBatch(batchId: string): StockLedgerEntry[] {
    return db
      .getState()
      .ledger.filter(l => l.batchId === batchId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },
};
