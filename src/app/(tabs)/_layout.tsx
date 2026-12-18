// src/app/(tabs)/_layout.tsx
import React from "react";
import {
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Tabs, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type TabBarProps = Parameters<NonNullable<React.ComponentProps<typeof Tabs>["tabBar"]>>[0];

import { COLORS, RADIUS, SPACING, TYPOGRAPHY } from "@/constants/design";
import { tr } from '@/i18n';

type TabRouteName = "index" | "boards" | "studio" | "profile";

interface TabMeta {
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}

const getTabMeta = (): Record<TabRouteName, TabMeta> => ({
  index: {
    label: tr("Dáng chụp", "Poses"),
    icon: "sparkles-outline",
    activeIcon: "sparkles",
  },
  boards: {
    label: tr("Bảng lưu", "Boards"),
    icon: "grid-outline",
    activeIcon: "grid",
  },
  studio: {
    label: "Studio",
    icon: "color-wand-outline",
    activeIcon: "color-wand",
  },
  profile: {
    label: tr("Hồ sơ", "Profile"),
    icon: "person-outline",
    activeIcon: "person",
  },
});

function FloatingTabBar({ state, emitter, navigateToTab }: TabBarProps) {
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const leftRoutes = state.routes.slice(0, 2);
  const rightRoutes = state.routes.slice(2, 4);

  const renderTabButton = (
    route: (typeof state.routes)[number],
    index: number
  ) => {
    const isFocused = state.index === index;
    const meta = getTabMeta()[route.name as TabRouteName] ?? {
      label: route.name,
      icon: "ellipse-outline" as const,
      activeIcon: "ellipse" as const,
    };

    const onPress = () => {
      const event = emitter.emit({
        type: "tabPress",
        target: route.key,
        canPreventDefault: true,
      });

      if (!isFocused && !event.defaultPrevented) {
        navigateToTab(route.key);
      }
    };

    const onLongPress = () => {
      emitter.emit({
        type: "tabLongPress",
        target: route.key,
      });
    };

    return (
      <Pressable
        key={route.key}
        accessibilityRole="button"
        accessibilityState={isFocused ? { selected: true } : {}}
        accessibilityLabel={meta.label}
        onPress={onPress}
        onLongPress={onLongPress}
        style={({ pressed }) => [
          styles.tabButton,
          pressed && styles.tabButtonPressed,
        ]}
      >
        <Ionicons
          name={isFocused ? meta.activeIcon : meta.icon}
          size={21}
          color={isFocused ? COLORS.textPrimary : COLORS.textMuted}
        />
        <Text
          style={[
            styles.tabLabel,
            isFocused ? styles.tabLabelActive : styles.tabLabelInactive,
          ]}
          numberOfLines={1}
        >
          {meta.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        { paddingBottom: Math.max(insets.bottom, SPACING.md) },
      ]}
    >
      <View style={styles.pillContainer}>
        <View style={styles.sideGroup}>
          {leftRoutes.map((route: TabBarProps["state"]["routes"][number], idx: number) => renderTabButton(route, idx))}
        </View>

        <View style={styles.centerSlot}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open Camera"
            onPress={() => router.push("/camera")}
            style={({ pressed }) => [
              styles.cameraButton,
              pressed && styles.cameraButtonPressed,
            ]}
          >
            <Ionicons name="camera-outline" size={26} color={COLORS.bg} />
          </Pressable>
        </View>

        <View style={styles.sideGroup}>
          {rightRoutes.map((route: TabBarProps["state"]["routes"][number], idx: number) => renderTabButton(route, idx + 2))}
        </View>
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
      }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "Poses" }} />
      <Tabs.Screen name="boards" options={{ title: "Boards" }} />
      <Tabs.Screen name="studio" options={{ title: "Studio" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    paddingHorizontal: SPACING.md,
  },
  pillContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 420,
    height: 64,
    paddingHorizontal: SPACING.sm,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    borderRadius: RADIUS.pill,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...Platform.select({
      ios: {
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 24,
      },
      android: {
        elevation: 10,
      },
      default: {},
    }),
  },
  sideGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },
  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.sm,
    minWidth: 56,
    gap: 3,
  },
  tabButtonPressed: {
    opacity: 0.65,
  },
  tabLabel: {
    ...TYPOGRAPHY.overline,
    fontSize: 10,
    lineHeight: 12,
    letterSpacing: 0.2,
    textTransform: "none",
  },
  tabLabelActive: {
    color: COLORS.textPrimary,
    fontWeight: "600",
  },
  tabLabelInactive: {
    color: COLORS.textMuted,
    fontWeight: "500",
  },
  centerSlot: {
    width: 68,
    alignItems: "center",
    justifyContent: "center",
  },
  cameraButton: {
    width: 58,
    height: 58,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.accent,
    alignItems: "center",
    justifyContent: "center",
    marginTop: -22,
    borderWidth: 3,
    borderColor: COLORS.bg,
    ...Platform.select({
      ios: {
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.24,
        shadowRadius: 14,
      },
      android: {
        elevation: 12,
      },
      default: {},
    }),
  },
  cameraButtonPressed: {
    transform: [{ scale: 0.94 }],
    opacity: 0.92,
  },
});
