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
import { ChunkyButton } from "@/components/ui/ChunkyButton";
import { ResultCard } from "@/components/ui/ResultCard";

import youLostBackground from "../../../assets/images/you-lost-background.png";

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
  const contentTranslateY = useSharedValue(60);
  const canRestartStage = stageIndex >= 2;
  const isNewBest = score >= bestScore && score > 0;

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

  return (
    <ImageBackground
      source={youLostBackground}
      style={[StyleSheet.absoluteFill, styles.background]}
      resizeMode="cover"
    >
      <Animated.View
        style={[styles.overlay, contentAnimatedStyle, { paddingBottom: insets.bottom + Spacing.xl }]}
      >
        <View style={styles.spacer} />
        <View style={styles.bottomSection}>
          <ResultCard score={score} bestScore={bestScore} isNewBest={isNewBest} />

          <View style={styles.buttonContainer}>
            {canRestartStage ? (
              <ChunkyButton
                label={`RESTART STAGE ${stageIndex}`}
                icon="rotate-ccw"
                color={GameColors.primary}
                onPress={onRestartStage}
                testID="button-restart-stage"
              />
            ) : null}
            <View style={styles.row}>
              <ChunkyButton
                label="PLAY AGAIN"
                size="md"
                color={canRestartStage ? GameColors.accent : GameColors.primary}
                onPress={onPlayAgain}
                testID="button-play-again"
                style={styles.flex}
              />
              <ChunkyButton
                label="HOME"
                icon="home"
                size="md"
                color="#FFFFFF"
                textColor={GameColors.ink}
                onPress={onGoHome}
                testID="button-go-home"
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

export const GameOverScreen = memo(GameOverScreenComponent);
