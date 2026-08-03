import React, { useState } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Text,
  StatusBar,
} from 'react-native';
import { ThemeTokens } from '../theme/colors';
import { Header } from '../components/common/Header';
import { SearchBar } from '../components/common/SearchBar';
import { CategoryChip } from '../components/common/CategoryChip';
import { TodoStatsCard } from '../components/todo/TodoStatsCard';
import { FilterTabs } from '../components/todo/FilterTabs';
import { TodoList } from '../components/todo/TodoList';
import { AddTodoModal } from '../components/todo/AddTodoModal';
import { Category } from '../types/todo';
import { CATEGORIES } from '../constants/categories';
import { useTodos } from '../hooks/useTodos';

interface HomeScreenProps {
  theme: ThemeTokens;
  isDark: boolean;
  onToggleTheme: () => void;
  onNavigateAnalytics?: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  theme,
  isDark,
  onToggleTheme,
  onNavigateAnalytics,
}) => {
  const {
    todos,
    allTodos,
    filter,
    setFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    stats,
    addTodo,
    toggleTodo,
    toggleStar,
    deleteTodo,
    clearCompleted,
  } = useTodos();

  const [isModalVisible, setIsModalVisible] = useState(false);

  // Category counts
  const getCategoryCount = (cat: Category | 'All') => {
    if (cat === 'All') return allTodos.length;
    return allTodos.filter(t => t.category === cat).length;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={theme.background}
      />

      {/* Top Header */}
      <Header
        theme={theme}
        isDark={isDark}
        onToggleTheme={onToggleTheme}
        activeCount={stats.active}
        highPriorityCount={stats.highPriorityCount}
      />

      {/* Search Bar */}
      <SearchBar
        theme={theme}
        value={searchQuery}
        onChangeText={setSearchQuery}
        onClear={() => setSearchQuery('')}
      />

      {/* Main List Container */}
      <View style={styles.contentFlex}>
        <TodoList
          theme={theme}
          todos={todos}
          onToggle={toggleTodo}
          onStarToggle={toggleStar}
          onDelete={deleteTodo}
          onOpenAddModal={() => setIsModalVisible(true)}
          searchQuery={searchQuery}
          onClearCompleted={clearCompleted}
          completedCount={stats.completed}
          ListHeaderComponent={
            <View>
              {/* Executive Stats Card */}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={onNavigateAnalytics}
              >
                <TodoStatsCard theme={theme} stats={stats} />
              </TouchableOpacity>

              {/* Horizontal Category Chips */}
              <View style={styles.categorySection}>
                <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
                  CATEGORIES
                </Text>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={styles.categoryScroll}
                >
                  <CategoryChip
                    theme={theme}
                    category="All"
                    selected={categoryFilter === 'All'}
                    onPress={() => setCategoryFilter('All')}
                    count={getCategoryCount('All')}
                  />
                  {CATEGORIES.map(cat => (
                    <CategoryChip
                      key={cat}
                      theme={theme}
                      category={cat}
                      selected={categoryFilter === cat}
                      onPress={() => setCategoryFilter(cat)}
                      count={getCategoryCount(cat)}
                    />
                  ))}
                </ScrollView>
              </View>

              {/* Filter Tabs */}
              <FilterTabs
                theme={theme}
                activeFilter={filter}
                onSelectFilter={setFilter}
                stats={stats}
              />
            </View>
          }
        />
      </View>

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity
        style={[
          styles.fab,
          {
            backgroundColor: theme.primary,
            shadowColor: theme.shadowColor,
          },
        ]}
        onPress={() => setIsModalVisible(true)}
        activeOpacity={0.85}
      >
        <Text style={styles.fabIcon}>+</Text>
      </TouchableOpacity>

      {/* Add Task Sheet Modal */}
      <AddTodoModal
        theme={theme}
        visible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onAdd={addTodo}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  contentFlex: {
    flex: 1,
  },
  categorySection: {
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  categoryScroll: {
    paddingHorizontal: 20,
    paddingBottom: 4,
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  fabIcon: {
    color: '#FFFFFF',
    fontSize: 32,
    fontWeight: '300',
    marginTop: -2,
  },
});
