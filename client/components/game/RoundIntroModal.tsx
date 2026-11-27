import React, { memo, useEffect } from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withDelay,
  withTiming,
} from "react-native-reanimated";

import { GameColors, Spacing, BorderRadius } from "@/constants/theme";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface RoundIntroModalProps {
  visible: boolean;
  stageIndex: number;
  roundIndex: number;
  ruleDescription: string;
  targetSequence: number[];
  lastRoundCleared: number | null;
  onGo: () => void;
}

function RoundIntroModalComponent({
  visible,
  stageIndex,
  roundIndex,
  ruleDescription,
  targetSequence,
  lastRoundCleared,
  onGo,
}: RoundIntroModalProps) {
  const overlayOpacity = useSharedValue(0);
  const cardScale = useSharedValue(0.85);
  const cardOpacity = useSharedValue(0);
  const goScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      overlayOpacity.value = withTiming(1, { duration: 250 });
      cardOpacity.value = withDelay(100, withTiming(1, { duration: 300 }));
      cardScale.value = withDelay(100, withSpring(1, { damping: 14, stiffness: 160 }));
    } else {
      overlayOpacity.value = 0;
      cardOpacity.value = 0;
      cardScale.value = 0.85;
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ scale: cardScale.value }],
  }));

  const goButtonStyle = useAnimatedStyle(() => ({
    transform: [{ scale: goScale.value }],
  }));

  if (!visible) return null;

  const previewCount = Math.min(4, targetSequence.length);
  const preview = targetSequence.slice(0, previewCount).join(", ");
  const sequencePreview = targetSequence.length > previewCount ? `${preview}, ...` : preview;

  return (
    <Animated.View style={[styles.overlay, overlayStyle]}>
      <Animated.View style={[styles.card, cardStyle]}>
        {lastRoundCleared !== null ? (
          <View style={styles.clearedBadge}>
            <Text style={styles.clearedText}>Round {lastRoundCleared} cleared!</Text>
          </View>
        ) : null}

        <Text style={styles.stageRound}>
          Stage {stageIndex} {"\u2022"} Round {roundIndex}
        </Text>

        <Text style={styles.rule}>{ruleDescription}</Text>

        <View style={styles.sequenceContainer}>
          <Text style={styles.sequenceLabel}>SEQUENCE</Text>
          <Text style={styles.sequencePreview}>{sequencePreview}</Text>
        </View>

        <AnimatedPressable
          onPress={onGo}
          onPressIn={() => { goScale.value = withSpring(0.92); }}
          onPressOut={() => { goScale.value = withSpring(1); }}
          style={[styles.goButton, goButtonStyle]}
          testID="button-round-go"
        >
          <Text style={styles.goText}>GO!</Text>
        </AnimatedPressable>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.55)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: BorderRadius.xl,
    paddingVertical: Spacing["3xl"],
    paddingHorizontal: Spacing["3xl"],
    alignItems: "center",
    width: "80%",
    maxWidth: 300,
    gap: Spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 8,
  },
  clearedBadge: {
    backgroundColor: "rgba(76, 175, 80, 0.9)",
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.xl,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.xs,
  },
  clearedText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  stageRound: {
    fontSize: 14,
    fontWeight: "600",
    color: GameColors.textSecondary,
    letterSpacing: 0.5,
  },
  rule: {
    fontSize: 20,
    fontWeight: "700",
    color: GameColors.text,
    textAlign: "center",
  },
  sequenceContainer: {
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.md,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
    gap: Spacing.xs,
    width: "100%",
  },
  sequenceLabel: {
    fontSize: 11,
    fontWeight: "600",
    color: GameColors.textSecondary,
    letterSpacing: 1.2,
  },
  sequencePreview: {
    fontSize: 22,
    fontWeight: "700",
    color: GameColors.primary,
    letterSpacing: 1,
  },
  goButton: {
    backgroundColor: GameColors.primary,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["5xl"],
    borderRadius: BorderRadius.full,
    marginTop: Spacing.sm,
  },
  goText: {
    fontSize: 20,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 2,
  },
});

export const RoundIntroModal = memo(RoundIntroModalComponent);
