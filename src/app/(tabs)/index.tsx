// src/app/(tabs)/index.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from "@/constants/design";
import {
  getPoses,
  POSE_CATEGORIES,
  type PoseCategory,
  type PoseGender,
  type PoseItem,
} from "@/data/poses";
import { useAppState } from "@/context/AppStateContext";
import { useSubscription } from "@/context/SubscriptionContext";
import { PoziaLogo } from "@/components/PoziaLogo";
import { PaywallModal } from "@/components/PaywallModal";
import { tr } from '@/i18n';

type GenderFilter = "All" | PoseGender;
type CategoryFilter = "All" | PoseCategory | "Saved";

const getCategoryLabels = (): Record<CategoryFilter, string> => ({
  All: tr("Tất cả", "All"),
  Selfie: "Selfie",
  Gym: "Gym",
  Cafe: tr("Quán Cafe", "Cafe"),
  Sitting: tr("Ngồi", "Sitting"),
  Together: tr("Bạn thân", "Friends"),
  Street: tr("Đường phố", "Street"),
  Travel: tr("Du lịch", "Travel"),
  Mirror: tr("Gương", "Mirror"),
  Couple: tr("Cặp đôi", "Couple"),
  Saved: tr("Đã thích", "Liked"),
});

const getGenderOptions = (): { value: GenderFilter; label: string }[] => [
  { value: "All", label: tr("Tất cả", "All") },
  { value: "women", label: tr("Nữ", "Women") },
  { value: "men", label: tr("Nam", "Men") },
];

const DEFAULT_CATEGORIES: CategoryFilter[] = [
  "All",
  "Selfie",
  "Gym",
  "Cafe",
  "Sitting",
  "Together",
  "Street",
  "Travel",
  "Mirror",
  "Couple",
  "Saved",
];

