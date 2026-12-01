import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { Typography, Spacing, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';

export const LowStockScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  useDatabaseState();

  const lowStockItems = medicineRepo.getLowStockSummary();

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
          Medicines whose total available stock across all batches is below minimum safety threshold.
        </Text>

        <ListGroup header={`Low Stock Items (${lowStockItems.length})`}>
          {lowStockItems.length === 0 ? (
            <ListRow label="All medicines are above stock threshold" />
          ) : (
            lowStockItems.map(item => (
              <ListRow
                key={item.medicine.id}
                label={item.medicine.name}
                subLabel={`Rack ${item.medicine.rackLocation} • Threshold: ${item.threshold}`}
                accessoryRight={
                  <Badge
                    label={`${item.totalQuantity} ${item.medicine.unit}s`}
                    variant={item.totalQuantity === 0 ? 'danger' : 'warning'}
                    size="sm"
                  />
                }
                onPress={() =>
                  navigation.navigate('Inventory', {
                    screen: 'AddStock',
                    params: { medicineId: item.medicine.id },
                  })
                }
              />
            ))
          )}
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
    marginBottom: Spacing.sm,
  },
});
