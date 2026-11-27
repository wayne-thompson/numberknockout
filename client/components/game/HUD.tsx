import React, { memo, useEffect, useRef } from "react";
import { StyleSheet, View, Text, Pressable } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { Feather, Ionicons } from "@expo/vector-icons";

import { GameColors, GameFonts, Spacing, BorderRadius } from "@/constants/theme";
import { GAME_CONFIG } from "@/game/config";
import { ChunkyButton } from "@/components/ui/ChunkyButton";

interface HUDProps {
  stageIndex: number;
  roundIndex: number;
  credits: number;
  score: number;
  bestScore: number;
  ruleDescription: string;
  totalTargets: number;
  clearedTargets: number;
  onPowerUp: () => void;
  powerUpDisabled: boolean;
  onExit: () => void;
}

function Hearts({ credits }: { credits: number }) {
  const total = Math.max(GAME_CONFIG.startingCredits, credits);
  const shake = useSharedValue(0);
  const prev = useRef(credits);

  useEffect(() => {
    if (credits < prev.current) {
      shake.value = withSequence(
        withTiming(-6, { duration: 50 }),
        withTiming(6, { duration: 50 }),
        withTiming(-4, { duration: 50 }),
        withTiming(0, { duration: 50 })
      );
    }
    prev.current = credits;
  }, [credits]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: shake.value }] }));

  return (
    <Animated.View style={[styles.hearts, style]} testID="hud-credits">
      {Array.from({ length: total }).map((_, i) => {
        const full = i < credits;
        return (
          <Ionicons
            key={i}
            name={full ? "heart" : "heart-outline"}
            size={22}
            color={full ? GameColors.heart : "rgba(30,42,74,0.3)"}
          />
        );
      })}
    </Animated.View>
  );
}

function ScoreValue({ score }: { score: number }) {
  const bump = useSharedValue(1);
  useEffect(() => {
    if (score > 0) {
      bump.value = withSequence(withTiming(1.3, { duration: 90 }), withSpring(1));
    }
  }, [score]);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: bump.value }] }));
  return (
    <Animated.Text style={[styles.scoreNumber, style]} allowFontScaling={false}>
      {score}
    </Animated.Text>
  );
}

function HUDComponent({
  stageIndex,
  roundIndex,
  credits,
  score,
  bestScore,
  ruleDescription,
  totalTargets,
  clearedTargets,
  onPowerUp,
  powerUpDisabled,
  onExit,
}: HUDProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Pressable onPress={onExit} style={styles.exitButton} hitSlop={10} testID="button-exit-game">
          <Feather name="x" size={20} color={GameColors.ink} />
        </Pressable>

        <View style={styles.titlePill}>
          <Text style={styles.titleText} allowFontScaling={false}>
            STAGE {stageIndex}
            <Text style={styles.titleDot}>{"  •  "}</Text>
            ROUND {roundIndex}
          </Text>
        </View>

        <Hearts credits={credits} />
      </View>

      <View style={styles.ruleChip}>
        <Text style={styles.ruleText} numberOfLines={1} allowFontScaling={false}>
          {ruleDescription}
        </Text>
      </View>

      <View style={styles.statsRow}>
        <View style={styles.scoreCard}>
          <View>
            <Text style={styles.label}>SCORE</Text>
            <ScoreValue score={score} />
          </View>
          <View style={styles.divider} />
          <View>
            <Text style={styles.label}>BEST</Text>
            <View style={styles.bestRow}>
              <Ionicons name="trophy" size={14} color={GameColors.gold} />
              <Text style={styles.bestNumber} allowFontScaling={false}>
                {bestScore}
              </Text>
            </View>
          </View>
        </View>

        <ChunkyButton
          label="TAP ALL"
          icon="zap"
          size="sm"
          color={GameColors.accent}
          onPress={onPowerUp}
          disabled={powerUpDisabled}
          testID="button-power-up"
          style={styles.powerUp}
        />
      </View>

      {totalTargets > 0 ? (
        <View style={styles.dotsRow}>
          {Array.from({ length: totalTargets }).map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i < clearedTargets ? styles.dotFilled : null]}
            />
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: Spacing.lg,
    gap: Spacing.sm,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  exitButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: GameColors.surface,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
    justifyContent: "center",
    alignItems: "center",
  },
  titlePill: {
    backgroundColor: GameColors.ink,
    borderRadius: BorderRadius.full,
    paddingVertical: 6,
    paddingHorizontal: Spacing.lg,
  },
  titleText: {
    fontFamily: GameFonts.display,
    fontSize: 16,
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  titleDot: {
    color: GameColors.accent,
  },
  hearts: {
    flexDirection: "row",
    gap: 1,
    minWidth: 38,
    justifyContent: "flex-end",
  },
  ruleChip: {
    alignSelf: "center",
    backgroundColor: GameColors.primary,
    borderRadius: BorderRadius.full,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
    paddingVertical: 5,
    paddingHorizontal: Spacing.lg,
    maxWidth: "100%",
  },
  ruleText: {
    fontFamily: GameFonts.black,
    fontSize: 15,
    color: "#FFFFFF",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: Spacing.md,
  },
  scoreCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: Spacing.lg,
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.md,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
    paddingVertical: 6,
    paddingHorizontal: Spacing.lg,
  },
  divider: {
    width: 2,
    alignSelf: "stretch",
    backgroundColor: GameColors.surfaceMuted,
    borderRadius: 1,
  },
  label: {
    fontFamily: GameFonts.heavy,
    fontSize: 11,
    letterSpacing: 1,
    color: GameColors.textSecondary,
  },
  scoreNumber: {
    fontFamily: GameFonts.display,
    fontSize: 26,
    lineHeight: 30,
    color: GameColors.ink,
  },
  bestRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  bestNumber: {
    fontFamily: GameFonts.display,
    fontSize: 20,
    lineHeight: 30,
    color: GameColors.textSecondary,
  },
  powerUp: {
    minWidth: 130,
  },
  dotsRow: {
    flexDirection: "row",
    justifyContent: "center",
    flexWrap: "wrap",
    gap: 5,
    paddingTop: 2,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: GameColors.ink,
    backgroundColor: GameColors.surface,
  },
  dotFilled: {
    backgroundColor: GameColors.success,
  },
});

export const HUD = memo(HUDComponent);
