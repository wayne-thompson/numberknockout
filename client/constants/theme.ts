import { Platform } from "react-native";

const tintColorLight = "#6BB6FF";
const tintColorDark = "#6BB6FF";

export const Colors = {
  light: {
    text: "#2D2D2D",
    textSecondary: "#6B6B6B",
    buttonText: "#FFFFFF",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorLight,
    link: "#6BB6FF",
    backgroundRoot: "#FFFFFF",
    backgroundDefault: "#F8F8F8",
    backgroundSecondary: "#F2F2F2",
    backgroundTertiary: "#E6E6E6",
  },
  dark: {
    text: "#2D2D2D",
    textSecondary: "#6B6B6B",
    buttonText: "#FFFFFF",
    tabIconDefault: "#687076",
    tabIconSelected: tintColorDark,
    link: "#6BB6FF",
    backgroundRoot: "#FFFFFF",
    backgroundDefault: "#F8F8F8",
    backgroundSecondary: "#F2F2F2",
    backgroundTertiary: "#E6E6E6",
  },
};

export const GameColors = {
  primary: "#6BB6FF",
  background: "#FFFFFF",
  surface: "#F8F8F8",
  text: "#2D2D2D",
  textSecondary: "#6B6B6B",
  error: "#FF4757",
  timerWarning: "#FFA726",
  ballStroke: "#DADADA",
  ballColors: [
    "#FFB3C6",
    "#A3D8FF",
    "#B3E5C3",
    "#D4BAFF",
    "#FFD4B3",
  ],
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  "2xl": 24,
  "3xl": 32,
  "4xl": 40,
  "5xl": 48,
  inputHeight: 48,
  buttonHeight: 52,
};

export const BorderRadius = {
  xs: 8,
  sm: 12,
  md: 18,
  lg: 24,
  xl: 30,
  "2xl": 40,
  "3xl": 50,
  full: 9999,
};

export const Typography = {
  h1: {
    fontSize: 32,
    lineHeight: 40,
    fontWeight: "700" as const,
  },
  h2: {
    fontSize: 28,
    lineHeight: 36,
    fontWeight: "700" as const,
  },
  h3: {
    fontSize: 24,
    lineHeight: 32,
    fontWeight: "600" as const,
  },
  h4: {
    fontSize: 20,
    lineHeight: 28,
    fontWeight: "600" as const,
  },
  body: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  small: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: "400" as const,
  },
  link: {
    fontSize: 16,
    lineHeight: 24,
    fontWeight: "400" as const,
  },
  ballNumber: {
    fontSize: 32,
    fontWeight: "700" as const,
  },
  scoreNumber: {
    fontSize: 24,
    fontWeight: "700" as const,
  },
  roundNumber: {
    fontSize: 18,
    fontWeight: "700" as const,
  },
  label: {
    fontSize: 12,
    fontWeight: "400" as const,
    textTransform: "uppercase" as const,
    letterSpacing: 0.5,
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: "700" as const,
  },
  modalScore: {
    fontSize: 48,
    fontWeight: "700" as const,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: "system-ui",
    serif: "ui-serif",
    rounded: "ui-rounded",
    mono: "ui-monospace",
  },
  default: {
    sans: "normal",
    serif: "serif",
    rounded: "normal",
    mono: "monospace",
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded:
      "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
