// src/app/(tabs)/boards.tsx
import React, { useMemo, useState } from "react";
import {
  Alert,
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
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from "@/constants/design";
import { getPoses, type PoseItem } from "@/data/poses";
import { useAppState, type PoseBoard } from "@/context/AppStateContext";
import { tr } from '@/i18n';

function resolveImageSource(
  img: string | ImageSourcePropType | undefined
): ImageSourcePropType | undefined {
  if (!img) return undefined;
  return typeof img === "string" ? { uri: img } : img;
}

export default function BoardsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { boards, bookmarkedIds, createBoard, deleteBoard } = useAppState();

  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [newBoardName, setNewBoardName] = useState("");

  const poseMap = useMemo(() => {
    const map = new Map<string, PoseItem>();
    for (const pose of getPoses()) {
      map.set(pose.id, pose);
    }
    return map;
  }, []);

  const favoritePoses = useMemo(
    () =>
      bookmarkedIds
        .map((id) => poseMap.get(id))
        .filter((p): p is PoseItem => Boolean(p)),
    [bookmarkedIds, poseMap]
  );

  const handleCreateBoard = () => {
    const trimmed = newBoardName.trim();
    if (!trimmed) return;
    createBoard(trimmed);
    setNewBoardName("");
    setIsCreateModalVisible(false);
  };

  const handleDeleteBoard = (board: PoseBoard) => {
    Alert.alert(
      "Delete Board",
      `Remove "${board.name}"? Your saved poses will remain in the library.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: () => deleteBoard(board.id),
        },
      ]
    );
  };

  const renderCollage = (poseIds: string[], compact = false) => {
    const thumbnails = poseIds
      .slice(0, 4)
      .map((id) => poseMap.get(id))
      .filter((p): p is PoseItem => Boolean(p));

    if (thumbnails.length === 0) {
      return (
        <View
          style={[
            styles.emptyCollage,
            compact && styles.emptyCollageCompact,
          ]}
        >
          <Ionicons
            name="images-outline"
            size={compact ? 22 : 28}
            color={COLORS.textMuted}
          />
        </View>
      );
    }

    const slots = [0, 1, 2, 3];
    return (
      <View
        style={[
          styles.collageGrid,
          compact && styles.collageGridCompact,
        ]}
      >
        {slots.map((slotIndex) => {
          const item = thumbnails[slotIndex];
          const source = resolveImageSource(item?.cardImage);
          return (
            <View key={slotIndex} style={styles.collageCell}>
              {source ? (
                <Image
                  source={source}
                  style={styles.collageImage}
                  resizeMode="cover"
                />
              ) : (
                <View style={styles.collagePlaceholderCell} />
              )}
            </View>
          );
        })}
      </View>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + SPACING.sm }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>{tr('Bảng lưu', 'Boards')}</Text>
          <Text style={styles.subtitle}>
            Curate moodboards for your next shoot
          </Text>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Create new board"
          onPress={() => setIsCreateModalVisible(true)}
          style={({ pressed }) => [
            styles.addButton,
            pressed && styles.addButtonPressed,
          ]}
        >
          <Ionicons name="add" size={22} color={COLORS.bg} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: insets.bottom + 110 },
        ]}
      >
        {/* Pinned Saved Favorites Card */}
        <Pressable
          onPress={() =>
            router.push({
              pathname: "/board/[id]",
              params: { id: "favorites" },
            })
          }
          style={({ pressed }) => [
            styles.favoritesCard,
            pressed && styles.cardPressed,
          ]}
        >
          <View style={styles.favoritesLeft}>
            {renderCollage(bookmarkedIds, true)}
          </View>

          <View style={styles.favoritesBody}>
            <View style={styles.pinnedBadge}>
              <Ionicons name="heart" size={11} color={COLORS.rose} />
              <Text style={styles.pinnedBadgeText}>PINNED</Text>
            </View>
            <Text style={styles.favoritesTitle}>{tr('Ảnh đã thích', 'Liked poses')}</Text>
            <Text style={styles.favoritesCount}>
              {favoritePoses.length}{" "}
              {favoritePoses.length === 1 ? "pose" : "poses"}
            </Text>
          </View>

          <Ionicons
            name="chevron-forward"
            size={18}
            color={COLORS.textMuted}
          />
        </Pressable>

        {/* Custom Boards Section */}
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>{tr('Bảng của bạn', 'Your boards')}</Text>
          <Text style={styles.sectionCount}>{boards.length}</Text>
        </View>

        {boards.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Ionicons
                name="grid-outline"
                size={26}
                color={COLORS.textSecondary}
              />
            </View>
            <Text style={styles.emptyTitle}>No boards yet</Text>
            <Text style={styles.emptySubtitle}>
              Group poses by vibe, outfit, or location so they are ready in the
              studio.
            </Text>
            <Pressable
              onPress={() => setIsCreateModalVisible(true)}
              style={({ pressed }) => [
                styles.emptyCta,
                pressed && styles.cardPressed,
              ]}
            >
              <Text style={styles.emptyCtaText}>Create First Board</Text>
            </Pressable>
          </View>
        ) : (
          <View style={styles.boardsGrid}>
            {boards.map((board) => (
              <Pressable
                key={board.id}
                onPress={() =>
                  router.push({
                    pathname: "/board/[id]",
                    params: { id: board.id },
                  })
                }
                style={({ pressed }) => [
                  styles.boardCard,
                  pressed && styles.cardPressed,
                ]}
              >
                {renderCollage(board.poseIds)}

                <View style={styles.boardMeta}>
                  <View style={styles.boardTextGroup}>
                    <Text style={styles.boardName} numberOfLines={1}>
                      {board.name}
                    </Text>
                    <Text style={styles.boardCount}>
                      {board.poseIds.length}{" "}
                      {board.poseIds.length === 1 ? "pose" : "poses"}
                    </Text>
                  </View>

                  <Pressable
                    hitSlop={10}
                    accessibilityLabel={`Delete ${board.name}`}
                    onPress={(e) => {
                      e.stopPropagation();
                      handleDeleteBoard(board);
                    }}
                    style={({ pressed }) => [
                      styles.deleteButton,
                      pressed && styles.deleteButtonPressed,
                    ]}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={COLORS.textSecondary}
                    />
                  </Pressable>
                </View>
              </Pressable>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Create Board Modal */}
      <Modal
        visible={isCreateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setIsCreateModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={styles.modalBackdrop}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => setIsCreateModalVisible(false)}
          />
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>New Pose Board</Text>
            <Text style={styles.modalSubtitle}>
              Give your collection a short, memorable name.
            </Text>

            <TextInput
              value={newBoardName}
              onChangeText={setNewBoardName}
              placeholder="e.g., Paris Cafe, Sunset Editorial"
              placeholderTextColor={COLORS.textMuted}
              style={styles.modalInput}
              autoFocus
              returnKeyType="done"
              onSubmitEditing={handleCreateBoard}
            />

            <View style={styles.modalActions}>
              <Pressable
                onPress={() => {
                  setNewBoardName("");
                  setIsCreateModalVisible(false);
                }}
                style={styles.modalCancelBtn}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </Pressable>

              <Pressable
                onPress={handleCreateBoard}
                disabled={!newBoardName.trim()}
                style={[
                  styles.modalCreateBtn,
                  !newBoardName.trim() && styles.modalCreateBtnDisabled,
                ]}
              >
                <Text style={styles.modalCreateText}>Create</Text>
              </Pressable>
            </View>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  title: {
    ...TYPOGRAPHY.title1,
    color: COLORS.textPrimary,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 2,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.94 }],
  },
  scrollContent: {
    paddingHorizontal: SPACING.md,
  },
  favoritesCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    padding: 12,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
    gap: 14,
    marginBottom: SPACING.lg,
  },
  favoritesLeft: {
    width: 72,
    height: 72,
    borderRadius: RADIUS.md,
    overflow: "hidden",
  },
  favoritesBody: {
    flex: 1,
    gap: 3,
  },
  pinnedBadge: {
    flexDirection: "row",
    alignItems: "center",
    alignSelf: "flex-start",
    gap: 4,
    backgroundColor: COLORS.roseMuted,
    borderWidth: 1,
    borderColor: COLORS.roseBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginBottom: 2,
  },
  pinnedBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.7,
    color: COLORS.textPrimary,
  },
  favoritesTitle: {
    ...TYPOGRAPHY.headline,
    color: COLORS.textPrimary,
  },
  favoritesCount: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: SPACING.sm,
  },
  sectionTitle: {
    ...TYPOGRAPHY.headline,
    color: COLORS.textPrimary,
  },
  sectionCount: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    fontWeight: "600",
  },
  boardsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 14,
  },
  boardCard: {
    width: "48.2%",
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: "hidden",
  },
  cardPressed: {
    opacity: 0.9,
    transform: [{ scale: 0.985 }],
  },
  collageGrid: {
    width: "100%",
    aspectRatio: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: COLORS.surface,
  },
  collageGridCompact: {
    width: 72,
    height: 72,
    aspectRatio: 1,
  },
  collageCell: {
    width: "50%",
    height: "50%",
    padding: 0.75,
  },
  collageImage: {
    width: "100%",
    height: "100%",
  },
  collagePlaceholderCell: {
    flex: 1,
    backgroundColor: COLORS.surface,
  },
  emptyCollage: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyCollageCompact: {
    width: 72,
    height: 72,
    aspectRatio: 1,
  },
  boardMeta: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    paddingVertical: 10,
    gap: 8,
  },
  boardTextGroup: {
    flex: 1,
  },
  boardName: {
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.textPrimary,
  },
  boardCount: {
    ...TYPOGRAPHY.caption,
    fontSize: 12,
    color: COLORS.textSecondary,
    marginTop: 1,
  },
  deleteButton: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteButtonPressed: {
    opacity: 0.65,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.lg,
    paddingVertical: SPACING.xl,
    paddingHorizontal: SPACING.lg,
    marginTop: SPACING.xs,
    gap: SPACING.sm,
  },
  emptyIconWrap: {
    width: 52,
    height: 52,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.bg,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyTitle: {
    ...TYPOGRAPHY.headline,
    color: COLORS.textPrimary,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: "center",
    maxWidth: 260,
  },
  emptyCta: {
    marginTop: SPACING.sm,
    backgroundColor: COLORS.accent,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 20,
    paddingVertical: 11,
  },
  emptyCtaText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.bg,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(11, 11, 11, 0.45)",
    justifyContent: "center",
    paddingHorizontal: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.bg,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  modalTitle: {
    ...TYPOGRAPHY.title2,
    color: COLORS.textPrimary,
  },
  modalSubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  modalInput: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: COLORS.textPrimary,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginBottom: SPACING.md,
  },
  modalActions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: SPACING.sm,
  },
  modalCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  modalCreateBtn: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accent,
  },
  modalCreateBtnDisabled: {
    opacity: 0.4,
  },
  modalCreateText: {
    fontSize: 14,
    fontWeight: "600",
    color: COLORS.bg,
  },
});
