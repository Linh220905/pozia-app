import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/design';
import { useAppState } from '@/context/AppStateContext';
import { useSubscription } from '@/context/SubscriptionContext';

interface SettingsModalProps {
  visible: boolean;
  onClose: () => void;
  onOpenPaywall: () => void;
  onReplayOnboarding: () => void;
}

export function SettingsModal({
  visible,
  onClose,
  onOpenPaywall,
  onReplayOnboarding,
}: SettingsModalProps) {
  const { isPro, restorePurchases, toggleProDev } = useSubscription();
  const { resetOnboarding } = useAppState();
  const [notice, setNotice] = useState<string | null>(null);

  const handleRestore = async () => {
    const ok = await restorePurchases();
    setNotice(ok ? 'Pozia Pro restored!' : 'No previous Pro state stored locally.');
  };

  const handleReplay = async () => {
    await resetOnboarding();
    onClose();
    onReplayOnboarding();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Settings</Text>
          <Pressable
            onPress={onClose}
            hitSlop={12}
            style={({ pressed }) => [styles.closeBtn, pressed && { opacity: 0.6 }]}
          >
            <Ionicons name="close" size={22} color={COLORS.textSecondary} />
          </Pressable>
        </View>

        <View style={styles.content}>
          <View style={styles.section}>
            <Text style={styles.sectionLabel}>MEMBERSHIP</Text>
            <View style={styles.group}>
              <Pressable
                onPress={() => {
                  onClose();
                  onOpenPaywall();
                }}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <View style={styles.rowLeft}>
                  <Ionicons name="sparkles-outline" size={19} color={COLORS.rose} />
                  <Text style={styles.rowTitle}>
                    {isPro ? 'Pozia Pro Active' : 'Upgrade to Pozia Pro'}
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
                  <Ionicons name="refresh-outline" size={19} color={COLORS.textPrimary} />
                  <Text style={styles.rowTitle}>Restore Purchases</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
              </Pressable>
            </View>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionLabel}>TESTING & DEVELOPER</Text>
            <View style={styles.group}>
              <View style={styles.row}>
                <View style={styles.rowLeft}>
                  <Ionicons name="code-slash-outline" size={19} color={COLORS.textPrimary} />
                  <Text style={styles.rowTitle}>Developer: Toggle Pro Mode</Text>
                </View>
                <Switch
                  value={isPro}
                  onValueChange={toggleProDev}
                  trackColor={{ false: '#2C2C2E', true: COLORS.rose }}
                  thumbColor="#FFFFFF"
                />
              </View>

              <View style={styles.divider} />

              <Pressable
                onPress={handleReplay}
                style={({ pressed }) => [styles.row, pressed && styles.rowPressed]}
              >
                <View style={styles.rowLeft}>
                  <Ionicons name="play-back-outline" size={19} color={COLORS.textPrimary} />
                  <Text style={styles.rowTitle}>Replay Onboarding</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color={COLORS.textMuted} />
              </Pressable>
            </View>
          </View>

          {notice ? <Text style={styles.notice}>{notice}</Text> : null}

          <View style={styles.footerInfo}>
            <Text style={styles.footerText}>Pozia · 100% On-Device Camera Overlay</Text>
            <Text style={styles.footerSub}>All photos & preferences stay locally on your device.</Text>
          </View>
        </View>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.borderSubtle,
  },
  headerTitle: {
    ...TYPOGRAPHY.title2,
    color: COLORS.textPrimary,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
    gap: SPACING.lg,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    ...TYPOGRAPHY.overline,
    color: COLORS.textSecondary,
    marginLeft: 6,
  },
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
  rowPressed: {
    backgroundColor: COLORS.surfaceElevated,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  rowTitle: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    fontWeight: '500',
  },
  divider: {
    height: 1,
    backgroundColor: COLORS.borderSubtle,
    marginLeft: 46,
  },
  notice: {
    ...TYPOGRAPHY.caption,
    color: COLORS.roseBright,
    textAlign: 'center',
  },
  footerInfo: {
    marginTop: 'auto',
    alignItems: 'center',
    gap: 4,
    paddingBottom: SPACING.md,
  },
  footerText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  footerSub: {
    fontSize: 11,
    color: COLORS.textMuted,
  },
});
