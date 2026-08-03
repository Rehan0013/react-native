import React from 'react';
import { View, TextInput, StyleSheet, TouchableOpacity, Text } from 'react-native';
import { ThemeTokens } from '../../theme/colors';

interface SearchBarProps {
  theme: ThemeTokens;
  value: string;
  onChangeText: (text: string) => void;
  onClear: () => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  theme,
  value,
  onChangeText,
  onClear,
}) => {
  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.surface,
          borderColor: value ? theme.primary : theme.border,
        },
      ]}
    >
      <Text style={[styles.searchIcon, { color: theme.textMuted }]}>🔍</Text>
      <TextInput
        style={[styles.input, { color: theme.textPrimary }]}
        placeholder="Search tasks, categories, or keywords..."
        placeholderTextColor={theme.textMuted}
        value={value}
        onChangeText={onChangeText}
        returnKeyType="search"
        autoCapitalize="none"
      />
      {value.length > 0 && (
        <TouchableOpacity onPress={onClear} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
          <Text style={[styles.clearIcon, { color: theme.textMuted }]}>✕</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginVertical: 10,
    paddingHorizontal: 12,
    height: 44,
    borderRadius: 8,
    borderWidth: 1,
  },
  searchIcon: {
    fontSize: 14,
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 14,
    fontWeight: '400',
    paddingVertical: 0,
  },
  clearIcon: {
    fontSize: 14,
    fontWeight: '700',
    paddingLeft: 8,
  },
});
