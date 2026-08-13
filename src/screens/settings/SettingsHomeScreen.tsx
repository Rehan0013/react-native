import React from 'react';
import { View, Text, StyleSheet, ScrollView, Switch } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { db } from '../../data/database/db';
import { Typography, Spacing } from '../../theme/tokens';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { Store, Moon, Database, Truck, RefreshCw } from 'lucide-react-native';

export const SettingsHomeScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme, isDark, themePreference, toggleTheme, setThemePreference } = useTheme();
  const { showConfirm, showSuccess } = useAlert();
  const state = useDatabaseState();
  const settings = state.settings;

  const handleClearData = () => {
    showConfirm({
      title: 'Clear All Local Database Data',
      message: 'This will erase all medicines, stock batches, bills, and history from local storage. Proceed?',
      confirmText: 'Clear All Data',
      type: 'danger',
      onConfirm: async () => {
        await db.resetAndReseed();
        showSuccess('Database Cleared', 'All local shop data has been cleared.');
      },
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background, paddingTop: insets.top }]}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[styles.padding, { paddingBottom: insets.bottom + Spacing.xxxl }]}
      >
        <Text style={[styles.title, { color: theme.textPrimary }]}>Settings</Text>

        <ListGroup header="Shop Profile & Billing Setup">
          <ListRow
            label={settings.shopName}
            subLabel={`GSTIN: ${settings.shopGstNumber} • ${settings.shopAddress}`}
            leftIcon={<Store size={20} color={theme.primary} />}
            onPress={() => navigation.navigate('ShopDetails')}
          />
        </ListGroup>

        <ListGroup header="Suppliers & Distributors">
          <ListRow
            label="Manage Suppliers"
            subLabel={`${state.suppliers.length} active suppliers`}
            leftIcon={<Truck size={20} color={theme.info} />}
            onPress={() => navigation.navigate('SuppliersList')}
          />
        </ListGroup>

        <ListGroup header="Appearance & Theme">
          <View style={styles.segmentedContainer}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Theme Preference</Text>
            <SegmentedControl
              values={[
                { label: 'System', value: 'system' },
                { label: 'Light', value: 'light' },
                { label: 'Dark', value: 'dark' },
              ]}
              selectedValue={themePreference}
              onChange={setThemePreference as any}
            />
          </View>

          <View style={[styles.switchRow, { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: theme.divider }]}>
            <View style={styles.rowLeft}>
              <Moon size={20} color={theme.textPrimary} />
              <View style={styles.textGroup}>
                <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>Dark Mode Toggle</Text>
                <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                  {themePreference === 'system'
                    ? `System Default (${isDark ? 'Dark' : 'Light'})`
                    : isDark
                    ? 'Dark Theme Active'
                    : 'Light Theme Active'}
                </Text>
              </View>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.inputBackground, true: theme.primary }}
            />
          </View>
        </ListGroup>

        <ListGroup header="Offline Data & Storage">
          <ListRow
            label="JSON Data Backup & Restore"
            subLabel="Export DB snapshot or import from backup JSON file"
            leftIcon={<Database size={20} color={theme.success} />}
            onPress={() => navigation.navigate('BackupRestore')}
          />
          <ListRow
            label="Clear All Shop Data"
            subLabel="Erase local database state to start with 0 data"
            leftIcon={<RefreshCw size={20} color={theme.danger} />}
            onPress={handleClearData}
          />
        </ListGroup>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padding: {
    padding: Spacing.lg,
  },
  title: {
    ...Typography.title1,
    marginBottom: Spacing.md,
  },
  segmentedContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
  },
  sectionLabel: {
    ...Typography.caption1,
    fontWeight: '600',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  textGroup: {
    justifyContent: 'center',
  },
  rowTitle: {
    ...Typography.body,
  },
  rowSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
});
