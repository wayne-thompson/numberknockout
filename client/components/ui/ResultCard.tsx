import React from "react";
import { StyleSheet, View, Text } from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { GameColors, GameFonts, Spacing, BorderRadius } from "@/constants/theme";

interface ResultCardProps {
  headline?: string;
  score: number;
  bestScore?: number;
  isNewBest?: boolean;
}

/** Cream score card with a hard navy drop-shadow, used on the end screens. */
export function ResultCard({ headline, score, bestScore, isNewBest }: ResultCardProps) {
  return (
    <View style={styles.wrap}>
      <View style={styles.shadow} />
      <View style={styles.card}>
        {headline ? <Text style={styles.headline}>{headline}</Text> : null}
        <Text style={styles.label}>SCORE</Text>
        <Text style={styles.score} allowFontScaling={false}>
          {score}
        </Text>
        {isNewBest ? (
          <View style={styles.newBest}>
            <Ionicons name="trophy" size={16} color={GameColors.ink} />
            <Text style={styles.newBestText}>NEW BEST!</Text>
          </View>
        ) : bestScore !== undefined ? (
          <View style={styles.bestRow}>
            <Ionicons name="trophy" size={14} color={GameColors.gold} />
            <Text style={styles.bestText}>Best {bestScore}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    minWidth: 200,
  },
  shadow: {
    ...StyleSheet.absoluteFillObject,
    top: 7,
    left: 5,
    right: -5,
    bottom: -7,
    borderRadius: BorderRadius.xl,
    backgroundColor: GameColors.ink,
  },
  card: {
    alignItems: "center",
    backgroundColor: GameColors.background,
    borderRadius: BorderRadius.xl,
    borderWidth: 3,
    borderColor: GameColors.ink,
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["3xl"],
  },
  headline: {
    fontFamily: GameFonts.display,
    fontSize: 22,
    color: GameColors.primary,
    marginBottom: Spacing.xs,
    textAlign: "center",
  },
  label: {
    fontFamily: GameFonts.heavy,
    fontSize: 12,
    letterSpacing: 2,
    color: GameColors.textSecondary,
  },
  score: {
    fontFamily: GameFonts.display,
    fontSize: 56,
    lineHeight: 62,
    color: GameColors.ink,
    textShadowColor: GameColors.accent,
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
  newBest: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: GameColors.gold,
    borderRadius: BorderRadius.full,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
    paddingVertical: 4,
    paddingHorizontal: Spacing.md,
  },
  newBestText: {
    fontFamily: GameFonts.display,
    fontSize: 15,
    color: GameColors.ink,
    letterSpacing: 1,
  },
  bestRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  bestText: {
    fontFamily: GameFonts.heavy,
    fontSize: 15,
    color: GameColors.textSecondary,
  },
});
