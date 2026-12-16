import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { PoseOutline } from '@/components/PoseOutlines';
import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from '@/constants/design';
import type { PoseItem } from '@/data/poses';

interface PoseDetailSheetProps {
  pose: PoseItem | null;
  bookmarked: boolean;
  onToggleBookmark: (id: string) => void;
  onClose: () => void;
  onOpenCamera: (pose: PoseItem) => void;
}

export function PoseDetailSheet({
  pose,
  bookmarked,
  onToggleBookmark,
  onClose,
  onOpenCamera,
}: PoseDetailSheetProps) {
  if (!pose) return null;

  return (
    <Modal
      visible={!!pose}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <Pressable style={styles.backdropPress} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.handle} />

          <View style={styles.headerRow}>
            <View style={styles.titleBlock}>
              <View style={styles.categoryPill}>
                <Text style={styles.categoryText}>{pose.category.toUpperCase()}</Text>
              </View>
              <Text style={styles.title}>{pose.title}</Text>
            </View>

            <View style={styles.headerActions}>
              <Pressable
                onPress={() => onToggleBookmark(pose.id)}
                style={styles.iconBtn}
                hitSlop={8}
              >
                <Ionicons
                  name={bookmarked ? 'bookmark' : 'bookmark-outline'}
                  size={20}
                  color={bookmarked ? COLORS.rose : COLORS.textPrimary}
                />
              </Pressable>
              <Pressable onPress={onClose} style={styles.iconBtn} hitSlop={8}>
                <Ionicons name="close" size={20} color={COLORS.textSecondary} />
              </Pressable>
            </View>
          </View>

          <View style={styles.previewBox}>
            <Image
              source={pose.cardImage}
              style={styles.previewPhoto}
              resizeMode="cover"
            />
            <Text style={styles.aspectTag}>{pose.aspectRatio}</Text>
          </View>

          <View style={styles.tipsSection}>
            <Text style={styles.tipsHeading}>QUICK POSING CUES</Text>
            {pose.tips.map((tip, idx) => (
              <View key={tip} style={styles.tipRow}>
                <View style={styles.tipNumber}>
                  <Text style={styles.tipNumberText}>{idx + 1}</Text>
                </View>
                <Text style={styles.tipText}>{tip}</Text>
              </View>
            ))}
          </View>

          <Pressable
            onPress={() => onOpenCamera(pose)}
            style={({ pressed }) => [styles.ctaButton, pressed && { opacity: 0.88 }]}
          >
            <Ionicons name="camera-outline" size={20} color="#0B0B0B" />
            <Text style={styles.ctaText}>Open Camera Overlay</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'flex-end',
  },
  backdropPress: {
    flex: 1,
  },
  sheet: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: SPACING.lg,
    paddingTop: 12,
    paddingBottom: 34,
    borderTopWidth: 1,
    borderColor: COLORS.border,
    gap: SPACING.md,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: COLORS.border,
    alignSelf: 'center',
    marginBottom: 4,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleBlock: {
    gap: 6,
    flex: 1,
  },
  categoryPill: {
    alignSelf: 'flex-start',
    backgroundColor: COLORS.roseMuted,
    borderColor: COLORS.roseBorder,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: RADIUS.pill,
  },
  categoryText: {
    ...TYPOGRAPHY.overline,
    color: COLORS.roseBright,
  },
  title: {
    ...TYPOGRAPHY.title1,
    color: COLORS.textPrimary,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.surfaceElevated,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  previewBox: {
    height: 256,
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  previewPhoto: {
    width: '100%',
    height: '100%',
  },
  aspectTag: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    ...TYPOGRAPHY.caption,
    color: COLORS.textMuted,
    backgroundColor: COLORS.surface,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: RADIUS.sm,
    overflow: 'hidden',
  },
  tipsSection: {
    gap: 10,
  },
  tipsHeading: {
    ...TYPOGRAPHY.overline,
    color: COLORS.textSecondary,
  },
  tipRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  tipNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipNumberText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.roseBright,
    fontWeight: '700',
  },
  tipText: {
    ...TYPOGRAPHY.body,
    color: COLORS.textPrimary,
    fontSize: 14,
    flex: 1,
  },
  ctaButton: {
    marginTop: 4,
    backgroundColor: COLORS.textPrimary,
    borderRadius: RADIUS.pill,
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: {
    ...TYPOGRAPHY.headline,
    color: '#0B0B0B',
    fontWeight: '700',
  },
});
