// src/app/board/[id].tsx
import React, { useMemo } from "react";
import {
  FlatList,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ImageSourcePropType,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from "@/constants/design";
import { getPoses, type PoseItem } from "@/data/poses";
import { useAppState } from "@/context/AppStateContext";

function resolveImageSource(
  img: string | ImageSourcePropType
): ImageSourcePropType {
  return typeof img === "string" ? { uri: img } : img;
}

export default function BoardDetailScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { boards, bookmarkedIds, toggleBookmark, togglePoseInBoard } =
    useAppState();

  const isFavorites = id === "favorites";

  const board = useMemo(
    () => (isFavorites ? null : boards.find((b) => b.id === id) ?? null),
    [boards, id, isFavorites]
  );

  const boardTitle = isFavorites
    ? "Saved Favorites"
    : board?.name ?? "Board";

  const boardPoses = useMemo<PoseItem[]>(() => {
    const targetIds = isFavorites ? bookmarkedIds : board?.poseIds ?? [];
    const poseMap = new Map(getPoses().map((p) => [p.id, p]));
    return targetIds
      .map((poseId) => poseMap.get(poseId))
      .filter((p): p is PoseItem => Boolean(p));
  }, [isFavorites, bookmarkedIds, board]);

  const handleRemovePose = (poseId: string) => {
    if (isFavorites) {
      toggleBookmark(poseId);
    } else if (board) {
      togglePoseInBoard(board.id, poseId);
    }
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
            styles.backButton,
            pressed && styles.buttonPressed,
          ]}
        >
          <Ionicons
            name="chevron-back"
            size={22}
            color={COLORS.textPrimary}
          />
        </Pressable>

        <View style={styles.titleBlock}>
          <Text style={styles.title} numberOfLines={1}>
            {boardTitle}
          </Text>
          <Text style={styles.subtitle}>
            {boardPoses.length} {boardPoses.length === 1 ? "pose" : "poses"}
          </Text>
        </View>

        <View style={styles.topBarSpacer} />
      </View>

      <FlatList
        data={boardPoses}
        keyExtractor={(item) => item.id}
        numColumns={2}
        showsVerticalScrollIndicator={false}
        columnWrapperStyle={styles.columnWrapper}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + SPACING.xl },
        ]}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name={isFavorites ? "heart-outline" : "images-outline"}
              size={34}
              color={COLORS.textMuted}
            />
            <Text style={styles.emptyTitle}>
              {isFavorites ? "No saved poses yet" : "This board is empty"}
            </Text>
            <Text style={styles.emptySubtitle}>
              Explore the Pose Library and add poses to build your shot list.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <Pressable
            onPress={() =>
              router.push({
                pathname: "/pose/[id]",
                params: { id: item.id },
              })
            }
            style={({ pressed }) => [
              styles.card,
              pressed && styles.cardPressed,
            ]}
          >
            <Image
              source={resolveImageSource(item.cardImage)}
              style={styles.cardImage}
              resizeMode="cover"
            />

            <Pressable
              hitSlop={8}
              accessibilityLabel={`Remove ${item.title} from board`}
              onPress={(e) => {
                e.stopPropagation();
                handleRemovePose(item.id);
              }}
              style={({ pressed }) => [
                styles.removeButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Ionicons name="close" size={15} color={COLORS.bg} />
            </Pressable>

            <View style={styles.bottomScrim}>
              <Text style={styles.cardTitle} numberOfLines={2}>
                {item.title}
              </Text>
            </View>
          </Pressable>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
    gap: SPACING.sm,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.94 }],
  },
  titleBlock: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    ...TYPOGRAPHY.title2,
    color: COLORS.textPrimary,
  },
  subtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
  },
  topBarSpacer: {
    width: 40,
  },
  listContent: {
    paddingHorizontal: SPACING.md,
  },
  columnWrapper: {
    justifyContent: "space-between",
    marginBottom: 12,
  },
  card: {
    width: "48.2%",
    height: 248,
    borderRadius: 18,
    overflow: "hidden",
    backgroundColor: COLORS.surface,
    position: "relative",
  },
  cardPressed: {
    opacity: 0.92,
    transform: [{ scale: 0.985 }],
  },
  cardImage: {
    width: "100%",
    height: "100%",
  },
  removeButton: {
    position: "absolute",
    top: 10,
    right: 10,
    width: 28,
    height: 28,
    borderRadius: RADIUS.pill,
    backgroundColor: "rgba(11, 11, 11, 0.72)",
    alignItems: "center",
    justifyContent: "center",
  },
  bottomScrim: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 12,
    paddingTop: 20,
    paddingBottom: 12,
    backgroundColor: "rgba(0, 0, 0, 0.52)",
  },
  cardTitle: {
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
    color: COLORS.bg,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xxl * 1.5,
    paddingHorizontal: SPACING.lg,
    gap: SPACING.sm,
  },
  emptyTitle: {
    ...TYPOGRAPHY.headline,
    color: COLORS.textPrimary,
  },
  emptySubtitle: {
    ...TYPOGRAPHY.caption,
    color: COLORS.textSecondary,
    textAlign: "center",
  },
});
