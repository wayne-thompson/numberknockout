import React from "react";
import { StyleSheet, Text, Pressable, View, ViewStyle, StyleProp } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";

import { GameColors, GameFonts, BorderRadius, Spacing, shade } from "@/constants/theme";

const DEPTH = 5;

interface ChunkyButtonProps {
  label: string;
  onPress?: () => void;
  color?: string;
  textColor?: string;
  icon?: keyof typeof Feather.glyphMap;
  size?: "lg" | "md" | "sm";
  disabled?: boolean;
  testID?: string;
  style?: StyleProp<ViewStyle>;
}

/**
 * Arcade-style button: navy outline + a solid "ledge" underneath
 * that the face presses down into.
 */
export function ChunkyButton({
  label,
  onPress,
  color = GameColors.primary,
  textColor = "#FFFFFF",
  icon,
  size = "lg",
  disabled,
  testID,
  style,
}: ChunkyButtonProps) {
  const pressed = useSharedValue(0);

  const faceStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: pressed.value * (DEPTH - 1) }],
  }));

  const padV = size === "lg" ? Spacing.lg : size === "md" ? Spacing.md : Spacing.sm;
  const fontSize = size === "lg" ? 22 : size === "md" ? 18 : 15;

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={() => {
        if (!disabled) pressed.value = withTiming(1, { duration: 60 });
      }}
      onPressOut={() => {
        pressed.value = withTiming(0, { duration: 110 });
      }}
      disabled={disabled}
      testID={testID}
      style={[styles.wrapper, { opacity: disabled ? 0.5 : 1 }, style]}
    >
      <View style={[styles.ledge, { backgroundColor: shade(color, -0.35) }]} />
      <Animated.View
        style={[styles.face, { backgroundColor: color, paddingVertical: padV }, faceStyle]}
      >
        <View style={styles.shine} />
        {icon ? <Feather name={icon} size={fontSize} color={textColor} /> : null}
        <Text
          style={[styles.label, { fontSize, color: textColor }]}
          allowFontScaling={false}
          numberOfLines={1}
        >
          {label}
        </Text>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingBottom: DEPTH,
  },
  ledge: {
    ...StyleSheet.absoluteFillObject,
    top: DEPTH,
    borderRadius: BorderRadius.full,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
  },
  face: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
    overflow: "hidden",
  },
  shine: {
    position: "absolute",
    top: 3,
    left: 14,
    right: 14,
    height: "38%",
    borderRadius: BorderRadius.full,
    backgroundColor: "rgba(255,255,255,0.28)",
  },
  label: {
    fontFamily: GameFonts.display,
    letterSpacing: 1,
    textShadowColor: "rgba(0,0,0,0.25)",
    textShadowOffset: { width: 0, height: 2 },
    textShadowRadius: 0,
  },
});
