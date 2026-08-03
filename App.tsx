import React, { useState } from 'react';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import { View, StyleSheet } from 'react-native';
import { LightTheme, DarkTheme } from './src/theme/colors';
import { HomeScreen } from './src/screens/HomeScreen';
import { AnalyticsScreen } from './src/screens/AnalyticsScreen';

const MainApp = () => {
  const insets = useSafeAreaInsets();
  const [isDark, setIsDark] = useState(false);
  const [currentScreen, setCurrentScreen] = useState<'home' | 'analytics'>('home');

  const theme = isDark ? DarkTheme : LightTheme;

  const toggleTheme = () => setIsDark(prev => !prev);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.background,
          paddingTop: insets.top,
          paddingBottom: insets.bottom,
        },
      ]}
    >
      {currentScreen === 'home' ? (
        <HomeScreen
          theme={theme}
          isDark={isDark}
          onToggleTheme={toggleTheme}
          onNavigateAnalytics={() => setCurrentScreen('analytics')}
        />
      ) : (
        <AnalyticsScreen
          theme={theme}
          onBack={() => setCurrentScreen('home')}
        />
      )}
    </View>
  );
};

const App = () => {
  return (
    <SafeAreaProvider>
      <MainApp />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default App;
