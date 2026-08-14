import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTheme } from '../hooks/useDatabase';
import { LayoutGrid, Package, ShoppingCart, BarChart3, Settings } from 'lucide-react-native';
import { AnimatedTabBar } from '../components/navigation/AnimatedTabBar';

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

const DashboardNavigator = () => {
  const { theme } = useTheme();
  return (
    <DashboardStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        animationDuration: 280,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <DashboardStack.Screen name="DashboardHome" component={DashboardHomeScreen} />
    </DashboardStack.Navigator>
  );
};

const InventoryNavigator = () => {
  const { theme } = useTheme();
  return (
    <InventoryStack.Navigator
      screenOptions={{
        headerShown: true,
        animation: 'slide_from_right',
        animationDuration: 280,
        headerStyle: { backgroundColor: theme.cardBackground },
        headerTintColor: theme.textPrimary,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <InventoryStack.Screen name="MedicineList" component={MedicineListScreen} options={{ headerShown: false }} />
      <InventoryStack.Screen name="MedicineDetail" component={MedicineDetailScreen} options={{ title: 'Medicine Detail' }} />
      <InventoryStack.Screen
        name="AddEditMedicine"
        component={AddEditMedicineScreen}
        options={{
          title: 'Add/Edit Medicine',
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <InventoryStack.Screen
        name="AddStock"
        component={AddStockScreen}
        options={{
          title: 'Add Stock (Purchase Order)',
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </InventoryStack.Navigator>
  );
};

const BillingNavigator = () => {
  const { theme } = useTheme();
  return (
    <BillingStack.Navigator
      screenOptions={{
        headerShown: true,
        animation: 'slide_from_right',
        animationDuration: 280,
        headerStyle: { backgroundColor: theme.cardBackground },
        headerTintColor: theme.textPrimary,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <BillingStack.Screen name="POSCart" component={POSCartScreen} options={{ headerShown: false }} />
      <BillingStack.Screen
        name="Checkout"
        component={CheckoutScreen}
        options={{
          title: 'Checkout & Payment',
          animation: 'slide_from_right',
        }}
      />
      <BillingStack.Screen
        name="InvoicePreview"
        component={InvoicePreviewScreen}
        options={{
          title: 'Invoice Preview',
          animation: 'slide_from_right',
        }}
      />
      <BillingStack.Screen name="BillHistory" component={BillHistoryScreen} options={{ title: 'Bill History' }} />
    </BillingStack.Navigator>
  );
};

const ReportsNavigator = () => {
  const { theme } = useTheme();
  return (
    <ReportsStack.Navigator
      screenOptions={{
        headerShown: true,
        animation: 'slide_from_right',
        animationDuration: 280,
        headerStyle: { backgroundColor: theme.cardBackground },
        headerTintColor: theme.textPrimary,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <ReportsStack.Screen name="ReportsHome" component={ReportsHomeScreen} options={{ headerShown: false }} />
      <ReportsStack.Screen name="BillHistory" component={BillHistoryScreen} options={{ title: 'All Bills & History' }} />
      <ReportsStack.Screen name="ExpiringSoon" component={ExpiringSoonScreen} options={{ title: 'Expiring Medicines' }} />
      <ReportsStack.Screen name="LowStock" component={LowStockScreen} options={{ title: 'Low Stock Report' }} />
      <ReportsStack.Screen name="SalesReport" component={SalesReportScreen} options={{ title: 'Sales Analytics' }} />
      <ReportsStack.Screen name="StockValuation" component={StockValuationScreen} options={{ title: 'Stock Valuation' }} />
    </ReportsStack.Navigator>
  );
};

const SettingsNavigator = () => {
  const { theme } = useTheme();
  return (
    <SettingsStack.Navigator
      screenOptions={{
        headerShown: true,
        animation: 'slide_from_right',
        animationDuration: 280,
        headerStyle: { backgroundColor: theme.cardBackground },
        headerTintColor: theme.textPrimary,
        headerShadowVisible: false,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <SettingsStack.Screen name="SettingsHome" component={SettingsHomeScreen} options={{ headerShown: false }} />
      <SettingsStack.Screen name="ShopDetails" component={ShopDetailsScreen} options={{ title: 'Shop Profile' }} />
      <SettingsStack.Screen name="BackupRestore" component={BackupRestoreScreen} options={{ title: 'Backup & Restore' }} />
      <SettingsStack.Screen name="SuppliersList" component={SuppliersListScreen} options={{ title: 'Suppliers' }} />
      <SettingsStack.Screen name="SupplierDetail" component={SupplierDetailScreen} options={{ title: 'Supplier Profile' }} />
      <SettingsStack.Screen
        name="AddEditSupplier"
        component={AddEditSupplierScreen}
        options={{
          title: 'Add/Edit Supplier',
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <SettingsStack.Screen name="SupplierDraftsList" component={SupplierDraftsListScreen} options={{ title: 'Supplier Order Drafts' }} />
      <SettingsStack.Screen
        name="SupplierReorderPlan"
        component={SupplierReorderPlanScreen}
        options={{
          title: 'Supplier Order Wishlist',
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </SettingsStack.Navigator>
  );
};

const MainTabNavigator = () => {
  return (
    <Tab.Navigator
      tabBar={(props) => <AnimatedTabBar {...props} />}
      screenOptions={{
        headerShown: false,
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
    <RootStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        animationDuration: 300,
      }}
      initialRouteName="Startup"
    >
      <RootStack.Screen name="Startup" component={StartupScreen} options={{ animation: 'fade' }} />
      <RootStack.Screen name="MainTabs" component={MainTabNavigator} options={{ animation: 'fade' }} />
      <RootStack.Screen
        name="BarcodeScanner"
        component={BarcodeScannerModal}
        options={{
          presentation: 'modal',
          animation: 'slide_from_bottom',
          animationDuration: 280,
        }}
      />
    </RootStack.Navigator>
  );
};
