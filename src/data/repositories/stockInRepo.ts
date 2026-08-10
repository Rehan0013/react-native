import { db } from '../database/db';
import { PurchaseOrder, PurchaseOrderItem, Batch } from '../models/types';

export const stockInRepo = {
  getAllPurchaseOrders(): PurchaseOrder[] {
    return db
      .getState()
      .purchaseOrders.slice()
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  },

  async createStockIn(params: {
    supplierId: string;
    supplierName: string;
    invoiceNumber: string;
    date: string; // YYYY-MM-DD
    items: Array<{
      medicineId: string;
      medicineName: string;
      batchNumber: string;
      expiryDate: string; // YYYY-MM-DD
      mfgDate: string; // YYYY-MM-DD
      quantity: number;
      costPrice: number;
      mrp: number;
      sellingPrice: number;
    }>;
    paymentStatus: 'paid' | 'pending' | 'partial';
  }): Promise<PurchaseOrder> {
    const poId = 'po_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
    const now = new Date().toISOString();

    const poItems: PurchaseOrderItem[] = [];
    let totalAmount = 0;

    await db.runTransaction(draft => {
      for (const item of params.items) {
        // Check if batch already exists for this medicine and batch number
        let batch = draft.batches.find(
          b => b.medicineId === item.medicineId && b.batchNumber.toLowerCase() === item.batchNumber.toLowerCase()
        );

        if (batch) {
          // Increment quantity
          batch.quantityAvailable += item.quantity;
          batch.costPrice = item.costPrice;
          batch.mrp = item.mrp;
          batch.sellingPrice = item.sellingPrice;
        } else {
          // Create new batch
          const newBatchId = 'batch_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);
          batch = {
            id: newBatchId,
            medicineId: item.medicineId,
            batchNumber: item.batchNumber,
            expiryDate: item.expiryDate,
            mfgDate: item.mfgDate || item.expiryDate,
            quantityAvailable: item.quantity,
            costPrice: item.costPrice,
            mrp: item.mrp,
            sellingPrice: item.sellingPrice,
            supplierId: params.supplierId,
            receivedDate: params.date,
          };
          draft.batches.push(batch);
        }

        const lineCost = item.costPrice * item.quantity;
        totalAmount += lineCost;

        poItems.push({
          medicineId: item.medicineId,
          medicineName: item.medicineName,
          batchId: batch.id,
          batchNumber: item.batchNumber,
          expiryDate: item.expiryDate,
          quantity: item.quantity,
          costPrice: item.costPrice,
          sellingPrice: item.sellingPrice,
          mrp: item.mrp,
        });

        // Audit log in stock ledger
        draft.ledger.push({
          id: 'led_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          medicineId: item.medicineId,
          batchId: batch.id,
          changeType: 'stock_in',
          quantityChange: item.quantity,
          reason: `Stock-In Invoice #${params.invoiceNumber} (${params.supplierName})`,
          referenceId: poId,
          createdAt: now,
        });
      }

      const po: PurchaseOrder = {
        id: poId,
        supplierId: params.supplierId,
        supplierName: params.supplierName,
        invoiceNumber: params.invoiceNumber,
        date: params.date,
        items: poItems,
        totalAmount,
        paymentStatus: params.paymentStatus,
        createdAt: now,
      };

      draft.purchaseOrders.push(po);
    });

    return db.getState().purchaseOrders.find(p => p.id === poId)!;
  },
};
