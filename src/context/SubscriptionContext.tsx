import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

const PRO_STORAGE_KEY = '@pozia/is_pro';

interface SubscriptionContextValue {
  isPro: boolean;
  isLoading: boolean;
  unlockPro: () => Promise<void>;
  restorePurchases: () => Promise<boolean>;
  toggleProDev: () => Promise<void>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined);

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(PRO_STORAGE_KEY)
      .then((value) => {
        if (mounted && value === 'true') {
          setIsPro(true);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (mounted) setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const unlockPro = useCallback(async () => {
    setIsPro(true);
    await AsyncStorage.setItem(PRO_STORAGE_KEY, 'true');
  }, []);

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    const saved = await AsyncStorage.getItem(PRO_STORAGE_KEY);
    const restored = saved === 'true';
    setIsPro(restored);
    return restored;
  }, []);

  const toggleProDev = useCallback(async () => {
    setIsPro((prev) => {
      const next = !prev;
      AsyncStorage.setItem(PRO_STORAGE_KEY, next ? 'true' : 'false').catch(() => {});
      return next;
    });
  }, []);

  return (
    <SubscriptionContext.Provider
      value={{
        isPro,
        isLoading,
        unlockPro,
        restorePurchases,
        toggleProDev,
      }}
    >
      {children}
    </SubscriptionContext.Provider>
  );
}

export function useSubscription(): SubscriptionContextValue {
  const ctx = useContext(SubscriptionContext);
  if (!ctx) {
    throw new Error('useSubscription must be used within a SubscriptionProvider');
  }
  return ctx;
}
