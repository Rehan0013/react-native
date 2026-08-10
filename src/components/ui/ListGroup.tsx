import React from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle } from 'react-native';
import { useTheme } from '../../hooks/useDatabase';
import { Radii, Typography, Spacing } from '../../theme/tokens';
import { ChevronRight } from 'lucide-react-native';

interface ListGroupProps {
  header?: string;
  footer?: string;
  children: React.ReactNode;
  style?: ViewStyle;
}

export const ListGroup: React.FC<ListGroupProps> = ({ header, footer, children, style }) => {
  const { theme } = useTheme();

  return (
    <View style={[styles.container, style]}>
      {header && <Text style={[styles.headerText, { color: theme.textSecondary }]}>{header}</Text>}
      <View style={[styles.cardGroup, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
        {React.Children.map(children, (child, index) => {
          if (!React.isValidElement(child)) return null;
          const isLast = index === React.Children.count(children) - 1;
          return React.cloneElement(child, {
            // @ts-ignore
            showDivider: !isLast,
          });
        })}
      </View>
      {footer && <Text style={[styles.footerText, { color: theme.textTertiary }]}>{footer}</Text>}
    </View>
  );
};

interface ListRowProps {
  label: string;
  value?: string | number;
  subLabel?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onPress?: () => void;
  showDivider?: boolean;
  destructive?: boolean;
  accessoryRight?: React.ReactNode;
}

export const ListRow: React.FC<ListRowProps> = ({
  label,
  value,
  subLabel,
  leftIcon,
  rightIcon,
  onPress,
  showDivider = true,
  destructive = false,
  accessoryRight,
}) => {
  const { theme } = useTheme();

  const textColor = destructive ? theme.danger : theme.textPrimary;

  const content = (
    <View style={[styles.rowContainer]}>
      {leftIcon && <View style={styles.leftIconContainer}>{leftIcon}</View>}
      <View style={styles.labelContainer}>
        <Text style={[styles.label, { color: textColor }]}>{label}</Text>
        {subLabel && <Text style={[styles.subLabel, { color: theme.textSecondary }]}>{subLabel}</Text>}
      </View>

      <View style={styles.rightContainer}>
        {value !== undefined && <Text style={[styles.valueText, { color: theme.textSecondary }]}>{value}</Text>}
        {accessoryRight}
        {onPress && !accessoryRight && (
          <View style={styles.chevron}>
            {rightIcon || <ChevronRight size={18} color={theme.textTertiary} />}
          </View>
        )}
      </View>
    </View>
  );

  return (
    <View style={styles.rowWrapper}>
      {onPress ? (
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [
            styles.pressableRow,
            pressed && { backgroundColor: theme.inputBackground },
          ]}
        >
          {content}
        </Pressable>
      ) : (
        content
      )}
      {showDivider && <View style={[styles.divider, { backgroundColor: theme.divider }]} />}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: Spacing.md,
  },
  headerText: {
    ...Typography.footnote,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: Spacing.xs,
    marginHorizontal: Spacing.lg,
  },
  footerText: {
    ...Typography.footnote,
    marginTop: Spacing.xs,
    marginHorizontal: Spacing.lg,
  },
  cardGroup: {
    borderRadius: Radii.md,
    overflow: 'hidden',
  },
  rowWrapper: {
    width: '100%',
  },
  pressableRow: {
    width: '100%',
  },
  rowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    minHeight: 46,
  },
  leftIconContainer: {
    marginRight: Spacing.md,
  },
  labelContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  label: {
    ...Typography.body,
  },
  subLabel: {
    ...Typography.footnote,
    marginTop: 2,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  valueText: {
    ...Typography.body,
    marginRight: Spacing.xs,
  },
  chevron: {
    marginLeft: Spacing.xs,
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    marginLeft: Spacing.lg,
  },
});
