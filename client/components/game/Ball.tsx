import React, { memo, useEffect } from "react";
import { StyleSheet, Pressable, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";

import { Ball as BallType } from "@/game/types";
import { GameColors } from "@/constants/theme";
import { GlossyBall } from "@/components/ui/GlossyBall";

interface BallProps {
  ball: BallType;
  index: number;
  onTap: (ball: BallType) => void;
}

function BallComponent({ ball, index, onTap }: BallProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const shakeX = useSharedValue(0);
  const flash = useSharedValue(0);
  const ring = useSharedValue(0);
  const floatY = useSharedValue(0);

  useEffect(() => {
    const delay = Math.min(index * 35, 400);
    opacity.value = withDelay(delay, withTiming(1, { duration: 120 }));
    scale.value = withDelay(delay, withSpring(1, { damping: 9, stiffness: 220, mass: 0.6 }));
  }, []);

  useEffect(() => {
    if (ball.state === "cleared") {
      // Pop: swell, then vanish, while a ring bursts outward.
      scale.value = withSequence(
        withTiming(1.22, { duration: 90, easing: Easing.out(Easing.quad) }),
        withTiming(0, { duration: 160, easing: Easing.in(Easing.quad) })
      );
      opacity.value = withDelay(90, withTiming(0, { duration: 160 }));
      floatY.value = withTiming(-8, { duration: 250 });
      ring.value = withTiming(1, { duration: 380, easing: Easing.out(Easing.cubic) });
    } else if (ball.state === "wrong") {
      flash.value = withSequence(
        withTiming(1, { duration: 60 }),
        withDelay(250, withTiming(0, { duration: 200 }))
      );
      shakeX.value = withSequence(
        withTiming(-10, { duration: 45 }),
        withTiming(10, { duration: 45 }),
        withTiming(-8, { duration: 45 }),
        withTiming(8, { duration: 45 }),
        withTiming(0, { duration: 45 })
      );
    }
  }, [ball.state]);

  const ballStyle = useAnimatedStyle(() => ({
    transform: [
      { translateX: shakeX.value },
      { translateY: floatY.value },
      { scale: scale.value },
    ],
    opacity: opacity.value,
  }));

  const flashStyle = useAnimatedStyle(() => ({
    opacity: flash.value * 0.75,
  }));

  const ringStyle = useAnimatedStyle(() => ({
    opacity: ring.value === 0 ? 0 : 1 - ring.value,
    transform: [{ scale: 0.9 + ring.value * 0.7 }],
  }));

  const handlePress = () => {
    if (ball.state === "cleared") return;
    onTap(ball);
  };

  const handlePressIn = () => {
    if (ball.state === "cleared") return;
    scale.value = withSpring(0.9, { damping: 15, stiffness: 400 });
  };

  const handlePressOut = () => {
    if (ball.state === "cleared") return;
    scale.value = withSpring(1, { damping: 10, stiffness: 300 });
  };

  const size = ball.radius * 2;
  const position = {
    width: size,
    height: size,
    left: ball.x - ball.radius,
    top: ball.y - ball.radius,
  };

  return (
    <>
      <Animated.View
        pointerEvents="none"
        style={[
          styles.ring,
          position,
          { borderRadius: ball.radius, borderColor: ball.color },
          ringStyle,
        ]}
      />
      <Animated.View style={[styles.ball, position, ballStyle]}>
        <Pressable
          onPress={handlePress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          testID={`ball-${ball.value}`}
          hitSlop={4}
        >
          <View style={[styles.shadow, { borderRadius: ball.radius }]} />
          <View pointerEvents="none">
            <GlossyBall size={size} color={ball.color} label={ball.value} outline={3} />
          </View>
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              styles.flash,
              { borderRadius: ball.radius },
              flashStyle,
            ]}
          />
        </Pressable>
      </Animated.View>
    </>
  );
}

const styles = StyleSheet.create({
  ball: {
    position: "absolute",
  },
  shadow: {
    position: "absolute",
    left: 4,
    right: 4,
    top: 7,
    bottom: -3,
    backgroundColor: "rgba(30,42,74,0.18)",
  },
  flash: {
    backgroundColor: GameColors.error,
  },
  ring: {
    position: "absolute",
    borderWidth: 6,
  },
});

export const BallMemo = memo(BallComponent);
