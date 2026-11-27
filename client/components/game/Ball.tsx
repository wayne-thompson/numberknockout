import React, { memo, useEffect } from "react";
import { StyleSheet, Pressable, Text } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withSequence,
  runOnJS,
} from "react-native-reanimated";

import { Ball as BallType } from "@/game/types";
import { GameColors } from "@/constants/theme";

interface BallProps {
  ball: BallType;
  onTap: (ball: BallType) => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function BallComponent({ ball, onTap }: BallProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const backgroundColor = useSharedValue(ball.color);

  useEffect(() => {
    scale.value = withTiming(1, { duration: 150 });
    opacity.value = withTiming(1, { duration: 150 });
  }, []);

  useEffect(() => {
    if (ball.state === "cleared") {
      scale.value = withTiming(0, { duration: 200 });
      opacity.value = withTiming(0, { duration: 200 });
    } else if (ball.state === "wrong") {
      backgroundColor.value = GameColors.error;
      shakeX.value = withSequence(
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(-10, { duration: 50 }),
        withTiming(10, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
    }
  }, [ball.state]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shakeX.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
    backgroundColor: backgroundColor.value,
  }));

  const handlePress = () => {
    if (ball.state === "cleared") return;
    onTap(ball);
  };

  const handlePressIn = () => {
    if (ball.state === "cleared") return;
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    if (ball.state === "cleared") return;
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const fontSize = Math.max(16, ball.radius * 0.4);

  return (
    <AnimatedPressable
      onPress={handlePress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      testID={`ball-${ball.value}`}
      style={[
        styles.ball,
        {
          width: ball.radius * 2,
          height: ball.radius * 2,
          borderRadius: ball.radius,
          left: ball.x - ball.radius,
          top: ball.y - ball.radius,
          backgroundColor: ball.color,
        },
        animatedStyle,
      ]}
    >
      <Text style={[styles.number, { fontSize }]}>{ball.value}</Text>
    </AnimatedPressable>
  );
}

const styles = StyleSheet.create({
  ball: {
    position: "absolute",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: GameColors.ballStroke,
  },
  number: {
    fontWeight: "700",
    color: GameColors.text,
  },
});

export const BallMemo = memo(BallComponent);
