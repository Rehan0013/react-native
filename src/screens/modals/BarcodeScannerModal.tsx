import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, Pressable, ScrollView } from 'react-native';
import { Camera, CameraType } from 'react-native-camera-kit';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../../hooks/useDatabase';
import { medicineRepo } from '../../data/repositories/medicineRepo';
import { Medicine } from '../../data/models/types';
import { Typography, Spacing, Radii } from '../../theme/tokens';
import { GlassBackground } from '../../components/ui/GlassBackground';
import { GlassSurface } from '../../components/ui/GlassSurface';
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
      setIsCameraActive(false);
    }
  };

  return (
    <GlassBackground variant="modal">
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={[styles.header, { borderBottomColor: theme.divider }]}>
          <Text style={[styles.headerTitle, { color: theme.textPrimary }]}>Barcode Scanner</Text>
          <Pressable
            onPress={() => navigation.goBack()}
            hitSlop={10}
            style={({ pressed }) => [
              styles.closeBtn,
              { backgroundColor: theme.inputBackground, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <X size={18} color={theme.textSecondary} />
          </Pressable>
        </View>

        <ScrollView contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.xl }]}>
          <GlassSurface variant="elevated" radius={Radii.xl} style={styles.cameraWrap} contentStyle={styles.cameraFrame}>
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
              <View style={styles.pausedCameraView}>
                <CameraIcon size={44} color={theme.textSecondary} />
                <Text style={[styles.pausedText, { color: theme.textPrimary }]}>Barcode Scanned</Text>
                <Button
                  title="Scan Again"
                  size="sm"
                  variant="glass"
                  onPress={() => setIsCameraActive(true)}
                  style={styles.scanAgainBtn}
                />
              </View>
            )}
          </GlassSurface>

          <GlassSurface variant="regular" radius={Radii.pill} contentStyle={styles.inputRow}>
            <Search size={18} color={theme.textTertiary} />
            <TextInput
              value={barcodeInput}
              onChangeText={setBarcodeInput}
              placeholder="Enter barcode number manually..."
              placeholderTextColor={theme.textTertiary}
              keyboardType="number-pad"
              style={[styles.input, { color: theme.textPrimary }]}
            />
            <Button
              title="Lookup"
              size="sm"
              onPress={() => handleScanBarcode(barcodeInput)}
            />
          </GlassSurface>

          {searched && (
            <View style={styles.resultPadding}>
              {foundMedicine ? (
                <ListGroup header="Medicine Match Found">
                  <ListRow
                    label={foundMedicine.name}
                    subLabel={`Rack: ${foundMedicine.rackLocation} • ${foundMedicine.genericName}`}
                    accessoryRight={
                      <Badge
                        label={`${medicineRepo.getTotalQuantityForMedicine(foundMedicine.id)} in stock`}
                        variant="success"
                        size="sm"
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
                <GlassSurface
                  variant="regular"
                  radius={Radii.lg}
                  tintColor={theme.dangerLight}
                  contentStyle={styles.notFoundBox}
                >
                  <AlertCircle size={22} color={theme.danger} />
                  <View style={styles.flex1}>
                    <Text style={[styles.notFoundTitle, { color: theme.danger }]}>Barcode Not Found</Text>
                    <Text style={[styles.notFoundSub, { color: theme.textSecondary }]}>
                      No medicine in inventory matches barcode `{barcodeInput}`.
                    </Text>
                  </View>
                </GlassSurface>
              )}
            </View>
          )}
        </ScrollView>
      </View>
    </GlassBackground>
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
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: Spacing.lg,
  },
  cameraWrap: {
    marginBottom: Spacing.lg,
  },
  cameraFrame: {
    height: 250,
    overflow: 'hidden',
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
  scanAgainBtn: {
    marginTop: Spacing.sm,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: Spacing.md + 2,
    paddingRight: Spacing.xs + 2,
    paddingVertical: Spacing.xs,
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  input: {
    flex: 1,
    ...Typography.callout,
  },
  resultPadding: {
    marginTop: Spacing.sm,
  },
  notFoundBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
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
