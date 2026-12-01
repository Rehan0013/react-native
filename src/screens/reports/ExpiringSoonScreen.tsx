import React from 'react';
import { Text, StyleSheet, ScrollView } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme, useDatabaseState } from '../../hooks/useDatabase';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { formatDate } from '../../utils/formatters';
import { Typography, Spacing, Radii, Layout } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';

export const ExpiringSoonScreen = ({ navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();
  useDatabaseState();

  const expiringList = medicineRepo.getExpiringSoonSummary();

  const expiredItems = expiringList.filter(item => item.urgency === 'expired');
  const within30Items = expiringList.filter(item => item.urgency === 'within30');
  const within90Items = expiringList.filter(item => item.urgency === 'within90');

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
          Medicines sorted by urgency. Tap any batch to inspect or dispose expired stock.
        </Text>

        {expiredItems.length > 0 && (
          <ListGroup header={`Expired Batches (${expiredItems.length})`}>
            {expiredItems.map(item => (
              <ListRow
                key={item.batch.id}
                label={item.medicine.name}
                subLabel={`Batch #${item.batch.batchNumber} • Exp: ${formatDate(item.batch.expiryDate)}`}
                accessoryRight={
                  <Badge label={`${item.batch.quantityAvailable} Expired`} variant="danger" size="sm" />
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

        {within30Items.length > 0 && (
          <ListGroup header={`Expiring Within 30 Days (${within30Items.length})`}>
            {within30Items.map(item => (
              <ListRow
                key={item.batch.id}
                label={item.medicine.name}
                subLabel={`Batch #${item.batch.batchNumber} • Exp: ${formatDate(item.batch.expiryDate)} (${item.daysRemaining}d left)`}
                accessoryRight={
                  <Badge label={`${item.batch.quantityAvailable} units`} variant="warning" size="sm" />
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

        {within90Items.length > 0 && (
          <ListGroup header={`Expiring Within 60-90 Days (${within90Items.length})`}>
            {within90Items.map(item => (
              <ListRow
                key={item.batch.id}
                label={item.medicine.name}
                subLabel={`Batch #${item.batch.batchNumber} • Exp: ${formatDate(item.batch.expiryDate)} (${item.daysRemaining}d left)`}
                accessoryRight={
                  <Badge label={`${item.batch.quantityAvailable} units`} variant="info" size="sm" />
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
          <GlassSurface variant="subtle" radius={Radii.xl} contentStyle={styles.emptyBox}>
            <Text style={[styles.emptyTitle, { color: theme.textPrimary }]}>No Expiring Batches</Text>
            <Text style={[styles.emptySub, { color: theme.textSecondary }]}>
              All inventory batches are well within healthy shelf life dates.
            </Text>
          </GlassSurface>
        )}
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
  emptyBox: {
    paddingVertical: Spacing.xxxl,
    paddingHorizontal: Spacing.xl,
    alignItems: 'center',
    marginTop: Spacing.lg,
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
