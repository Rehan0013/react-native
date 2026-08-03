import { Priority } from '../types/todo';

export interface PriorityInfo {
  label: string;
  key: Priority;
  shortCode: string;
  order: number;
}

export const PRIORITIES: Record<Priority, PriorityInfo> = {
  high: {
    label: 'High Priority',
    key: 'high',
    shortCode: 'HIGH',
    order: 1,
  },
  medium: {
    label: 'Medium Priority',
    key: 'medium',
    shortCode: 'MED',
    order: 2,
  },
  low: {
    label: 'Low Priority',
    key: 'low',
    shortCode: 'LOW',
    order: 3,
  },
};
