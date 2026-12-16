// src/constants/design.ts
import type { TextStyle } from "react-native";

export const COLORS = {
  bg: "#FFFFFF",
  surface: "#F5F5F7",
  surfaceElevated: "#FFFFFF",
  border: "#E5E5EA",
  borderSubtle: "rgba(0,0,0,0.06)",

  textPrimary: "#0B0B0B",
  textSecondary: "#6E6E73",
  textMuted: "#AEAEB2",

  accent: "#0B0B0B",
  rose: "#F4A5B8",
  roseBright: "#F9C2CF",
  roseMuted: "rgba(244, 165, 184, 0.16)",
  roseBorder: "rgba(244, 165, 184, 0.45)",

  darkBg: "#0B0B0B",
  darkSurface: "#161618",
  darkBorder: "#262628",

  danger: "#FF3B30",
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const RADIUS = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const TYPOGRAPHY: Record<
  "hero" | "title1" | "title2" | "headline" | "body" | "caption" | "overline",
  TextStyle
> = {
  hero: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: "700",
    letterSpacing: -0.8,
    color: COLORS.textPrimary,
  },
  title1: {
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "700",
    letterSpacing: -0.5,
    color: COLORS.textPrimary,
  },
  title2: {
    fontSize: 20,
    lineHeight: 26,
    fontWeight: "600",
    letterSpacing: -0.3,
    color: COLORS.textPrimary,
  },
  headline: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: "600",
    letterSpacing: -0.15,
    color: COLORS.textPrimary,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: "400",
    letterSpacing: 0,
    color: COLORS.textPrimary,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "400",
    letterSpacing: 0.1,
    color: COLORS.textSecondary,
  },
  overline: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: "600",
    letterSpacing: 1.2,
    textTransform: "uppercase",
    color: COLORS.textSecondary,
  },
};

export type ColorToken = keyof typeof COLORS;
export type SpacingToken = keyof typeof SPACING;
export type RadiusToken = keyof typeof RADIUS;
export type TypographyToken = keyof typeof TYPOGRAPHY;
