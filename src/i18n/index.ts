import AsyncStorage from '@react-native-async-storage/async-storage';
import { getLocales } from 'expo-localization';
import { useSyncExternalStore } from 'react';

export type Language = 'vi' | 'en';

const STORAGE_KEY = '@pozia/language';

// Default: device language (Vietnamese on Vietnamese devices, English elsewhere).
let current: Language = getLocales()[0]?.languageCode === 'vi' ? 'vi' : 'en';
const listeners = new Set<() => void>();

function notify(): void {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getLanguage(): Language {
  return current;
}

/** Pick the string for the current app language. Call it during render. */
export function tr(vi: string, en: string): string {
  return current === 'vi' ? vi : en;
}

/** Apply the language the user picked earlier, if any. */
export async function loadSavedLanguage(): Promise<void> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if ((saved === 'vi' || saved === 'en') && saved !== current) {
      current = saved;
      notify();
    }
  } catch {
    // Keep the device language when storage is unavailable.
  }
}

export function setLanguage(language: Language): void {
  if (language === current) return;
  current = language;
  notify();
  AsyncStorage.setItem(STORAGE_KEY, language).catch(() => {});
}

export function useLanguage(): Language {
  return useSyncExternalStore(subscribe, getLanguage, getLanguage);
}
