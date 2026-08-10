import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';

export const ExpiringSoonScreen = ({ navigation }: any) => {
  const { theme } = useTheme();
  useDatabaseState();

  const expiringList = medicineRepo.getExpiringSoonSummary();

  const expiredItems = expiringList.filter(item => item.urgency === 'expired');
  const within30Items = expiringList.filter(item => item.urgency === 'within30');
  const within90Items = expiringList.filter(item => item.urgency === 'within90');

  return (
    <ScrollView style={[styles.container, { backgroundColor: theme.background }]}>
      <View style={styles.padding}>
        <Text style={[styles.title, { color: theme.textPrimary }]}>Expiring Soon</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Medicines sorted by urgency. Take action to return or dispose expired batches.
        </Text>

        {/* Expired Section */}
        {expiredItems.length > 0 && (
          <ListGroup header={`Expired Batches (${expiredItems.length})`}>
            {expiredItems.map(item => (
              <ListRow
                key={item.batch.id}
                label={item.medicine.name}
                subLabel={`Batch #${item.batch.batchNumber} • Exp: ${formatDate(item.batch.expiryDate)}`}
                accessoryRight={
                  <Badge label={`${item.batch.quantityAvailable} Expired`} variant="danger" />
                }
                onPress={() =>
                  navigation.navigate('Inventory', {
                    screen: 'MedicineDetail',
                    params: { medicineId: item.medicine.id },
                  })
                }
              />
            ))}
          </ListGroup>
        )}

        {/* Within 30 Days */}
        {within30Items.length > 0 && (
          <ListGroup header={`Expiring Within 30 Days (${within30Items.length})`}>
            {within30Items.map(item => (
              <ListRow
                key={item.batch.id}
                label={item.medicine.name}
                subLabel={`Batch #${item.batch.batchNumber} • Exp: ${formatDate(item.batch.expiryDate)} (${item.daysRemaining} days left)`}
                accessoryRight={
                  <Badge label={`${item.batch.quantityAvailable} units`} variant="warning" />
                }
                onPress={() =>
                  navigation.navigate('Inventory', {
                    screen: 'MedicineDetail',
                    params: { medicineId: item.medicine.id },
                  })
                }
              />
            ))}
          </ListGroup>
        )}

        {/* Within 90 Days */}
        {within90Items.length > 0 && (
          <ListGroup header={`Expiring Within 60-90 Days (${within90Items.length})`}>
            {within90Items.map(item => (
              <ListRow
                key={item.batch.id}
                label={item.medicine.name}
                subLabel={`Batch #${item.batch.batchNumber} • Exp: ${formatDate(item.batch.expiryDate)} (${item.daysRemaining} days left)`}
                accessoryRight={
                  <Badge label={`${item.batch.quantityAvailable} units`} variant="info" />
                }
                onPress={() =>
                  navigation.navigate('Inventory', {
                    screen: 'MedicineDetail',
                    params: { medicineId: item.medicine.id },
                  })
                }
              />
            ))}
          </ListGroup>
        )}

        {expiringList.length === 0 && (
          <View style={styles.emptyBox}>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Expiring Batches</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              All inventory batches are well within healthy shelf life dates.
            </Text>
          </View>
        )}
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
  emptyBox: {
    paddingVertical: Spacing.xxxl * 2,
    alignItems: 'center',
  },
  emptyTitle: {
    ...Typography.headline,
  },
  emptySub: {
    ...Typography.footnote,
    textAlign: 'center',
    marginTop: Spacing.xs,
  },
});
