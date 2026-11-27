import React, { memo, useEffect } from "react";
import { StyleSheet, View, Text, ImageBackground, Pressable } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

import youLostBackground from "../../../assets/images/you-lost-background.png";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface GameOverScreenProps {
  visible: boolean;
  score: number;
  bestScore: number;
  stageIndex: number;
  onPlayAgain: () => void;
  onGoHome: () => void;
  onRestartStage: () => void;
}

function GameOverScreenComponent({
  visible,
  score,
  bestScore,
  stageIndex,
  onPlayAgain,
  onGoHome,
  onRestartStage,
}: GameOverScreenProps) {
  const insets = useSafeAreaInsets();
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(30);
  const playButtonScale = useSharedValue(1);
  const homeButtonScale = useSharedValue(1);
  const restartButtonScale = useSharedValue(1);
  const canRestartStage = stageIndex >= 2;

  const isNewBest = score >= bestScore && score > 0;

  useEffect(() => {
    if (visible) {
      contentOpacity.value = withDelay(300, withTiming(1, { duration: 400 }));
      contentTranslateY.value = withDelay(300, withSpring(0, { damping: 15, stiffness: 150 }));
    } else {
      contentOpacity.value = 0;
      contentTranslateY.value = 30;
    }
  }, [visible]);

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  const playButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playButtonScale.value }],
  }));

  const homeButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: homeButtonScale.value }],
  }));

  const restartButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: restartButtonScale.value }],
  }));

  if (!visible) return null;

  return (
    <ImageBackground
      source={youLostBackground}
      style={StyleSheet.absoluteFill}
      resizeMode="cover"
    >
      <Animated.View style={[styles.overlay, contentAnimatedStyle, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <View style={styles.spacer} />

        <View style={styles.bottomSection}>
          <View style={styles.scoreContainer}>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>SCORE</Text>
              <Text style={styles.scoreValue}>{score}</Text>
            </View>
            {isNewBest ? (
              <Text style={styles.newBestText}>NEW BEST!</Text>
            ) : (
              <View style={styles.scoreRow}>
                <Text style={styles.bestLabel}>BEST</Text>
                <Text style={styles.bestValue}>{bestScore}</Text>
              </View>
            )}
          </View>

          <View style={styles.buttonContainer}>
            {canRestartStage ? (
              <AnimatedPressable
                onPress={onRestartStage}
                onPressIn={() => { restartButtonScale.value = withSpring(0.95); }}
                onPressOut={() => { restartButtonScale.value = withSpring(1); }}
                style={[styles.playButton, restartButtonAnimatedStyle]}
                testID="button-restart-stage"
              >
                <Text style={styles.playButtonText}>RESTART STAGE {stageIndex}</Text>
              </AnimatedPressable>
            ) : null}

            <AnimatedPressable
              onPress={onPlayAgain}
              onPressIn={() => { playButtonScale.value = withSpring(0.95); }}
              onPressOut={() => { playButtonScale.value = withSpring(1); }}
              style={[canRestartStage ? styles.secondaryButton : styles.playButton, playButtonAnimatedStyle]}
              testID="button-play-again"
            >
              <Text style={canRestartStage ? styles.secondaryButtonText : styles.playButtonText}>PLAY AGAIN</Text>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={onGoHome}
              onPressIn={() => { homeButtonScale.value = withSpring(0.95); }}
              onPressOut={() => { homeButtonScale.value = withSpring(1); }}
              style={[styles.homeButton, homeButtonAnimatedStyle]}
              testID="button-go-home"
            >
              <Text style={styles.homeButtonText}>GO HOME</Text>
            </AnimatedPressable>
          </View>
        </View>
      </Animated.View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
  },
  spacer: {
    flex: 1,
  },
  bottomSection: {
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    gap: Spacing.xl,
  },
  scoreContainer: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["3xl"],
    gap: Spacing.sm,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  scoreLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: "rgba(255,255,255,0.7)",
    letterSpacing: 1,
  },
  scoreValue: {
    fontSize: 36,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  newBestText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFD700",
    letterSpacing: 1,
  },
  bestLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255,255,255,0.5)",
    letterSpacing: 1,
  },
  bestValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "rgba(255,255,255,0.7)",
  },
  buttonContainer: {
    width: "100%",
    maxWidth: 280,
    gap: Spacing.md,
  },
  playButton: {
    backgroundColor: GameColors.primary,
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  playButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  secondaryButton: {
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.5)",
  },
  secondaryButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  homeButton: {
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.5)",
  },
  homeButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
});

export const GameOverScreen = memo(GameOverScreenComponent);
