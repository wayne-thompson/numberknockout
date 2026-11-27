import React, { memo, useEffect } from "react";
import { StyleSheet, View, Text } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
  cancelAnimation,
} from "react-native-reanimated";
import { Feather } from "@expo/vector-icons";

import { GameColors, GameFonts, Spacing, BorderRadius } from "@/constants/theme";

interface TimerBarProps {
  timeRemaining: number;
  totalTime: number;
}

function TimerBarComponent({ timeRemaining, totalTime }: TimerBarProps) {
  const progress = totalTime > 0 ? Math.max(0, Math.min(1, timeRemaining / totalTime)) : 0;
  const isDanger = timeRemaining > 0 && (progress < 0.25 || timeRemaining < 2);
  const color = isDanger
    ? GameColors.error
    : progress < 0.5
      ? GameColors.accent
      : GameColors.primary;

  const pulse = useSharedValue(1);

  useEffect(() => {
    if (isDanger) {
      pulse.value = withRepeat(
        withSequence(withTiming(1.08, { duration: 180 }), withTiming(1, { duration: 180 })),
        -1
      );
    } else {
      cancelAnimation(pulse);
      pulse.value = withTiming(1, { duration: 100 });
    }
  }, [isDanger]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${progress * 100}%`,
    backgroundColor: withTiming(color, { duration: 250 }),
  }));

  const badgeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: pulse.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.barBackground}>
        <Animated.View style={[styles.barFill, fillStyle]}>
          <View style={styles.barShine} />
        </Animated.View>
      </View>
      <Animated.View style={[styles.badge, { backgroundColor: color }, badgeStyle]}>
        <Feather name="clock" size={13} color="#FFFFFF" />
        <Text style={styles.timeText} allowFontScaling={false}>
          {timeRemaining.toFixed(1)}
        </Text>
      </Animated.View>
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
    height: 18,
    backgroundColor: GameColors.surfaceMuted,
    borderRadius: BorderRadius.full,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
    borderRadius: BorderRadius.full,
    overflow: "hidden",
  },
  barShine: {
    position: "absolute",
    top: 2,
    left: 6,
    right: 6,
    height: 4,
    borderRadius: 2,
    backgroundColor: "rgba(255,255,255,0.45)",
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minWidth: 64,
    justifyContent: "center",
    paddingVertical: 3,
    paddingHorizontal: Spacing.sm,
    borderRadius: BorderRadius.full,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
  },
  timeText: {
    fontFamily: GameFonts.display,
    fontSize: 16,
    color: "#FFFFFF",
  },
});

export const TimerBar = memo(TimerBarComponent);
