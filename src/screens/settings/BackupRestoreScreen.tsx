import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, Share } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { exportDatabaseJSON, importDatabaseJSON } from '../../data/database/backup';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { ListGroup } from '../../components/ui/ListGroup';
import { Button } from '../../components/ui/Button';
import { Download, Upload } from 'lucide-react-native';

export const BackupRestoreScreen = () => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  const { showConfirm, showSuccess, showError, showWarning } = useAlert();

  const [exportJson, setExportJson] = useState('');
  const [importJsonText, setImportJsonText] = useState('');

  const handleGenerateBackup = () => {
    const json = exportDatabaseJSON();
    setExportJson(json);
    showSuccess('Backup Generated', 'JSON snapshot generated. You can share or copy this data backup.');
  };

  const handleShareBackup = async () => {
    const json = exportJson || exportDatabaseJSON();
    try {
      await Share.share({
        title: 'Medmity Database Backup',
        message: json,
      });
    } catch (err: any) {
      showError('Share Error', err?.message || 'Failed to share backup');
    }
  };

  const handleRestoreBackup = async () => {
    if (!importJsonText.trim()) {
      showWarning('Empty Input', 'Please paste valid backup JSON text into the restore field.');
      return;
    }

    showConfirm({
      title: 'Confirm Restore',
      message: 'Restoring from JSON backup will overwrite current local database state. Continue?',
      confirmText: 'Restore Now',
      type: 'danger',
      onConfirm: async () => {
        try {
          await importDatabaseJSON(importJsonText.trim());
          showSuccess('Success', 'Database restored successfully from JSON backup!');
          setImportJsonText('');
        } catch (err: any) {
          showError('Restore Failed', err?.message || 'Invalid or corrupted backup JSON');
        }
      },
    });
  };

  return (
    <GlassBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.padding,
          { paddingBottom: insets.bottom + Layout.tabBarClearance },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Medmity stores all medicines, batches, sales, and ledger entries locally. Export a JSON snapshot to save off-device or migrate data.
        </Text>

        <ListGroup header="Export Database Backup">
          <View style={styles.cardInner}>
            <Button
              title="Generate JSON Backup"
              leftIcon={<Download size={18} color="#FFFFFF" />}
              onPress={handleGenerateBackup}
            />

            {exportJson.length > 0 && (
              <View style={styles.exportArea}>
                <TextInput
                  value={exportJson}
                  multiline
                  editable={false}
                  style={[
                    styles.jsonBox,
                    {
                      backgroundColor: theme.inputBackground,
                      color: theme.textPrimary,
                      borderColor: theme.divider,
                    },
                  ]}
                />
                <Button
                  title="Share Backup Text"
                  variant="glass"
                  leftIcon={<Upload size={18} color={theme.primary} />}
                  onPress={handleShareBackup}
                  style={styles.shareBtn}
                />
              </View>
            )}
          </View>
        </ListGroup>

        <ListGroup header="Import / Restore From Backup">
          <View style={styles.cardInner}>
            <Text style={[styles.inputLabel, { color: theme.textSecondary }]}>
              Paste JSON backup text below to restore database:
            </Text>
            <TextInput
              value={importJsonText}
              onChangeText={setImportJsonText}
              placeholder="Paste JSON payload here..."
              placeholderTextColor={theme.textTertiary}
              multiline
              numberOfLines={6}
              style={[
                styles.jsonInput,
                {
                  backgroundColor: theme.inputBackground,
                  color: theme.textPrimary,
                  borderColor: theme.divider,
                },
              ]}
            />
            <Button
              title="Restore Database State"
              variant="danger"
              leftIcon={<Upload size={18} color="#FFFFFF" />}
              onPress={handleRestoreBackup}
              style={styles.restoreBtn}
            />
          </View>
        </ListGroup>
      </ScrollView>
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padding: {
    padding: Spacing.lg,
  },
  subtitle: {
    ...Typography.footnote,
    marginBottom: Spacing.md,
  },
  cardInner: {
    padding: Spacing.lg,
  },
  exportArea: {
    marginTop: Spacing.md,
  },
  jsonBox: {
    fontFamily: 'monospace',
    fontSize: 11,
    height: 120,
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
  },
  shareBtn: {
    marginTop: Spacing.sm,
  },
  inputLabel: {
    ...Typography.footnote,
    marginBottom: Spacing.xs,
  },
  jsonInput: {
    fontFamily: 'monospace',
    fontSize: 11,
    height: 120,
    borderRadius: Radii.md,
    padding: Spacing.md,
    borderWidth: StyleSheet.hairlineWidth,
    textAlignVertical: 'top',
  },
  restoreBtn: {
    marginTop: Spacing.md,
  },
});
