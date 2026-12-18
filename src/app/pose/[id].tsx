// src/app/pose/[id].tsx
import React, { useMemo, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
  type ImageSourcePropType,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from "@/constants/design";
import { getPoses } from "@/data/poses";
import { useAppState } from "@/context/AppStateContext";
import { tr } from '@/i18n';

type PreviewTab = "preview" | "mannequin" | "outline";

const getPreviewTabs = (): { key: PreviewTab; label: string }[] => [
  { key: "preview", label: tr("Xem trước", "Preview") },
  { key: "mannequin", label: tr("Ma-nơ-canh", "Mannequin") },
  { key: "outline", label: tr("Viền nét", "Outline") },
];

const DEFAULT_TIPS: string[] = [
  "Relax your shoulders and shift your weight onto your back foot for natural posture.",
  "Angle your chin slightly down and toward the main light source to define your jawline.",
  "Keep your hands soft—lightly rest fingers on your waist, hair, or a nearby prop.",
];

function resolveImageSource(
  img: string | ImageSourcePropType | undefined
): ImageSourcePropType | undefined {
  if (!img) return undefined;
  return typeof img === "string" ? { uri: img } : img;
}

export default function PoseDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();

  const {
    isBookmarked,
    toggleBookmark,
    boards,
    createBoard,
    togglePoseInBoard,
  } = useAppState();

  const [activeTab, setActiveTab] = useState<PreviewTab>("preview");
  const [isBoardModalVisible, setIsBoardModalVisible] = useState(false);
  const [quickBoardName, setQuickBoardName] = useState("");

  const pose = useMemo(() => getPoses().find((p) => p.id === id), [id]);

  if (!pose) {
    return (
      <View
        style={[
          styles.container,
          styles.notFoundContainer,
          { paddingTop: insets.top },
        ]}
      >
        <Text style={styles.notFoundTitle}>Pose not found</Text>
        <Pressable
          onPress={() => router.back()}
          style={styles.notFoundButton}
        >
          <Text style={styles.notFoundButtonText}>Go Back</Text>
        </Pressable>
      </View>
    );
  }

  const saved = isBookmarked(pose.id);
  const isDarkBackdrop = activeTab !== "preview";

  const activeImage =
    activeTab === "preview"
      ? pose.cardImage
      : activeTab === "mannequin"
        ? pose.ghostImage ?? pose.cardImage
        : pose.contourImage ?? pose.cardImage;

  const tips: string[] =
    Array.isArray((pose as { tips?: string[] }).tips) &&
    (pose as { tips?: string[] }).tips!.length > 0
      ? (pose as { tips?: string[] }).tips!.slice(0, 3)
      : DEFAULT_TIPS;

  const genderLabel =
    pose.gender === "women"
      ? "Women"
      : pose.gender === "men"
        ? "Men"
        : "All";

  const handleQuickCreateBoard = () => {
    const trimmed = quickBoardName.trim();
    if (!trimmed) return;
    const created = createBoard(trimmed);
    togglePoseInBoard(created.id, pose.id);
    setQuickBoardName("");
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + SPACING.sm }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => router.back()}
          style={({ pressed }) => [
            styles.iconButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color={COLORS.textPrimary}
          />
        </Pressable>

        <View style={styles.metaPill}>
          <Text style={styles.metaPillText}>
            {pose.category} · {genderLabel}
          </Text>
        </View>

        <View style={styles.topActions}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={saved ? "Remove bookmark" : "Bookmark pose"}
            onPress={() => toggleBookmark(pose.id)}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Ionicons
              name={saved ? "heart" : "heart-outline"}
              size={20}
              color={saved ? COLORS.rose : COLORS.textPrimary}
            />
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add to Board"
            onPress={() => setIsBoardModalVisible(true)}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.buttonPressed,
            ]}
          >
            <Ionicons
              name="folder-open-outline"
              size={20}
              color={COLORS.textPrimary}
            />
          </Pressable>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 110 },
        ]}
      >
        {/* 3-Tab Switcher */}
        <View style={styles.tabSwitcher}>
          {getPreviewTabs().map((tab) => {
            const active = activeTab === tab.key;
            return (
              <Pressable
                key={tab.key}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tabItem, active && styles.tabItemActive]}
              >
                <Text
                  style={[styles.tabText, active && styles.tabTextActive]}
                >
                  {tab.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Large Preview Container */}
        <View
          style={[
            styles.previewFrame,
            isDarkBackdrop && styles.previewFrameDark,
          ]}
        >
          <Image
            source={resolveImageSource(activeImage)}
            style={styles.previewImage}
            resizeMode={isDarkBackdrop ? "contain" : "cover"}
          />
        </View>

        {/* Title */}
        <View style={styles.titleSection}>
          <Text style={styles.poseTitle}>{pose.title}</Text>
          <Text style={styles.poseCaption}>
            Use the {activeTab} guide to align your posture in Camera Studio.
          </Text>
        </View>

        {/* 3 Numbered Actionable Tips */}
        <View style={styles.tipsCard}>
          <Text style={styles.tipsHeading}>POSING TIPS</Text>
          {tips.map((tip, index) => (
            <View key={index} style={styles.tipRow}>
              <View style={styles.tipBadge}>
                <Text style={styles.tipBadgeText}>{index + 1}</Text>
              </View>
              <Text style={styles.tipText}>{tip}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Full-Width Bottom CTA */}
      <View
        style={[
          styles.ctaContainer,
          { paddingBottom: Math.max(insets.bottom, SPACING.md) },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          onPress={() =>
            router.push({
              pathname: "/camera",
              params: { poseId: pose.id },
            })
          }
          style={({ pressed }) => [
            styles.ctaButton,
            pressed && styles.ctaButtonPressed,
          ]}
        >
          <Ionicons name="camera-outline" size={20} color={COLORS.bg} />
          <Text style={styles.ctaButtonText}>{tr("Mở Camera Studio", "Open Camera Studio")}</Text>
        </Pressable>
      </View>

      {/* Add to Board Bottom Modal */}
      <Modal
        visible={isBoardModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsBoardModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalOverlay}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setIsBoardModalVisible(false)}
          />
          <View
            style={[
              styles.sheet,
              { paddingBottom: Math.max(insets.bottom, SPACING.lg) },
            ]}
          >
            <View style={styles.sheetHandle} />

            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Add to Board</Text>
              <Pressable
                onPress={() => setIsBoardModalVisible(false)}
                hitSlop={8}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={COLORS.textSecondary}
                />
              </Pressable>
            </View>

            {/* Quick Create Board */}
            <View style={styles.quickCreateRow}>
              <TextInput
                value={quickBoardName}
                onChangeText={setQuickBoardName}
                placeholder="New board name..."
                placeholderTextColor={COLORS.textMuted}
                style={styles.quickCreateInput}
                returnKeyType="done"
                onSubmitEditing={handleQuickCreateBoard}
              />
              <Pressable
                onPress={handleQuickCreateBoard}
                disabled={!quickBoardName.trim()}
                style={[
                  styles.quickCreateBtn,
                  !quickBoardName.trim() && styles.quickCreateBtnDisabled,
                ]}
              >
                <Text style={styles.quickCreateBtnText}>{tr("Tạo", "Create")}</Text>
              </Pressable>
            </View>

            {/* Existing Boards List */}
            <ScrollView
              style={styles.boardsList}
              showsVerticalScrollIndicator={false}
            >
              {boards.length === 0 ? (
                <Text style={styles.noBoardsText}>
                  No boards yet. Create one above to save this pose.
                </Text>
              ) : (
                boards.map((board) => {
                  const isInBoard = board.poseIds.includes(pose.id);
                  return (
                    <Pressable
                      key={board.id}
                      onPress={() => togglePoseInBoard(board.id, pose.id)}
                      style={({ pressed }) => [
                        styles.boardRow,
                        pressed && styles.boardRowPressed,
                      ]}
                    >
                      <View style={styles.boardRowInfo}>
                        <Text style={styles.boardRowName}>{board.name}</Text>
                        <Text style={styles.boardRowCount}>
                          {board.poseIds.length}{" "}
                          {board.poseIds.length === 1 ? "pose" : "poses"}
                        </Text>
                      </View>

                      <View
                        style={[
                          styles.checkCircle,
                          isInBoard && styles.checkCircleActive,
                        ]}
                      >
                        {isInBoard && (
                          <Ionicons
                            name="checkmark"
                            size={14}
                            color={COLORS.bg}
                          />
                        )}
                      </View>
                    </Pressable>
                  );
                })
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  notFoundContainer: {
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.md,
  },
  notFoundTitle: {
    ...TYPOGRAPHY.title2,
    color: COLORS.textPrimary,
  },
  notFoundButton: {
    backgroundColor: COLORS.accent,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
  },
  notFoundButtonText: {
    color: COLORS.bg,
    fontWeight: "600",
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPressed: {
    opacity: 0.72,
    transform: [{ scale: 0.94 }],
  },
  metaPill: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  metaPillText: {
    fontSize: 12,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
  },
  tabSwitcher: {
    flexDirection: "row",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.pill,
    padding: 4,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: RADIUS.pill,
    alignItems: "center",
    justifyContent: "center",
  },
  tabItemActive: {
    backgroundColor: COLORS.accent,
  },
  tabText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  tabTextActive: {
    color: COLORS.bg,
  },
  previewFrame: {
    width: "100%",
    aspectRatio: 3 / 4,
    borderRadius: RADIUS.xl,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.lg,
  },
  previewFrameDark: {
    backgroundColor: COLORS.darkBg,
  },
  previewImage: {
    width: "100%",
    height: "100%",
  },
  titleSection: {
    marginBottom: SPACING.md,
  },
  poseTitle: {
    ...TYPOGRAPHY.title1,
    color: COLORS.textPrimary,
  },
  poseCaption: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 4,
  },
  tipsCard: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: SPACING.md,
    gap: 14,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  tipsHeading: {
    ...TYPOGRAPHY.overline,
    color: COLORS.textSecondary,
  },
  tipRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
  },
  tipBadge: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.roseMuted,
    borderWidth: 1,
    borderColor: COLORS.roseBorder,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  tipBadgeText: {
    fontSize: 12,
    fontWeight: "700",
    color: COLORS.textPrimary,
  },
  tipText: {
    flex: 1,
    ...TYPOGRAPHY.body,
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.textPrimary,
  },
  ctaContainer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderTopWidth: 1,
    borderTopColor: COLORS.borderSubtle,
  },
  ctaButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: SPACING.sm,
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.pill,
    height: 54,
  },
  ctaButtonPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: COLORS.bg,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(11, 11, 11, 0.45)",
  },
  sheet: {
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.sm,
    maxHeight: "70%",
  },
  sheetHandle: {
    width: 38,
    height: 4,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.border,
    alignSelf: "center",
    marginBottom: SPACING.md,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.md,
  },
  sheetTitle: {
    ...TYPOGRAPHY.title2,
    color: COLORS.textPrimary,
  },
  quickCreateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  quickCreateInput: {
    flex: 1,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 14,
    height: 42,
    fontSize: 14,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  quickCreateBtn: {
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 16,
    height: 42,
    alignItems: "center",
    justifyContent: "center",
  },
  quickCreateBtnDisabled: {
    opacity: 0.4,
  },
  quickCreateBtnText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.bg,
  },
  boardsList: {
    maxHeight: 280,
  },
  noBoardsText: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: "center",
    paddingVertical: SPACING.lg,
  },
  boardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: RADIUS.md,
    backgroundColor: COLORS.surface,
    marginBottom: SPACING.sm,
  },
  boardRowPressed: {
    opacity: 0.8,
  },
  boardRowInfo: {
    flex: 1,
  },
  boardRowName: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  boardRowCount: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    color: COLORS.textSecondary,
  },
  checkCircle: {
    width: 24,
    height: 24,
    borderRadius: RADIUS.pill,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
  },
  checkCircleActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
});
