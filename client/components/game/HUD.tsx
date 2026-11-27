import React, { memo } from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";

import { GameColors, Spacing, BorderRadius, Typography } from "@/constants/theme";

interface HUDProps {
  stageIndex: number;
  roundIndex: number;
  credits: number;
  score: number;
  bestScore: number;
  ruleDescription: string;
  onPowerUp: () => void;
  powerUpDisabled: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function HUDComponent({
  stageIndex,
  roundIndex,
  credits,
  score,
  bestScore,
  ruleDescription,
  onPowerUp,
  powerUpDisabled,
}: HUDProps) {
  const powerUpScale = useSharedValue(1);

  const powerUpAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: powerUpScale.value }],
    opacity: powerUpDisabled ? 0.5 : 1,
  }));

  const handlePowerUpPressIn = () => {
    if (!powerUpDisabled) {
      powerUpScale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
    }
  };

  const handlePowerUpPressOut = () => {
    powerUpScale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return (
    <View style={styles.container}>
      <View style={styles.stageBanner}>
        <Text style={styles.stageText}>Stage {stageIndex}</Text>
        <Text style={styles.stageDot}>{"\u2022"}</Text>
        <Text style={styles.stageText}>Round {roundIndex}</Text>
        <Text style={styles.stageDot}>{"\u2022"}</Text>
        <Text style={styles.ruleText}>{ruleDescription}</Text>
      </View>

      <View style={styles.topRow}>
        <View style={styles.creditsContainer}>
          <Text style={styles.label}>CREDITS</Text>
          <Text style={styles.creditsNumber}>{credits}</Text>
        </View>
        <View style={styles.scoreRow}>
          <View style={styles.scoreContainer}>
            <Text style={styles.label}>SCORE</Text>
            <Text style={styles.scoreNumber}>{score}</Text>
          </View>
          <View style={styles.bestContainer}>
            <Text style={styles.label}>BEST</Text>
            <Text style={styles.bestNumber}>{bestScore}</Text>
          </View>
        </View>
      </View>

      <AnimatedPressable
        onPress={powerUpDisabled ? undefined : onPowerUp}
        onPressIn={handlePowerUpPressIn}
        onPressOut={handlePowerUpPressOut}
        disabled={powerUpDisabled}
        style={[styles.powerUpButton, powerUpAnimatedStyle]}
        testID="button-power-up"
      >
        <View style={styles.powerUpDot} />
        <Text style={styles.powerUpText}>TAP ALL: +1</Text>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  stageBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    paddingVertical: Spacing.xs,
  },
  stageText: {
    fontSize: 15,
    fontWeight: "700",
    color: GameColors.text,
    letterSpacing: 0.3,
  },
  stageDot: {
    fontSize: 10,
    color: GameColors.textSecondary,
  },
  ruleText: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.primary,
    letterSpacing: 0.3,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  creditsContainer: {
    alignItems: "flex-start",
  },
  label: {
    ...Typography.label,
    color: GameColors.textSecondary,
  },
  creditsNumber: {
    ...Typography.roundNumber,
    color: GameColors.text,
  },
  scoreRow: {
    flexDirection: "row",
    gap: Spacing.xl,
  },
  scoreContainer: {
    alignItems: "flex-end",
  },
  bestContainer: {
    alignItems: "flex-end",
  },
  scoreNumber: {
    ...Typography.scoreNumber,
    color: GameColors.text,
  },
  bestNumber: {
    ...Typography.scoreNumber,
    color: GameColors.textSecondary,
  },
  powerUpButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: GameColors.surface,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    gap: Spacing.sm,
  },
  powerUpDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: GameColors.primary,
  },
  powerUpText: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.text,
  },
});

export const HUD = memo(HUDComponent);
