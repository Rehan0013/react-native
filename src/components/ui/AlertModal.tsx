import React from 'react';
import { Modal, View, Text, StyleSheet, Pressable } from 'react-native';
import { useTheme } from '../../hooks/useDatabase';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { Button } from './Button';
import { CheckCircle2, AlertTriangle, AlertCircle, Info } from 'lucide-react-native';

export type AlertType = 'info' | 'success' | 'warning' | 'danger';

export interface AlertButton {
  text: string;
  style?: 'default' | 'cancel' | 'destructive';
  onPress?: () => void;
}

export interface AlertModalProps {
  visible: boolean;
  title: string;
  message?: string;
  type?: AlertType;
  buttons?: AlertButton[];
  onClose: () => void;
}

export const AlertModal: React.FC<AlertModalProps> = ({
  visible,
  title,
  message,
  type = 'info',
  buttons = [{ text: 'OK', style: 'default' }],
  onClose,
}) => {
  const { theme } = useTheme();

  if (!visible) return null;

  const renderIcon = () => {
    switch (type) {
      case 'success':
        return (
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(52, 199, 89, 0.15)' }]}>
            <CheckCircle2 size={32} color="#34C759" />
          </View>
        );
      case 'danger':
        return (
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(255, 59, 48, 0.15)' }]}>
            <AlertTriangle size={32} color="#FF3B30" />
          </View>
        );
      case 'warning':
        return (
          <View style={[styles.iconWrapper, { backgroundColor: 'rgba(255, 149, 0, 0.15)' }]}>
            <AlertCircle size={32} color="#FF9500" />
          </View>
        );
      case 'info':
      default:
        return (
          <View style={[styles.iconWrapper, { backgroundColor: theme.primary + '20' }]}>
            <Info size={32} color={theme.primary} />
          </View>
        );
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View style={[styles.card, { backgroundColor: theme.cardBackground, borderColor: theme.border }]}>
          {renderIcon()}

          <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
          {!!message && <Text style={[styles.message, { color: theme.textSecondary }]}>{message}</Text>}

          <View style={styles.buttonRow}>
            {buttons.map((btn, index) => {
              const isDestructive = btn.style === 'destructive';
              const isCancel = btn.style === 'cancel';

              return (
                <Button
                  key={index}
                  title={btn.text}
                  variant={isDestructive ? 'danger' : isCancel ? 'outline' : 'primary'}
                  size="md"
                  onPress={() => {
                    onClose();
                    if (btn.onPress) {
                      btn.onPress();
                    }
                  }}
                  style={styles.flex1}
                />
              );
            })}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    borderRadius: Radii.lg,
    padding: Spacing.xl,
    alignItems: 'center',
    borderWidth: StyleSheet.hairlineWidth,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 24,
  },
  iconWrapper: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  title: {
    ...Typography.title3,
    textAlign: 'center',
    marginBottom: Spacing.xs,
  },
  message: {
    ...Typography.subhead,
    textAlign: 'center',
    marginBottom: Spacing.lg,
    lineHeight: 20,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    width: '100%',
    marginTop: Spacing.xs,
  },
  flex1: {
    flex: 1,
  },
});
