import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../hooks/useDatabase';
import { LayoutGrid, Package, ShoppingCart, BarChart3, Settings } from 'lucide-react-native';

// Screens
import { DashboardHomeScreen } from '../screens/dashboard/DashboardHomeScreen';
import { MedicineListScreen } from '../screens/inventory/MedicineListScreen';
import { MedicineDetailScreen } from '../screens/inventory/MedicineDetailScreen';
import { AddEditMedicineScreen } from '../screens/inventory/AddEditMedicineScreen';
import { AddStockScreen } from '../screens/inventory/AddStockScreen';
import { POSCartScreen } from '../screens/billing/POSCartScreen';
import { CheckoutScreen } from '../screens/billing/CheckoutScreen';
import { InvoicePreviewScreen } from '../screens/billing/InvoicePreviewScreen';
import { BillHistoryScreen } from '../screens/billing/BillHistoryScreen';
import { SuppliersListScreen } from '../screens/suppliers/SuppliersListScreen';
import { SupplierDetailScreen } from '../screens/suppliers/SupplierDetailScreen';
import { AddEditSupplierScreen } from '../screens/suppliers/AddEditSupplierScreen';
import { SupplierReorderPlanScreen } from '../screens/suppliers/SupplierReorderPlanScreen';
import { SupplierDraftsListScreen } from '../screens/suppliers/SupplierDraftsListScreen';
import { ReportsHomeScreen } from '../screens/reports/ReportsHomeScreen';
import { ExpiringSoonScreen } from '../screens/reports/ExpiringSoonScreen';
import { LowStockScreen } from '../screens/reports/LowStockScreen';
import { SalesReportScreen } from '../screens/reports/SalesReportScreen';
import { StockValuationScreen } from '../screens/reports/StockValuationScreen';
import { SettingsHomeScreen } from '../screens/settings/SettingsHomeScreen';
import { ShopDetailsScreen } from '../screens/settings/ShopDetailsScreen';
import { BackupRestoreScreen } from '../screens/settings/BackupRestoreScreen';
import { BarcodeScannerModal } from '../screens/modals/BarcodeScannerModal';
import { StartupScreen } from '../screens/StartupScreen';

const RootStack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const DashboardStack = createNativeStackNavigator();
const InventoryStack = createNativeStackNavigator();
const BillingStack = createNativeStackNavigator();
const ReportsStack = createNativeStackNavigator();
const SettingsStack = createNativeStackNavigator();

const DashboardNavigator = () => (
  <DashboardStack.Navigator screenOptions={{ headerShown: false, animation: 'default' }}>
    <DashboardStack.Screen name="DashboardHome" component={DashboardHomeScreen} />
  </DashboardStack.Navigator>
);

const InventoryNavigator = () => (
  <InventoryStack.Navigator screenOptions={{ headerShown: true, animation: 'default' }}>
    <InventoryStack.Screen name="MedicineList" component={MedicineListScreen} options={{ headerShown: false }} />
    <InventoryStack.Screen name="MedicineDetail" component={MedicineDetailScreen} options={{ title: 'Medicine Detail' }} />
    <InventoryStack.Screen name="AddEditMedicine" component={AddEditMedicineScreen} options={{ title: 'Add/Edit Medicine' }} />
    <InventoryStack.Screen name="AddStock" component={AddStockScreen} options={{ title: 'Add Stock (Purchase Order)' }} />
  </InventoryStack.Navigator>
);

const BillingNavigator = () => (
  <BillingStack.Navigator screenOptions={{ headerShown: true, animation: 'default' }}>
    <BillingStack.Screen name="POSCart" component={POSCartScreen} options={{ headerShown: false }} />
    <BillingStack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout & Payment' }} />
    <BillingStack.Screen name="InvoicePreview" component={InvoicePreviewScreen} options={{ title: 'Invoice Preview' }} />
    <BillingStack.Screen name="BillHistory" component={BillHistoryScreen} options={{ title: 'Bill History' }} />
  </BillingStack.Navigator>
);

const ReportsNavigator = () => (
  <ReportsStack.Navigator screenOptions={{ headerShown: true, animation: 'default' }}>
    <ReportsStack.Screen name="ReportsHome" component={ReportsHomeScreen} options={{ headerShown: false }} />
    <ReportsStack.Screen name="BillHistory" component={BillHistoryScreen} options={{ title: 'All Bills & History' }} />
    <ReportsStack.Screen name="ExpiringSoon" component={ExpiringSoonScreen} options={{ title: 'Expiring Medicines' }} />
    <ReportsStack.Screen name="LowStock" component={LowStockScreen} options={{ title: 'Low Stock Report' }} />
    <ReportsStack.Screen name="SalesReport" component={SalesReportScreen} options={{ title: 'Sales Analytics' }} />
    <ReportsStack.Screen name="StockValuation" component={StockValuationScreen} options={{ title: 'Stock Valuation' }} />
  </ReportsStack.Navigator>
);

const SettingsNavigator = () => (
  <SettingsStack.Navigator screenOptions={{ headerShown: true, animation: 'default' }}>
    <SettingsStack.Screen name="SettingsHome" component={SettingsHomeScreen} options={{ headerShown: false }} />
    <SettingsStack.Screen name="ShopDetails" component={ShopDetailsScreen} options={{ title: 'Shop Profile' }} />
    <SettingsStack.Screen name="BackupRestore" component={BackupRestoreScreen} options={{ title: 'Backup & Restore' }} />
    <SettingsStack.Screen name="SuppliersList" component={SuppliersListScreen} options={{ title: 'Suppliers' }} />
    <SettingsStack.Screen name="SupplierDetail" component={SupplierDetailScreen} options={{ title: 'Supplier Profile' }} />
    <SettingsStack.Screen name="AddEditSupplier" component={AddEditSupplierScreen} options={{ title: 'Add/Edit Supplier' }} />
    <SettingsStack.Screen name="SupplierDraftsList" component={SupplierDraftsListScreen} options={{ title: 'Supplier Order Drafts' }} />
    <SettingsStack.Screen name="SupplierReorderPlan" component={SupplierReorderPlanScreen} options={{ title: 'Supplier Order Wishlist' }} />
  </SettingsStack.Navigator>
);

const MainTabNavigator = () => {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textTertiary,
        tabBarStyle: {
          backgroundColor: theme.cardBackground,
          borderTopColor: theme.border,
          height: 60 + insets.bottom,
          paddingBottom: 8 + insets.bottom,
          paddingTop: 4,
        },
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardNavigator}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({ color, size }) => <LayoutGrid color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryNavigator}
        options={{
          tabBarLabel: 'Inventory',
          tabBarIcon: ({ color, size }) => <Package color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Billing"
        component={BillingNavigator}
        options={{
          tabBarLabel: 'Billing',
          tabBarIcon: ({ color, size }) => <ShoppingCart color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsNavigator}
        options={{
          tabBarLabel: 'Reports',
          tabBarIcon: ({ color, size }) => <BarChart3 color={color} size={size} />,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: ({ color, size }) => <Settings color={color} size={size} />,
        }}
      />
    </Tab.Navigator>
  );
};

export const AppNavigator = () => {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Startup">
      <RootStack.Screen name="Startup" component={StartupScreen} />
      <RootStack.Screen name="MainTabs" component={MainTabNavigator} />
      <RootStack.Screen
        name="BarcodeScanner"
        component={BarcodeScannerModal}
        options={{ presentation: 'modal' }}
      />
    </RootStack.Navigator>
  );
};
