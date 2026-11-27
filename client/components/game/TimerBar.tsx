import React, { memo } from "react";
import { StyleSheet, View, Text } from "react-native";
import Animated, {
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";

import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

interface TimerBarProps {
  timeRemaining: number;
  totalTime: number;
}

function TimerBarComponent({ timeRemaining, totalTime }: TimerBarProps) {
  const progress = totalTime > 0 ? timeRemaining / totalTime : 0;
  const isWarning = timeRemaining < 1;

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${progress * 100}%`,
    backgroundColor: withTiming(
      isWarning ? GameColors.timerWarning : GameColors.primary,
      { duration: 200 }
    ),
  }));

  return (
    <View style={styles.container}>
      <View style={styles.barBackground}>
        <Animated.View style={[styles.barFill, animatedStyle]} />
      </View>
      <Text style={styles.timeText}>{timeRemaining.toFixed(1)}s</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  barBackground: {
    flex: 1,
    height: 12,
    backgroundColor: "#E5E5E5",
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: BorderRadius.full,
  },
  timeText: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.textSecondary,
    minWidth: 40,
  },
});

export const TimerBar = memo(TimerBarComponent);
