import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  Image,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/design';
import {
  useAppState,
  type LookPreset,
  type RingLightColor,
} from '@/context/AppStateContext';

const RING_OPTIONS: { id: RingLightColor; label: string; swatch: string }[] = [
  { id: 'off', label: 'Tắt', swatch: '#E5E5EA' },
  { id: 'white', label: 'Trắng', swatch: '#FFFFFF' },
  { id: 'pink', label: 'Hồng phấn', swatch: '#F4A5B8' },
  { id: 'sunset', label: 'Hoàng hôn', swatch: '#FF9F68' },
  { id: 'ice', label: 'Xanh băng', swatch: '#A8E0FF' },
  { id: 'violet', label: 'Tím dịu', swatch: '#C7A8FF' },
];

const LOOK_OPTIONS: { id: LookPreset; label: string; desc: string }[] = [
  { id: 'original', label: 'Gốc', desc: 'Màu tự nhiên' },
  { id: 'clean', label: 'Trong trẻo', desc: 'Sáng nhẹ' },
  { id: 'film', label: 'Film', desc: 'Ấm cổ điển' },
  { id: 'golden', label: 'Nắng vàng', desc: 'Giờ vàng' },
  { id: 'moody', label: 'Trầm', desc: 'Tương phản' },
  { id: 'noir', label: 'Đen tối', desc: 'Nghệ thuật' },
];

export default function StudioScreen() {
  const {
    ringLight,
    setRingLight,
    lookPreset,
    setLookPreset,
    lastCapturedUri,
  } = useAppState();

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Studio</Text>
        <Text style={styles.screenSub}>
          Tùy chỉnh khung ma-nơ-canh, đèn viền & bộ lọc màu offline 100%.
        </Text>

        {/* Hero Launch Card */}
        <View style={styles.heroCard}>
          <View style={styles.heroBadge}>
            <View style={styles.roseDot} />
            <Text style={styles.heroBadgeText}>100% TRÊN THIẾT BỊ</Text>
          </View>
          <Text style={styles.heroTitle}>Mở Camera Studio</Text>
          <Text style={styles.heroDesc}>
            Chuyển nhanh giữa Ma-nơ-canh trong suốt và Viền nét trắng kèm hẹn giờ.
          </Text>
          <Pressable
            onPress={() => router.push('/camera')}
            style={({ pressed }) => [styles.heroBtn, pressed && { opacity: 0.88 }]}
          >
            <Ionicons name="camera" size={18} color="#0B0B0B" />
            <Text style={styles.heroBtnText}>Mở Camera ngay</Text>
          </Pressable>
        </View>

        {/* Ring Light Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Đèn viền màn hình (Ring Light)</Text>
          <Text style={styles.sectionSub}>
            Hắt sáng dịu quanh màn hình khi chụp selfie quán cafe tối.
          </Text>
          <View style={styles.chipsGrid}>
            {RING_OPTIONS.map((opt) => {
              const active = ringLight === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setRingLight(opt.id)}
                  style={[styles.ringChip, active && styles.ringChipActive]}
                >
                  <View
                    style={[
                      styles.swatch,
                      { backgroundColor: opt.swatch },
                      opt.id === 'white' && { borderWidth: 1, borderColor: COLORS.border },
                    ]}
                  />
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Looks Filter Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bộ lọc màu (Looks)</Text>
          <Text style={styles.sectionSub}>
            Áp dụng tông màu trực tiếp lên khung ngắm khi căn góc.
          </Text>
          <View style={styles.looksGrid}>
            {LOOK_OPTIONS.map((opt) => {
              const active = lookPreset === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setLookPreset(opt.id)}
                  style={[styles.lookCard, active && styles.lookCardActive]}
                >
                  <Text style={[styles.lookTitle, active && { color: '#FFFFFF' }]}>
                    {opt.label}
                  </Text>
                  <Text
                    style={[
                      styles.lookDesc,
                      active && { color: 'rgba(255,255,255,0.72)' },
                    ]}
                  >
                    {opt.desc}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Latest Shot Preview */}
        {lastCapturedUri ? (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ảnh vừa chụp</Text>
            <Image
              source={{ uri: lastCapturedUri }}
              style={styles.latestImage}
              resizeMode="cover"
            />
          </View>
        ) : null}
      </ScrollView>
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
  screenTitle: { ...TYPOGRAPHY.hero, color: COLORS.textPrimary },
  screenSub: { ...TYPOGRAPHY.body, color: COLORS.textSecondary, marginTop: -12 },
  heroCard: {
    backgroundColor: '#0B0B0B',
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    gap: 10,
  },
  heroBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(244,165,184,0.16)',
    borderWidth: 1,
    borderColor: 'rgba(244,165,184,0.35)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: RADIUS.pill,
  },
  roseDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: COLORS.rose },
  heroBadgeText: { ...TYPOGRAPHY.overline, color: COLORS.roseBright },
  heroTitle: { ...TYPOGRAPHY.title1, color: '#FFFFFF', marginTop: 4 },
  heroDesc: { ...TYPOGRAPHY.body, fontSize: 14, color: '#AEAEB2' },
  heroBtn: {
    marginTop: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.pill,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  heroBtnText: { ...TYPOGRAPHY.headline, color: '#0B0B0B', fontWeight: '700' },
  section: { gap: 8 },
  sectionTitle: { ...TYPOGRAPHY.title2, color: COLORS.textPrimary },
  sectionSub: { ...TYPOGRAPHY.caption, color: COLORS.textSecondary },
  chipsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  ringChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  ringChipActive: {
    backgroundColor: '#0B0B0B',
    borderColor: '#0B0B0B',
  },
  swatch: { width: 16, height: 16, borderRadius: 8 },
  chipText: { ...TYPOGRAPHY.caption, fontSize: 13, color: COLORS.textPrimary, fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  looksGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 4 },
  lookCard: {
    width: '31%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 12,
    gap: 2,
  },
  lookCardActive: {
    backgroundColor: '#0B0B0B',
    borderColor: '#0B0B0B',
  },
  lookTitle: { ...TYPOGRAPHY.headline, fontSize: 14, color: COLORS.textPrimary },
  lookDesc: { fontSize: 11, color: COLORS.textSecondary },
  latestImage: {
    width: '100%',
    height: 280,
    borderRadius: RADIUS.lg,
    backgroundColor: COLORS.surface,
  },
});
