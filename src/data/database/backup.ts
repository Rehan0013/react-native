import { db, DatabaseState } from './db';

export interface BackupPayload {
  version: string;
  app: string;
  exportedAt: string;
  data: DatabaseState;
}

export const exportDatabaseJSON = (): string => {
  const state = db.getState();
  const payload: BackupPayload = {
    version: '1.0.0',
    app: 'Medmity',
    exportedAt: new Date().toISOString(),
    data: state,
  };
  return JSON.stringify(payload, null, 2);
};

export const importDatabaseJSON = async (jsonString: string): Promise<boolean> => {
  try {
    const parsed: BackupPayload = JSON.parse(jsonString);

    if (!parsed || !parsed.data || typeof parsed.data !== 'object') {
      throw new Error('Invalid backup file format.');
    }

    const { medicines, batches, suppliers, ledger, sales, settings } = parsed.data;

    if (!Array.isArray(medicines) || !Array.isArray(batches) || !Array.isArray(suppliers)) {
      throw new Error('Backup data is missing required inventory tables.');
    }

    await db.runTransaction(draft => {
      draft.medicines = medicines;
      draft.batches = batches;
      draft.suppliers = suppliers;
      draft.ledger = Array.isArray(ledger) ? ledger : [];
      draft.sales = Array.isArray(sales) ? sales : [];
      if (settings && typeof settings === 'object') {
        draft.settings = settings;
      }
    });

    return true;
  } catch (err: any) {
    console.error('Failed to import database:', err);
    throw new Error(err?.message || 'Failed to parse or restore backup JSON');
  }
};
