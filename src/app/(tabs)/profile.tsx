import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { LegalModal, type LegalDocType } from '@/components/LegalModal';
import { PaywallModal } from '@/components/PaywallModal';
import { PoziaLogo } from '@/components/PoziaLogo';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/design';
import { useAppState } from '@/context/AppStateContext';
import { useSubscription } from '@/context/SubscriptionContext';
import { POSES } from '@/data/poses';

export default function ProfileScreen() {
  const { isPro, restorePurchases, toggleProDev } = useSubscription();
  const { bookmarkedIds, boards, resetOnboarding, clearAllData } = useAppState();
  const [paywallVisible, setPaywallVisible] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleRestore = async () => {
    const ok = await restorePurchases();
    setNotice(ok ? 'Đã khôi phục Pozia Pro!' : 'Chưa tìm thấy gói Pro trên thiết bị này.');
  };

  const handleDeleteData = () => {
    Alert.alert(
      'Xóa toàn bộ dữ liệu?',
      'Thao tác này sẽ xóa toàn bộ Bảng lưu, dáng đã thích và tùy chọn cá nhân trên thiết bị này.',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa dữ liệu',
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            router.replace('/onboarding');
          },
        },
      ]
    );
  };

  const handleReplayOnboarding = async () => {
    await resetOnboarding();
    router.replace('/onboarding');
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <PoziaLogo size={42} />
          <View>
            <Text style={styles.title}>Hồ sơ Pozia</Text>
            <Text style={styles.subtitle}>Studio tạo dáng 100% Offline</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{bookmarkedIds.length}</Text>
            <Text style={styles.statLabel}>Đã thích</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{boards.length}</Text>
            <Text style={styles.statLabel}>Bảng lưu</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{isPro ? POSES.length : 10}</Text>
            <Text style={styles.statLabel}>Đã mở</Text>
          </View>
        </View>

        {/* Membership Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>THÀNH VIÊN</Text>
          <View style={styles.group}>
            <Pressable
              onPress={() => setPaywallVisible(true)}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            >
              <View style={styles.rowLeft}>
                <Ionicons name="sparkles-outline" size={20} color={COLORS.rose} />
                <Text style={styles.rowTitle}>
                  {isPro ? 'Pozia Pro đang kích hoạt' : 'Nâng cấp Pozia Pro'}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              onPress={handleRestore}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            >
              <View style={styles.rowLeft}>
                <Ionicons name="refresh-outline" size={20} color={COLORS.textPrimary} />
                <Text style={styles.rowTitle}>Khôi phục giao dịch</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>
        </View>

        {/* Developer Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>KIỂM THỬ & NHÀ PHÁT TRIỂN</Text>
          <View style={styles.group}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Ionicons name="code-slash-outline" size={20} color={COLORS.textPrimary} />
                <Text style={styles.rowTitle}>Bật chế độ Pro (Dev)</Text>
              </View>
              <Switch
                value={isPro}
                onValueChange={toggleProDev}
                trackColor={{ false: '#E5E5EA', true: COLORS.rose }}
                thumbColor="#FFFFFF"
              />
            </View>

            <View style={styles.divider} />

            <Pressable
              onPress={handleReplayOnboarding}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            >
              <View style={styles.rowLeft}>
                <Ionicons name="play-back-outline" size={20} color={COLORS.textPrimary} />
                <Text style={styles.rowTitle}>Xem lại màn hình Onboarding</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>
        </View>

        {/* Legal & Data Section (App Store Requirement) */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>PHÁP LÝ & DỮ LIỆU</Text>
          <View style={styles.group}>
            <Pressable
              onPress={() => setLegalDoc('terms')}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            >
              <View style={styles.rowLeft}>
                <Ionicons name="document-text-outline" size={20} color={COLORS.textPrimary} />
                <Text style={styles.rowTitle}>Điều khoản sử dụng</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              onPress={() => setLegalDoc('privacy')}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            >
              <View style={styles.rowLeft}>
                <Ionicons name="shield-checkmark-outline" size={20} color={COLORS.textPrimary} />
                <Text style={styles.rowTitle}>Chính sách bảo mật</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              onPress={handleDeleteData}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            >
              <View style={styles.rowLeft}>
                <Ionicons name="trash-outline" size={20} color={COLORS.danger} />
                <Text style={[styles.rowTitle, { color: COLORS.danger }]}>
                  Xóa dữ liệu & đặt lại tài khoản
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>
        </View>

        {notice ? <Text style={styles.notice}>{notice}</Text> : null}
      </ScrollView>

      <PaywallModal visible={paywallVisible} onClose={() => setPaywallVisible(false)} />
      <LegalModal
        visible={legalDoc !== null}
        docType={legalDoc ?? 'terms'}
        onClose={() => setLegalDoc(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.md,
    paddingBottom: 120,
    gap: SPACING.lg,
  },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  title: { ...TYPOGRAPHY.title1, color: COLORS.textPrimary },
  subtitle: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 2,
  },
  statNum: { ...TYPOGRAPHY.title1, color: COLORS.textPrimary },
  statLabel: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
  section: { gap: 8 },
  sectionLabel: { ...TYPOGRAPHY.overline, color: COLORS.textSecondary, marginLeft: 4 },
  group: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingVertical: 15,
  },
  rowPressed: { backgroundColor: '#ECECEF' },
  rowLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowTitle: { ...TYPOGRAPHY.body, fontWeight: '500', color: COLORS.textPrimary },
  divider: { height: 1, backgroundColor: COLORS.border, marginLeft: 46 },
  notice: { ...TYPOGRAPHY.caption, color: COLORS.rose, textAlign: 'center' },
});
