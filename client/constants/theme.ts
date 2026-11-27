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
  // Brand palette pulled from the Number Knockout artwork:
  // retro cream sunburst, navy outlines, glossy mascot blue, flame orange.
  primary: "#2F6BEA",
  primaryDark: "#1D47AE",
  accent: "#FF8A1F",
  accentDark: "#D9600B",
  success: "#2FB463",
  successDark: "#1E8446",
  background: "#FBF4E8",
  surface: "#FFFFFF",
  surfaceMuted: "#F3E9D8",
  ink: "#1E2A4A",
  text: "#1E2A4A",
  textSecondary: "#6A6F82",
  error: "#FF4D5E",
  timerWarning: "#FF8A1F",
  ballStroke: "#1E2A4A",
  heart: "#FF4D6D",
  gold: "#FFC531",
  sunburst: ["#F7E3DA", "#E3E9DC", "#F7E6CC", "#E6E3EE"],
  ballColors: [
    "#FF9DB6",
    "#86C3FF",
    "#86DDAA",
    "#BFA2FF",
    "#FFC07D",
    "#FFDE6E",
  ],
};

/** Font families loaded in App.tsx. */
export const GameFonts = {
  display: "LilitaOne_400Regular",
  bold: "Nunito_700Bold",
  heavy: "Nunito_800ExtraBold",
  black: "Nunito_900Black",
  regular: "Nunito_400Regular",
};

/** Lighten (amount > 0) or darken (amount < 0) a hex color. amount in -1..1 */
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.replace("#", ""), 16);
  const r = (n >> 16) & 255;
  const g = (n >> 8) & 255;
  const b = n & 255;
  const mix = (c: number) =>
    Math.round(amount >= 0 ? c + (255 - c) * amount : c * (1 + amount));
  return (
    "#" +
    [mix(r), mix(g), mix(b)]
      .map((c) => Math.max(0, Math.min(255, c)).toString(16).padStart(2, "0"))
      .join("")
  );
}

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
