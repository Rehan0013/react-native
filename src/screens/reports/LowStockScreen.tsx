import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Plus } from 'lucide-react-native';

export const LowStockScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  useDatabaseState();

  const lowStockItems = medicineRepo.getLowStockSummary();

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.padding}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Low Stock Report</Text>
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
                subLabel={`Rack: ${item.medicine.rackLocation} • Threshold: ${item.threshold}`}
                accessoryRight={
                  <Badge
                    label={`${item.totalQuantity} ${item.medicine.unit}s`}
                    variant={item.totalQuantity === 0 ? 'danger' : 'warning'}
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
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  padding: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  title: {
    ...Typography.title1,
  },
  subtitle: {
    ...Typography.footnote,
    marginTop: 4,
    marginBottom: Spacing.md,
  },
});
