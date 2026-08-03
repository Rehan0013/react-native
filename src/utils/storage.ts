import { Todo } from '../types/todo';

// Safe in-memory and local storage manager
const STORAGE_KEY = '@executive_todos_v1';
let inMemoryStore: Todo[] | null = null;

export const loadTodosFromStorage = async (): Promise<Todo[]> => {
  if (inMemoryStore !== null) {
    return inMemoryStore;
  }
  
  try {
    // Dynamic require so if @react-native-async-storage/async-storage is present it uses it, otherwise fallback
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    const json = await AsyncStorage.getItem(STORAGE_KEY);
    if (json) {
      inMemoryStore = JSON.parse(json);
      return inMemoryStore || [];
    }
  } catch (e) {
    // If async-storage is not installed or errors out, return standard sample initial todos
  }
  
  inMemoryStore = INITIAL_TODOS;
  return inMemoryStore;
};

export const saveTodosToStorage = async (todos: Todo[]): Promise<void> => {
  inMemoryStore = todos;
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const AsyncStorage = require('@react-native-async-storage/async-storage').default;
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (e) {
    // Fallback to in-memory store
  }
};

export const INITIAL_TODOS: Todo[] = [
  {
    id: '1',
    title: 'Q3 Executive Strategy & Roadmap Review',
    description: 'Finalize core deliverables, align team milestones, and prepare board presentation slides.',
    category: 'Work',
    priority: 'high',
    isCompleted: false,
    isStarred: true,
    createdAt: Date.now() - 86400000 * 2,
    dueDate: 'Today',
  },
  {
    id: '2',
    title: 'Quarterly Financial Audit & Budget Prep',
    description: 'Reconcile Q2 department expenses and set target allocation for Q4 product engineering.',
    category: 'Finance',
    priority: 'high',
    isCompleted: false,
    isStarred: false,
    createdAt: Date.now() - 86400000,
    dueDate: 'Tomorrow',
  },
  {
    id: '3',
    title: 'Brainstorm AI Assistant Integration Features',
    description: 'Explore natural language task parsing and automated priority tagging options.',
    category: 'Ideas',
    priority: 'medium',
    isCompleted: false,
    isStarred: true,
    createdAt: Date.now() - 3600000 * 4,
    dueDate: 'Aug 10',
  },
  {
    id: '4',
    title: 'Evening Jog & Recovery Protocol',
    description: '5km light run around Central Park followed by 15 mins mobility routine.',
    category: 'Personal',
    priority: 'low',
    isCompleted: true,
    isStarred: false,
    createdAt: Date.now() - 86400000 * 3,
    completedAt: Date.now() - 86400000,
    dueDate: 'Completed',
  },
  {
    id: '5',
    title: 'Review Client Proposal Draft (Enterprise tier)',
    description: 'Verify SLAs, custom security specs, and support response times.',
    category: 'Urgent',
    priority: 'high',
    isCompleted: true,
    isStarred: false,
    createdAt: Date.now() - 86400000 * 4,
    completedAt: Date.now() - 86400000 * 2,
    dueDate: 'Completed',
  },
];
