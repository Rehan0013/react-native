import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator, BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useTheme } from '../hooks/useDatabase';
import { LayoutGrid, Package, ShoppingCart, BarChart3, Settings } from 'lucide-react-native';
import { AnimatedTabBar } from '../components/navigation/AnimatedTabBar';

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

const renderCustomTabBar = (props: BottomTabBarProps) => <AnimatedTabBar {...props} />;
const renderDashboardIcon = ({ color, size }: { color: string; size: number }) => (
  <LayoutGrid color={color} size={size} strokeWidth={1.8} />
);
const renderInventoryIcon = ({ color, size }: { color: string; size: number }) => (
  <Package color={color} size={size} strokeWidth={1.8} />
);
const renderBillingIcon = ({ color, size }: { color: string; size: number }) => (
  <ShoppingCart color={color} size={size} strokeWidth={1.8} />
);
const renderReportsIcon = ({ color, size }: { color: string; size: number }) => (
  <BarChart3 color={color} size={size} strokeWidth={1.8} />
);
const renderSettingsIcon = ({ color, size }: { color: string; size: number }) => (
  <Settings color={color} size={size} strokeWidth={1.8} />
);

const useThemedStackOptions = () => {
  const { theme } = useTheme();
  return {
    headerShown: true,
    animation: 'slide_from_right' as const,
    animationDuration: 220,
    headerStyle: { backgroundColor: theme.background },
    headerTintColor: theme.primary,
    headerTitleStyle: { color: theme.textPrimary, fontWeight: '600' as const, fontSize: 17 },
    headerShadowVisible: false,
    contentStyle: { backgroundColor: theme.background },
  };
};

const DashboardNavigator = () => {
  const { theme } = useTheme();
  return (
    <DashboardStack.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        animationDuration: 220,
        contentStyle: { backgroundColor: theme.background },
      }}
    >
      <DashboardStack.Screen name="DashboardHome" component={DashboardHomeScreen} />
    </DashboardStack.Navigator>
  );
};

const InventoryNavigator = () => {
  const stackOptions = useThemedStackOptions();
  return (
    <InventoryStack.Navigator screenOptions={stackOptions}>
      <InventoryStack.Screen name="MedicineList" component={MedicineListScreen} options={{ headerShown: false }} />
      <InventoryStack.Screen name="MedicineDetail" component={MedicineDetailScreen} options={{ title: 'Medicine detail' }} />
      <InventoryStack.Screen
        name="AddEditMedicine"
        component={AddEditMedicineScreen}
        options={{
          title: 'Add / Edit medicine',
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <InventoryStack.Screen
        name="AddStock"
        component={AddStockScreen}
        options={{
          title: 'Add stock',
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
    </InventoryStack.Navigator>
  );
};

const BillingNavigator = () => {
  const stackOptions = useThemedStackOptions();
  return (
    <BillingStack.Navigator screenOptions={stackOptions}>
      <BillingStack.Screen name="POSCart" component={POSCartScreen} options={{ headerShown: false }} />
      <BillingStack.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Checkout' }} />
      <BillingStack.Screen name="InvoicePreview" component={InvoicePreviewScreen} options={{ title: 'Invoice' }} />
      <BillingStack.Screen name="BillHistory" component={BillHistoryScreen} options={{ title: 'Bill history' }} />
    </BillingStack.Navigator>
  );
};

const ReportsNavigator = () => {
  const stackOptions = useThemedStackOptions();
  return (
    <ReportsStack.Navigator screenOptions={stackOptions}>
      <ReportsStack.Screen name="ReportsHome" component={ReportsHomeScreen} options={{ headerShown: false }} />
      <ReportsStack.Screen name="BillHistory" component={BillHistoryScreen} options={{ title: 'Bills & invoices' }} />
      <ReportsStack.Screen name="ExpiringSoon" component={ExpiringSoonScreen} options={{ title: 'Expiring batches' }} />
      <ReportsStack.Screen name="LowStock" component={LowStockScreen} options={{ title: 'Low stock' }} />
      <ReportsStack.Screen name="SalesReport" component={SalesReportScreen} options={{ title: 'Sales analytics' }} />
      <ReportsStack.Screen name="StockValuation" component={StockValuationScreen} options={{ title: 'Stock valuation' }} />
    </ReportsStack.Navigator>
  );
};

const SettingsNavigator = () => {
  const stackOptions = useThemedStackOptions();
  return (
    <SettingsStack.Navigator screenOptions={stackOptions}>
      <SettingsStack.Screen name="SettingsHome" component={SettingsHomeScreen} options={{ headerShown: false }} />
      <SettingsStack.Screen name="ShopDetails" component={ShopDetailsScreen} options={{ title: 'Shop profile' }} />
      <SettingsStack.Screen name="BackupRestore" component={BackupRestoreScreen} options={{ title: 'Backup & restore' }} />
      <SettingsStack.Screen name="SuppliersList" component={SuppliersListScreen} options={{ title: 'Suppliers' }} />
      <SettingsStack.Screen name="SupplierDetail" component={SupplierDetailScreen} options={{ title: 'Supplier' }} />
      <SettingsStack.Screen
        name="AddEditSupplier"
        component={AddEditSupplierScreen}
        options={{
          title: 'Add / Edit supplier',
          presentation: 'modal',
          animation: 'slide_from_bottom',
        }}
      />
      <SettingsStack.Screen name="SupplierDraftsList" component={SupplierDraftsListScreen} options={{ title: 'Order drafts' }} />
      <SettingsStack.Screen
        name="SupplierReorderPlan"
        component={SupplierReorderPlanScreen}
        options={{
          title: 'Order draft',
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
      tabBar={renderCustomTabBar}
      screenOptions={{
        headerShown: false,
        animation: 'none',
      }}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardNavigator}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: renderDashboardIcon,
        }}
      />
      <Tab.Screen
        name="Inventory"
        component={InventoryNavigator}
        options={{
          tabBarLabel: 'Inventory',
          tabBarIcon: renderInventoryIcon,
        }}
      />
      <Tab.Screen
        name="Billing"
        component={BillingNavigator}
        options={{
          tabBarLabel: 'Billing',
          tabBarIcon: renderBillingIcon,
        }}
      />
      <Tab.Screen
        name="Reports"
        component={ReportsNavigator}
        options={{
          tabBarLabel: 'Reports',
          tabBarIcon: renderReportsIcon,
        }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsNavigator}
        options={{
          tabBarLabel: 'Settings',
          tabBarIcon: renderSettingsIcon,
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
        animationDuration: 220,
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
          animationDuration: 240,
        }}
      />
    </RootStack.Navigator>
  );
};
