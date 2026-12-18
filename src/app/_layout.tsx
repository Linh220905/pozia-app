import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { StyleSheet } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { COLORS } from '@/constants/design';
import { AppStateProvider, useAppState } from '@/context/AppStateContext';
import { SubscriptionProvider, useSubscription } from '@/context/SubscriptionContext';
import { loadSavedLanguage, useLanguage } from '@/i18n';

SplashScreen.preventAutoHideAsync().catch(() => {});

function RootNavigator() {
  const { isLoading: appLoading } = useAppState();
  const { isLoading: subLoading } = useSubscription();
  const language = useLanguage();
  const [languageLoaded, setLanguageLoaded] = useState(false);

  useEffect(() => {
    loadSavedLanguage().finally(() => setLanguageLoaded(true));
  }, []);

  useEffect(() => {
    if (!appLoading && !subLoading && languageLoaded) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [appLoading, subLoading, languageLoaded]);

  return (
    <>
      <StatusBar style="dark" />
      {/* Remount on language change so every screen re-renders its text */}
      <Stack
        key={language}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: COLORS.bg },
          animation: 'fade',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="pose/[id]" />
        <Stack.Screen name="board/[id]" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
        <Stack.Screen
          name="camera"
          options={{
            presentation: 'fullScreenModal',
            animation: 'fade',
          }}
        />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <SubscriptionProvider>
          <AppStateProvider>
            <RootNavigator />
          </AppStateProvider>
        </SubscriptionProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
});
