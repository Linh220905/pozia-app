import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { COLORS, RADIUS, SPACING } from '@/constants/design';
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
  { id: 'original', label: 'Gốc', desc: 'Tự nhiên' },
  { id: 'clean', label: 'Trong trẻo', desc: 'Sáng nhẹ' },
  { id: 'film', label: 'Film', desc: 'Ấm áp' },
  { id: 'golden', label: 'Nắng vàng', desc: 'Giờ vàng' },
  { id: 'moody', label: 'Trầm', desc: 'Tương phản' },
  { id: 'noir', label: 'Đen trắng', desc: 'Cổ điển' },
];

export default function StudioScreen() {
  const insets = useSafeAreaInsets();
  const {
    ringLight,
    setRingLight,
    lookPreset,
    setLookPreset,
    lastCapturedUri,
  } = useAppState();

  return (
    <View style={[styles.container, { paddingTop: insets.top + 8 }]}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 110 },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.screenTitle}>Studio</Text>
        <Text style={styles.screenSub}>
          Thiết lập ánh sáng và bộ lọc màu trước khi chụp.
        </Text>

        {/* Hero Launch Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroTitle}>Camera Studio</Text>
          <Text style={styles.heroDesc}>
            Khung ma-nơ-canh, viền nét và hẹn giờ chụp tự động.
          </Text>
          <Pressable
            onPress={() => router.push('/camera')}
            style={({ pressed }) => [
              styles.heroBtn,
              pressed && { opacity: 0.88 },
            ]}
          >
            <Ionicons name="camera" size={18} color="#0B0B0B" />
            <Text style={styles.heroBtnText}>Mở Camera</Text>
          </Pressable>
        </View>

        {/* Ring Light Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Đèn viền màn hình</Text>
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
                      opt.id === 'white' && {
                        borderWidth: 1,
                        borderColor: COLORS.border,
                      },
                    ]}
                  />
                  <Text
                    style={[styles.chipText, active && styles.chipTextActive]}
                  >
                    {opt.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Looks Filter Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bộ lọc màu</Text>
          <View style={styles.looksGrid}>
            {LOOK_OPTIONS.map((opt) => {
              const active = lookPreset === opt.id;
              return (
                <Pressable
                  key={opt.id}
                  onPress={() => setLookPreset(opt.id)}
                  style={[styles.lookCard, active && styles.lookCardActive]}
                >
                  <Text
                    style={[styles.lookTitle, active && { color: '#FFFFFF' }]}
                  >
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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
  },
  screenTitle: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.6,
    color: COLORS.textPrimary,
  },
  screenSub: {
    fontSize: 14.5,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: 20,
  },
  heroCard: {
    backgroundColor: COLORS.darkBg,
    borderRadius: RADIUS.xl,
    padding: 22,
    marginBottom: 28,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.4,
  },
  heroDesc: {
    fontSize: 14,
    lineHeight: 20,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 6,
    marginBottom: 18,
  },
  heroBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#FFFFFF',
    paddingVertical: 14,
    borderRadius: RADIUS.pill,
  },
  heroBtnText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0B0B0B',
  },
  section: {
    marginBottom: 26,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 12,
  },
  chipsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  ringChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
  },
  ringChipActive: {
    backgroundColor: COLORS.textPrimary,
  },
  swatch: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  chipText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  looksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  lookCard: {
    width: '31.3%',
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  lookCardActive: {
    backgroundColor: COLORS.textPrimary,
  },
  lookTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  lookDesc: {
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  latestImage: {
    width: '100%',
    height: 220,
    borderRadius: RADIUS.lg,
  },
});
