import React, { memo } from "react";
import { StyleSheet, View, LayoutChangeEvent } from "react-native";

import { Ball } from "@/game/types";
import { BallMemo } from "./Ball";
import { GameColors, Spacing, BorderRadius } from "@/constants/theme";
import { Sunburst } from "@/components/ui/Sunburst";

interface PlayfieldProps {
  balls: Ball[];
  onBallTap: (ball: Ball) => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

function PlayfieldComponent({ balls, onBallTap, onLayout }: PlayfieldProps) {
  return (
    <View style={styles.frame}>
      <View style={styles.container} onLayout={onLayout}>
        <Sunburst rays={12} centerY={50} intensity={0.85} />
        {balls.map((ball, index) => (
          <BallMemo key={ball.id} ball={ball} index={index} onTap={onBallTap} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: {
    flex: 1,
    marginHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    borderRadius: BorderRadius.lg,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
    backgroundColor: GameColors.ink,
    paddingBottom: 4,
  },
  container: {
    flex: 1,
    borderRadius: BorderRadius.lg - 3,
    overflow: "hidden",
    position: "relative",
    backgroundColor: GameColors.background,
  },
});

export const Playfield = memo(PlayfieldComponent);
