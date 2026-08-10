import React from 'react';
import { Modal, View, StyleSheet, Pressable, Text, ScrollView } from 'react-native';
import { useTheme } from '../../hooks/useDatabase';
import { Radii, Typography, Spacing } from '../../theme/tokens';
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
  const { theme } = useTheme();

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <Pressable style={styles.backdrop} onPress={onClose} />
        <View
          style={[
            styles.sheetContainer,
            { backgroundColor: theme.modalBackground, shadowColor: '#000' },
          ]}
        >
          {/* iOS Sheet Grabber Handle */}
          <View style={styles.grabberContainer}>
            <View style={[styles.grabber, { backgroundColor: theme.textTertiary }]} />
          </View>

          {title && (
            <View style={[styles.header, { borderBottomColor: theme.divider }]}>
              <Text style={[styles.title, { color: theme.textPrimary }]}>{title}</Text>
              <Pressable onPress={onClose} hitSlop={10} style={styles.closeBtn}>
                <X size={20} color={theme.textSecondary} />
              </Pressable>
            </View>
          )}

          <ScrollView style={styles.content} contentContainerStyle={styles.contentInner}>
            {children}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  backdrop: {
    ...StyleSheet.absoluteFill,
  },
  sheetContainer: {
    borderTopLeftRadius: Radii.lg,
    borderTopRightRadius: Radii.lg,
    maxHeight: '85%',
    minHeight: '40%',
    paddingBottom: Spacing.xl,
    elevation: 20,
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 10,
  },
  grabberContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  grabber: {
    width: 36,
    height: 5,
    borderRadius: 2.5,
    opacity: 0.4,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingBottom: Spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  title: {
    ...Typography.headline,
  },
  closeBtn: {
    padding: Spacing.xs,
  },
  content: {
    flex: 1,
  },
  contentInner: {
    padding: Spacing.lg,
  },
});
