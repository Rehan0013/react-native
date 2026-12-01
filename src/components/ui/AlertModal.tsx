import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, StyleSheet, Pressable, Animated, Easing } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { GlassSurface } from './GlassSurface';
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
  const { theme, reduceMotion } = useTheme();
  const scaleAnim = useRef(new Animated.Value(0.95)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      if (reduceMotion) {
        scaleAnim.setValue(1);
        opacityAnim.setValue(1);
      } else {
        scaleAnim.setValue(0.95);
        opacityAnim.setValue(0);
        Animated.parallel([
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 160,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            damping: 24,
            stiffness: 300,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }
  }, [visible, reduceMotion, scaleAnim, opacityAnim]);

  if (!visible) return null;

  const renderIcon = () => {
    switch (type) {
      case 'success':
        return <CheckCircle2 size={28} color={theme.success} />;
      case 'danger':
        return <AlertTriangle size={28} color={theme.danger} />;
      case 'warning':
        return <AlertCircle size={28} color={theme.warning} />;
      case 'info':
      default:
        return <Info size={28} color={theme.primary} />;
    }
  };

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.overlay, { backgroundColor: theme.glassScrim, opacity: opacityAnim }]}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View style={[styles.cardWrap, { transform: [{ scale: scaleAnim }] }]}>
          <GlassSurface variant="prominent" radius={Radii.xl} contentStyle={styles.card}>
            <View style={styles.iconSlot}>{renderIcon()}</View>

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
                    variant={isDestructive ? 'danger' : isCancel ? 'secondary' : 'primary'}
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
          </GlassSurface>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  cardWrap: {
    width: '100%',
    maxWidth: 344,
  },
  card: {
    padding: Spacing.xl,
    alignItems: 'center',
  },
  iconSlot: {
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
