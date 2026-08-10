import { format, parseISO, differenceInDays } from 'date-fns';

export const formatCurrency = (amount: number, symbol: string = '₹'): string => {
  if (isNaN(amount) || amount === undefined || amount === null) return `${symbol}0.00`;
  return `${symbol}${amount.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

export const formatDate = (dateStr: string, formatPattern: string = 'dd MMM yyyy'): string => {
  if (!dateStr) return '';
  try {
    const parsed = parseISO(dateStr);
    return format(parsed, formatPattern);
  } catch (err) {
    return dateStr;
  }
};

export const getDaysRemaining = (expiryDateStr: string): number => {
  if (!expiryDateStr) return 999;
  try {
    const expDate = parseISO(expiryDateStr);
    const today = new Date();
    return differenceInDays(expDate, today);
  } catch (err) {
    return 999;
  }
};

export const formatHSN = (hsn: string): string => {
  return hsn ? `HSN: ${hsn}` : '';
};
