import React, { memo } from "react";
import { StyleSheet, View, ViewStyle, StyleProp } from "react-native";
import Svg, { Polygon, Rect } from "react-native-svg";

import { GameColors } from "@/constants/theme";

interface SunburstProps {
  /** Number of colored rays (cream gaps are drawn between them). */
  rays?: number;
  /** Center of the burst, as a 0–100 percentage of width/height. */
  centerX?: number;
  centerY?: number;
  /** 0–1 strength of the ray colors. */
  intensity?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Retro pastel sunburst — the signature backdrop from the game's artwork.
 * Drawn in a 100x100 viewBox and "sliced" to cover whatever box it fills.
 */
function SunburstComponent({
  rays = 14,
  centerX = 50,
  centerY = 45,
  intensity = 1,
  style,
}: SunburstProps) {
  const polygons = [];
  const step = (Math.PI * 2) / (rays * 2);
  const R = 200;

  for (let i = 0; i < rays; i++) {
    const a1 = i * 2 * step;
    const a2 = a1 + step;
    const points = [
      `${centerX},${centerY}`,
      `${centerX + Math.cos(a1) * R},${centerY + Math.sin(a1) * R}`,
      `${centerX + Math.cos(a2) * R},${centerY + Math.sin(a2) * R}`,
    ].join(" ");
    polygons.push(
      <Polygon
        key={i}
        points={points}
        fill={GameColors.sunburst[i % GameColors.sunburst.length]}
        opacity={intensity}
      />
    );
  }

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid slice">
        <Rect x="-100" y="-100" width="300" height="300" fill={GameColors.background} />
        {polygons}
      </Svg>
    </View>
  );
}

export const Sunburst = memo(SunburstComponent);
