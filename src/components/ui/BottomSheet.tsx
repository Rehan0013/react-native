import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  Pressable,
  Text,
  ScrollView,
  Animated,
  Easing,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../theme/ThemeContext';
import { Radii, Typography, Spacing } from '../../theme/tokens';
import { GlassSurface } from './GlassSurface';
import { X } from 'lucide-react-native';

interface BottomSheetProps {
  visible: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
}

export const BottomSheet: React.FC<BottomSheetProps> = ({
  visible,
  onClose,
  title,
  children,
}) => {
  const { theme, reduceMotion } = useTheme();
  const insets = useSafeAreaInsets();
  const slideAnim = useRef(new Animated.Value(40)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      if (reduceMotion) {
        slideAnim.setValue(0);
        opacityAnim.setValue(1);
      } else {
        slideAnim.setValue(44);
        opacityAnim.setValue(0);
        Animated.parallel([
          Animated.timing(opacityAnim, {
            toValue: 1,
            duration: 180,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
          Animated.spring(slideAnim, {
            toValue: 0,
            damping: 26,
            stiffness: 280,
            mass: 0.9,
            useNativeDriver: true,
          }),
        ]).start();
      }
    }
  }, [visible, reduceMotion, slideAnim, opacityAnim]);

  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <Animated.View style={[styles.overlay, { backgroundColor: theme.glassScrim, opacity: opacityAnim }]}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <Animated.View style={[styles.sheetWrapper, { transform: [{ translateY: slideAnim }] }]}>
          <GlassSurface variant="prominent" radius={Radii.xl} style={styles.sheetContainer}>
            <View style={styles.grabberContainer}>
              <View style={[styles.grabber, { backgroundColor: theme.textTertiary }]} />
            </View>

            {title && (
              <View style={[styles.header, { borderBottomColor: theme.divider }]}>
                <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
                <Pressable
                  onPress={onClose}
                  hitSlop={10}
                  style={({ pressed }) => [
                    styles.closeBtn,
                    { backgroundColor: theme.surfaceSubtle, opacity: pressed ? 0.7 : 1 },
                  ]}
                >
                  <X size={18} color={theme.textSecondary} />
                </Pressable>
              </View>
            )}

            <ScrollView
              style={styles.content}
              contentContainerStyle={[styles.contentInner, { paddingBottom: insets.bottom + Spacing.xl }]}
              showsVerticalScrollIndicator={false}
            >
              {children}
            </ScrollView>
          </GlassSurface>
        </Animated.View>
      </Animated.View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetWrapper: {
    maxHeight: '86%',
    width: '100%',
  },
  sheetContainer: {
    borderBottomLeftRadius: 0,
    borderBottomRightRadius: 0,
    minHeight: 260,
  },
  grabberContainer: {
    alignItems: 'center',
    paddingTop: Spacing.sm + 2,
    paddingBottom: Spacing.xs,
  },
  grabber: {
    width: 36,
    height: 4,
    borderRadius: 2,
    opacity: 0.4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.md,
    paddingTop: Spacing.xs,
    borderBottomWidth: 1,
  },
  title: {
    ...Typography.headline,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    maxHeight: 540,
  },
  contentInner: {
    padding: Spacing.lg,
  },
});
