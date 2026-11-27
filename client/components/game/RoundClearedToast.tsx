import React, { memo, useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  withSequence,
  withDelay,
  runOnJS,
} from "react-native-reanimated";

import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

interface RoundClearedToastProps {
  roundCleared: number | null;
  onDismissed: () => void;
}

function RoundClearedToastComponent({ roundCleared, onDismissed }: RoundClearedToastProps) {
  const opacity = useSharedValue(0);
  const translateY = useSharedValue(-20);
  const scale = useSharedValue(0.8);

  useEffect(() => {
    if (roundCleared !== null) {
      opacity.value = withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(800, withTiming(0, { duration: 300 }, () => {
          runOnJS(onDismissed)();
        }))
      );
      translateY.value = withSequence(
        withTiming(0, { duration: 200 }),
        withDelay(800, withTiming(-10, { duration: 300 }))
      );
      scale.value = withSequence(
        withTiming(1, { duration: 200 }),
        withDelay(800, withTiming(0.9, { duration: 300 }))
      );
    }
  }, [roundCleared]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }, { scale: scale.value }],
  }));

  if (roundCleared === null) return null;

  return (
    <Animated.View style={[styles.container, animatedStyle]} pointerEvents="none">
      <Text style={styles.text}>Round {roundCleared} cleared</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: "45%",
    alignSelf: "center",
    backgroundColor: "rgba(76, 175, 80, 0.9)",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    zIndex: 100,
  },
  text: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
});

export const RoundClearedToast = memo(RoundClearedToastComponent);
