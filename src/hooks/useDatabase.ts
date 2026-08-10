import { useState, useEffect } from 'react';
import { db, DatabaseState } from '../data/database/db';
import { medicineRepo } from '../data/repositories/medicineRepo';
import { salesRepo } from '../data/repositories/salesRepo';
import { useTheme } from '../theme/ThemeContext';

export { useTheme };

export function useDatabaseState(): DatabaseState {
  const [state, setState] = useState<DatabaseState>(db.getState());

  useEffect(() => {
    // Initial load
    db.init().then(() => {
      setState(db.getState());
    });

    // Subscribe to DB updates
    const unsubscribe = db.subscribe(() => {
      setState({ ...db.getState() });
    });

    return unsubscribe;
  }, []);

  return state;
}

export function useDashboardData() {
  const state = useDatabaseState();

  const todaySummary = salesRepo.getTodaySalesSummary();
  const lowStockItems = medicineRepo.getLowStockSummary();
  const expiringItems = medicineRepo.getExpiringSoonSummary();
  const recentSales = salesRepo.getAllSales().slice(0, 5);

  return {
    todaySalesTotal: todaySummary.revenue,
    todayBillCount: todaySummary.count,
    lowStockCount: lowStockItems.length,
    expiringSoonCount: expiringItems.length,
    lowStockItems,
    expiringItems,
    recentSales,
    currencySymbol: state.settings.currencySymbol,
  };
}
