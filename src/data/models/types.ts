export type MedicineCategory =
  | 'tablet'
  | 'capsule'
  | 'syrup'
  | 'injection'
  | 'ointment'
  | 'drops'
  | 'device'
  | 'other';

export type MedicineUnit =
  | 'strip'
  | 'bottle'
  | 'box'
  | 'piece'
  | 'tube'
  | 'vial'
  | 'pack';

export interface Medicine {
  id: string;
  name: string;
  genericName: string;
  manufacturer: string;
  category: MedicineCategory;
  unit: MedicineUnit;
  hsnCode: string;
  gstPercent: number; // e.g. 5, 12, 18
  rackLocation: string;
  minStockThreshold: number;
  barcode: string;
  requiresPrescription: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Batch {
  id: string;
  medicineId: string;
  batchNumber: string;
  expiryDate: string; // YYYY-MM-DD
  mfgDate: string; // YYYY-MM-DD
  quantityAvailable: number;
  costPrice: number;
  mrp: number;
  sellingPrice: number;
  supplierId: string;
  receivedDate: string; // YYYY-MM-DD
}

export interface Supplier {
  id: string;
  name: string;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  gstNumber: string;
  notes: string;
  createdAt: string;
}

export type LedgerChangeType =
  | 'stock_in'
  | 'sale'
  | 'return'
  | 'adjustment'
  | 'expired_removal';

export interface StockLedgerEntry {
  id: string;
  medicineId: string;
  batchId: string;
  changeType: LedgerChangeType;
  quantityChange: number; // positive for addition, negative for reduction
  reason: string;
  referenceId?: string; // Bill ID or Purchase Order ID
  createdAt: string;
}

export interface PurchaseOrderItem {
  medicineId: string;
  medicineName: string;
  batchId: string;
  batchNumber: string;
  expiryDate: string;
  quantity: number;
  costPrice: number;
  sellingPrice: number;
  mrp: number;
}

export interface PurchaseOrder {
  id: string;
  supplierId: string;
  supplierName: string;
  invoiceNumber: string;
  date: string;
  items: PurchaseOrderItem[];
  totalAmount: number;
  paymentStatus: 'paid' | 'pending' | 'partial';
  createdAt: string;
}

export interface SaleLineItem {
  medicineId: string;
  medicineName: string;
  genericName: string;
  batchId: string;
  batchNumber: string;
  expiryDate: string;
  unit: MedicineUnit;
  quantity: number;
  price: number;
  discountPercent: number;
  gstPercent: number;
  lineTotal: number;
}

export type PaymentMode = 'cash' | 'UPI' | 'card';

export interface SaleBill {
  id: string;
  billNumber: string;
  customerName?: string;
  customerPhone?: string;
  items: SaleLineItem[];
  subtotal: number;
  gstAmount: number;
  discountTotal: number;
  total: number;
  paymentMode: PaymentMode;
  createdAt: string;
  prescriptionAttached: boolean;
}

export interface AppSettings {
  shopName: string;
  shopAddress: string;
  shopGstNumber: string;
  shopPhone: string;
  lowStockDefaultThreshold: number;
  expiryAlertDaysBefore: number; // e.g. 30, 60, 90
  currencySymbol: string;
  invoicePrefix: string;
  themeMode: 'light' | 'dark' | 'system';
}

export interface InventoryValuation {
  totalMedicinesCount: number;
  totalBatchesCount: number;
  totalStockUnits: number;
  totalCostValue: number;
  totalMrpValue: number;
  totalPotentialProfit: number;
}

export interface ExpiringItemSummary {
  batch: Batch;
  medicine: Medicine;
  daysRemaining: number;
  urgency: 'expired' | 'within30' | 'within90';
}

export interface LowStockItemSummary {
  medicine: Medicine;
  totalQuantity: number;
  threshold: number;
}

export type OrderPriority = 'high' | 'normal' | 'low';
export type DraftStatus = 'draft' | 'converted';

export interface SupplierOrderItem {
  id: string;
  medicineId?: string;
  medicineName: string;
  unit: string;
  requestedQuantity: number;
  expectedUnitPrice?: number;
  priority: OrderPriority;
  notes?: string;
}

export interface SupplierOrderPlan {
  id: string;
  supplierId: string;
  orderTitle: string;
  status: DraftStatus;
  items: SupplierOrderItem[];
  notes?: string;
  targetDeliveryDate?: string;
  createdAt: string;
  updatedAt: string;
}
