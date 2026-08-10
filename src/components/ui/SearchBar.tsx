import React from 'react';
import { View, TextInput, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '../../hooks/useDatabase';
import { Radii, Typography, Spacing } from '../../theme/tokens';
import { Search, X } from 'lucide-react-native';

interface SearchBarProps {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  onClear?: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChangeText,
  placeholder = 'Search medicines, generic name, barcode...',
  onClear,
}) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.inputBackground }]}>
      <Search size={18} color={theme.textTertiary} style={styles.icon} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textTertiary}
        style={[styles.input, { color: theme.textPrimary }]}
        autoCapitalize="none"
        autoCorrect={false}
      />
      {value.length > 0 && (
        <Pressable
          onPress={() => {
            onChangeText('');
            if (onClear) onClear();
          }}
          hitSlop={8}
          style={styles.clearBtn}
        >
          <X size={16} color={theme.textTertiary} />
        </Pressable>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.sm + 2,
    height: 40,
    marginVertical: Spacing.xs,
  },
  icon: {
    marginRight: Spacing.xs + 2,
  },
  input: {
    flex: 1,
    ...Typography.body,
    paddingVertical: 0,
  },
  clearBtn: {
    padding: 2,
  },
});
