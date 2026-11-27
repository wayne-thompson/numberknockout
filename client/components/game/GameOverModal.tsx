import React, { memo, useEffect } from "react";
import { StyleSheet, View, Text, Modal, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  withDelay,
} from "react-native-reanimated";

import { GameColors, Spacing, BorderRadius, Typography } from "@/constants/theme";

interface GameOverModalProps {
  visible: boolean;
  score: number;
  bestScore: number;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

function GameOverModalComponent({
  visible,
  score,
  bestScore,
  onPlayAgain,
  onGoHome,
}: GameOverModalProps) {
  const modalScale = useSharedValue(0.8);
  const modalOpacity = useSharedValue(0);
  const buttonScale = useSharedValue(1);
  const homeButtonScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      modalScale.value = withSpring(1, { damping: 15, stiffness: 200 });
      modalOpacity.value = withTiming(1, { duration: 200 });
    } else {
      modalScale.value = 0.8;
      modalOpacity.value = 0;
    }
  }, [visible]);

  const modalAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: modalScale.value }],
    opacity: modalOpacity.value,
  }));

  const buttonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: buttonScale.value }],
  }));

  const handleButtonPressIn = () => {
    buttonScale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handleButtonPressOut = () => {
    buttonScale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handleHomeButtonPressIn = () => {
    homeButtonScale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handleHomeButtonPressOut = () => {
    homeButtonScale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const homeButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: homeButtonScale.value }],
  }));

  const isNewBest = score >= bestScore && score > 0;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <Animated.View style={[styles.modal, modalAnimatedStyle]}>
          <Text style={styles.title}>GAME OVER</Text>

          <View style={styles.scoreSection}>
            <Text style={styles.scoreLabel}>SCORE</Text>
            <Text style={styles.scoreValue}>{score}</Text>
            {isNewBest ? (
              <Text style={styles.newBestText}>NEW BEST!</Text>
            ) : null}
          </View>

          <View style={styles.bestSection}>
            <Text style={styles.bestLabel}>BEST</Text>
            <Text style={styles.bestValue}>{bestScore}</Text>
          </View>

          <View style={styles.buttonContainer}>
            <AnimatedPressable
              onPress={onPlayAgain}
              onPressIn={handleButtonPressIn}
              onPressOut={handleButtonPressOut}
              style={[styles.playButton, buttonAnimatedStyle]}
              testID="button-play-again"
            >
              <Text style={styles.playButtonText}>PLAY AGAIN</Text>
            </AnimatedPressable>

            <AnimatedPressable
              onPress={onGoHome}
              onPressIn={handleHomeButtonPressIn}
              onPressOut={handleHomeButtonPressOut}
              style={[styles.homeButton, homeButtonAnimatedStyle]}
              testID="button-go-home"
            >
              <Text style={styles.homeButtonText}>HOME</Text>
            </AnimatedPressable>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    padding: Spacing.xl,
  },
  modal: {
    backgroundColor: GameColors.background,
    borderRadius: BorderRadius["2xl"],
    padding: Spacing["3xl"],
    width: "100%",
    maxWidth: 320,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  title: {
    ...Typography.modalTitle,
    color: GameColors.text,
    marginBottom: Spacing["2xl"],
  },
  scoreSection: {
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  scoreLabel: {
    ...Typography.label,
    color: GameColors.textSecondary,
    marginBottom: Spacing.xs,
  },
  scoreValue: {
    ...Typography.modalScore,
    color: GameColors.text,
  },
  newBestText: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.primary,
    marginTop: Spacing.xs,
  },
  bestSection: {
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  bestLabel: {
    ...Typography.label,
    color: GameColors.textSecondary,
    marginBottom: Spacing.xs,
  },
  bestValue: {
    ...Typography.scoreNumber,
    color: GameColors.textSecondary,
  },
  buttonContainer: {
    width: "100%",
    gap: Spacing.md,
  },
  playButton: {
    backgroundColor: GameColors.primary,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing["3xl"],
    borderRadius: BorderRadius.full,
    width: "100%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  playButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  homeButton: {
    backgroundColor: GameColors.surface,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing["3xl"],
    borderRadius: BorderRadius.full,
    width: "100%",
    alignItems: "center",
    borderWidth: 1,
    borderColor: GameColors.ballStroke,
  },
  homeButtonText: {
    fontSize: 16,
    fontWeight: "600",
    color: GameColors.textSecondary,
    letterSpacing: 0.5,
  },
});

export const GameOverModal = memo(GameOverModalComponent);
