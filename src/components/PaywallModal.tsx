import { Ionicons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, { FadeIn } from "react-native-reanimated";
import { LegalModal, type LegalDocType } from "@/components/LegalModal";
import { type PlanId, useSubscription } from "@/context/SubscriptionContext";

const PAYWALL_BEFORE = require("../../assets/onboarding/paywall_before.webp");
const PAYWALL_AFTER = require("../../assets/onboarding/paywall_after.webp");

const { width: SCREEN_W } = Dimensions.get("window");
const INNER_W = SCREEN_W - 44;

const OB = {
  bg: "#FDF9FA",
  card: "#F5EFF1",
  ink: "#1E1216",
  muted: "#7A6D71",
  wine: "#6B142F",
  wineBright: "#8E1D40",
  border: "#E8DFE2",
};

interface PaywallModalProps {
  visible: boolean;
  onClose: () => void;
  onUnlocked?: () => void;
  closeLabel?: string;
}

export function PaywallModal({
  visible,
  onClose,
  onUnlocked,
}: PaywallModalProps) {
  const insets = useSafeAreaInsets();
  const {
    isPurchasing,
    weeklyPackage,
    yearlyPackage,
    purchasePlan,
    restorePurchases,
  } = useSubscription();
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("yearly");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showClose, setShowClose] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);

  useEffect(() => {
    if (!visible) {
      setShowClose(false);
      setStatusMessage(null);
      return;
    }
    setShowClose(false);
    const t = setTimeout(() => setShowClose(true), 5000);
    return () => clearTimeout(t);
  }, [visible]);

  const handleUnlock = async () => {
    setStatusMessage(null);
    const result = await purchasePlan(selectedPlan);
    if (result.success) {
      onUnlocked?.();
      onClose();
    } else if (!result.cancelled && result.error) {
      setStatusMessage(result.error);
    }
  };

  const handleRestore = async () => {
    const restored = await restorePurchases();
    if (restored) {
      onUnlocked?.();
      onClose();
    } else {
      setStatusMessage("Không tìm thấy gói Pro đang hoạt động trên máy này.");
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={() => {
        if (showClose) onClose();
      }}
    >
      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: Math.max(insets.bottom, 16),
          },
        ]}
      >
        {showClose && (
          <Animated.View
            entering={FadeIn.duration(300)}
            style={[styles.closeWrap, { top: Math.max(insets.top, 16) }]}
          >
            <Pressable
              onPress={onClose}
              style={styles.closeBtn}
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
          <View style={styles.topPair}>
            <View style={styles.imgCard}>
              <Image
                source={PAYWALL_BEFORE}
                style={styles.fillImg}
                resizeMode="cover"
              />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>TRƯỚC</Text>
              </View>
            </View>
            <View style={styles.imgCard}>
              <Image
                source={PAYWALL_AFTER}
                style={styles.fillImg}
                resizeMode="cover"
              />
              <View style={styles.badge}>
                <Text style={styles.badgeText}>SAU</Text>
              </View>
            </View>
          </View>

          <Text style={styles.headline}>
            Không phải do bạn.{"\n"}Là do{" "}
            <Text style={styles.accent}>dáng chụp.</Text>
          </Text>

          <View style={styles.benefits}>
            {[
              "Dáng ma-nơ-canh hiện trực tiếp trên camera",
              "Đủ dáng cho mọi khung cảnh & dịp đặc biệt",
              "Bộ lọc màu xu hướng như G7X, Golden Hour",
              "Đèn Ring Light & tải ảnh mẫu tùy chỉnh",
            ].map((item) => (
              <View key={item} style={styles.benefitRow}>
                <View style={styles.wineDot}>
                  <Ionicons name="checkmark" size={12} color="#FFFFFF" />
                </View>
                <Text style={styles.benefitText}>{item}</Text>
              </View>
            ))}
          </View>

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
                    styles.radio,
                    selectedPlan === "weekly" && styles.radioActive,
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
                    styles.radio,
                    selectedPlan === "yearly" && styles.radioActive,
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

          {statusMessage && (
            <Text style={styles.statusText}>{statusMessage}</Text>
          )}
        </ScrollView>

        <Pressable
          style={[styles.ctaBtn, isPurchasing && { opacity: 0.7 }]}
          onPress={handleUnlock}
          disabled={isPurchasing}
        >
          {isPurchasing ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.ctaText}>Tiếp tục</Text>
          )}
        </Pressable>

        <View style={[styles.legalRow, { marginTop: 12 }]}>
          {showClose && (
            <>
              <Pressable onPress={onClose}>
                <Text style={styles.legalLink}>Tiếp tục miễn phí</Text>
              </Pressable>
              <Text style={styles.legalDot}>•</Text>
            </>
          )}
          <Pressable onPress={handleRestore}>
            <Text style={styles.legalLink}>Khôi phục</Text>
          </Pressable>
          <Text style={styles.legalDot}>•</Text>
          <Pressable onPress={() => setLegalDoc("terms")}>
            <Text style={styles.legalLink}>Điều khoản</Text>
          </Pressable>
          <Text style={styles.legalDot}>•</Text>
          <Pressable onPress={() => setLegalDoc("privacy")}>
            <Text style={styles.legalLink}>Bảo mật</Text>
          </Pressable>
        </View>
      </View>
      <LegalModal
        visible={legalDoc !== null}
        docType={legalDoc ?? "terms"}
        onClose={() => setLegalDoc(null)}
      />
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: OB.bg,
    paddingHorizontal: 22,
  },
  topPair: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 16,
  },
  imgCard: {
    flex: 1,
    height: INNER_W * 0.66,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: OB.card,
    position: "relative",
  },
  fillImg: {
    width: "100%",
    height: "100%",
  },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(30,18,22,0.68)",
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  closeWrap: {
    position: "absolute",
    right: 30,
    zIndex: 20,
  },
  closeBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "rgba(0,0,0,0.45)",
    alignItems: "center",
    justifyContent: "center",
  },
  headline: {
    fontSize: 28,
    lineHeight: 33,
    fontWeight: "800",
    color: OB.ink,
    letterSpacing: -0.6,
    marginBottom: 14,
  },
  accent: {
    color: OB.wineBright,
    fontStyle: "italic",
  },
  benefits: {
    gap: 9,
    marginBottom: 16,
  },
  benefitRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  wineDot: {
    width: 19,
    height: 19,
    borderRadius: 10,
    backgroundColor: OB.wine,
    alignItems: "center",
    justifyContent: "center",
  },
  benefitText: {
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
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: "#B7AAB0",
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: {
    backgroundColor: OB.wine,
    borderColor: OB.wine,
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
  statusText: {
    fontSize: 12.5,
    color: OB.wine,
    textAlign: "center",
    marginTop: 4,
  },
  ctaBtn: {
    backgroundColor: OB.ink,
    borderRadius: 999,
    paddingVertical: 17,
    alignItems: "center",
  },
  ctaText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  downloadsText: {
    fontSize: 12.5,
    fontWeight: "600",
    color: OB.muted,
    textAlign: "center",
    marginTop: 8,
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
});
