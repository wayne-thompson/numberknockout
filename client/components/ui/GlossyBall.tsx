import React, { memo, useId } from "react";
import { StyleSheet, View, Text, ViewStyle, StyleProp } from "react-native";
import Svg, { Circle, Defs, Ellipse, RadialGradient, Stop } from "react-native-svg";

import { GameColors, GameFonts, shade } from "@/constants/theme";

interface GlossyBallProps {
  size: number;
  color: string;
  label?: string | number;
  /** Outline thickness in screen pixels. */
  outline?: number;
  labelColor?: string;
  children?: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}

/**
 * A shiny, cartoon-outlined ball in the style of the app icon.
 * Used for the in-game balls, stage nodes and little preview chips.
 */
function GlossyBallComponent({
  size,
  color,
  label,
  outline = 2.5,
  labelColor = GameColors.ink,
  children,
  style,
}: GlossyBallProps) {
  const gradientId = "g" + useId().replace(/[^a-zA-Z0-9]/g, "");
  const stroke = (outline / size) * 100;
  const r = 50 - stroke / 2;
  const fontSize = Math.max(14, size * 0.42);

  return (
    <View style={[{ width: size, height: size }, style]}>
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Defs>
          <RadialGradient id={gradientId} cx="38%" cy="30%" rx="72%" ry="72%" fx="38%" fy="30%">
            <Stop offset="0" stopColor={shade(color, 0.6)} />
            <Stop offset="0.45" stopColor={color} />
            <Stop offset="1" stopColor={shade(color, -0.18)} />
          </RadialGradient>
        </Defs>
        <Circle
          cx="50"
          cy="50"
          r={r}
          fill={`url(#${gradientId})`}
          stroke={GameColors.ink}
          strokeWidth={stroke}
        />
        <Ellipse
          cx="35"
          cy="26"
          rx="17"
          ry="9"
          fill="#FFFFFF"
          opacity={0.75}
          transform="rotate(-28 35 26)"
        />
        <Circle cx="70" cy="74" r="5" fill="#FFFFFF" opacity={0.25} />
      </Svg>
      {label !== undefined || children ? (
        <View style={[StyleSheet.absoluteFill, styles.center]}>
          {children ?? (
            <Text
              style={[
                styles.label,
                { fontSize, lineHeight: fontSize * 1.15, color: labelColor },
              ]}
              allowFontScaling={false}
            >
              {label}
            </Text>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    justifyContent: "center",
    alignItems: "center",
  },
  label: {
    fontFamily: GameFonts.display,
    textShadowColor: "rgba(255,255,255,0.7)",
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 0,
  },
});

export const GlossyBall = memo(GlossyBallComponent);
