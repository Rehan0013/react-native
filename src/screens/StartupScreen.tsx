import React, { useEffect, useRef } from 'react';
import { Text, StyleSheet, Animated, Image, Easing } from 'react-native';
import { useTheme } from '../theme/ThemeContext';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { GlassBackground } from '../components/ui/GlassBackground';
import { Spacing, Typography } from '../theme/tokens';

export const StartupScreen = () => {
  const { theme, reduceMotion } = useTheme();
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: reduceMotion ? 160 : 280,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();

    const timer = setTimeout(() => {
      navigation.replace('MainTabs');
    }, 800);

    return () => clearTimeout(timer);
  }, [fadeAnim, navigation, reduceMotion]);

  return (
    <GlassBackground>
      <Animated.View style={[styles.centerWrap, { opacity: fadeAnim }]}>
        <Image
          source={require('../../android/app/src/main/res/mipmap-xxxhdpi/ic_launcher_foreground.png')}
          style={styles.logoImage}
        />
        <Text style={[styles.title, { color: theme.textPrimary }]}>Medmity</Text>
        <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
          Pharmacy inventory &amp; counter POS
        </Text>
      </Animated.View>
    </GlassBackground>
  );
};

const styles = StyleSheet.create({
  centerWrap: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: Spacing.xl,
  },
  logoImage: {
    width: 88,
    height: 88,
    resizeMode: 'contain',
  },
  title: {
    ...Typography.largeTitle,
    marginTop: Spacing.md,
  },
  subtitle: {
    ...Typography.subhead,
    marginTop: Spacing.xs,
  },
});
