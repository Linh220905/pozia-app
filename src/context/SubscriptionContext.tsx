import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { Platform } from 'react-native';
import Purchases, {
  type CustomerInfo,
  PACKAGE_TYPE,
  type PurchasesPackage,
} from 'react-native-purchases';
import { tr } from '@/i18n';

const PRO_STORAGE_KEY = '@pozia/is_pro';
const ENTITLEMENT_ID = 'pozia_pro';
const OFFERING_ID = 'pozia_default';
const REVENUECAT_IOS_KEY = process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '';

export type PlanId = 'weekly' | 'yearly';

export interface PurchaseOutcome {
  success: boolean;
  cancelled?: boolean;
  error?: string;
}

interface SubscriptionContextValue {
  isPro: boolean;
  isLoading: boolean;
  isPurchasing: boolean;
  weeklyPackage: PurchasesPackage | null;
  yearlyPackage: PurchasesPackage | null;
  purchasePlan: (plan: PlanId) => Promise<PurchaseOutcome>;
  restorePurchases: () => Promise<boolean>;
}

const SubscriptionContext = createContext<SubscriptionContextValue | undefined>(undefined);

let isConfigured = false;

function hasActiveEntitlement(info: CustomerInfo): boolean {
  return Boolean(info.entitlements.active[ENTITLEMENT_ID]);
}

function extractPackages(
  offerings: Awaited<ReturnType<typeof Purchases.getOfferings>>
): { weekly: PurchasesPackage | null; yearly: PurchasesPackage | null } {
  const offering = offerings.all[OFFERING_ID] ?? offerings.current;
  if (!offering) {
    return { weekly: null, yearly: null };
  }

  const weekly =
    offering.weekly ??
    offering.availablePackages.find(
      (pkg) =>
        pkg.packageType === PACKAGE_TYPE.WEEKLY ||
        pkg.identifier === '$rc_weekly' ||
        pkg.product.identifier.toLowerCase().includes('weekly')
    ) ??
    null;

  const yearly =
    offering.annual ??
    offering.availablePackages.find(
      (pkg) =>
        pkg.packageType === PACKAGE_TYPE.ANNUAL ||
        pkg.identifier === '$rc_annual' ||
        pkg.product.identifier.toLowerCase().includes('yearly') ||
        pkg.product.identifier.toLowerCase().includes('annual')
    ) ??
    null;

  return { weekly, yearly };
}

export function SubscriptionProvider({ children }: { children: React.ReactNode }) {
  const [isPro, setIsPro] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isPurchasing, setIsPurchasing] = useState(false);
  const [weeklyPackage, setWeeklyPackage] = useState<PurchasesPackage | null>(null);
  const [yearlyPackage, setYearlyPackage] = useState<PurchasesPackage | null>(null);

  const syncProState = useCallback(async (active: boolean) => {
    setIsPro(active);
    await AsyncStorage.setItem(PRO_STORAGE_KEY, active ? 'true' : 'false').catch(() => {});
  }, []);

  useEffect(() => {
    let mounted = true;
    let listenerRemoved = false;

    const init = async () => {
      try {
        const cached = await AsyncStorage.getItem(PRO_STORAGE_KEY);
        if (mounted && cached === 'true') {
          setIsPro(true);
        }

        if (Platform.OS !== 'ios' || !REVENUECAT_IOS_KEY) {
          return;
        }

        if (!isConfigured) {
          Purchases.configure({ apiKey: REVENUECAT_IOS_KEY });
          isConfigured = true;
        }

        Purchases.addCustomerInfoUpdateListener((info) => {
          if (mounted && !listenerRemoved) {
            void syncProState(hasActiveEntitlement(info));
          }
        });

        const [customerInfo, offerings] = await Promise.all([
          Purchases.getCustomerInfo(),
          Purchases.getOfferings(),
        ]);

        if (!mounted) return;

        await syncProState(hasActiveEntitlement(customerInfo));
        const { weekly, yearly } = extractPackages(offerings);
        setWeeklyPackage(weekly);
        setYearlyPackage(yearly);
      } catch {
        // Fallback to cached state in Expo Go or when StoreKit is unavailable
      } finally {
        if (mounted) {
          setIsLoading(false);
        }
      }
    };

    void init();

    return () => {
      mounted = false;
      listenerRemoved = true;
    };
  }, [syncProState]);

  const purchasePlan = useCallback(
    async (plan: PlanId): Promise<PurchaseOutcome> => {
      if (Platform.OS !== 'ios' || !isConfigured) {
        return {
          success: false,
          error: tr('Thanh toán chỉ khả dụng trên bản build iOS (TestFlight / App Store).', 'Purchases are only available in the iOS build (TestFlight / App Store).'),
        };
      }

      setIsPurchasing(true);
      try {
        let targetPkg = plan === 'weekly' ? weeklyPackage : yearlyPackage;

        if (!targetPkg) {
          try {
            const offerings = await Purchases.getOfferings();
            const { weekly, yearly } = extractPackages(offerings);
            setWeeklyPackage(weekly);
            setYearlyPackage(yearly);
            targetPkg = plan === 'weekly' ? weekly : yearly;
          } catch (offeringsErr) {
            console.warn('RevenueCat getOfferings failed:', offeringsErr);
          }
        }

        if (!targetPkg) {
          return {
            success: false,
            error: tr('Chưa tải được gói đăng ký từ App Store. Vui lòng thử lại sau.', 'Could not load subscriptions from the App Store. Please try again later.'),
          };
        }

        const { customerInfo } = await Purchases.purchasePackage(targetPkg);
        const active = hasActiveEntitlement(customerInfo);
        await syncProState(active);
        return { success: active };
      } catch (err: unknown) {
        const purchaseError = err as { userCancelled?: boolean; message?: string };
        if (purchaseError?.userCancelled) {
          return { success: false, cancelled: true };
        }
        return {
          success: false,
          error: purchaseError?.message ?? tr('Không thể hoàn tất thanh toán. Vui lòng thử lại.', 'Could not complete the purchase. Please try again.'),
        };
      } finally {
        setIsPurchasing(false);
      }
    },
    [weeklyPackage, yearlyPackage, syncProState]
  );

  const restorePurchases = useCallback(async (): Promise<boolean> => {
    if (Platform.OS !== 'ios' || !isConfigured) {
      const saved = await AsyncStorage.getItem(PRO_STORAGE_KEY);
      const restored = saved === 'true';
      setIsPro(restored);
      return restored;
    }

    setIsPurchasing(true);
    try {
      const customerInfo = await Purchases.restorePurchases();
      const restored = hasActiveEntitlement(customerInfo);
      await syncProState(restored);
      return restored;
    } catch {
      return false;
    } finally {
      setIsPurchasing(false);
    }
  }, [syncProState]);

  return (
    <SubscriptionContext.Provider
      value={{
        isPro,
        isLoading,
        isPurchasing,
        weeklyPackage,
        yearlyPackage,
        purchasePlan,
        restorePurchases,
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
