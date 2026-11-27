import React, { memo, useEffect } from "react";
import { StyleSheet, View, Text } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { Ionicons } from "@expo/vector-icons";

import { GameColors, GameFonts, Spacing, BorderRadius } from "@/constants/theme";
import { GlossyBall } from "@/components/ui/GlossyBall";
import { ChunkyButton } from "@/components/ui/ChunkyButton";

interface RoundIntroModalProps {
  visible: boolean;
  stageIndex: number;
  roundIndex: number;
  ruleDescription: string;
  targetSequence: number[];
  lastRoundCleared: number | null;
  lastMiss: "wrong" | "timeout" | null;
  credits: number;
  onGo: () => void;
}

function RoundIntroModalComponent({
  visible,
  stageIndex,
  roundIndex,
  ruleDescription,
  targetSequence,
  lastRoundCleared,
  lastMiss,
  credits,
  onGo,
}: RoundIntroModalProps) {
  const overlayOpacity = useSharedValue(0);
  const cardScale = useSharedValue(0.7);
  const cardOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      overlayOpacity.value = withTiming(1, { duration: 200 });
      cardOpacity.value = withDelay(80, withTiming(1, { duration: 180 }));
      cardScale.value = withDelay(80, withSpring(1, { damping: 11, stiffness: 180 }));
    } else {
      overlayOpacity.value = 0;
      cardOpacity.value = 0;
      cardScale.value = 0.7;
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({ opacity: overlayOpacity.value }));
  const cardStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ scale: cardScale.value }],
  }));

  if (!visible) return null;

  const previewCount = Math.min(4, targetSequence.length);
  const preview = targetSequence.slice(0, previewCount);
  const hasMore = targetSequence.length > previewCount;

  let badge: { text: string; color: string; icon: keyof typeof Ionicons.glyphMap } | null = null;
  if (lastMiss === "wrong") {
    badge = { text: "Wrong number!", color: GameColors.error, icon: "heart-dislike" };
  } else if (lastMiss === "timeout") {
    badge = { text: "Time's up!", color: GameColors.error, icon: "alarm" };
  } else if (lastRoundCleared !== null) {
    badge = { text: `Round ${lastRoundCleared} cleared!`, color: GameColors.success, icon: "checkmark-circle" };
  }

  return (
    <Animated.View style={[styles.overlay, overlayStyle]}>
      <Animated.View style={[styles.cardWrap, cardStyle]}>
        <View style={styles.cardShadow} />
        <View style={styles.card}>
          {badge ? (
            <View style={[styles.badge, { backgroundColor: badge.color }]}>
              <Ionicons name={badge.icon} size={16} color="#FFFFFF" />
              <Text style={styles.badgeText}>{badge.text}</Text>
            </View>
          ) : null}

          <Text style={styles.stageText}>STAGE {stageIndex}</Text>
          <Text style={styles.roundText} allowFontScaling={false}>
            Round {roundIndex}
          </Text>

          <Text style={styles.rule}>{ruleDescription}</Text>

          <View style={styles.sequenceContainer}>
            {preview.map((n, i) => (
              <GlossyBall
                key={`${n}-${i}`}
                size={46}
                color={GameColors.ballColors[i % GameColors.ballColors.length]}
                label={n}
                outline={2}
              />
            ))}
            {hasMore ? <Text style={styles.more}>…</Text> : null}
          </View>

          {lastMiss ? (
            <View style={styles.heartsRow}>
              <Text style={styles.heartsLabel}>Lives left</Text>
              {Array.from({ length: credits }).map((_, i) => (
                <Ionicons key={i} name="heart" size={18} color={GameColors.heart} />
              ))}
            </View>
          ) : null}

          <ChunkyButton
            label={lastMiss ? "TRY AGAIN" : "GO!"}
            color={GameColors.success}
            onPress={onGo}
            testID="button-round-go"
            style={styles.goButton}
          />
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(30,42,74,0.55)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 100,
  },
  cardWrap: {
    width: "84%",
    maxWidth: 340,
  },
  cardShadow: {
    ...StyleSheet.absoluteFillObject,
    top: 8,
    left: 6,
    right: -6,
    bottom: -8,
    borderRadius: BorderRadius.xl,
    backgroundColor: GameColors.ink,
  },
  card: {
    backgroundColor: GameColors.background,
    borderRadius: BorderRadius.xl,
    borderWidth: 3,
    borderColor: GameColors.ink,
    paddingVertical: Spacing["2xl"],
    paddingHorizontal: Spacing.xl,
    alignItems: "center",
    gap: Spacing.sm,
  },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
    marginTop: -Spacing["2xl"] - 16,
    marginBottom: Spacing.sm,
  },
  badgeText: {
    fontFamily: GameFonts.black,
    fontSize: 15,
    color: "#FFFFFF",
  },
  stageText: {
    fontFamily: GameFonts.heavy,
    fontSize: 13,
    letterSpacing: 2,
    color: GameColors.textSecondary,
  },
  roundText: {
    fontFamily: GameFonts.display,
    fontSize: 46,
    lineHeight: 52,
    color: GameColors.ink,
    textShadowColor: GameColors.accent,
    textShadowOffset: { width: 2, height: 3 },
    textShadowRadius: 0,
  },
  rule: {
    fontFamily: GameFonts.black,
    fontSize: 18,
    color: GameColors.primary,
    textAlign: "center",
  },
  sequenceContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: Spacing.sm,
    marginVertical: Spacing.sm,
  },
  more: {
    fontFamily: GameFonts.display,
    fontSize: 24,
    color: GameColors.textSecondary,
  },
  heartsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  heartsLabel: {
    fontFamily: GameFonts.bold,
    fontSize: 13,
    color: GameColors.textSecondary,
    marginRight: 4,
  },
  goButton: {
    alignSelf: "stretch",
    marginTop: Spacing.sm,
  },
});

export const RoundIntroModal = memo(RoundIntroModalComponent);
