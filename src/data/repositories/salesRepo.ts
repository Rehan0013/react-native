import { db } from '../database/db';
import { SaleBill, SaleLineItem, PaymentMode } from '../models/types';

export const salesRepo = {
  getAllSales(): SaleBill[] {
    return db
      .getState()
      .sales.slice()
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getSaleById(id: string): SaleBill | undefined {
    return db.getState().sales.find(s => s.id === id);
  },

  getSaleByBillNumber(billNumber: string): SaleBill | undefined {
    return db.getState().sales.find(s => s.billNumber === billNumber);
  },

  generateNextBillNumber(): string {
    const prefix = db.getState().settings.invoicePrefix || 'INV-2026-';
    const sales = db.getState().sales;
    const count = sales.length + 1;
    const padded = count.toString().padStart(4, '0');
    return `${prefix}${padded}`;
  },

  async createSaleBill(params: {
    customerName?: string;
    customerPhone?: string;
    items: SaleLineItem[];
    paymentMode: PaymentMode;
    prescriptionAttached: boolean;
  }): Promise<SaleBill> {
    const billNumber = this.generateNextBillNumber();
    const now = new Date().toISOString();

    let subtotal = 0;
    let gstTotal = 0;
    let discountTotal = 0;
    let grandTotal = 0;

    params.items.forEach(item => {
      const grossLine = item.price * item.quantity;
      const discAmt = grossLine * (item.discountPercent / 100);
      const discountedLine = grossLine - discAmt;

      // GST is included or added
      const lineGst = discountedLine * (item.gstPercent / 100);
      const lineTotal = discountedLine + lineGst;

      subtotal += discountedLine;
      gstTotal += lineGst;
      discountTotal += discAmt;
      grandTotal += lineTotal;
    });

    const billId = 'sale_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4);

    const saleBill: SaleBill = {
      id: billId,
      billNumber,
      customerName: params.customerName?.trim() || undefined,
      customerPhone: params.customerPhone?.trim() || undefined,
      items: params.items,
      subtotal: Math.round(subtotal * 100) / 100,
      gstAmount: Math.round(gstTotal * 100) / 100,
      discountTotal: Math.round(discountTotal * 100) / 100,
      total: Math.round(grandTotal * 100) / 100,
      paymentMode: params.paymentMode,
      createdAt: now,
      prescriptionAttached: params.prescriptionAttached,
    };

    // Atomic Database Transaction
    await db.runTransaction(draft => {
      // 1. Verify and deduct batch stock quantities
      for (const lineItem of params.items) {
        const batch = draft.batches.find(b => b.id === lineItem.batchId);
        if (!batch) {
          throw new Error(`Batch ${lineItem.batchNumber} for ${lineItem.medicineName} not found.`);
        }
        if (batch.quantityAvailable < lineItem.quantity) {
          throw new Error(
            `Insufficient stock in batch ${batch.batchNumber}. Available: ${batch.quantityAvailable}, Requested: ${lineItem.quantity}`
          );
        }

        // Deduct quantity
        batch.quantityAvailable -= lineItem.quantity;

        // Log Stock Ledger audit trail entry
        draft.ledger.push({
          id: 'led_' + Date.now() + '_' + Math.random().toString(36).substr(2, 4),
          medicineId: lineItem.medicineId,
          batchId: lineItem.batchId,
          changeType: 'sale',
          quantityChange: -lineItem.quantity,
          reason: `Sale Invoice #${billNumber}`,
          referenceId: billId,
          createdAt: now,
        });
      }

      // 2. Save Sale Bill
      draft.sales.push(saleBill);
    });

    return saleBill;
  },

  getTodaySalesSummary() {
    const todayStr = new Date().toISOString().split('T')[0];
    const sales = db.getState().sales;

    const todayBills = sales.filter(s => s.createdAt.startsWith(todayStr));
    const totalRevenue = todayBills.reduce((sum, b) => sum + b.total, 0);

    return {
      count: todayBills.length,
      revenue: Math.round(totalRevenue * 100) / 100,
      bills: todayBills,
    };
  },

  getSalesRangeSummary(days: number = 7) {
    const sales = db.getState().sales;
    const now = new Date();
    const result: Array<{ date: string; displayDate: string; revenue: number; billsCount: number }> = [];

    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const displayDate = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

      const dayBills = sales.filter(s => s.createdAt.startsWith(dateStr));
      const revenue = dayBills.reduce((sum, b) => sum + b.total, 0);

      result.push({
        date: dateStr,
        displayDate,
        revenue: Math.round(revenue * 100) / 100,
        billsCount: dayBills.length,
      });
    }

    return result;
  },
};
