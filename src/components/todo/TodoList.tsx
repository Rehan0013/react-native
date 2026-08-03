import React from 'react';
import {
  FlatList,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ListRenderItemInfo,
} from 'react-native';
import { Todo } from '../../types/todo';
import { ThemeTokens } from '../../theme/colors';
import { TodoItem } from './TodoItem';

interface TodoListProps {
  theme: ThemeTokens;
  todos: Todo[];
  onToggle: (id: string) => void;
  onStarToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onOpenAddModal: () => void;
  searchQuery?: string;
  onClearCompleted?: () => void;
  completedCount?: number;
  ListHeaderComponent?: React.ReactElement | null;
}

export const TodoList: React.FC<TodoListProps> = ({
  theme,
  todos,
  onToggle,
  onStarToggle,
  onDelete,
  onOpenAddModal,
  searchQuery,
  onClearCompleted,
  completedCount = 0,
  ListHeaderComponent,
}) => {
  const renderItem = ({ item }: ListRenderItemInfo<Todo>) => (
    <TodoItem
      theme={theme}
      todo={item}
      onToggle={onToggle}
      onStarToggle={onStarToggle}
      onDelete={onDelete}
    />
  );

  const renderEmptyState = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📋</Text>
      <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>
        {searchQuery ? 'No Matching Tasks Found' : 'No Tasks Pending'}
      </Text>
      <Text style={[styles.emptySubtitle, { color: theme.textSecondary }]}>
        {searchQuery
          ? `No tasks match your search "${searchQuery}"`
          : 'All clear! Add a new task to get started.'}
      </Text>

      {!searchQuery && (
        <TouchableOpacity
          style={[styles.addBtn, { backgroundColor: theme.primary }]}
          onPress={onOpenAddModal}
          activeOpacity={0.8}
        >
          <Text style={styles.addBtnText}>+ Create Executive Task</Text>
        </TouchableOpacity>
      )}
    </View>
  );

  const renderFooter = () => {
    if (completedCount === 0 || !onClearCompleted) return <View style={styles.footerSpacing} />;

    return (
      <View style={styles.footerContainer}>
        <TouchableOpacity
          style={[styles.clearBtn, { borderColor: theme.border }]}
          onPress={onClearCompleted}
        >
          <Text style={[styles.clearBtnText, { color: theme.textMuted }]}>
            Clear {completedCount} Completed Task{completedCount > 1 ? 's' : ''}
          </Text>
        </TouchableOpacity>
        <View style={styles.footerSpacing} />
      </View>
    );
  };

  return (
    <FlatList
      data={todos}
      keyExtractor={item => item.id}
      renderItem={renderItem}
      ListHeaderComponent={ListHeaderComponent}
      ListEmptyComponent={renderEmptyState}
      ListFooterComponent={renderFooter}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingBottom: 90, // Spacing for floating FAB
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 30,
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    textAlign: 'center',
  },
  emptySubtitle: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 18,
  },
  addBtn: {
    marginTop: 20,
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
  },
  addBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  footerContainer: {
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 20,
  },
  clearBtn: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
  },
  clearBtnText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footerSpacing: {
    height: 40,
  },
});
