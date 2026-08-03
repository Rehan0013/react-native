import { useState, useEffect, useMemo, useCallback } from 'react';
import { Todo, Category, Priority, FilterType, TodoStats } from '../types/todo';
import { loadTodosFromStorage, saveTodosToStorage, INITIAL_TODOS } from '../utils/storage';

export const useTodos = () => {
  const [todos, setTodos] = useState<Todo[]>(INITIAL_TODOS);
  const [filter, setFilter] = useState<FilterType>('all');
  const [categoryFilter, setCategoryFilter] = useState<Category | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load from storage on mount
  useEffect(() => {
    let isMounted = true;
    loadTodosFromStorage().then(loaded => {
      if (isMounted) {
        setTodos(loaded);
        setIsLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Save to storage whenever todos change
  const persistTodos = useCallback((updated: Todo[]) => {
    setTodos(updated);
    saveTodosToStorage(updated);
  }, []);

  // Actions
  const addTodo = useCallback(
    (newTodo: { title: string; description?: string; category: Category; priority: Priority; dueDate?: string }) => {
      const todoItem: Todo = {
        id: Date.now().toString(),
        title: newTodo.title.trim(),
        description: newTodo.description?.trim() || undefined,
        category: newTodo.category,
        priority: newTodo.priority,
        isCompleted: false,
        isStarred: false,
        createdAt: Date.now(),
        dueDate: newTodo.dueDate || 'Today',
      };
      persistTodos([todoItem, ...todos]);
    },
    [todos, persistTodos]
  );

  const toggleTodo = useCallback(
    (id: string) => {
      const updated = todos.map(t => {
        if (t.id === id) {
          const nextCompleted = !t.isCompleted;
          return {
            ...t,
            isCompleted: nextCompleted,
            completedAt: nextCompleted ? Date.now() : undefined,
          };
        }
        return t;
      });
      persistTodos(updated);
    },
    [todos, persistTodos]
  );

  const toggleStar = useCallback(
    (id: string) => {
      const updated = todos.map(t => (t.id === id ? { ...t, isStarred: !t.isStarred } : t));
      persistTodos(updated);
    },
    [todos, persistTodos]
  );

  const deleteTodo = useCallback(
    (id: string) => {
      const updated = todos.filter(t => t.id !== id);
      persistTodos(updated);
    },
    [todos, persistTodos]
  );

  const editTodo = useCallback(
    (id: string, updates: Partial<Todo>) => {
      const updated = todos.map(t => (t.id === id ? { ...t, ...updates } : t));
      persistTodos(updated);
    },
    [todos, persistTodos]
  );

  const clearCompleted = useCallback(() => {
    const updated = todos.filter(t => !t.isCompleted);
    persistTodos(updated);
  }, [todos, persistTodos]);

  // Filtered Todos Computation
  const filteredTodos = useMemo(() => {
    return todos.filter(todo => {
      // Search Query filter
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase();
        const matchesTitle = todo.title.toLowerCase().includes(query);
        const matchesDesc = todo.description?.toLowerCase().includes(query);
        const matchesCategory = todo.category.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc && !matchesCategory) {
          return false;
        }
      }

      // Status Filter
      if (filter === 'active' && todo.isCompleted) return false;
      if (filter === 'completed' && !todo.isCompleted) return false;
      if (filter === 'starred' && !todo.isStarred) return false;

      // Category Filter
      if (categoryFilter !== 'All' && todo.category !== categoryFilter) {
        return false;
      }

      return true;
    });
  }, [todos, filter, categoryFilter, searchQuery]);

  // Statistics Computation
  const stats: TodoStats = useMemo(() => {
    const total = todos.length;
    const completed = todos.filter(t => t.isCompleted).length;
    const active = total - completed;
    const starred = todos.filter(t => t.isStarred).length;
    const highPriorityCount = todos.filter(t => t.priority === 'high' && !t.isCompleted).length;
    const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;
    
    return {
      total,
      completed,
      active,
      starred,
      completionRate,
      highPriorityCount,
      streakDays: 4, // Executive streak indicator
    };
  }, [todos]);

  return {
    todos: filteredTodos,
    allTodos: todos,
    filter,
    setFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    isLoading,
    stats,
    addTodo,
    toggleTodo,
    toggleStar,
    deleteTodo,
    editTodo,
    clearCompleted,
  };
};
