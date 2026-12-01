import React from 'react';
import { View, Text, TextInput, StyleSheet, TextInputProps } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Spacing, Typography } from '../../theme/tokens';

interface FormFieldRowProps extends TextInputProps {
  label: string;
  showDivider?: boolean;
  required?: boolean;
}

export const FormFieldRow: React.FC<FormFieldRowProps> = ({
  label,
  showDivider = true,
  required = false,
  style,
  ...inputProps
}) => {
  const { theme } = useTheme();

  return (
    <View>
      <View style={styles.fieldRow}>
        <Text style={[styles.fieldLabel, { color: theme.textSecondary }]}>
          {label}
          {required ? ' *' : ''}
        </Text>
        <TextInput
          placeholderTextColor={theme.textTertiary}
          selectionColor={theme.primary}
          style={[styles.input, { color: theme.textPrimary }, style]}
          {...inputProps}
        />
      </View>
      {showDivider && <View style={[styles.divider, { backgroundColor: theme.divider }]} />}
    </View>
  );
};

const styles = StyleSheet.create({
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    minHeight: 48,
    gap: Spacing.md,
  },
  fieldLabel: {
    ...Typography.subhead,
    fontWeight: '500',
    width: 136,
  },
  input: {
    flex: 1,
    ...Typography.body,
    paddingVertical: 2,
    textAlign: 'right',
  },
  divider: {
    height: 1,
    marginLeft: Spacing.lg,
  },
});
