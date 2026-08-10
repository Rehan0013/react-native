import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView } from 'react-native';
import { Camera, CameraType } from 'react-native-camera-kit';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useDatabase';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { Medicine } from '../../data/models/types';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { Button } from '../../components/ui/Button';
import { ListGroup, ListRow } from '../../components/ui/ListGroup';
import { Badge } from '../../components/ui/Badge';
import { Search, AlertCircle, X, Camera as CameraIcon } from 'lucide-react-native';

export const BarcodeScannerModal = ({ route, navigation }: any) => {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const { onScanSuccess } = route.params || {};

  const [barcodeInput, setBarcodeInput] = useState('');
  const [foundMedicine, setFoundMedicine] = useState<Medicine | null>(null);
  const [searched, setSearched] = useState(false);
  const [isCameraActive, setIsCameraActive] = useState(true);

  const handleScanBarcode = (code: string) => {
    if (!code) return;
    setBarcodeInput(code);
    const med = medicineRepo.getMedicineByBarcode(code);
    setFoundMedicine(med || null);
    setSearched(true);

    if (med && onScanSuccess) {
      onScanSuccess(med);
      navigation.goBack();
    }
  };

  const onBarcodeRead = (event: any) => {
    const code = event?.nativeEvent?.codeStringValue || event?.nativeEvent?.data;
    if (code) {
      handleScanBarcode(code);
      setIsCameraActive(false); // Pause camera after successful scan
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.modalBackground, paddingTop: insets.top }]}>
      {/* Header */}
      <View style={[styles.header, { borderBottomColor: theme.divider }]}>
        <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Live Barcode Scanner</Text>
        <Pressable onPress={() => navigation.goBack()} hitSlop={10}>
          <X size={22} color={theme.textSecondary} />
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.xl }]}>
        {/* Live Camera Viewfinder */}
        <View style={styles.cameraFrame}>
          {isCameraActive ? (
            <Camera
              cameraType={CameraType.Back}
              scanBarcode={true}
              onReadCode={onBarcodeRead}
              showFrame={true}
              laserColor={theme.primary}
              frameColor={theme.primary}
              style={styles.cameraView}
            />
          ) : (
            <View style={[styles.pausedCameraView, { backgroundColor: theme.cardBackground }]}>
              <CameraIcon size={48} color={theme.textSecondary} />
              <Text style={[styles.pausedText, { color: theme.textPrimary }]}>Barcode Scanned</Text>
              <Button
                title="Scan Again"
                size="sm"
                variant="outline"
                onPress={() => setIsCameraActive(true)}
                style={{ marginTop: Spacing.sm }}
              />
            </View>
          )}
        </View>

        {/* Manual Barcode Input */}
        <View style={[styles.inputRow, { backgroundColor: theme.inputBackground }]}>
          <Search size={18} color={theme.textTertiary} />
          <TextInput
            value={barcodeInput}
            onChangeText={setBarcodeInput}
            placeholder="Type barcode number manually..."
            placeholderTextColor={theme.textTertiary}
            keyboardType="number-pad"
            style={[styles.input, { color: theme.textPrimary }]}
          />
          <Button
            title="Lookup"
            size="sm"
            onPress={() => handleScanBarcode(barcodeInput)}
          />
        </View>

        {/* Scan Results */}
        {searched && (
          <View style={styles.resultPadding}>
            {foundMedicine ? (
              <ListGroup header="Medicine Match Found">
                <ListRow
                  label={foundMedicine.name}
                  subLabel={`Rack: ${foundMedicine.rackLocation} • Generic: ${foundMedicine.genericName}`}
                  accessoryRight={
                    <Badge
                      label={`${medicineRepo.getTotalQuantityForMedicine(foundMedicine.id)} in stock`}
                      variant="success"
                    />
                  }
                  onPress={() => {
                    if (onScanSuccess) {
                      onScanSuccess(foundMedicine);
                      navigation.goBack();
                    } else {
                      navigation.goBack();
                      navigation.navigate('MainTabs', {
                        screen: 'Inventory',
                        params: {
                          screen: 'MedicineDetail',
                          params: { medicineId: foundMedicine.id },
                        },
                      });
                    }
                  }}
                />
              </ListGroup>
            ) : (
              <View style={[styles.notFoundBox, { backgroundColor: theme.dangerLight, borderColor: theme.danger }]}>
                <AlertCircle size={24} color={theme.danger} />
                <View style={styles.flex1}>
                  <Text style={[styles.notFoundTitle, { color: theme.danger }]}>Barcode Not Found</Text>
                  <Text style={[styles.notFoundSub, { color: theme.textSecondary }]}>
                    No medicine in inventory matches barcode `{barcodeInput}`.
                  </Text>
                </View>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerTitle: {
    ...Typography.headline,
  },
  content: {
    padding: Spacing.lg,
  },
  cameraFrame: {
    height: 240,
    borderRadius: Radii.md,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    elevation: 4,
  },
  cameraView: {
    flex: 1,
  },
  pausedCameraView: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pausedText: {
    ...Typography.headline,
    marginTop: Spacing.xs,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: Radii.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    gap: Spacing.xs,
    marginBottom: Spacing.md,
  },
  input: {
    flex: 1,
    ...Typography.body,
  },
  resultPadding: {
    marginTop: Spacing.sm,
  },
  notFoundBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    borderRadius: Radii.md,
    borderWidth: 1,
  },
  flex1: {
    flex: 1,
  },
  notFoundTitle: {
    ...Typography.headline,
  },
  notFoundSub: {
    ...Typography.footnote,
    marginTop: 2,
  },
});
