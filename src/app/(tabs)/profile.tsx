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
import { getPoses } from '@/data/poses';
import { setLanguage, tr, useLanguage, type Language } from '@/i18n';

const LANGUAGE_OPTIONS: { value: Language; label: string; name: string }[] = [
  { value: 'vi', label: 'VI', name: 'Tiếng Việt' },
  { value: 'en', label: 'EN', name: 'English' },
];

export default function ProfileScreen() {
  const { isPro } = useSubscription();
  const { bookmarkedIds, boards, clearAllData } = useAppState();
  const [paywallVisible, setPaywallVisible] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocType | null>(null);
  const language = useLanguage();

  const handleLanguageChange = (next: Language) => {
    if (next === language) return;
    setLanguage(next);
    // The app remounts in the new language; come back to this tab.
    requestAnimationFrame(() => router.navigate('/profile'));
  };

  const handleDeleteData = () => {
    Alert.alert(
      tr('Xóa toàn bộ dữ liệu?', 'Delete all data?'),
      tr('Thao tác này sẽ xóa toàn bộ Bảng lưu, dáng đã thích và tùy chọn cá nhân trên thiết bị này.', 'This will delete all boards, liked poses and preferences on this device.'),
      [
        { text: tr('Hủy', 'Cancel'), style: 'cancel' },
        {
          text: tr('Xóa dữ liệu', 'Delete data'),
          style: 'destructive',
          onPress: async () => {
            await clearAllData();
            router.replace('/onboarding');
          },
        },
      ]
    );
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
            <Text style={styles.title}>{tr('Hồ sơ Pozia', 'Pozia Profile')}</Text>
          </View>
        </View>

        {/* Stats Row */}
        <View style={styles.statsRow}>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{bookmarkedIds.length}</Text>
            <Text style={styles.statLabel}>{tr('Đã thích', 'Liked')}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{boards.length}</Text>
            <Text style={styles.statLabel}>{tr('Bảng lưu', 'Boards')}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statNum}>{isPro ? getPoses().length : 10}</Text>
            <Text style={styles.statLabel}>{tr('Đã mở', 'Unlocked')}</Text>
          </View>
        </View>

        {/* Membership Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{tr("THÀNH VIÊN", "MEMBERSHIP")}</Text>
          <View style={styles.group}>
            <Pressable
              onPress={() => setPaywallVisible(true)}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            >
              <View style={styles.rowLeft}>
                <Ionicons name="sparkles-outline" size={20} color={COLORS.rose} />
                <Text style={styles.rowTitle}>
                  {isPro ? tr('Pozia Pro đang kích hoạt', 'Pozia Pro active') : tr('Nâng cấp Pozia Pro', 'Upgrade to Pozia Pro')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>
        </View>

        {/* Language Section */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{tr('NGÔN NGỮ', 'LANGUAGE')}</Text>
          <View style={styles.group}>
            <View style={styles.row}>
              <View style={styles.rowLeft}>
                <Ionicons name="language-outline" size={20} color={COLORS.textPrimary} />
                <Text style={styles.rowTitle}>{tr('Ngôn ngữ', 'Language')}</Text>
              </View>
              <View style={styles.langSegment}>
                {LANGUAGE_OPTIONS.map((option) => {
                  const isActive = option.value === language;
                  return (
                    <Pressable
                      key={option.value}
                      onPress={() => handleLanguageChange(option.value)}
                      accessibilityRole="button"
                      accessibilityLabel={option.name}
                      accessibilityState={{ selected: isActive }}
                      hitSlop={6}
                      style={[styles.langOption, isActive && styles.langOptionActive]}
                    >
                      <Text style={[styles.langText, isActive && styles.langTextActive]}>
                        {option.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          </View>
        </View>

        {/* Legal & Data Section (App Store Requirement) */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>{tr("PHÁP LÝ & DỮ LIỆU", "LEGAL & DATA")}</Text>
          <View style={styles.group}>
            <Pressable
              onPress={() => setLegalDoc('terms')}
              style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
            >
              <View style={styles.rowLeft}>
                <Ionicons name="document-text-outline" size={20} color={COLORS.textPrimary} />
                <Text style={styles.rowTitle}>{tr('Điều khoản sử dụng', 'Terms of Use')}</Text>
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
                <Text style={styles.rowTitle}>{tr('Chính sách bảo mật', 'Privacy Policy')}</Text>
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
                  {tr('Xóa dữ liệu & đặt lại tài khoản', 'Delete data & reset')}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
            </Pressable>
          </View>
        </View>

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
  langSegment: {
    flexDirection: 'row',
    backgroundColor: COLORS.border,
    borderRadius: 999,
    padding: 3,
    gap: 2,
  },
  langOption: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 999 },
  langOptionActive: { backgroundColor: COLORS.textPrimary },
  langText: { ...TYPOGRAPHY.caption, fontWeight: '600', color: COLORS.textSecondary },
  langTextActive: { color: COLORS.surfaceElevated },
});
