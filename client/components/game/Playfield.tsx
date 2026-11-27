import React, { memo } from "react";
import { StyleSheet, View, LayoutChangeEvent } from "react-native";

import { Ball } from "@/game/types";
import { BallMemo } from "./Ball";
import { GameColors, Spacing } from "@/constants/theme";

interface PlayfieldProps {
  balls: Ball[];
  onBallTap: (ball: Ball) => void;
  onLayout: (event: LayoutChangeEvent) => void;
}

function PlayfieldComponent({ balls, onBallTap, onLayout }: PlayfieldProps) {
  return (
    <View style={styles.container} onLayout={onLayout}>
      {balls.map((ball) => (
        <BallMemo key={ball.id} ball={ball} onTap={onBallTap} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
    marginHorizontal: Spacing.sm,
    marginBottom: Spacing.sm,
    borderRadius: 16,
    overflow: "hidden",
    position: "relative",
  },
});

export const Playfield = memo(PlayfieldComponent);
