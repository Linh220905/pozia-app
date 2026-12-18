import React, { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Camera } from "expo-camera";
import * as MediaLibrary from "expo-media-library";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Svg, { Circle } from "react-native-svg";
import Animated, {
  Easing,
  FadeIn,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

import { LegalModal, type LegalDocType } from "@/components/LegalModal";
import { useAppState } from "@/context/AppStateContext";
import { useSubscription } from "@/context/SubscriptionContext";
import { POSES, type PoseCategory } from "@/data/poses";

const HOOK_BEFORE = require("../../assets/onboarding/hook_before.webp");
const HOOK_AFTER = require("../../assets/onboarding/hook_after.webp");
const PAYWALL_BEFORE = require("../../assets/onboarding/paywall_before.webp");
const PAYWALL_AFTER = require("../../assets/onboarding/paywall_after.webp");
const EMPTY_CAFE = require("../../assets/onboarding/empty_cafe.webp");
const OCCASION_STREET = require("../../assets/onboarding/occasion_street.webp");
const OCCASION_COUPLE = require("../../assets/onboarding/occasion_couple.webp");
const OCCASION_MIRROR = require("../../assets/onboarding/occasion_mirror.webp");
const OCCASION_TRAVEL = require("../../assets/onboarding/occasion_travel.webp");
const OCCASION_CAFE = require("../../assets/onboarding/occasion_cafe.webp");
const STUDIO_SOLO = require("../../assets/onboarding/studio_solo.webp");
const STUDIO_FRIENDS = require("../../assets/onboarding/studio_friends.webp");
const STUDIO_COUPLE = require("../../assets/onboarding/studio_couple.webp");
const STUDIO_GROUP = require("../../assets/onboarding/studio_group.webp");

const FULL_SHOWCASE_IDS = [
  "selfie-sf5-sunset-soft-car",
  "sitting-st4-dark-leather-drape",
  "m1-vanity-off-shoulder",
  "cafe-c6-sleeve-cradled-cheek",
  "couple-p1-leather-pillar-lean",
  "together-tg2-digital-cam-mirror",
  "st3-cognac-sofa-chin",
  "mirror-men-mm4-korean-watch-tee",
  "sitting-men-ms5-cognac-armchair-studio",
  "selfie-sf4-flower-ear-car",
  "outdoor-vn-men-mo10-yacht-white-linen",
  "mirror-men-mm7-hoodie-elevator-selfie",
];

const { width: SCREEN_W } = Dimensions.get("window");
const PAD = 22;
const INNER_W = SCREEN_W - PAD * 2;
const TOTAL_STEPS = 14;

// Video-matched Editorial Palette
const OB = {
  bg: "#FDF9FA",
  darkBg: "#120A0D",
  card: "#F5EFF1",
  cardDark: "#1B1014",
  ink: "#1E1216",
  muted: "#7A6D71",
  wine: "#6B142F",
  wineBright: "#8E1D40",
  blushRing: "#E8B7C2",
  white: "#FFFFFF",
  border: "#E8DFE2",
};

const HOOK_SLIDES = [
  {
    id: "santorini",
    before: HOOK_BEFORE,
    after: HOOK_AFTER,
    beforeCues: [
      { label: "Vai gồng cứng", top: 76, left: 16 },
      { label: "Tay ép sát người", bottom: 76, left: 18 },
    ],
    afterCues: [
      { label: "Góc nghiêng 45°", top: 72, right: 16 },
      { label: "Tựa nhẹ tự nhiên", bottom: 76, right: 18 },
    ],
  },
  {
    id: "paris",
    before: PAYWALL_BEFORE,
    after: PAYWALL_AFTER,
    beforeCues: [
      { label: "Tay đan gượng gạo", bottom: 72, left: 16 },
      { label: "Ánh nhìn hơi căng", top: 78, left: 18 },
    ],
    afterCues: [
      { label: "Nâng ly thanh lịch", bottom: 72, right: 16 },
      { label: "Nghiêng đầu tự nhiên", top: 76, right: 18 },
    ],
  },
];

const FEEL_OPTIONS = [
  "Mình hay bị đơ cứng",
  "Mình suy nghĩ quá nhiều từng chi tiết",
  "Mình thường né ống kính",
  "Mình ổn, chỉ muốn chụp đẹp hơn",
];

const STRUGGLE_OPTIONS: {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
}[] = [
  { id: "pose", label: "Mình không biết tạo dáng thế nào", icon: "body-outline" },
  {
    id: "spot",
    label: "Không biết dáng nào hợp nơi mình đứng",
    icon: "location-outline",
  },
  { id: "light", label: "Ánh sáng không bao giờ đẹp", icon: "bulb-outline" },
  {
    id: "friends",
    label: "Chụp cùng bạn bè hoặc người yêu",
    icon: "people-outline",
  },
  {
    id: "flat",
    label: "Ảnh chụp xong trông nhạt nhòa",
    icon: "sparkles-outline",
  },
];

const OCCASION_CARDS: {
  id: PoseCategory;
  title: string;
  subtitle: string;
}[] = [
  { id: "Travel", title: "Du lịch", subtitle: "Khung cảnh đẹp, lưu giữ kỷ niệm" },
  { id: "Cafe", title: "Hẹn hò & Cafe", subtitle: "Ánh đèn dịu, góc ngồi tự nhiên" },
  { id: "Street", title: "Hàng ngày", subtitle: "Ảnh đẹp mỗi ngày thật dễ dàng" },
  { id: "Couple", title: "Đi cùng người thương", subtitle: "Khoảnh khắc tình cảm tự nhiên" },
  { id: "Mirror", title: "Chụp gương", subtitle: "Góc máy gọn gàng, tôn dáng" },
];

const STUDIO_REVIEWS = [
  {
    quote:
      "“Cuối cùng cũng biết để tay ở đâu haha. Trước đây tấm nào cũng đứng y chang một kiểu.”",
    author: "Minh Anh • App Store",
  },
  {
    quote:
      "“Cực kỳ tiện mỗi lần đi cafe hay du lịch mà không biết tạo dáng sao cho tự nhiên.”",
    author: "Thảo Vy • App Store",
  },
  {
    quote:
      "“Ý tưởng dáng vừa sáng tạo vừa dễ làm theo. Nhờ bạn chụp hộ cũng chuẩn góc luôn!”",
    author: "Khánh Linh • App Store",
  },
];

function RingProgress({
  percent,
  size = 128,
  stroke = 10,
  trackColor = "#EFE7EA",
  fillColor = OB.wine,
  textColor = OB.ink,
}: {
  percent: number;
  size?: number;
  stroke?: number;
  trackColor?: string;
  fillColor?: string;
  textColor?: string;
}) {
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (Math.min(100, Math.max(0, percent)) / 100) * circ;

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={trackColor}
          strokeWidth={stroke}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          stroke={fillColor}
          strokeWidth={stroke}
          strokeDasharray={`${circ} ${circ}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <Text
        style={{
          position: "absolute",
          fontSize: size * 0.25,
          fontWeight: "800",
          color: textColor,
          letterSpacing: -0.5,
        }}
      >
        {percent}
        <Text style={{ fontSize: size * 0.14, fontWeight: "700" }}>%</Text>
      </Text>
    </View>
  );
}

export default function OnboardingScreen() {
  const insets = useSafeAreaInsets();
  const { completeOnboarding, setPreferredCategories, setPreferredGender } =
    useAppState();
  const { isPurchasing, weeklyPackage, yearlyPackage, purchasePlan } =
    useSubscription();
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  const [step, setStep] = useState(0);
  const [hookIdx, setHookIdx] = useState(0);
  const [hookView, setHookView] = useState<"before" | "after">("before");
  const [hookAuto, setHookAuto] = useState(true);
  const [hookCueStep, setHookCueStep] = useState(0);
  const [statPct, setStatPct] = useState(0);
  const [scanFound, setScanFound] = useState(false);
  const [gender, setGender] = useState<"women" | "men" | "All" | null>(null);
  const [feelChoice, setFeelChoice] = useState<string>(FEEL_OPTIONS[0]);
  const [struggles, setStruggles] = useState<string[]>(["spot"]);
  const [occasionIdx, setOccasionIdx] = useState(0);
  const [buildPct, setBuildPct] = useState(12);
  const [studioMode, setStudioMode] = useState<
    "Solo" | "Friends" | "Couple" | "Group"
  >("Solo");
  const [studioAuto, setStudioAuto] = useState(true);
  const [lookTab, setLookTab] = useState(1);
  const [selectedPlan, setSelectedPlan] = useState<"weekly" | "yearly">(
    "yearly"
  );
  const [showPaywallClose, setShowPaywallClose] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);

  // Sample real poses from local POSES library
  const womanMannequin = useMemo(
    () =>
      POSES.find((p) => p.gender === "women" && !p.isBorrowedTemp) ?? POSES[0],
    []
  );
  const manMannequin = useMemo(
    () => POSES.find((p) => p.gender === "men" && !p.isBorrowedTemp) ?? POSES[0],
    []
  );
  const coupleMannequin = useMemo(
    () =>
      POSES.find((p) => p.category === "Couple" && !p.isBorrowedTemp) ??
      POSES[0],
    []
  );
  const friendsMannequin = useMemo(
    () =>
      POSES.find((p) => p.category === "Together" && !p.isBorrowedTemp) ??
      coupleMannequin,
    [coupleMannequin]
  );

  const fullPoses = useMemo(() => {
    const map = new Map(POSES.map((p) => [p.id, p]));
    const matched = FULL_SHOWCASE_IDS.map((id) => map.get(id)).filter(
      (p): p is (typeof POSES)[number] => Boolean(p)
    );
    return matched.length >= 12 ? matched : POSES.slice(0, 12);
  }, []);

  const showcaseRow1 = useMemo(() => fullPoses.slice(0, 6), [fullPoses]);
  const showcaseRow2 = useMemo(() => fullPoses.slice(6, 12), [fullPoses]);
  const pickedPoses = useMemo(() => {
    const targetCat = OCCASION_CARDS[occasionIdx]?.id ?? "Travel";
    const list = fullPoses.filter(
      (p) =>
        (!gender || gender === "All" || p.gender === gender) &&
        p.category === targetCat
    );
    return (list.length >= 4 ? list : fullPoses).slice(0, 4);
  }, [fullPoses, gender, occasionIdx]);

  // Animated scan beam for Step 1 (Before->After) and Step 8 (Empty Cafe scan)
  const hookScanX = useSharedValue(-20);
  const hookRevealW = useSharedValue(0);
  const cafeScanY = useSharedValue(0);

  const hookScanStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: hookScanX.value }],
  }));

  const hookAfterClipStyle = useAnimatedStyle(() => ({
    width: hookRevealW.value,
  }));

  const cafeScanStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: cafeScanY.value }],
  }));

  // Step 1: 5s cycle -> 0s Before, 0.5s dot1, 1.1s dot2, 1.95s scan beam wipes After in real-time -> 2.45s After, 3.0s dot1, 3.6s dot2, 5.0s next slide
  useEffect(() => {
    if (step !== 1) return;
    setHookCueStep(0);
    const t1 = setTimeout(() => setHookCueStep(1), 500);
    const t2 = setTimeout(() => setHookCueStep(2), 1100);
    if (!hookAuto) {
      hookRevealW.value = hookView === "after" ? INNER_W : 0;
      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
      };
    }
    let tBeam: ReturnType<typeof setTimeout> | undefined;
    if (hookView === "before") {
      hookScanX.value = -20;
      hookRevealW.value = 0;
      tBeam = setTimeout(() => {
        hookScanX.value = withTiming(INNER_W + 20, {
          duration: 500,
          easing: Easing.inOut(Easing.ease),
        });
        hookRevealW.value = withTiming(INNER_W, {
          duration: 500,
          easing: Easing.inOut(Easing.ease),
        });
      }, 1950);
    } else {
      hookRevealW.value = INNER_W;
    }
    const tNext = setTimeout(
      () => {
        if (hookView === "before") {
          setHookView("after");
        } else {
          setHookView("before");
          setHookIdx((i) => (i + 1) % HOOK_SLIDES.length);
        }
      },
      hookView === "before" ? 2450 : 2550
    );
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      if (tBeam) clearTimeout(tBeam);
      clearTimeout(tNext);
    };
  }, [step, hookView, hookIdx, hookAuto, hookScanX, hookRevealW]);

  // Step 4: Animate 0% -> 57% ring
  useEffect(() => {
    if (step !== 4) return;
    setStatPct(0);
    const id = setInterval(() => {
      setStatPct((p) => {
        if (p >= 57) {
          clearInterval(id);
          return 57;
        }
        return Math.min(57, p + 4);
      });
    }, 35);
    return () => clearInterval(id);
  }, [step]);

  // Step 8 (Studio 1/4): Empty cafe scan beam -> Found pose loop
  useEffect(() => {
    if (step !== 8) return;
    setScanFound(false);
    cafeScanY.value = 0;
    cafeScanY.value = withTiming(INNER_W * 0.88, {
      duration: 1300,
      easing: Easing.inOut(Easing.ease),
    });
    const tFound = setTimeout(() => setScanFound(true), 1350);
    const loop = setInterval(() => {
      setScanFound(false);
      cafeScanY.value = 0;
      cafeScanY.value = withTiming(INNER_W * 0.88, {
        duration: 1300,
        easing: Easing.inOut(Easing.ease),
      });
      setTimeout(() => setScanFound(true), 1350);
    }, 3400);
    return () => {
      clearTimeout(tFound);
      clearInterval(loop);
    };
  }, [step, cafeScanY]);

  // Step 9 (Studio 2/4): Auto-cycle Solo -> Friends -> Couple
  useEffect(() => {
    if (step !== 9 || !studioAuto) return;
    const modes: ("Solo" | "Friends" | "Couple" | "Group")[] = [
      "Solo",
      "Friends",
      "Couple",
      "Group",
    ];
    const id = setInterval(() => {
      setStudioMode((m) => modes[(modes.indexOf(m) + 1) % modes.length]);
    }, 2200);
    return () => clearInterval(id);
  }, [step, studioAuto]);

  // Step 7: Animated "Building your studio" 0% -> 100%
  useEffect(() => {
    if (step !== 7) return;
    setBuildPct(14);
    const interval = setInterval(() => {
      setBuildPct((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          return 100;
        }
        return Math.min(100, prev + 7);
      });
    }, 160);
    return () => clearInterval(interval);
  }, [step]);

  useEffect(() => {
    if (step === 7 && buildPct === 100) {
      const t = setTimeout(() => setStep(8), 650);
      return () => clearTimeout(t);
    }
  }, [step, buildPct]);

  // Step 13 (Paywall): Reveal close X after 5 seconds
  useEffect(() => {
    if (step !== 13) {
      setShowPaywallClose(false);
      return;
    }
    setShowPaywallClose(false);
    const t = setTimeout(() => setShowPaywallClose(true), 5000);
    return () => clearTimeout(t);
  }, [step]);

  const finishOnboarding = async () => {
    setPreferredGender(gender ?? "All");
    setPreferredCategories([OCCASION_CARDS[occasionIdx]?.id ?? "Travel"]);
    completeOnboarding();
    try {
      await Camera.requestCameraPermissionsAsync();
      await MediaLibrary.requestPermissionsAsync();
    } catch {
      // Ignore permission prompt errors in simulator/web
    }
    router.replace("/(tabs)");
  };

  const toggleStruggle = (id: string) => {
    setStruggles((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const primaryStruggleLabel =
    STRUGGLE_OPTIONS.find((s) => s.id === struggles[0])?.label ??
    STRUGGLE_OPTIONS[1].label;

  const currentSlide = HOOK_SLIDES[hookIdx];

  // STEP 0: DARK SPLASH HOOK (frame_01)
  if (step === 0) {
    return (
      <View
        style={[
          styles.splashContainer,
          {
            paddingTop: insets.top + 14,
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        <Text style={styles.splashLogo}>Pozia</Text>

        <View style={styles.splashStage}>
          {/* 4 Viewfinder corner brackets */}
          <View style={[styles.corner, styles.cTL]} />
          <View style={[styles.corner, styles.cTR]} />
          <View style={[styles.corner, styles.cBL]} />
          <View style={[styles.corner, styles.cBR]} />

          <View style={styles.splashImagesRow}>
            <Image
              source={HOOK_AFTER}
              style={styles.splashRealImg}
              resizeMode="cover"
            />
            <Image
              source={womanMannequin.ghostImage}
              style={styles.splashMannequinImg}
              resizeMode="contain"
            />
          </View>
        </View>

        <View style={styles.splashBottom}>
          <Text style={styles.splashHeadline}>
            Đẹp tự nhiên{"\n"}không phải ngẫu nhiên.
          </Text>
          <Pressable
            style={styles.splashBtn}
            onPress={() => setStep(1)}
          >
            <Text style={styles.splashBtnText}>Bắt đầu</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  // STEP 13: PAYWALL (frame_53)
  if (step === 13) {
    return (
      <View
        style={[
          styles.lightContainer,
          {
            paddingTop: insets.top + 6,
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
      >
        {showPaywallClose && (
          <Animated.View
            entering={FadeIn.duration(300)}
            style={[styles.paywallCloseWrap, { top: insets.top + 10 }]}
          >
            <Pressable
              onPress={finishOnboarding}
              style={styles.paywallCloseBtn}
              hitSlop={12}
            >
              <Ionicons name="close" size={20} color="#FFFFFF" />
            </Pressable>
          </Animated.View>
        )}
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: 16 }}
        >
          {/* Side-by-side Before / After */}
          <View style={styles.paywallTopPair}>
            <View style={styles.paywallImgCard}>
              <Image
                source={PAYWALL_BEFORE}
                style={styles.fillImg}
                resizeMode="cover"
              />
              <View style={styles.paywallBadge}>
                <Text style={styles.paywallBadgeText}>TRƯỚC</Text>
              </View>
            </View>
            <View style={styles.paywallImgCard}>
              <Image
                source={PAYWALL_AFTER}
                style={styles.fillImg}
                resizeMode="cover"
              />
              <View style={styles.paywallBadge}>
                <Text style={styles.paywallBadgeText}>SAU</Text>
              </View>
            </View>
          </View>

          <Text style={styles.paywallHeadline}>
            Không phải do bạn.{"\n"}Là do{" "}
            <Text style={styles.paywallAccent}>dáng chụp.</Text>
          </Text>

          <View style={styles.paywallBenefits}>
            {[
              "Dáng ma-nơ-canh hiện trực tiếp trên camera",
              "Đủ dáng cho mọi khung cảnh & dịp đặc biệt",
              "Bộ lọc màu xu hướng như G7X, Golden Hour",
              "Đèn Ring Light & tải ảnh mẫu tùy chỉnh",
            ].map((item) => (
              <View key={item} style={styles.paywallBenefitRow}>
                <View style={styles.wineCheckDot}>
                  <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                </View>
                <Text style={styles.paywallBenefitText}>{item}</Text>
              </View>
            ))}
          </View>

          {/* Weekly vs Yearly Plan Cards */}
          <View style={styles.planRow}>
            <Pressable
              onPress={() => setSelectedPlan("weekly")}
              style={[
                styles.planBox,
                selectedPlan === "weekly" && styles.planBoxActive,
              ]}
            >
              <View style={styles.planHeadRow}>
                <Text style={styles.planTitle}>Hàng tuần</Text>
                <View
                  style={[
                    styles.radioCircle,
                    selectedPlan === "weekly" && styles.radioCircleActive,
                  ]}
                >
                  {selectedPlan === "weekly" && (
                    <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                  )}
                </View>
              </View>
              <Text style={styles.planPrice}>
                {weeklyPackage?.product.priceString ?? "49.000đ"}
              </Text>
              <Text style={styles.planUnit}>mỗi tuần</Text>
              <Text style={styles.planFoot}>Không ràng buộc</Text>
            </Pressable>

            <Pressable
              onPress={() => setSelectedPlan("yearly")}
              style={[
                styles.planBox,
                selectedPlan === "yearly" && styles.planBoxActive,
              ]}
            >
              <View style={styles.saveTag}>
                <Text style={styles.saveTagText}>-85%</Text>
              </View>
              <View style={styles.planHeadRow}>
                <Text style={styles.planTitle}>Hàng năm</Text>
                <View
                  style={[
                    styles.radioCircle,
                    selectedPlan === "yearly" && styles.radioCircleActive,
                  ]}
                >
                  {selectedPlan === "yearly" && (
                    <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                  )}
                </View>
              </View>
              <Text style={styles.planPrice}>
                {yearlyPackage?.product.priceString ?? "299.000đ"}
              </Text>
              <Text style={styles.planUnit}>mỗi năm</Text>
              <Text style={styles.planFoot}>≈ 5.750đ / tuần</Text>
            </Pressable>
          </View>

          <View style={styles.cancelRow}>
            <Ionicons
              name="shield-checkmark-outline"
              size={14}
              color={OB.muted}
            />
            <Text style={styles.cancelText}>Hủy bất cứ lúc nào</Text>
          </View>
          {purchaseError && (
            <Text style={styles.purchaseErrorText}>{purchaseError}</Text>
          )}
        </ScrollView>

        <Pressable
          style={[styles.darkCtaBtn, isPurchasing && { opacity: 0.7 }]}
          disabled={isPurchasing}
          onPress={async () => {
            setPurchaseError(null);
            const result = await purchasePlan(selectedPlan);
            if (result.success) {
              finishOnboarding();
            } else if (!result.cancelled && result.error) {
              setPurchaseError(result.error);
            }
          }}
        >
          {isPurchasing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.darkCtaText}>Tiếp tục</Text>
          )}
        </Pressable>

        <View style={[styles.legalRow, { marginTop: 12 }]}>
          {showPaywallClose && (
            <>
              <Pressable onPress={finishOnboarding}>
                <Text style={styles.legalLink}>Tiếp tục miễn phí</Text>
              </Pressable>
              <Text style={styles.legalDot}>•</Text>
            </>
          )}
          <Pressable onPress={() => setLegalDoc("terms")}>
            <Text style={styles.legalLink}>Điều khoản</Text>
          </Pressable>
          <Text style={styles.legalDot}>•</Text>
          <Pressable onPress={() => setLegalDoc("privacy")}>
            <Text style={styles.legalLink}>Bảo mật</Text>
          </Pressable>
        </View>
        <LegalModal
          visible={legalDoc !== null}
          docType={legalDoc ?? "terms"}
          onClose={() => setLegalDoc(null)}
        />
      </View>
    );
  }

  // STEPS 1..12: LIGHT EDITORIAL SHELL
  return (
    <View
      style={[
        styles.lightContainer,
        {
          paddingTop: insets.top + 8,
          paddingBottom: Math.max(insets.bottom, 18),
        },
      ]}
    >
      {/* Top Progress Bar */}
      <View style={styles.headerBar}>
        {step !== 7 ? (
          <Pressable
            onPress={() => setStep((s) => Math.max(0, s - 1))}
            style={styles.backIconBtn}
            hitSlop={10}
          >
            <Ionicons name="arrow-back" size={20} color={OB.ink} />
          </Pressable>
        ) : (
          <View style={{ width: 32 }} />
        )}
        <View style={styles.progressBg}>
          <View
            style={[
              styles.progressFg,
              { width: `${(step / (TOTAL_STEPS - 1)) * 100}%` },
            ]}
          />
        </View>
        <View style={{ width: 20 }} />
      </View>

      {/* STEP 1: BEFORE / AFTER HOOK (frame_03 - frame_18) */}
      {step === 1 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <Text style={styles.h1}>
              {hookView === "before"
                ? "Tại sao ảnh chụp mãi\nchẳng giống bạn?"
                : "Không phải do bạn.\nLà do dáng chụp."}
            </Text>
            <Text style={styles.sub}>
              {hookView === "before"
                ? "Chỉ một vài thói quen nhỏ khi đứng trước ống kính..."
                : "Cùng một chỗ, cùng khoảnh khắc, chỉ khác vài chi tiết nhỏ."}
            </Text>

            <View style={styles.hookCard}>
              {/* Base BEFORE image */}
              <Image
                source={currentSlide.before}
                style={styles.fillImg}
                resizeMode="cover"
              />
              {/* Real-time wipe-revealed AFTER image synced with scan beam */}
              <Animated.View
                style={[
                  {
                    position: "absolute",
                    top: 0,
                    left: 0,
                    bottom: 0,
                    overflow: "hidden",
                  },
                  hookAfterClipStyle,
                ]}
              >
                <Image
                  source={currentSlide.after}
                  style={{ width: INNER_W, height: "100%" }}
                  resizeMode="cover"
                />
              </Animated.View>

              {/* Before / After toggle pills */}
              <Pressable
                onPress={() => {
                  setHookAuto(false);
                  setHookView("before");
                }}
                style={[
                  styles.hookPillLeft,
                  hookView === "before" && styles.hookPillSelected,
                ]}
              >
                <Text
                  style={[
                    styles.hookPillText,
                    hookView === "before" && styles.hookPillTextSelected,
                  ]}
                >
                  Trước
                </Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setHookAuto(false);
                  setHookView("after");
                }}
                style={[
                  styles.hookPillRight,
                  hookView === "after" && styles.hookPillSelected,
                ]}
              >
                <Text
                  style={[
                    styles.hookPillText,
                    hookView === "after" && styles.hookPillTextSelected,
                  ]}
                >
                  Sau
                </Text>
              </Pressable>

              {/* Floating Callout Chips (reveal one by one like video) */}
              {(hookView === "before"
                ? currentSlide.beforeCues
                : currentSlide.afterCues
              )
                .slice(0, hookCueStep)
                .map((cue) => (
                  <Animated.View
                    key={`${hookView}-${cue.label}`}
                    entering={FadeIn.duration(240)}
                    style={[
                      styles.calloutRow,
                      {
                        top: cue.top,
                        bottom: cue.bottom,
                        left: (cue as { left?: number }).left,
                        right: (cue as { right?: number }).right,
                      },
                    ]}
                  >
                    <View
                      style={[
                        styles.calloutBubble,
                        hookView === "before" && {
                          backgroundColor: "rgba(18,10,13,0.72)",
                        },
                      ]}
                    >
                      {hookView === "after" && (
                        <Ionicons name="checkmark" size={12} color={OB.wine} />
                      )}
                      <Text
                        style={[
                          styles.calloutBubbleText,
                          hookView === "before" && { color: "#FFFFFF" },
                        ]}
                      >
                        {cue.label}
                      </Text>
                    </View>
                    <View style={styles.calloutTargetDot}>
                      <View style={styles.calloutTargetInner} />
                    </View>
                  </Animated.View>
                ))}

              {/* Scan beam sweeping across during Before->After */}
              <Animated.View style={[styles.scanBeamH, hookScanStyle]} />

              {/* Carousel Dots */}
              <View style={styles.hookDotsRow}>
                {HOOK_SLIDES.map((s, idx) => (
                  <Pressable
                    key={s.id}
                    onPress={() => setHookIdx(idx)}
                    style={[
                      styles.hookDot,
                      hookIdx === idx && styles.hookDotActive,
                    ]}
                  />
                ))}
              </View>
            </View>
          </View>

          <Pressable style={styles.darkCtaBtn} onPress={() => setStep(2)}>
            <Text style={styles.darkCtaText}>Xem cách làm</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* STEP 2: GENDER CHOICE (frame_19 - frame_20) */}
      {step === 2 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <Text style={styles.h1}>Dáng chụp nào hợp{"\n"}với bạn?</Text>
            <Text style={styles.sub}>
              Bạn có thể đổi lại bất cứ lúc nào trong Cài đặt.
            </Text>

            <View style={styles.genderPairRow}>
              <Pressable
                onPress={() => {
                  setGender("women");
                  setStep(3);
                }}
                style={styles.genderCol}
              >
                <View
                  style={[
                    styles.genderBox,
                    gender === "women" && styles.genderBoxSelected,
                  ]}
                >
                  <Image
                    source={womanMannequin.ghostImage}
                    style={styles.genderImg}
                    resizeMode="contain"
                  />
                  <View
                    style={[
                      styles.genderRadio,
                      gender === "women" && styles.genderRadioOn,
                    ]}
                  />
                </View>
                <Text style={styles.genderLabel}>Dáng Nữ</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setGender("men");
                  setStep(3);
                }}
                style={styles.genderCol}
              >
                <View
                  style={[
                    styles.genderBox,
                    gender === "men" && styles.genderBoxSelected,
                  ]}
                >
                  <Image
                    source={manMannequin.ghostImage}
                    style={styles.genderImg}
                    resizeMode="contain"
                  />
                  <View
                    style={[
                      styles.genderRadio,
                      gender === "men" && styles.genderRadioOn,
                    ]}
                  />
                </View>
                <Text style={styles.genderLabel}>Dáng Nam</Text>
              </Pressable>
            </View>

            <Pressable
              onPress={() => {
                setGender("All");
                setStep(3);
              }}
              style={{ alignItems: "center", marginTop: 28 }}
            >
              <Text style={styles.showBothText}>Xem cả hai</Text>
            </Pressable>
          </View>
          <View />
        </Animated.View>
      )}

      {/* STEP 3: WHEN SOMEONE TAKES YOUR PHOTO (frame_21) */}
      {step === 3 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <Text style={styles.h1}>
              Khi có người chụp ảnh{"\n"}cho bạn...
            </Text>
            <Text style={styles.sub}>
              Vài câu hỏi nhanh để Pozia thiết lập riêng cho bạn.
            </Text>

            <View style={styles.listGap}>
              {FEEL_OPTIONS.map((opt) => {
                const active = feelChoice === opt;
                return (
                  <Pressable
                    key={opt}
                    onPress={() => {
                      setFeelChoice(opt);
                      setTimeout(() => setStep(4), 160);
                    }}
                    style={[
                      styles.optionRow,
                      active && styles.optionRowActive,
                    ]}
                  >
                    <Text style={styles.optionRowText}>{opt}</Text>
                    <View
                      style={[
                        styles.radioCircle,
                        active && styles.radioCircleActive,
                      ]}
                    >
                      {active && (
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>
          <View />
        </Animated.View>
      )}

      {/* STEP 4: 57% SOCIAL PROOF STAT (frame_22) */}
      {step === 4 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <View style={styles.statDarkCard}>
              <RingProgress
                percent={statPct}
                size={132}
                stroke={11}
                trackColor="#2D1E23"
                fillColor={OB.blushRing}
                textColor="#FFFFFF"
              />
              <Text style={styles.statQuote}>
                người chia sẻ rằng lo lắng mình trông thế nào khiến họ mất tự
                nhiên trước ống kính.
              </Text>
              <Text style={styles.statSource}>Nguồn: Nghiên cứu toàn cầu</Text>
            </View>

            <Text style={styles.overlineWine}>ĐÃ GHI NHẬN</Text>
            <Text style={styles.h1}>Hay bị đơ? Đã có{"\n"}Pozia lo.</Text>
            <Text style={styles.sub}>
              Mỗi dáng đều chỉ rõ tay, vai và cằm đặt ở đâu. Không cần phải tự
              nghĩ.
            </Text>
          </View>

          <Pressable style={styles.darkCtaBtn} onPress={() => setStep(5)}>
            <Text style={styles.darkCtaText}>Tiếp tục</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* STEP 5: WHAT GETS IN THE WAY (frame_23) */}
      {step === 5 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <Text style={styles.h1}>
              Điều gì cản trở một{"\n"}bức ảnh đẹp?
            </Text>
            <Text style={styles.sub}>Chọn tất cả những điều bạn thấy quen.</Text>

            <View style={styles.listGap}>
              {STRUGGLE_OPTIONS.map((item) => {
                const active = struggles.includes(item.id);
                return (
                  <Pressable
                    key={item.id}
                    onPress={() => toggleStruggle(item.id)}
                    style={[
                      styles.iconOptionRow,
                      active && styles.optionRowActive,
                    ]}
                  >
                    <View style={styles.squareIconBox}>
                      <Ionicons name={item.icon} size={18} color={OB.wine} />
                    </View>
                    <Text style={styles.iconOptionText}>{item.label}</Text>
                    <View
                      style={[
                        styles.radioCircle,
                        active && styles.radioCircleActive,
                      ]}
                    >
                      {active && (
                        <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                      )}
                    </View>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View>
            <View style={styles.selectedCountRow}>
              <View style={styles.wineCheckDot}>
                <Ionicons name="checkmark" size={11} color="#FFFFFF" />
              </View>
              <Text style={styles.selectedCountText}>
                Đã chọn {struggles.length} — bạn có thể tiếp tục.
              </Text>
            </View>
            <Pressable style={styles.darkCtaBtn} onPress={() => setStep(6)}>
              <Text style={styles.darkCtaText}>Tiếp tục</Text>
            </Pressable>
          </View>
        </Animated.View>
      )}

      {/* STEP 6: ANYTHING COMING UP? (frame_24 - frame_28) */}
      {step === 6 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <Text style={styles.h1}>Sắp tới bạn có dịp gì{"\n"}không?</Text>
            <Text style={styles.sub}>Pozia sẽ chuẩn bị sẵn bộ dáng cho bạn.</Text>

            <ScrollView
              horizontal
              pagingEnabled
              snapToInterval={INNER_W}
              decelerationRate="fast"
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              onScroll={(e) => {
                const idx = Math.round(
                  e.nativeEvent.contentOffset.x / INNER_W
                );
                const clamped = Math.max(
                  0,
                  Math.min(OCCASION_CARDS.length - 1, idx)
                );
                if (clamped !== occasionIdx) {
                  setOccasionIdx(clamped);
                }
              }}
            >
              {OCCASION_CARDS.map((card, idx) => {
                const realPhotos = [
                  OCCASION_TRAVEL,
                  OCCASION_CAFE,
                  OCCASION_STREET,
                  OCCASION_COUPLE,
                  OCCASION_MIRROR,
                ];
                return (
                  <Pressable
                    key={card.id}
                    onPress={() => setOccasionIdx(idx)}
                    style={styles.occasionCard}
                  >
                    <Image
                      source={realPhotos[idx] ?? HOOK_AFTER}
                      style={styles.fillImg}
                      resizeMode="cover"
                    />
                  </Pressable>
                );
              })}
            </ScrollView>

            <View style={styles.occasionDots}>
              {OCCASION_CARDS.map((c, idx) => (
                <View
                  key={c.id}
                  style={[
                    styles.occasionDot,
                    occasionIdx === idx && styles.occasionDotActive,
                  ]}
                />
              ))}
            </View>

            <Text style={styles.occasionTitle}>
              {OCCASION_CARDS[occasionIdx].title}
            </Text>
            <Text style={styles.occasionSub}>
              {OCCASION_CARDS[occasionIdx].subtitle}
            </Text>
          </View>

          <Pressable style={styles.darkCtaBtn} onPress={() => setStep(7)}>
            <Text style={styles.darkCtaText}>Tiếp tục</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* STEP 7: BUILDING YOUR STUDIO (frame_29 - frame_32) */}
      {step === 7 && (
        <Animated.View
          entering={FadeIn.duration(220)}
          style={[styles.bodyWrap, { justifyContent: "center", alignItems: "center" }]}
        >
          <RingProgress percent={buildPct} size={136} stroke={10} />
          <Text style={[styles.h2, { marginTop: 20 }]}>
            Đang dựng Studio của bạn
          </Text>
          <Text style={styles.buildStatus}>
            {buildPct < 45
              ? "Đang lên lịch buổi chụp đầu..."
              : buildPct < 85
              ? "Đang thiết lập ánh sáng..."
              : "Hoàn tất"}
          </Text>

          <View style={[styles.listGap, { width: "100%", marginTop: 22 }]}>
            {[
              {
                k: "Buổi chụp đầu",
                v: OCCASION_CARDS[occasionIdx].title,
                done: buildPct >= 40,
              },
              {
                k: "Ánh sáng",
                v: "Ánh sáng ấm dịu phía trước",
                done: buildPct >= 75,
              },
              {
                k: "Bộ lọc",
                v: "Soft Flash, Overcast Moody",
                done: buildPct >= 98,
              },
            ].map((row) => (
              <View key={row.k} style={styles.buildItemRow}>
                <Text style={styles.buildItemKey}>{row.k}</Text>
                <Text style={styles.buildItemVal} numberOfLines={1}>
                  {row.v}
                </Text>
                <View
                  style={[
                    styles.radioCircle,
                    row.done && styles.radioCircleActive,
                  ]}
                >
                  {row.done && (
                    <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                  )}
                </View>
              </View>
            ))}
          </View>

          <Text style={[styles.downloadsText, { marginTop: 22 }]}>
            500.000+ lượt tải
          </Text>
          <View style={styles.reviewBox}>
            <Text style={styles.reviewQuote}>
              {
                STUDIO_REVIEWS[
                  buildPct < 45 ? 0 : buildPct < 85 ? 1 : 2
                ].quote
              }
            </Text>
            <Text style={styles.reviewAuthor}>
              ★★★★★{"  "}
              {
                STUDIO_REVIEWS[
                  buildPct < 45 ? 0 : buildPct < 85 ? 1 : 2
                ].author
              }
            </Text>
          </View>
        </Animated.View>
      )}

      {/* STEP 8: YOUR STUDIO 1/4 (frame_33) */}
      {step === 8 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <View style={styles.echoPill}>
              <Ionicons name="checkmark" size={13} color={OB.ink} />
              <Text style={styles.echoText} numberOfLines={1}>
                Bạn đã chọn: “{primaryStruggleLabel}”
              </Text>
            </View>

            <Text style={styles.overlineWine}>STUDIO CỦA BẠN · 1/4</Text>
            <Text style={styles.h1}>Dáng hợp nơi bạn đứng.</Text>
            <Text style={styles.sub}>
              Hướng camera vào cảnh, Pozia gợi ý dáng ngay.
            </Text>

            <View style={styles.studioFrame}>
              <Image
                source={EMPTY_CAFE}
                style={styles.fillImg}
                resizeMode="cover"
              />
              {!scanFound && (
                <Animated.View style={[styles.scanBeamV, cafeScanStyle]} />
              )}
              {scanFound && (
                <Animated.Image
                  entering={FadeIn.duration(350)}
                  source={
                    (
                      POSES.find((p) => p.id === "c1-cafe-carette-tea") ??
                      POSES.find((p) => p.category === "Cafe") ??
                      POSES[0]
                    ).cardImage
                  }
                  style={[styles.fillImg, { position: "absolute" }]}
                  resizeMode="cover"
                />
              )}
              <View style={[styles.corner, styles.cTL]} />
              <View style={[styles.corner, styles.cTR]} />
              <View style={[styles.corner, styles.cBL]} />
              <View style={[styles.corner, styles.cBR]} />
              <View
                style={[
                  styles.scanPill,
                  scanFound && { backgroundColor: OB.wine },
                ]}
              >
                <Ionicons
                  name={scanFound ? "checkmark-circle" : "scan-outline"}
                  size={14}
                  color="#FFFFFF"
                />
                <Text style={styles.scanPillText}>
                  {scanFound ? "Đã gợi ý dáng phù hợp" : "Đang quét cảnh..."}
                </Text>
              </View>
            </View>
          </View>

          <Pressable style={styles.darkCtaBtn} onPress={() => setStep(9)}>
            <Text style={styles.darkCtaText}>Tiếp tục</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* STEP 9: YOUR STUDIO 2/4 (frame_37 - frame_42) */}
      {step === 9 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <Text style={styles.overlineWine}>STUDIO CỦA BẠN · 2/4</Text>
            <Text style={styles.h1}>Dáng hiện trực tiếp{"\n"}trên camera.</Text>
            <Text style={styles.sub}>
              Đứng khớp theo khung hoặc nhờ bạn chụp hộ.
            </Text>

            <View style={styles.studioFrame}>
              <Image
                source={
                  studioMode === "Solo"
                    ? OCCASION_STREET
                    : studioMode === "Couple"
                    ? STUDIO_COUPLE
                    : studioMode === "Friends"
                    ? STUDIO_FRIENDS
                    : STUDIO_GROUP
                }
                style={styles.fillImg}
                resizeMode="cover"
              />
              <Image
                source={
                  (
                    POSES.find(
                      (p) =>
                        p.id ===
                        (studioMode === "Solo"
                          ? "e4-haussmann-trench"
                          : studioMode === "Couple"
                          ? "couple-p1-leather-pillar-lean"
                          : studioMode === "Friends"
                          ? "together-tg1-parisian-facade-duo"
                          : "together-tg5-oia-balcony-smile")
                    ) ?? womanMannequin
                  ).ghostImage
                }
                style={[styles.studioOverlayMannequin, { opacity: 0.78 }]}
                resizeMode="contain"
              />
              <View style={[styles.corner, styles.cTL]} />
              <View style={[styles.corner, styles.cTR]} />
              <View style={[styles.corner, styles.cBL]} />
              <View style={[styles.corner, styles.cBR]} />
            </View>

            <View style={styles.studioSegment}>
              {(
                [
                  { id: "Solo", label: "Một mình" },
                  { id: "Friends", label: "Bạn bè" },
                  { id: "Couple", label: "Cặp đôi" },
                  { id: "Group", label: "Nhóm" },
                ] as const
              ).map((tab) => (
                <Pressable
                  key={tab.id}
                  onPress={() => {
                    setStudioAuto(false);
                    setStudioMode(tab.id);
                  }}
                  style={[
                    styles.segTab,
                    studioMode === tab.id && styles.segTabActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.segTabText,
                      studioMode === tab.id && styles.segTabTextActive,
                    ]}
                  >
                    {tab.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable style={styles.darkCtaBtn} onPress={() => setStep(10)}>
            <Text style={styles.darkCtaText}>Tiếp tục</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* STEP 10: YOUR STUDIO 3/4 (frame_47) */}
      {step === 10 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <Text style={styles.overlineWine}>STUDIO CỦA BẠN · 3/4</Text>
            <Text style={styles.h1}>
              Ánh sáng Ring Light{"\n"}dịu da mọi lúc.
            </Text>
            <Text style={styles.sub}>
              Bật viền sáng nhẹ nhàng cho selfie thiếu sáng hoặc quán cafe tối.
              Vẫn giữ nguyên nét tự nhiên.
            </Text>

            <View
              style={[
                styles.salonCard,
                {
                  borderColor:
                    lookTab === 1
                      ? "#F4A5B8"
                      : lookTab === 2
                      ? "#FFB074"
                      : lookTab === 3
                      ? "#9DD6FF"
                      : "transparent",
                  borderWidth: lookTab === 0 ? 0 : 5,
                },
              ]}
            >
              <Image
                source={PAYWALL_AFTER}
                style={styles.fillImg}
                resizeMode="cover"
              />
            </View>

            <View style={styles.thumbRow}>
              {[
                { label: "Nguyên bản", color: "#E5E5EA" },
                { label: "Hồng phấn", color: "#F4A5B8" },
                { label: "Hoàng hôn", color: "#FFB074" },
                { label: "Sương mai", color: "#9DD6FF" },
              ].map((item, idx) => (
                <Pressable
                  key={item.label}
                  onPress={() => setLookTab(idx)}
                  style={styles.thumbCol}
                >
                  <View
                    style={[
                      styles.thumbBox,
                      lookTab === idx && styles.thumbBoxActive,
                    ]}
                  >
                    <Image
                      source={PAYWALL_AFTER}
                      style={styles.fillImg}
                      resizeMode="cover"
                    />
                    <View
                      style={[
                        styles.thumbTint,
                        { backgroundColor: item.color, opacity: idx === 0 ? 0 : 0.22 },
                      ]}
                    />
                  </View>
                  <Text style={styles.thumbLabel}>{item.label}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Pressable style={styles.darkCtaBtn} onPress={() => setStep(11)}>
            <Text style={styles.darkCtaText}>Tiếp tục</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* STEP 11: YOUR STUDIO 4/4 (frame_49) */}
      {step === 11 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <Text style={styles.overlineWine}>STUDIO CỦA BẠN · 4/4</Text>
            <Text style={styles.h1}>Một chạm hoàn thiện{"\n"}bức ảnh.</Text>
            <Text style={styles.sub}>
              Bộ lọc màu Studio tinh chỉnh sắc độ tức thì — bạn và dáng chụp vẫn
              tự nhiên như bản gốc.
            </Text>

            <View style={styles.lookGridTop}>
              <Image
                source={PAYWALL_AFTER}
                style={styles.fillImg}
                resizeMode="cover"
              />
              <Text style={styles.lookTagText}>G7X</Text>
            </View>
            <View style={styles.lookGridBottom}>
              <View style={styles.lookHalfCard}>
                <Image
                  source={HOOK_AFTER}
                  style={styles.fillImg}
                  resizeMode="cover"
                />
                <Text style={styles.lookTagText}>Golden Hour</Text>
              </View>
              <View style={styles.lookHalfCard}>
                <Image
                  source={womanMannequin.cardImage}
                  style={styles.fillImg}
                  resizeMode="cover"
                />
                <Text style={styles.lookTagText}>Studio Clean</Text>
              </View>
            </View>
          </View>

          <Pressable style={styles.darkCtaBtn} onPress={() => setStep(12)}>
            <Text style={styles.darkCtaText}>Tiếp tục</Text>
          </Pressable>
        </Animated.View>
      )}

      {/* STEP 12: 200+ POSES WAITING (frame_51) */}
      {step === 12 && (
        <Animated.View entering={FadeIn.duration(220)} style={styles.bodyWrap}>
          <View>
            <Text style={styles.h1}>
              200+ dáng chụp{"\n"}đang chờ bạn.
            </Text>
            <Text style={styles.sub}>
              Đầy đủ chủ đề Du lịch, Quán Cafe, Đường phố, Gương và Cặp đôi.
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, marginBottom: 8 }}
            >
              {showcaseRow1.map((p) => (
                <View key={p.id} style={styles.wallCard}>
                  <Image
                    source={p.ghostImage}
                    style={styles.fillImg}
                    resizeMode="contain"
                  />
                </View>
              ))}
            </ScrollView>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ gap: 8, marginBottom: 18 }}
            >
              {showcaseRow2.map((p) => (
                <View key={p.id} style={styles.wallCard}>
                  <Image
                    source={p.ghostImage}
                    style={styles.fillImg}
                    resizeMode="contain"
                  />
                </View>
              ))}
            </ScrollView>

            <View style={styles.countsRow}>
              <View>
                <Text style={styles.countNum}>160+</Text>
                <Text style={styles.countLabel}>Cá nhân</Text>
              </View>
              <View>
                <Text style={styles.countNum}>25+</Text>
                <Text style={styles.countLabel}>Cặp đôi</Text>
              </View>
              <View>
                <Text style={styles.countNum}>15+</Text>
                <Text style={styles.countLabel}>Nhóm bạn</Text>
              </View>
            </View>

            <Text style={styles.firstShootHeading}>
              Buổi chụp đầu · {OCCASION_CARDS[occasionIdx].title}
            </Text>
            <View style={styles.pickedRow}>
              {pickedPoses.map((p, idx) => (
                <View key={p.id} style={styles.pickedThumb}>
                  <Image
                    source={p.ghostImage}
                    style={styles.fillImg}
                    resizeMode="contain"
                  />
                  <View style={styles.pickedNumBadge}>
                    <Text style={styles.pickedNumText}>{idx + 1}</Text>
                  </View>
                </View>
              ))}
              <View style={[styles.pickedThumb, styles.pickedMore]}>
                <Text style={styles.pickedMoreText}>+4</Text>
              </View>
            </View>
          </View>

          <Pressable style={styles.darkCtaBtn} onPress={() => setStep(13)}>
            <Text style={styles.darkCtaText}>Tiếp tục</Text>
          </Pressable>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  // Splash Step 0
  splashContainer: {
    flex: 1,
    backgroundColor: OB.darkBg,
    paddingHorizontal: PAD,
    justifyContent: "space-between",
  },
  splashLogo: {
    fontFamily: Platform.OS === "ios" ? "Georgia" : "serif",
    fontStyle: "italic",
    fontSize: 34,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: 1,
  },
  splashStage: {
    flex: 1,
    marginVertical: 18,
    position: "relative",
    justifyContent: "center",
  },
  splashImagesRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    padding: 12,
  },
  splashRealImg: {
    width: "48%",
    height: "84%",
    borderRadius: 18,
  },
  splashMannequinImg: {
    width: "48%",
    height: "92%",
  },
  splashBottom: {
    gap: 20,
  },
  splashHeadline: {
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: -0.6,
  },
  splashBtn: {
    backgroundColor: "#F6F0EC",
    borderRadius: 999,
    paddingVertical: 17,
    alignItems: "center",
  },
  splashBtnText: {
    fontSize: 16.5,
    fontWeight: "700",
    color: OB.ink,
  },

  // Light Editorial Shell
  lightContainer: {
    flex: 1,
    backgroundColor: OB.bg,
    paddingHorizontal: PAD,
  },
  headerBar: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    marginBottom: 16,
  },
  backIconBtn: {
    width: 32,
    height: 32,
    alignItems: "flex-start",
    justifyContent: "center",
  },
  progressBg: {
    flex: 1,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#EAE2E5",
    overflow: "hidden",
  },
  progressFg: {
    height: "100%",
    backgroundColor: OB.ink,
    borderRadius: 2,
  },
  bodyWrap: {
    flex: 1,
    justifyContent: "space-between",
  },
  h1: {
    fontSize: 29,
    lineHeight: 34,
    fontWeight: "800",
    color: OB.ink,
    letterSpacing: -0.6,
    marginBottom: 8,
  },
  h2: {
    fontSize: 24,
    lineHeight: 30,
    fontWeight: "800",
    color: OB.ink,
    letterSpacing: -0.4,
  },
  sub: {
    fontSize: 15,
    lineHeight: 21,
    color: OB.muted,
    marginBottom: 18,
  },
  overlineWine: {
    fontSize: 11.5,
    fontWeight: "700",
    letterSpacing: 1.2,
    color: OB.wine,
    marginBottom: 6,
  },
  fillImg: {
    width: "100%",
    height: "100%",
  },
  darkCtaBtn: {
    backgroundColor: OB.ink,
    borderRadius: 999,
    paddingVertical: 17,
    alignItems: "center",
  },
  darkCtaText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },

  // Step 1: Hook Card
  hookCard: {
    width: "100%",
    height: INNER_W * 1.15,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: OB.cardDark,
    position: "relative",
  },
  hookPillLeft: {
    position: "absolute",
    top: 14,
    left: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(30,18,22,0.55)",
  },
  hookPillRight: {
    position: "absolute",
    top: 14,
    right: 14,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: "rgba(30,18,22,0.55)",
  },
  hookPillSelected: {
    backgroundColor: "#FFFFFF",
  },
  hookPillText: {
    fontSize: 12.5,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  hookPillTextSelected: {
    color: OB.ink,
  },
  calloutRow: {
    position: "absolute",
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  calloutBubble: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 3,
  },
  calloutBubbleText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: OB.ink,
  },
  calloutTargetDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  calloutTargetInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: OB.wine,
  },
  hookDotsRow: {
    position: "absolute",
    bottom: 14,
    alignSelf: "center",
    flexDirection: "row",
    gap: 6,
  },
  hookDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  hookDotActive: {
    width: 20,
    backgroundColor: "#FFFFFF",
  },

  // Step 2: Gender
  genderPairRow: {
    flexDirection: "row",
    gap: 12,
    marginTop: 8,
  },
  genderCol: {
    flex: 1,
    alignItems: "center",
  },
  genderBox: {
    width: "100%",
    height: INNER_W * 0.72,
    borderRadius: 20,
    backgroundColor: OB.card,
    padding: 10,
    position: "relative",
    borderWidth: 2,
    borderColor: "transparent",
  },
  genderBoxSelected: {
    borderColor: OB.wine,
  },
  genderImg: {
    width: "100%",
    height: "100%",
  },
  genderRadio: {
    position: "absolute",
    top: 12,
    right: 12,
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#A99B9F",
    backgroundColor: "#FFFFFF",
  },
  genderRadioOn: {
    borderColor: OB.wine,
    backgroundColor: OB.wine,
  },
  genderLabel: {
    marginTop: 10,
    fontSize: 15,
    fontWeight: "700",
    color: OB.ink,
  },
  showBothText: {
    fontSize: 15,
    fontWeight: "600",
    color: OB.muted,
  },

  // Step 3 & 5: Options
  listGap: {
    gap: 12,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: OB.card,
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  optionRowActive: {
    borderColor: OB.wine,
    backgroundColor: "#F3E7EB",
  },
  optionRowText: {
    fontSize: 15.5,
    fontWeight: "600",
    color: OB.ink,
    flex: 1,
    paddingRight: 10,
  },
  iconOptionRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: OB.card,
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    gap: 12,
    borderWidth: 1.5,
    borderColor: "transparent",
  },
  squareIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  iconOptionText: {
    fontSize: 15,
    fontWeight: "600",
    color: OB.ink,
    flex: 1,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#B7AAB0",
    alignItems: "center",
    justifyContent: "center",
  },
  radioCircleActive: {
    backgroundColor: OB.wine,
    borderColor: OB.wine,
  },
  selectedCountRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginBottom: 12,
  },
  wineCheckDot: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: OB.wine,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedCountText: {
    fontSize: 13.5,
    fontWeight: "600",
    color: OB.ink,
  },

  // Step 4: 57% Stat
  statDarkCard: {
    backgroundColor: OB.cardDark,
    borderRadius: 26,
    paddingVertical: 28,
    paddingHorizontal: 22,
    alignItems: "center",
    marginBottom: 24,
  },
  statQuote: {
    fontSize: 17,
    lineHeight: 24,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
    marginTop: 18,
  },
  statSource: {
    fontSize: 12,
    color: "#9E8D93",
    marginTop: 12,
  },

  // Step 6: Occasion Carousel
  occasionCard: {
    width: INNER_W,
    height: INNER_W * 1.04,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: OB.card,
  },
  occasionDots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    marginTop: 16,
    marginBottom: 12,
  },
  occasionDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#DCD2D5",
  },
  occasionDotActive: {
    width: 18,
    backgroundColor: OB.ink,
  },
  occasionTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: OB.ink,
    textAlign: "center",
  },
  occasionSub: {
    fontSize: 14,
    color: OB.muted,
    textAlign: "center",
    marginTop: 4,
  },

  // Step 7: Building Studio
  buildStatus: {
    fontSize: 14,
    fontWeight: "600",
    color: OB.wine,
    marginTop: 4,
  },
  buildItemRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: OB.card,
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 10,
  },
  buildItemKey: {
    fontSize: 14,
    fontWeight: "700",
    color: OB.ink,
  },
  buildItemVal: {
    flex: 1,
    fontSize: 13.5,
    color: OB.muted,
  },
  downloadsText: {
    fontSize: 13,
    fontWeight: "600",
    color: OB.muted,
    textAlign: "center",
    marginBottom: 8,
  },
  reviewBox: {
    width: "100%",
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: OB.border,
  },
  reviewQuote: {
    fontSize: 13.5,
    lineHeight: 19,
    color: OB.ink,
  },
  reviewAuthor: {
    fontSize: 12,
    fontWeight: "600",
    color: OB.wine,
    marginTop: 8,
  },

  // Steps 8-11: Your Studio 1/4 - 4/4
  echoPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: OB.card,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 14,
  },
  echoText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: OB.ink,
  },
  studioFrame: {
    width: "100%",
    height: INNER_W * 0.92,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: OB.darkBg,
    position: "relative",
    justifyContent: "center",
    alignItems: "center",
  },
  studioOverlayMannequin: {
    position: "absolute",
    width: "65%",
    height: "88%",
    right: 6,
    bottom: 0,
    opacity: 0.9,
  },
  corner: {
    position: "absolute",
    width: 24,
    height: 24,
    borderColor: "#FFFFFF",
  },
  cTL: { top: 14, left: 14, borderTopWidth: 2.5, borderLeftWidth: 2.5 },
  cTR: { top: 14, right: 14, borderTopWidth: 2.5, borderRightWidth: 2.5 },
  cBL: { bottom: 14, left: 14, borderBottomWidth: 2.5, borderLeftWidth: 2.5 },
  cBR: { bottom: 14, right: 14, borderBottomWidth: 2.5, borderRightWidth: 2.5 },
  scanPill: {
    position: "absolute",
    top: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "rgba(18,10,13,0.72)",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  scanBeamH: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    width: 6,
    backgroundColor: "rgba(255,255,255,0.92)",
    shadowColor: "#F4A5B8",
    shadowOpacity: 0.95,
    shadowRadius: 16,
  },
  scanBeamV: {
    position: "absolute",
    left: 0,
    right: 0,
    top: 0,
    height: 3,
    backgroundColor: "rgba(255,255,255,0.9)",
    shadowColor: "#F4A5B8",
    shadowOpacity: 0.9,
    shadowRadius: 12,
  },
  scanPillText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  camMetaText: {
    position: "absolute",
    bottom: 18,
    left: 26,
    fontSize: 11.5,
    fontWeight: "600",
    color: "rgba(255,255,255,0.8)",
  },
  studioSegment: {
    flexDirection: "row",
    backgroundColor: OB.card,
    borderRadius: 999,
    padding: 4,
    marginTop: 14,
  },
  segTab: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 999,
    alignItems: "center",
  },
  segTabActive: {
    backgroundColor: OB.ink,
  },
  segTabText: {
    fontSize: 13,
    fontWeight: "600",
    color: OB.muted,
  },
  segTabTextActive: {
    color: "#FFFFFF",
  },
  salonCard: {
    width: INNER_W * 0.62,
    height: INNER_W * 0.72,
    borderRadius: 22,
    overflow: "hidden",
    alignSelf: "center",
    marginBottom: 16,
  },
  thumbRow: {
    flexDirection: "row",
    gap: 10,
  },
  thumbCol: {
    flex: 1,
    alignItems: "center",
  },
  thumbBox: {
    width: "100%",
    height: 76,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 2,
    borderColor: "transparent",
  },
  thumbBoxActive: {
    borderColor: OB.wine,
  },
  thumbTint: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  thumbLabel: {
    fontSize: 11.5,
    fontWeight: "600",
    color: OB.ink,
    marginTop: 5,
  },
  lookGridTop: {
    width: "100%",
    height: INNER_W * 0.5,
    borderRadius: 20,
    overflow: "hidden",
    marginBottom: 10,
    position: "relative",
  },
  lookGridBottom: {
    flexDirection: "row",
    gap: 10,
  },
  lookHalfCard: {
    flex: 1,
    height: INNER_W * 0.44,
    borderRadius: 20,
    overflow: "hidden",
    position: "relative",
    backgroundColor: OB.card,
  },
  lookTagText: {
    position: "absolute",
    bottom: 10,
    left: 12,
    fontSize: 13.5,
    fontWeight: "700",
    color: "#FFFFFF",
    textShadowColor: "rgba(0,0,0,0.6)",
    textShadowRadius: 4,
  },

  // Step 12: Showcase
  wallCard: {
    width: 88,
    height: 118,
    borderRadius: 14,
    backgroundColor: OB.card,
    padding: 2,
    overflow: "hidden",
  },
  countsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingRight: 20,
    marginBottom: 16,
  },
  countNum: {
    fontSize: 22,
    fontWeight: "800",
    color: OB.ink,
  },
  countLabel: {
    fontSize: 13,
    color: OB.muted,
  },
  firstShootHeading: {
    fontSize: 15,
    fontWeight: "700",
    color: OB.ink,
    marginBottom: 10,
  },
  pickedRow: {
    flexDirection: "row",
    gap: 8,
  },
  pickedThumb: {
    flex: 1,
    height: 76,
    borderRadius: 12,
    backgroundColor: OB.card,
    padding: 4,
    position: "relative",
  },
  pickedNumBadge: {
    position: "absolute",
    top: 4,
    left: 4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: OB.ink,
    alignItems: "center",
    justifyContent: "center",
  },
  pickedNumText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  pickedMore: {
    alignItems: "center",
    justifyContent: "center",
  },
  pickedMoreText: {
    fontSize: 14,
    fontWeight: "700",
    color: OB.muted,
  },

  // Step 13: Paywall
  paywallTopPair: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  paywallImgCard: {
    flex: 1,
    height: INNER_W * 0.68,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: OB.card,
    position: "relative",
  },
  paywallBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(30,18,22,0.68)",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  paywallBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  paywallCloseWrap: {
    position: "absolute",
    right: PAD + 8,
    zIndex: 20,
  },
  paywallCloseBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  paywallHeadline: {
    fontSize: 28,
    lineHeight: 33,
    fontWeight: "800",
    color: OB.ink,
    letterSpacing: -0.6,
    marginBottom: 14,
  },
  paywallAccent: {
    color: OB.wineBright,
    fontStyle: "italic",
  },
  paywallBenefits: {
    gap: 9,
    marginBottom: 16,
  },
  paywallBenefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  paywallBenefitText: {
    fontSize: 14.5,
    fontWeight: "500",
    color: OB.ink,
    flex: 1,
  },
  planRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 10,
  },
  planBox: {
    flex: 1,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: OB.border,
    backgroundColor: "#FFFFFF",
    padding: 14,
    position: "relative",
  },
  planBoxActive: {
    borderColor: OB.ink,
    borderWidth: 2,
  },
  saveTag: {
    position: "absolute",
    top: -10,
    alignSelf: "center",
    backgroundColor: OB.wine,
    paddingHorizontal: 10,
    paddingVertical: 2,
    borderRadius: 999,
  },
  saveTagText: {
    fontSize: 10.5,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  planHeadRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  planTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: OB.muted,
  },
  planPrice: {
    fontSize: 22,
    fontWeight: "800",
    color: OB.ink,
    textAlign: "center",
  },
  planUnit: {
    fontSize: 12.5,
    color: OB.muted,
    textAlign: "center",
  },
  planFoot: {
    fontSize: 11.5,
    color: OB.muted,
    textAlign: "center",
    marginTop: 10,
  },
  cancelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    marginBottom: 8,
  },
  cancelText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: OB.muted,
  },
  legalRow: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  legalLink: {
    fontSize: 11.5,
    color: OB.muted,
  },
  legalDot: {
    fontSize: 11.5,
    color: OB.muted,
  },
  purchaseErrorText: {
    fontSize: 12.5,
    color: OB.wine,
    textAlign: "center",
    marginTop: 6,
  },
});
