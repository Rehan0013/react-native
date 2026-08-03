import React, { useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { Todo } from '../../types/todo';
import { ThemeTokens } from '../../theme/colors';
import { CustomCheckbox } from '../common/CustomCheckbox';
import { PriorityBadge } from '../common/PriorityBadge';
import { CATEGORY_ICONS } from '../../constants/categories';

interface TodoItemProps {
  theme: ThemeTokens;
  todo: Todo;
  onToggle: (id: string) => void;
  onStarToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onPressItem?: (todo: Todo) => void;
}

export const TodoItem: React.FC<TodoItemProps> = ({
  theme,
  todo,
  onToggle,
  onStarToggle,
  onDelete,
  onPressItem,
}) => {
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(15)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.spring(translateYAnim, {
        toValue: 0,
        friction: 7,
        tension: 80,
        useNativeDriver: true,
      }),
    ]).start();
  }, [opacityAnim, translateYAnim]);

  const handleDelete = () => {
    Animated.timing(opacityAnim, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    }).start(() => onDelete(todo.id));
  };

  const getPriorityStripeColor = () => {
    switch (todo.priority) {
      case 'high':
        return theme.priorityHigh;
      case 'medium':
        return theme.priorityMedium;
      case 'low':
        return theme.priorityLow;
    }
  };

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        {
          opacity: opacityAnim,
          transform: [{ translateY: translateYAnim }],
          backgroundColor: theme.surface,
          borderColor: todo.isCompleted ? theme.border : theme.borderStrong,
        },
      ]}
    >
      {/* 4px vertical Priority Accent Stripe on Extreme Left */}
      <View
        style={[
          styles.priorityStripe,
          { backgroundColor: getPriorityStripeColor() },
        ]}
      />

      <View style={styles.cardContent}>
        {/* Top Header Row */}
        <View style={styles.rowMain}>
          <CustomCheckbox
            theme={theme}
            checked={todo.isCompleted}
            onPress={() => onToggle(todo.id)}
          />

          <TouchableOpacity
            style={styles.textContainer}
            activeOpacity={0.8}
            onPress={() => onPressItem && onPressItem(todo)}
          >
            <Text
              style={[
                styles.title,
                {
                  color: todo.isCompleted ? theme.textMuted : theme.textPrimary,
                  textDecorationLine: todo.isCompleted ? 'line-through' : 'none',
                },
              ]}
              numberOfLines={2}
            >
              {todo.title}
            </Text>

            {todo.description ? (
              <Text
                style={[
                  styles.description,
                  { color: todo.isCompleted ? theme.textMuted : theme.textSecondary },
                ]}
                numberOfLines={2}
              >
                {todo.description}
              </Text>
            ) : null}
          </TouchableOpacity>

          {/* Star Toggle */}
          <TouchableOpacity
            onPress={() => onStarToggle(todo.id)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.starBtn}
          >
            <Text style={styles.starIcon}>{todo.isStarred ? '⭐' : '☆'}</Text>
          </TouchableOpacity>

          {/* Delete Action */}
          <TouchableOpacity
            onPress={handleDelete}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            style={styles.deleteBtn}
          >
            <Text style={[styles.deleteIcon, { color: theme.textMuted }]}>🗑️</Text>
          </TouchableOpacity>
        </View>

        {/* Footer Meta Row */}
        <View style={styles.metaRow}>
          <View style={styles.metaLeft}>
            <PriorityBadge theme={theme} priority={todo.priority} compact />
            
            <View style={[styles.categoryBadge, { backgroundColor: theme.surfaceSubtle }]}>
              <Text style={styles.categoryIcon}>{CATEGORY_ICONS[todo.category]}</Text>
              <Text style={[styles.categoryText, { color: theme.textSecondary }]}>
                {todo.category}
              </Text>
            </View>
          </View>

          {todo.dueDate && (
            <View style={styles.dueDateBadge}>
              <Text style={[styles.dueDateText, { color: theme.textMuted }]}>
                🗓️ {todo.dueDate}
              </Text>
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 12,
    borderRadius: 8, // Executive soft rounded card
    borderWidth: 1,
    overflow: 'hidden',
  },
  priorityStripe: {
    width: 4, // 4px vertical indicator
  },
  cardContent: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  rowMain: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },
  title: {
    fontSize: 15,
    fontWeight: '600',
    lineHeight: 20,
  },
  description: {
    fontSize: 13,
    fontWeight: '400',
    marginTop: 4,
    lineHeight: 18,
  },
  starBtn: {
    padding: 2,
    marginLeft: 4,
  },
  starIcon: {
    fontSize: 16,
  },
  deleteBtn: {
    padding: 2,
    marginLeft: 8,
  },
  deleteIcon: {
    fontSize: 14,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(150, 150, 150, 0.15)',
  },
  metaLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  categoryIcon: {
    fontSize: 11,
    marginRight: 4,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
  },
  dueDateBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dueDateText: {
    fontSize: 11,
    fontWeight: '500',
  },
});
