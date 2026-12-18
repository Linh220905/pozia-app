import React from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { COLORS, RADIUS, SPACING } from "@/constants/design";
import { tr } from "@/i18n";

export type LegalDocType = "terms" | "privacy";

interface LegalSection {
  heading: string;
  body: string;
}

const getTerms = (): LegalSection[] => [
  {
    heading: tr("1. Giới thiệu dịch vụ Pozia", "1. About Pozia"),
    body: tr(
      "Pozia là ứng dụng hỗ trợ tạo dáng chụp ảnh hoạt động cục bộ trên thiết bị di động. Bằng việc sử dụng ứng dụng, bạn đồng ý với các điều khoản dưới đây.",
      "Pozia is a photo posing assistant that runs locally on your mobile device. By using the app, you agree to the terms below."
    ),
  },
  {
    heading: tr("2. Gói đăng ký Pozia Pro", "2. Pozia Pro subscription"),
    body: tr(
      "• Thanh toán được tính vào tài khoản Apple ID / Google Play của bạn khi xác nhận mua.\n• Gói đăng ký tự động gia hạn trừ khi bạn tắt tự động gia hạn ít nhất 24 giờ trước khi kết thúc chu kỳ hiện tại.\n• Bạn có thể quản lý hoặc hủy gói bất cứ lúc nào trong phần Cài đặt tài khoản App Store / Google Play.",
      "• Payment is charged to your Apple ID / Google Play account at confirmation of purchase.\n• The subscription renews automatically unless auto-renew is turned off at least 24 hours before the end of the current period.\n• You can manage or cancel your subscription at any time in your App Store / Google Play account settings."
    ),
  },
  {
    heading: tr("3. Quyền sở hữu nội dung", "3. Content ownership"),
    body: tr(
      "Mọi bức ảnh bạn chụp bằng Pozia thuộc quyền sở hữu hoàn toàn của bạn. Kho dáng mẫu và hình ảnh minh họa trong Pozia chỉ phục vụ mục đích tham khảo tạo dáng cá nhân.",
      "All photos you take with Pozia belong entirely to you. The pose library and illustrations in Pozia are for personal posing reference only."
    ),
  },
];

const getPrivacy = (): LegalSection[] => [
  {
    heading: tr("1. Xử lý 100% trên thiết bị", "1. 100% on-device processing"),
    body: tr(
      "Pozia được thiết kế ưu tiên quyền riêng tư: mọi hình ảnh camera, ảnh chụp và ảnh bạn chọn làm khung mẫu tùy chỉnh đều được xử lý và lưu trực tiếp trên điện thoại của bạn, không tải lên máy chủ bên ngoài.",
      "Pozia is built privacy-first: the camera feed, your photos and any image you choose as a custom overlay are processed and stored directly on your phone and never uploaded to external servers."
    ),
  },
  {
    heading: tr("2. Quyền truy cập Camera & Ảnh", "2. Camera & Photos access"),
    body: tr(
      "• Quyền Camera: chỉ dùng để hiển thị khung dẫn hướng ma-nơ-canh và chụp ảnh.\n• Quyền Thư viện ảnh: chỉ dùng để lưu ảnh bạn vừa chụp hoặc chọn ảnh cá nhân làm lớp phủ tham khảo.",
      "• Camera: used only to show the mannequin guide and take photos.\n• Photo Library: used only to save the photos you take or to pick a personal photo as a reference overlay."
    ),
  },
  {
    heading: tr("3. Xóa dữ liệu cá nhân", "3. Deleting your data"),
    body: tr(
      "Bạn có thể xóa toàn bộ dữ liệu đã lưu trên máy (bảng lưu, dáng yêu thích, tùy chọn cá nhân) bất cứ lúc nào tại mục Hồ sơ → Xóa dữ liệu & đặt lại ứng dụng.",
      "You can delete all data stored on your device (boards, liked poses, preferences) at any time in Profile → Delete data & reset."
    ),
  },
];

interface LegalModalProps {
  visible: boolean;
  docType: LegalDocType;
  onClose: () => void;
}

export function LegalModal({ visible, docType, onClose }: LegalModalProps) {
  const insets = useSafeAreaInsets();
  const isTerms = docType === "terms";

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View
        style={[
          styles.container,
          {
            paddingTop: Math.max(insets.top, 16),
            paddingBottom: Math.max(insets.bottom, 20),
          },
        ]}
      >
        <View style={styles.header}>
          <Text style={styles.title}>
            {isTerms
              ? tr("Điều khoản sử dụng", "Terms of Use")
              : tr("Chính sách bảo mật", "Privacy Policy")}
          </Text>
          <Pressable onPress={onClose} style={styles.closeBtn} hitSlop={10}>
            <Ionicons name="close" size={20} color={COLORS.textPrimary} />
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.body}
        >
          {(isTerms ? getTerms() : getPrivacy()).map((section) => (
            <React.Fragment key={section.heading}>
              <Text style={styles.heading}>{section.heading}</Text>
              <Text style={styles.para}>{section.body}</Text>
            </React.Fragment>
          ))}
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: SPACING.lg,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  body: {
    paddingVertical: 18,
    gap: 10,
  },
  heading: {
    fontSize: 15.5,
    fontWeight: "700",
    color: COLORS.textPrimary,
    marginTop: 8,
  },
  para: {
    fontSize: 14.5,
    lineHeight: 22,
    color: COLORS.textSecondary,
  },
});
