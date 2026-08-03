export type Priority = 'high' | 'medium' | 'low';

export type Category = 'Work' | 'Personal' | 'Urgent' | 'Ideas' | 'Finance';

export type FilterType = 'all' | 'active' | 'completed' | 'starred';

export interface Todo {
  id: string;
  title: string;
  description?: string;
  category: Category;
  priority: Priority;
  isCompleted: boolean;
  isStarred: boolean;
  createdAt: number; // timestamp
  completedAt?: number; // timestamp
  dueDate?: string; // e.g. "Today", "Tomorrow", "Aug 15"
}

export interface TodoStats {
  total: number;
  completed: number;
  active: number;
  starred: number;
  completionRate: number; // percentage 0-100
  highPriorityCount: number;
  streakDays: number;
}
