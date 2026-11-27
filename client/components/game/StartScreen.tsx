import React, { memo, useEffect } from "react";
import { StyleSheet, View, Text, Pressable, Image } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  withDelay,
} from "react-native-reanimated";

import { GameColors, Spacing, BorderRadius, Typography } from "@/constants/theme";

interface StartScreenProps {
  bestScore: number;
  onStart: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function StartScreenComponent({ bestScore, onStart }: StartScreenProps) {
  const titleScale = useSharedValue(0.8);
  const titleOpacity = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const buttonPulse = useSharedValue(1);
  const ballsScale = useSharedValue(0);

  useEffect(() => {
    titleScale.value = withSpring(1, { damping: 12, stiffness: 150 });
    titleOpacity.value = withTiming(1, { duration: 400 });
    ballsScale.value = withDelay(200, withSpring(1, { damping: 12, stiffness: 150 }));
    
    buttonPulse.value = withRepeat(
      withSequence(
        withTiming(1.02, { duration: 1000 }),
        withTiming(1, { duration: 1000 })
      ),
      -1,
      true
    );
  }, []);

  const titleAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: titleScale.value }],
    opacity: titleOpacity.value,
  }));

  const ballsAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: ballsScale.value }],
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value * buttonPulse.value }],
  }));

  const handleButtonPressIn = () => {
    buttonScale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handleButtonPressOut = () => {
    buttonScale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  return (
    <View style={styles.container}>
      <Animated.View style={[styles.titleSection, titleAnimatedStyle]}>
        <Text style={styles.title}>NUMBER</Text>
        <Text style={styles.titleAccent}>KNOCKOUT</Text>
      </Animated.View>

      <Animated.View style={[styles.ballsPreview, ballsAnimatedStyle]}>
        <View style={[styles.previewBall, { backgroundColor: "#A3D8FF", left: 20, top: 10 }]}>
          <Text style={styles.previewNumber}>1</Text>
        </View>
        <View style={[styles.previewBall, { backgroundColor: "#FFB3C6", left: 90, top: 40 }]}>
          <Text style={styles.previewNumber}>2</Text>
        </View>
        <View style={[styles.previewBall, { backgroundColor: "#B3E5C3", left: 50, top: 100 }]}>
          <Text style={styles.previewNumber}>3</Text>
        </View>
      </Animated.View>

      <Text style={styles.instructions}>
        Tap the balls in ascending order before time runs out!
      </Text>

      {bestScore > 0 ? (
        <View style={styles.bestScoreContainer}>
          <Text style={styles.bestLabel}>BEST SCORE</Text>
          <Text style={styles.bestValue}>{bestScore}</Text>
        </View>
      ) : null}

      <AnimatedPressable
        onPress={onStart}
        onPressIn={handleButtonPressIn}
        onPressOut={handleButtonPressOut}
        style={[styles.startButton, buttonAnimatedStyle]}
        testID="button-start"
      >
        <Text style={styles.startButtonText}>START GAME</Text>
      </AnimatedPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
    backgroundColor: GameColors.background,
  },
  titleSection: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  title: {
    fontSize: 42,
    fontWeight: "800",
    color: GameColors.text,
    letterSpacing: 2,
  },
  titleAccent: {
    fontSize: 42,
    fontWeight: "800",
    color: GameColors.primary,
    letterSpacing: 2,
    marginTop: -8,
  },
  ballsPreview: {
    width: 160,
    height: 160,
    position: "relative",
    marginBottom: Spacing["2xl"],
  },
  previewBall: {
    position: "absolute",
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: GameColors.ballStroke,
  },
  previewNumber: {
    fontSize: 24,
    fontWeight: "700",
    color: GameColors.text,
  },
  instructions: {
    fontSize: 16,
    color: GameColors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing["2xl"],
    paddingHorizontal: Spacing.xl,
    lineHeight: 24,
  },
  bestScoreContainer: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  bestLabel: {
    ...Typography.label,
    color: GameColors.textSecondary,
  },
  bestValue: {
    ...Typography.scoreNumber,
    color: GameColors.text,
  },
  startButton: {
    backgroundColor: GameColors.primary,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["4xl"],
    borderRadius: BorderRadius.full,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
});

export const StartScreen = memo(StartScreenComponent);