export default function PoseLibraryScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    isBookmarked,
    toggleBookmark,
    hasCompletedOnboarding,
    isLoading,
    preferredGender,
    preferredCategories,
  } = useAppState();
  const { isPro } = useSubscription();

  const [genderFilter, setGenderFilter] = useState<GenderFilter>(preferredGender);

  useEffect(() => {
    if (!isLoading && !hasCompletedOnboarding) {
      router.replace("/onboarding");
    }
  }, [isLoading, hasCompletedOnboarding, router]);

  useEffect(() => {
    setGenderFilter(preferredGender);
  }, [preferredGender]);
  const [selectedCategory, setSelectedCategory] =
    useState<CategoryFilter>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [showPaywall, setShowPaywall] = useState<boolean>(false);

  const categoryTabs = useMemo<CategoryFilter[]>(() => {
    const merged: CategoryFilter[] = ["All"];
    for (const cat of POSE_CATEGORIES) {
      if (!merged.includes(cat)) {
        merged.push(cat);
      }
    }
    for (const cat of DEFAULT_CATEGORIES) {
      if (!merged.includes(cat)) {
        merged.push(cat);
      }
    }
    if (!merged.includes("Saved")) {
      merged.push("Saved");
    }
    return merged;
  }, []);

  const filteredPoses = useMemo<PoseItem[]>(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();

    const matched = getPoses().filter((pose) => {
      if (genderFilter !== "All" && pose.gender !== genderFilter) {
        return false;
      }

      if (selectedCategory === "Saved") {
        if (!isBookmarked(pose.id)) return false;
      } else if (selectedCategory !== "All") {
        if (pose.category !== selectedCategory) return false;
      }

      if (normalizedQuery.length > 0) {
        const titleMatch = pose.title.toLowerCase().includes(normalizedQuery);
        const categoryMatch = pose.category
          .toLowerCase()
          .includes(normalizedQuery);
        if (!titleMatch && !categoryMatch) {
          return false;
        }
      }

      return true;
    });

    if (selectedCategory === "All" && preferredCategories.length > 0) {
      const prefSet = new Set(preferredCategories);
      return [...matched].sort((a, b) => {
        const aPref = prefSet.has(a.category) ? 0 : 1;
        const bPref = prefSet.has(b.category) ? 0 : 1;
        return aPref - bPref;
      });
    }

    return matched;
  }, [
    genderFilter,
    selectedCategory,
    searchQuery,
    isBookmarked,
    preferredCategories,
  ]);

  const { leftColumn, rightColumn } = useMemo(() => {
    const left: { item: PoseItem; index: number }[] = [];
    const right: { item: PoseItem; index: number }[] = [];

    filteredPoses.forEach((item, index) => {
      if (index % 2 === 0) {
        left.push({ item, index });
      } else {
        right.push({ item, index });
      }
    });

    return { leftColumn: left, rightColumn: right };
  }, [filteredPoses]);

  const handlePressPose = (item: PoseItem) => {
    if (item.isPro && !isPro) {
      setShowPaywall(true);
      return;
    }

    router.push({
      pathname: "/pose/[id]",
      params: { id: item.id },
    });
  };

  const renderPoseCard = (item: PoseItem, index: number) => {
    const saved = isBookmarked(item.id);
    const isLocked = Boolean(item.isPro && !isPro);
    const cardHeight = index % 3 === 0 ? 268 : index % 2 === 0 ? 236 : 254;

    return (
      <Pressable
        key={item.id}
        onPress={() => handlePressPose(item)}
        style={({ pressed }) => [
          styles.card,
          { height: cardHeight },
          pressed && styles.cardPressed,
        ]}
      >
        <Image
          source={
            typeof item.cardImage === "string"
              ? { uri: item.cardImage }
              : item.cardImage
          }
          style={styles.cardImage}
          resizeMode="cover"
        />

        <View style={styles.topBadgeRow}>
          {!item.isPro ? (
            <View style={styles.freeBadge}>
              <Text style={styles.freeBadgeText}>MIỄN PHÍ</Text>
            </View>
          ) : isLocked ? (
            <View style={styles.lockBadge}>
              <Ionicons name="lock-closed" size={12} color={COLORS.bg} />
            </View>
          ) : (
            <View />
          )}
        </View>

        <View style={styles.bottomScrim}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.title}
          </Text>

          <Pressable
            hitSlop={10}
            onPress={(e) => {
              e.stopPropagation();
              toggleBookmark(item.id);
            }}
            style={({ pressed }) => [
              styles.bookmarkButton,
              pressed && styles.bookmarkButtonPressed,
            ]}
          >
            <Ionicons
              name={saved ? "heart" : "heart-outline"}
              size={18}
              color={saved ? COLORS.rose : COLORS.bg}
            />
          </Pressable>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top + SPACING.sm }]}>
      {/* Top Bar */}
      <View style={styles.topBar}>
        <View style={styles.brandRow}>
          <PoziaLogo size={30} />
          <Text style={styles.wordmark}>Pozia</Text>
        </View>

        <View style={styles.topRightRow}>
          <View style={styles.genderToggle}>
            {getGenderOptions().map((option) => {
              const active = genderFilter === option.value;
              return (
                <Pressable
                  key={option.value}
                  onPress={() => setGenderFilter(option.value)}
                  style={[
                    styles.genderPill,
                    active && styles.genderPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.genderPillText,
                      active && styles.genderPillTextActive,
                    ]}
                  >
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {!isPro && (
            <Pressable
              onPress={() => setShowPaywall(true)}
              style={({ pressed }) => [
                styles.proPill,
                pressed && styles.proPillPressed,
              ]}
            >
              <Text style={styles.proPillText}>PRO</Text>
            </Pressable>
          )}
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Ionicons
          name="search-outline"
          size={18}
          color={COLORS.textSecondary}
        />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder={tr("Tìm dáng chụp...", "Search poses...")}
          placeholderTextColor={COLORS.textMuted}
          style={styles.searchInput}
          returnKeyType="search"
          autoCorrect={false}
        />
        {searchQuery.length > 0 && (
          <Pressable
            onPress={() => setSearchQuery("")}
            hitSlop={8}
            accessibilityLabel="Clear search"
          >
            <Ionicons
              name="close-circle"
              size={18}
              color={COLORS.textMuted}
            />
          </Pressable>
        )}
      </View>

      {/* Category Pills */}
      <View style={styles.categoriesWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContent}
        >
          {categoryTabs.map((category) => {
            const active = selectedCategory === category;
            return (
              <Pressable
                key={category}
                onPress={() => setSelectedCategory(category)}
                style={[
                  styles.categoryPill,
                  active && styles.categoryPillActive,
                ]}
              >
                <Text
                  style={[
                    styles.categoryPillText,
                    active && styles.categoryPillTextActive,
                  ]}
                >
                  {getCategoryLabels()[category] ?? category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {/* 2-Column Editorial Staggered Grid */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.gridScrollContent,
          { paddingBottom: insets.bottom + 110 },
        ]}
      >
        {filteredPoses.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons
              name="sparkles-outline"
              size={32}
              color={COLORS.textMuted}
            />
            <Text style={styles.emptyTitle}>{tr("Chưa có dáng phù hợp", "No matching poses")}</Text>
            <Text style={styles.emptySubtitle}>
              Try another category or clear your search filter.
            </Text>
          </View>
        ) : (
          <View style={styles.columnsContainer}>
            <View style={styles.column}>
              {leftColumn.map(({ item, index }) => renderPoseCard(item, index))}
            </View>
            <View style={styles.column}>
              {rightColumn.map(({ item, index }) =>
                renderPoseCard(item, index)
              )}
            </View>
          </View>
        )}
      </ScrollView>

      <PaywallModal
        visible={showPaywall}
        onClose={() => setShowPaywall(false)}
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
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  wordmark: {
    ...TYPOGRAPHY.title2,
    fontWeight: "700",
    letterSpacing: -0.4,
    color: COLORS.textPrimary,
  },
  topRightRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: SPACING.sm,
  },
  genderToggle: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.pill,
    padding: 3,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  genderPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.pill,
  },
  genderPillActive: {
    backgroundColor: COLORS.bg,
    shadowColor: "#000000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  genderPillText: {
    fontSize: 12,
    fontWeight: "500",
    color: COLORS.textSecondary,
  },
  genderPillTextActive: {
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  proPill: {
    backgroundColor: COLORS.roseMuted,
    borderWidth: 1,
    borderColor: COLORS.roseBorder,
    borderRadius: RADIUS.pill,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  proPillPressed: {
    opacity: 0.75,
  },
  proPillText: {
    ...TYPOGRAPHY.overline,
    fontSize: 11,
    lineHeight: 13,
    fontWeight: "700",
    color: COLORS.textPrimary,
    letterSpacing: 0.8,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.pill,
    marginHorizontal: SPACING.md,
    paddingHorizontal: 14,
    height: 44,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  searchInput: {
    flex: 1,
    ...TYPOGRAPHY.body,
    fontSize: 15,
    color: COLORS.textPrimary,
    paddingVertical: 0,
  },
  categoriesWrapper: {
    marginBottom: SPACING.md,
  },
  categoriesContent: {
    paddingHorizontal: SPACING.md,
    gap: SPACING.sm,
  },
  categoryPill: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.borderSubtle,
  },
  categoryPillActive: {
    backgroundColor: COLORS.accent,
    borderColor: COLORS.accent,
  },
  categoryPillText: {
    fontSize: 13,
    fontWeight: "600",
    color: COLORS.textSecondary,
  },
  categoryPillTextActive: {
    color: COLORS.bg,
  },
  gridScrollContent: {
    paddingHorizontal: SPACING.md,
  },
  columnsContainer: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  column: {
    flex: 1,
    gap: 12,
  },
  card: {
    width: "100%",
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
  topBadgeRow: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    alignItems: "center",
  },
  freeBadge: {
    backgroundColor: "rgba(11, 11, 11, 0.72)",
    borderRadius: RADIUS.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  freeBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
    color: COLORS.bg,
  },
  lockBadge: {
    width: 26,
    height: 26,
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
    paddingTop: 22,
    paddingBottom: 12,
    backgroundColor: "rgba(0, 0, 0, 0.52)",
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: SPACING.sm,
  },
  cardTitle: {
    flex: 1,
    fontSize: 14,
    lineHeight: 18,
    fontWeight: "600",
    color: COLORS.bg,
  },
  bookmarkButton: {
    width: 30,
    height: 30,
    borderRadius: RADIUS.pill,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  bookmarkButtonPressed: {
    transform: [{ scale: 0.9 }],
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xxl * 1.5,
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
