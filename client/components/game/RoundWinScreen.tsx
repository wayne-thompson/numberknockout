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

import knockoutBackground from "../../../assets/images/knockout-background.png";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface RoundWinScreenProps {
  visible: boolean;
  isStageComplete: boolean;
  stageIndex: number;
  roundIndex: number;
  score: number;
  onKeepGoing: () => void;
  onPlayAgain: () => void;
  onGoHome: () => void;
}

function RoundWinScreenComponent({
  visible,
  isStageComplete,
  stageIndex,
  roundIndex,
  score,
  onKeepGoing,
  onPlayAgain,
  onGoHome,
}: RoundWinScreenProps) {
  const insets = useSafeAreaInsets();
  const contentOpacity = useSharedValue(0);
  const contentTranslateY = useSharedValue(30);
  const keepGoingScale = useSharedValue(1);
  const playAgainScale = useSharedValue(1);
  const homeScale = useSharedValue(1);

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

  const keepGoingAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: keepGoingScale.value }],
  }));

  const playAgainAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playAgainScale.value }],
  }));

  const homeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: homeScale.value }],
  }));

  if (!visible) return null;

  const headlineText = isStageComplete
    ? `Stage ${stageIndex} Complete!`
    : `Round ${roundIndex} cleared`;

  const continueText = isStageComplete ? "NEXT STAGE" : "KEEP GOING";

  return (
    <ImageBackground
      source={knockoutBackground}
      style={StyleSheet.absoluteFill}
      resizeMode="cover"
    >
      <Animated.View style={[styles.overlay, contentAnimatedStyle, { paddingBottom: insets.bottom + Spacing.xl }]}>
        <View style={styles.spacer} />

        <View style={styles.bottomSection}>
          <View style={styles.statsContainer}>
            <Text style={styles.roundText}>{headlineText}</Text>
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>SCORE</Text>
              <Text style={styles.scoreValue}>{score}</Text>
            </View>
          </View>

          <View style={styles.buttonContainer}>
            <AnimatedPressable
              onPress={onKeepGoing}
              onPressIn={() => { keepGoingScale.value = withSpring(0.95); }}
              onPressOut={() => { keepGoingScale.value = withSpring(1); }}
              style={[
                isStageComplete ? styles.stageCompleteButton : styles.keepGoingButton,
                keepGoingAnimatedStyle,
              ]}
              testID="button-keep-going"
            >
              <Text style={styles.keepGoingText}>{continueText}</Text>
            </AnimatedPressable>

            <View style={styles.secondaryRow}>
              <AnimatedPressable
                onPress={onPlayAgain}
                onPressIn={() => { playAgainScale.value = withSpring(0.95); }}
                onPressOut={() => { playAgainScale.value = withSpring(1); }}
                style={[styles.secondaryButton, playAgainAnimatedStyle]}
                testID="button-play-again-win"
              >
                <Text style={styles.secondaryButtonText}>RESTART</Text>
              </AnimatedPressable>

              <AnimatedPressable
                onPress={onGoHome}
                onPressIn={() => { homeScale.value = withSpring(0.95); }}
                onPressOut={() => { homeScale.value = withSpring(1); }}
                style={[styles.secondaryButton, homeAnimatedStyle]}
                testID="button-go-home-win"
              >
                <Text style={styles.secondaryButtonText}>HOME</Text>
              </AnimatedPressable>
            </View>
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
  statsContainer: {
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["3xl"],
    gap: Spacing.sm,
  },
  roundText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  scoreRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.md,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255,255,255,0.6)",
    letterSpacing: 1,
  },
  scoreValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  buttonContainer: {
    width: "100%",
    maxWidth: 280,
    gap: Spacing.md,
  },
  keepGoingButton: {
    backgroundColor: "#4CAF50",
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  stageCompleteButton: {
    backgroundColor: "#FF9800",
    paddingVertical: Spacing.lg,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  keepGoingText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  secondaryRow: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  secondaryButton: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.full,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: "rgba(255,255,255,0.5)",
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
});

export const RoundWinScreen = memo(RoundWinScreenComponent);
