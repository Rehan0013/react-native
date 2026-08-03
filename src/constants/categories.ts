import { Category } from '../types/todo';

export const CATEGORIES: Category[] = ['Work', 'Personal', 'Urgent', 'Ideas', 'Finance'];

export const CATEGORY_ICONS: Record<Category, string> = {
  Work: '💼',
  Personal: '👤',
  Urgent: '⚡',
  Ideas: '💡',
  Finance: '📊',
};
