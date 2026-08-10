import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Medicine,
  Batch,
  Supplier,
  StockLedgerEntry,
  PurchaseOrder,
  SaleBill,
  AppSettings,
} from '../models/types';

const STORAGE_KEYS = {
  MEDICINES: '@medmity_medicines_v2',
  BATCHES: '@medmity_batches_v2',
  SUPPLIERS: '@medmity_suppliers_v2',
  LEDGER: '@medmity_ledger_v2',
  PURCHASE_ORDERS: '@medmity_purchase_orders_v2',
  SALES: '@medmity_sales_v2',
  SETTINGS: '@medmity_settings_v2',
  INITIALIZED: '@medmity_initialized_v2',
};

export interface DatabaseState {
  medicines: Medicine[];
  batches: Batch[];
  suppliers: Supplier[];
  ledger: StockLedgerEntry[];
  purchaseOrders: PurchaseOrder[];
  sales: SaleBill[];
  settings: AppSettings;
}

type Listener = () => void;

class DatabaseService {
  private state: DatabaseState = {
    medicines: [],
    batches: [],
    suppliers: [],
    ledger: [],
    purchaseOrders: [],
    sales: [],
    settings: {
      shopName: 'My Medical Store',
      shopAddress: 'Enter shop address in Settings',
      shopGstNumber: 'GSTIN Pending',
      shopPhone: '',
      lowStockDefaultThreshold: 20,
      expiryAlertDaysBefore: 60,
      currencySymbol: '₹',
      invoicePrefix: 'INV-2026-',
      themeMode: 'system',
    },
  };

  private listeners: Set<Listener> = new Set();
  private isLoaded = false;
  private isInitializing = false;

  async init(): Promise<void> {
    if (this.isLoaded) return;
    if (this.isInitializing) return;
    this.isInitializing = true;

    try {
      const initialized = await AsyncStorage.getItem(STORAGE_KEYS.INITIALIZED);
      if (!initialized) {
        await this.clearAllAndInitClean();
        await AsyncStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
      } else {
        await this.loadFromStorage();
      }
      this.isLoaded = true;
      this.notify();
    } catch (error) {
      console.error('Error initializing Medmity Database:', error);
    } finally {
      this.isInitializing = false;
    }
  }

  subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach(fn => {
      try {
        fn();
      } catch (err) {
        console.error('Error in DB listener:', err);
      }
    });
  }

  getState(): DatabaseState {
    return this.state;
  }

  async runTransaction(updateFn: (draft: DatabaseState) => void): Promise<void> {
    const draft: DatabaseState = JSON.parse(JSON.stringify(this.state));
    try {
      updateFn(draft);
      this.state = draft;
      await this.persistState();
      this.notify();
    } catch (error) {
      console.error('Database transaction failed and was rolled back:', error);
      throw error;
    }
  }

  private async persistState(): Promise<void> {
    try {
      await Promise.all([
        AsyncStorage.setItem(STORAGE_KEYS.MEDICINES, JSON.stringify(this.state.medicines)),
        AsyncStorage.setItem(STORAGE_KEYS.BATCHES, JSON.stringify(this.state.batches)),
        AsyncStorage.setItem(STORAGE_KEYS.SUPPLIERS, JSON.stringify(this.state.suppliers)),
        AsyncStorage.setItem(STORAGE_KEYS.LEDGER, JSON.stringify(this.state.ledger)),
        AsyncStorage.setItem(STORAGE_KEYS.PURCHASE_ORDERS, JSON.stringify(this.state.purchaseOrders)),
        AsyncStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(this.state.sales)),
        AsyncStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(this.state.settings)),
      ]);
    } catch (err) {
      console.error('Failed to persist database state:', err);
    }
  }

  private async loadFromStorage(): Promise<void> {
    const [meds, batches, suppliers, ledger, pos, sales, settings] = await Promise.all([
      AsyncStorage.getItem(STORAGE_KEYS.MEDICINES),
      AsyncStorage.getItem(STORAGE_KEYS.BATCHES),
      AsyncStorage.getItem(STORAGE_KEYS.SUPPLIERS),
      AsyncStorage.getItem(STORAGE_KEYS.LEDGER),
      AsyncStorage.getItem(STORAGE_KEYS.PURCHASE_ORDERS),
      AsyncStorage.getItem(STORAGE_KEYS.SALES),
      AsyncStorage.getItem(STORAGE_KEYS.SETTINGS),
    ]);

    if (meds) this.state.medicines = JSON.parse(meds);
    if (batches) this.state.batches = JSON.parse(batches);
    if (suppliers) this.state.suppliers = JSON.parse(suppliers);
    if (ledger) this.state.ledger = JSON.parse(ledger);
    if (pos) this.state.purchaseOrders = JSON.parse(pos);
    if (sales) this.state.sales = JSON.parse(sales);
    if (settings) this.state.settings = JSON.parse(settings);
  }

  async resetAndReseed(): Promise<void> {
    await this.clearAllAndInitClean();
    await AsyncStorage.setItem(STORAGE_KEYS.INITIALIZED, 'true');
    this.isLoaded = true;
    this.notify();
  }

  private async clearAllAndInitClean(): Promise<void> {
    this.state = {
      medicines: [],
      batches: [],
      suppliers: [],
      ledger: [],
      purchaseOrders: [],
      sales: [],
      settings: {
        shopName: 'My Medical Store',
        shopAddress: 'Enter shop address in Settings',
        shopGstNumber: 'GSTIN Pending',
        shopPhone: '',
        lowStockDefaultThreshold: 20,
        expiryAlertDaysBefore: 60,
        currencySymbol: '₹',
        invoicePrefix: 'INV-2026-',
        themeMode: 'system',
      },
    };

    await this.persistState();
  }
}

export const db = new DatabaseService();
