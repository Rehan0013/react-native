import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Animated,
  Dimensions,
} from 'react-native';
import { Category, Priority } from '../../types/todo';
import { CATEGORIES, CATEGORY_ICONS } from '../../constants/categories';
import { PRIORITIES } from '../../constants/priorities';
import { ThemeTokens } from '../../theme/colors';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AddTodoModalProps {
  theme: ThemeTokens;
  visible: boolean;
  onClose: () => void;
  onAdd: (todo: {
    title: string;
    description?: string;
    category: Category;
    priority: Priority;
    dueDate?: string;
  }) => void;
}

export const AddTodoModal: React.FC<AddTodoModalProps> = ({
  theme,
  visible,
  onClose,
  onAdd,
}) => {
  const [isRendered, setIsRendered] = useState(visible);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<Category>('Work');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string>('Today');

  const backdropAnim = useRef(new Animated.Value(0)).current;
  const translateYAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
  const titleInputRef = useRef<TextInput>(null);

  useEffect(() => {
    if (visible) {
      setIsRendered(true);
      // Reset fields on open
      setTitle('');
      setDescription('');
      setCategory('Work');
      setPriority('medium');
      setDueDate('Today');

      // Animate in in-hierarchy overlay smoothly without native window flicker
      Animated.parallel([
        Animated.timing(backdropAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.spring(translateYAnim, {
          toValue: 0,
          friction: 8,
          tension: 65,
          useNativeDriver: true,
        }),
      ]).start(() => {
        // Focus title input smoothly after panel slide finishes
        titleInputRef.current?.focus();
      });
    } else {
      // Animate out
      Animated.parallel([
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.timing(translateYAnim, {
          toValue: SCREEN_HEIGHT,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setIsRendered(false);
      });
    }
  }, [visible, backdropAnim, translateYAnim]);

  if (!isRendered) return null;

  const handleSubmit = () => {
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      description: description.trim() || undefined,
      category,
      priority,
      dueDate,
    });
    onClose();
  };

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={visible ? 'auto' : 'none'}>
      {/* Smooth Fading Dark Backdrop */}
      <Animated.View
        style={[
          styles.backdrop,
          {
            opacity: backdropAnim,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.backdropTouchable}
          activeOpacity={1}
          onPress={onClose}
        />
      </Animated.View>

      {/* Keyboard Avoiding Container & Sliding Sheet */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlayFlex}
        pointerEvents="box-none"
      >
        <Animated.View
          style={[
            styles.modalSheet,
            {
              backgroundColor: theme.surface,
              borderColor: theme.border,
              transform: [{ translateY: translateYAnim }],
            },
          ]}
        >
          {/* Header handle */}
          <View style={styles.handleBar} />

          <View style={styles.header}>
            <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>
              New Executive Task
            </Text>
            <TouchableOpacity onPress={onClose} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <Text style={[styles.closeBtn, { color: theme.textMuted }]}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.formScroll}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Title Input */}
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
              TASK TITLE *
            </Text>
            <TextInput
              ref={titleInputRef}
              style={[
                styles.titleInput,
                {
                  color: theme.textPrimary,
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                },
              ]}
              placeholder="e.g. Prepare Q4 Board Strategy Slides"
              placeholderTextColor={theme.textMuted}
              value={title}
              onChangeText={setTitle}
            />

            {/* Description Input */}
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
              DESCRIPTION / NOTES
            </Text>
            <TextInput
              style={[
                styles.descInput,
                {
                  color: theme.textPrimary,
                  backgroundColor: theme.background,
                  borderColor: theme.border,
                },
              ]}
              placeholder="Add key context, deliverables, or checklist points..."
              placeholderTextColor={theme.textMuted}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={3}
            />

            {/* Priority Selection */}
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
              PRIORITY LEVEL
            </Text>
            <View style={styles.priorityRow}>
              {(['high', 'medium', 'low'] as Priority[]).map(p => {
                const info = PRIORITIES[p];
                const isSelected = priority === p;
                let activeColor = theme.priorityLow;
                if (p === 'high') activeColor = theme.priorityHigh;
                if (p === 'medium') activeColor = theme.priorityMedium;

                return (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.priorityOption,
                      {
                        backgroundColor: isSelected ? activeColor : theme.background,
                        borderColor: isSelected ? activeColor : theme.border,
                      },
                    ]}
                    onPress={() => setPriority(p)}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[
                        styles.priorityText,
                        {
                          color: isSelected ? '#FFFFFF' : theme.textSecondary,
                          fontWeight: isSelected ? '700' : '500',
                        },
                      ]}
                    >
                      {info.shortCode}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Category Selection */}
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
              CATEGORY
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.categoryScroll}
            >
              {CATEGORIES.map(cat => {
                const isSelected = category === cat;
                return (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.catChip,
                      {
                        backgroundColor: isSelected ? theme.primary : theme.background,
                        borderColor: isSelected ? theme.primary : theme.border,
                      },
                    ]}
                    onPress={() => setCategory(cat)}
                  >
                    <Text style={styles.catIcon}>{CATEGORY_ICONS[cat]}</Text>
                    <Text
                      style={[
                        styles.catLabel,
                        {
                          color: isSelected ? '#FFFFFF' : theme.textSecondary,
                          fontWeight: isSelected ? '700' : '500',
                        },
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Target Deadline */}
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
              DUE DATE
            </Text>
            <View style={styles.dateRow}>
              {['Today', 'Tomorrow', 'This Week', 'Next Week'].map(d => (
                <TouchableOpacity
                  key={d}
                  style={[
                    styles.dateChip,
                    {
                      backgroundColor: dueDate === d ? theme.primaryLight : theme.background,
                      borderColor: dueDate === d ? theme.primary : theme.border,
                    },
                  ]}
                  onPress={() => setDueDate(d)}
                >
                  <Text
                    style={[
                      styles.dateText,
                      {
                        color: dueDate === d ? theme.primary : theme.textSecondary,
                        fontWeight: dueDate === d ? '700' : '500',
                      },
                    ]}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* Submit Action */}
            <TouchableOpacity
              style={[
                styles.submitBtn,
                {
                  backgroundColor: title.trim() ? theme.primary : theme.borderStrong,
                },
              ]}
              onPress={handleSubmit}
              disabled={!title.trim()}
              activeOpacity={0.8}
            >
              <Text style={styles.submitBtnText}>Create Task</Text>
            </TouchableOpacity>
          </ScrollView>
        </Animated.View>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
  },
  backdropTouchable: {
    flex: 1,
  },
  overlayFlex: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  modalSheet: {
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 20,
    paddingBottom: 30,
    maxHeight: '85%',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 10,
  },
  handleBar: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginTop: 10,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  closeBtn: {
    fontSize: 18,
    fontWeight: '700',
    padding: 4,
  },
  formScroll: {
    marginBottom: 10,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginTop: 12,
    marginBottom: 6,
  },
  titleInput: {
    height: 46,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontSize: 15,
  },
  descInput: {
    minHeight: 70,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingTop: 10,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  priorityRow: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityOption: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
  },
  priorityText: {
    fontSize: 12,
  },
  categoryScroll: {
    flexDirection: 'row',
  },
  catChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    marginRight: 8,
  },
  catIcon: {
    fontSize: 12,
    marginRight: 6,
  },
  catLabel: {
    fontSize: 13,
  },
  dateRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  dateChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 6,
    borderWidth: 1,
  },
  dateText: {
    fontSize: 12,
  },
  submitBtn: {
    marginTop: 24,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  submitBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
