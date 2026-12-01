import React from 'react';
import { View, Text, StyleSheet, Pressable, ViewStyle, StyleProp } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Radii, Typography, Spacing } from '../../theme/tokens';
import { GlassSurface } from './GlassSurface';
import { ChevronRight } from 'lucide-react-native';

interface ListGroupProps {
  header?: string;
  footer?: string;
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const ListGroup: React.FC<ListGroupProps> = ({ header, footer, children, style }) => {
  const { theme } = useTheme();
  const validChildren = React.Children.toArray(children).filter(React.isValidElement);

  return (
    <View style={[styles.container, style]}>
      {header && <Text style={[styles.headerText, { color: theme.textSecondary }]}>{header}</Text>}
      <GlassSurface variant="regular" radius={Radii.md}>
        {validChildren.map((child, index) => {
          const isLast = index === validChildren.length - 1;
          return React.cloneElement(child as React.ReactElement<any>, {
            showDivider: !isLast,
          });
        })}
      </GlassSurface>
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
    <View style={styles.rowContainer}>
      {leftIcon && <View style={styles.leftIconSlot}>{leftIcon}</View>}
      <View style={styles.labelContainer}>
        <Text style={[styles.label, { color: textColor }]} numberOfLines={2}>
          {label}
        </Text>
        {subLabel && (
          <Text style={[styles.subLabel, { color: theme.textSecondary }]} numberOfLines={2}>
            {subLabel}
          </Text>
        )}
      </View>

      <View style={styles.rightContainer}>
        {value !== undefined && (
          <Text style={[styles.valueText, { color: theme.textPrimary }]} numberOfLines={1}>
            {value}
          </Text>
        )}
        {accessoryRight}
        {onPress && !accessoryRight && (
          <View style={styles.chevron}>
            {rightIcon || <ChevronRight size={17} color={theme.textTertiary} />}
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
            pressed && { backgroundColor: theme.surfaceSubtle },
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
    marginVertical: Spacing.sm + 2,
  },
  headerText: {
    ...Typography.footnote,
    fontWeight: '600',
    marginBottom: Spacing.sm,
    marginHorizontal: 2,
  },
  footerText: {
    ...Typography.caption1,
    marginTop: Spacing.xs + 2,
    marginHorizontal: 2,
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
    minHeight: 50,
  },
  leftIconSlot: {
    width: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  labelContainer: {
    flex: 1,
    justifyContent: 'center',
    marginRight: Spacing.sm,
  },
  label: {
    ...Typography.callout,
    fontWeight: '500',
  },
  subLabel: {
    ...Typography.footnote,
    marginTop: 2,
  },
  rightContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.xs,
  },
  valueText: {
    ...Typography.subhead,
    fontWeight: '600',
    ...Typography.tabular,
  },
  chevron: {
    marginLeft: 2,
  },
  divider: {
    height: 1,
    marginLeft: Spacing.lg,
  },
});
