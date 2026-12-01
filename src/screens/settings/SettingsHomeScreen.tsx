import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { useAlert } from '../../context/AlertContext';
import { db } from '../../data/database/db';
import { Typography, Spacing, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { SegmentedControl } from '../../components/ui/SegmentedControl';
import { LiquidGlassSwitch } from '../../components/ui/LiquidGlassSwitch';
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
    <GlassBackground>
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.padding,
          {
            paddingTop: insets.top + Spacing.md,
            paddingBottom: insets.bottom + Layout.tabBarClearance,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={[styles.title, { color: theme.textPrimary }]}>Settings</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Shop identity, suppliers, appearance, and backups
        </Text>

        <ListGroup header="Shop profile & billing">
          <ListRow
            label={settings.shopName}
            subLabel={`GSTIN: ${settings.shopGstNumber} • ${settings.shopAddress}`}
            leftIcon={<Store size={18} color={theme.textSecondary} />}
            onPress={() => navigation.navigate('ShopDetails')}
          />
        </ListGroup>

        <ListGroup header="Suppliers & distributors">
          <ListRow
            label="Manage suppliers"
            subLabel={`${state.suppliers.length} active suppliers`}
            leftIcon={<Truck size={18} color={theme.textSecondary} />}
            onPress={() => navigation.navigate('SuppliersList')}
          />
        </ListGroup>

        <ListGroup header="Appearance">
          <View style={styles.segmentedContainer}>
            <Text style={[styles.sectionLabel, { color: theme.textSecondary }]}>Theme preference</Text>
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

          <View style={[styles.switchRow, { borderTopColor: theme.divider }]}>
            <View style={styles.rowLeft}>
              <Moon size={18} color={theme.textSecondary} />
              <View style={styles.textGroup}>
                <Text style={[styles.rowTitle, { color: theme.textPrimary }]}>Dark mode</Text>
                <Text style={[styles.rowSub, { color: theme.textSecondary }]}>
                  {themePreference === 'system'
                    ? `Following system (${isDark ? 'Dark' : 'Light'})`
                    : isDark
                    ? 'Dark appearance'
                    : 'Light appearance'}
                </Text>
              </View>
            </View>
            <LiquidGlassSwitch
              value={isDark}
              onValueChange={toggleTheme}
              accessibilityLabel="Dark mode"
            />
          </View>
        </ListGroup>

        <ListGroup header="Offline data & storage">
          <ListRow
            label="JSON backup & restore"
            subLabel="Export snapshot or import from backup JSON"
            leftIcon={<Database size={18} color={theme.textSecondary} />}
            onPress={() => navigation.navigate('BackupRestore')}
          />
          <ListRow
            label="Clear all shop data"
            subLabel="Erase local database state to start fresh"
            leftIcon={<RefreshCw size={18} color={theme.danger} />}
            destructive
            onPress={handleClearData}
          />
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
    paddingHorizontal: Spacing.lg,
  },
  title: {
    ...Typography.title1,
  },
  subtitle: {
    ...Typography.footnote,
    marginTop: 2,
    marginBottom: Spacing.md,
  },
  segmentedContainer: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
  },
  sectionLabel: {
    ...Typography.footnote,
    fontWeight: '500',
    marginBottom: Spacing.xs,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderTopWidth: 1,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    flex: 1,
    marginRight: Spacing.md,
  },
  textGroup: {
    justifyContent: 'center',
    flex: 1,
  },
  rowTitle: {
    ...Typography.callout,
    fontWeight: '500',
  },
  rowSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
});
