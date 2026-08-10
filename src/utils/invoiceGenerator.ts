import { SaleBill, AppSettings } from '../data/models/types';
import { formatCurrency, formatDate } from './formatters';

export const generateInvoiceHTML = (bill: SaleBill, settings: AppSettings): string => {
  const symbol = settings.currencySymbol || '₹';

  const rows = bill.items
    .map(
      (item, idx) => `
    <tr>
      <td style="padding: 8px; border-bottom: 1px solid #E5E5EA;">${idx + 1}</td>
      <td style="padding: 8px; border-bottom: 1px solid #E5E5EA;">
        <strong>${item.medicineName}</strong><br/>
        <span style="font-size: 11px; color: #666;">Batch: ${item.batchNumber} | Exp: ${formatDate(
        item.expiryDate,
        'MM/yy'
      )}</span>
      </td>
      <td style="padding: 8px; text-align: center; border-bottom: 1px solid #E5E5EA;">${item.unit}</td>
      <td style="padding: 8px; text-align: center; border-bottom: 1px solid #E5E5EA;">${item.quantity}</td>
      <td style="padding: 8px; text-align: right; border-bottom: 1px solid #E5E5EA;">${formatCurrency(
        item.price,
        symbol
      )}</td>
      <td style="padding: 8px; text-align: center; border-bottom: 1px solid #E5E5EA;">${item.gstPercent}%</td>
      <td style="padding: 8px; text-align: right; border-bottom: 1px solid #E5E5EA;">${formatCurrency(
        item.lineTotal,
        symbol
      )}</td>
    </tr>
  `
    )
    .join('');

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Invoice - ${bill.billNumber}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; margin: 0; padding: 20px; color: #111; font-size: 13px; }
          .header { text-align: center; margin-bottom: 20px; border-bottom: 2px solid #007AFF; padding-bottom: 12px; }
          .shop-title { font-size: 20px; font-weight: bold; color: #007AFF; margin-bottom: 4px; }
          .shop-sub { color: #555; font-size: 12px; margin-bottom: 2px; }
          .meta-section { display: flex; justify-content: space-between; margin-bottom: 16px; }
          .meta-box { width: 48%; background: #F8F9FA; padding: 10px; border-radius: 6px; border: 1px solid #E9ECEF; }
          .table { width: 100%; border-collapse: collapse; margin-bottom: 16px; }
          .table th { background: #007AFF; color: #fff; padding: 8px; text-align: left; font-size: 12px; }
          .totals-table { width: 40%; margin-left: auto; border-collapse: collapse; }
          .totals-table td { padding: 6px; text-align: right; }
          .total-row { font-size: 15px; font-weight: bold; color: #007AFF; border-top: 2px solid #007AFF; }
          .footer { text-align: center; margin-top: 30px; font-size: 11px; color: #777; border-top: 1px dashed #ccc; padding-top: 10px; }
          .badge { display: inline-block; padding: 2px 6px; border-radius: 4px; font-size: 10px; font-weight: bold; background: #E5F1FF; color: #007AFF; }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="shop-title">${settings.shopName}</div>
          <div class="shop-sub">${settings.shopAddress}</div>
          <div class="shop-sub">GSTIN: ${settings.shopGstNumber} | Phone: ${settings.shopPhone}</div>
        </div>

        <div class="meta-section">
          <div class="meta-box">
            <strong>Bill To:</strong><br />
            Name: ${bill.customerName || 'Walk-in Customer'}<br />
            Phone: ${bill.customerPhone || 'N/A'}<br />
            Rx Attached: ${bill.prescriptionAttached ? 'Yes (Verified)' : 'No'}
          </div>
          <div class="meta-box" style="text-align: right;">
            <strong>Invoice #: ${bill.billNumber}</strong><br />
            Date: ${formatDate(bill.createdAt, 'dd MMM yyyy, hh:mm a')}<br />
            Payment Mode: <span class="badge">${bill.paymentMode.toUpperCase()}</span>
          </div>
        </div>

        <table class="table">
          <thead>
            <tr>
              <th style="width: 5%;">#</th>
              <th style="width: 35%;">Item & Batch</th>
              <th style="text-align: center; width: 10%;">Unit</th>
              <th style="text-align: center; width: 10%;">Qty</th>
              <th style="text-align: right; width: 15%;">Price</th>
              <th style="text-align: center; width: 10%;">GST</th>
              <th style="text-align: right; width: 15%;">Total</th>
            </tr>
          </thead>
          <tbody>
            ${rows}
          </tbody>
        </table>

        <table class="totals-table">
          <tr>
            <td>Subtotal:</td>
            <td>${formatCurrency(bill.subtotal, symbol)}</td>
          </tr>
          ${
            bill.discountTotal > 0
              ? `<tr><td>Discount:</td><td>-${formatCurrency(bill.discountTotal, symbol)}</td></tr>`
              : ''
          }
          <tr>
            <td>GST Amount:</td>
            <td>${formatCurrency(bill.gstAmount, symbol)}</td>
          </tr>
          <tr class="total-row">
            <td>Grand Total:</td>
            <td>${formatCurrency(bill.total, symbol)}</td>
          </tr>
        </table>

        <div class="footer">
          Thank you for trusting ${settings.shopName}! Get well soon.<br />
          This is a computer-generated tax invoice.
        </div>
      </body>
    </html>
  `;
};
