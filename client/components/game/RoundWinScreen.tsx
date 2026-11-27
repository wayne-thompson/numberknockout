import React, { memo, useEffect } from "react";
import { StyleSheet, View, ImageBackground } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { GameColors, Spacing } from "@/constants/theme";
import { MAX_STAGE } from "@/game/stageConfig";
import { ChunkyButton } from "@/components/ui/ChunkyButton";
import { ResultCard } from "@/components/ui/ResultCard";

import knockoutBackground from "../../../assets/images/knockout-background.png";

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
  const contentTranslateY = useSharedValue(60);

  useEffect(() => {
    if (visible) {
      contentOpacity.value = withDelay(250, withTiming(1, { duration: 300 }));
      contentTranslateY.value = withDelay(250, withSpring(0, { damping: 12, stiffness: 140 }));
    } else {
      contentOpacity.value = 0;
      contentTranslateY.value = 60;
    }
  }, [visible]);

  const contentAnimatedStyle = useAnimatedStyle(() => ({
    opacity: contentOpacity.value,
    transform: [{ translateY: contentTranslateY.value }],
  }));

  if (!visible) return null;

  const headlineText = isStageComplete
    ? `Stage ${stageIndex} Complete!`
    : `Round ${roundIndex} cleared`;
  const continueText = !isStageComplete
    ? "KEEP GOING"
    : stageIndex >= MAX_STAGE
      ? "PLAY ON"
      : "NEXT STAGE";

  return (
    <ImageBackground
      source={knockoutBackground}
      style={[StyleSheet.absoluteFill, styles.background]}
      resizeMode="cover"
    >
      <Animated.View
        style={[styles.overlay, contentAnimatedStyle, { paddingBottom: insets.bottom + Spacing.xl }]}
      >
        <View style={styles.spacer} />
        <View style={styles.bottomSection}>
          <ResultCard headline={headlineText} score={score} />

          <View style={styles.buttonContainer}>
            <ChunkyButton
              label={continueText}
              icon="arrow-right"
              color={isStageComplete ? GameColors.accent : GameColors.success}
              onPress={onKeepGoing}
              testID="button-keep-going"
            />
            <View style={styles.row}>
              <ChunkyButton
                label="RESTART"
                size="md"
                color="#FFFFFF"
                textColor={GameColors.ink}
                onPress={onPlayAgain}
                testID="button-play-again-win"
                style={styles.flex}
              />
              <ChunkyButton
                label="HOME"
                icon="home"
                size="md"
                color="#FFFFFF"
                textColor={GameColors.ink}
                onPress={onGoHome}
                testID="button-go-home-win"
                style={styles.flex}
              />
            </View>
          </View>
        </View>
      </Animated.View>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  background: {
    width: "100%",
    height: "100%",
    backgroundColor: GameColors.background,
    zIndex: 200,
  },
  overlay: {
    flex: 1,
  },
  spacer: {
    flex: 1,
  },
  bottomSection: {
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    gap: Spacing["2xl"],
  },
  buttonContainer: {
    width: "100%",
    maxWidth: 340,
    gap: Spacing.md,
  },
  row: {
    flexDirection: "row",
    gap: Spacing.md,
  },
  flex: {
    flex: 1,
  },
});

export const RoundWinScreen = memo(RoundWinScreenComponent);
