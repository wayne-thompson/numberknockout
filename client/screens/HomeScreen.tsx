import React from "react";
import { StyleSheet, View, Text, Pressable, ScrollView, Image } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";

import { useUser } from "@/context/UserContext";
import { GameColors, Spacing, BorderRadius, Typography } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";
import { formatRoundLabel } from "@/game/stageConfig";

import homeBackground from "../assets/images/home-background.jpeg";

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function getInitial(name: string): string {
  return name.charAt(0).toUpperCase();
}

const STAGE_LABELS = ["Tap in Order", "Sequences", "Multiples"];

interface StageNodeProps {
  stageIndex: number;
  stageProgress: number;
  alignment: "left" | "right";
  onPress: (stageIndex: number) => void;
}

function StageNode({ stageIndex, stageProgress, alignment, onPress }: StageNodeProps) {
  const isUnlocked = stageIndex <= stageProgress;
  const isCurrent = stageIndex === stageProgress;
  const isLocked = stageIndex > stageProgress;

  return (
    <View style={[styles.stageRow, alignment === "left" ? styles.stageRowLeft : styles.stageRowRight]}>
      <View style={styles.stageNodeContainer}>
        {isCurrent ? (
          <View style={styles.startBadge}>
            <Feather name="play" size={12} color="#FFFFFF" />
            <Text style={styles.startBadgeText}>START</Text>
          </View>
        ) : null}

        <Pressable
          testID={`stage-node-${stageIndex}`}
          onPress={() => {
            if (isUnlocked) {
              onPress(stageIndex);
            }
          }}
          disabled={isLocked}
          style={[
            styles.stageCircle,
            isUnlocked ? styles.stageCircleUnlocked : styles.stageCircleLocked,
            isCurrent ? styles.stageCircleCurrent : null,
          ]}
        >
          {isLocked ? (
            <Feather name="lock" size={24} color="rgba(255,255,255,0.5)" />
          ) : (
            <Text style={styles.stageNumber}>{stageIndex}</Text>
          )}
        </Pressable>

        <Text style={[styles.stageLabel, isLocked ? styles.stageLabelLocked : null]}>
          Stage {stageIndex}
        </Text>
        <Text style={[styles.stageSubLabel, isLocked ? styles.stageLabelLocked : null]}>
          {STAGE_LABELS[stageIndex - 1]}
        </Text>
      </View>
    </View>
  );
}

function PathDots({ fromAlignment }: { fromAlignment: "right" | "left" }) {
  const dots = [];
  const dotCount = 5;

  for (let i = 0; i < dotCount; i++) {
    const progress = (i + 1) / (dotCount + 1);
    const startX = fromAlignment === "right" ? 70 : 30;
    const endX = fromAlignment === "right" ? 30 : 70;
    const x = startX + (endX - startX) * progress;

    dots.push(
      <View
        key={i}
        style={[
          styles.pathDot,
          {
            left: `${x}%`,
            top: `${(progress) * 100}%`,
          },
        ]}
      />
    );
  }

  return <View style={styles.pathDotsContainer}>{dots}</View>;
}

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user, stats, stageProgress } = useUser();

  const handleStagePress = (stageIndex: number) => {
    navigation.navigate("Game", { startStage: stageIndex });
  };

  const greeting = getGreeting();
  const initial = user ? getInitial(user.displayName) : "?";
  const displayName = user?.displayName || "Player";

  return (
    <View style={styles.root}>
      <Image
        source={homeBackground}
        style={styles.backgroundImage}
        resizeMode="cover"
      />
      <View style={styles.overlay} />
      <ScrollView
        style={styles.container}
        contentContainerStyle={[
          styles.scrollContent,
          { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom + 100 },
        ]}
      >
        <View style={styles.header}>
          <View style={styles.greetingSection}>
            <Text style={styles.greeting}>{greeting},</Text>
            <Text style={styles.userName}>{displayName}</Text>
          </View>
          <View style={styles.profileCircle}>
            <Text style={styles.profileInitial}>{initial}</Text>
          </View>
        </View>

        <View style={styles.stageMap}>
          <StageNode
            stageIndex={1}
            stageProgress={stageProgress}
            alignment="right"
            onPress={handleStagePress}
          />

          <PathDots fromAlignment="right" />

          <StageNode
            stageIndex={2}
            stageProgress={stageProgress}
            alignment="left"
            onPress={handleStagePress}
          />

          <PathDots fromAlignment="left" />

          <StageNode
            stageIndex={3}
            stageProgress={stageProgress}
            alignment="right"
            onPress={handleStagePress}
          />
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>PLAYED</Text>
            <Text style={styles.statValue}>{stats?.gamesPlayed ?? 0}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>BEST SCORE</Text>
            <Text style={styles.statValue}>{stats?.bestScore ?? 0}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>BEST ROUND</Text>
            <Text style={styles.statValue}>{formatRoundLabel(stats?.bestRound ?? 0, true)}</Text>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  backgroundImage: {
    ...StyleSheet.absoluteFillObject,
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
  },
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  greetingSection: {
    flex: 1,
  },
  greeting: {
    ...Typography.body,
    color: "rgba(255, 255, 255, 0.8)",
  },
  userName: {
    ...Typography.h3,
    color: "#FFFFFF",
    textShadowColor: "rgba(0, 0, 0, 0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
  },
  profileCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  profileInitial: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  stageMap: {
    paddingHorizontal: Spacing.xl,
    marginBottom: Spacing["2xl"],
  },
  stageRow: {
    flexDirection: "row",
    marginVertical: Spacing.sm,
  },
  stageRowLeft: {
    justifyContent: "flex-start",
    paddingLeft: Spacing["3xl"],
  },
  stageRowRight: {
    justifyContent: "flex-end",
    paddingRight: Spacing["3xl"],
  },
  stageNodeContainer: {
    alignItems: "center",
  },
  startBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.primary,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    marginBottom: Spacing.sm,
    gap: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  startBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 1,
  },
  stageCircle: {
    width: 76,
    height: 76,
    borderRadius: 38,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },
  stageCircleUnlocked: {
    backgroundColor: GameColors.primary,
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  stageCircleLocked: {
    backgroundColor: "rgba(0, 0, 0, 0.4)",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  stageCircleCurrent: {
    width: 84,
    height: 84,
    borderRadius: 42,
    shadowColor: GameColors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 16,
    elevation: 8,
  },
  stageNumber: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  stageLabel: {
    ...Typography.small,
    fontWeight: "600",
    color: "#FFFFFF",
    marginTop: Spacing.xs,
    textShadowColor: "rgba(0, 0, 0, 0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  stageSubLabel: {
    fontSize: 11,
    color: "rgba(255, 255, 255, 0.7)",
    marginTop: 2,
    textShadowColor: "rgba(0, 0, 0, 0.6)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  stageLabelLocked: {
    color: "rgba(255, 255, 255, 0.5)",
  },
  pathDotsContainer: {
    height: 50,
    position: "relative",
    marginVertical: -Spacing.xs,
  },
  pathDot: {
    position: "absolute",
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(255, 255, 255, 0.4)",
    marginLeft: -3,
    marginTop: -3,
  },
  statsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    gap: Spacing.md,
    paddingHorizontal: Spacing.xl,
  },
  statCard: {
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: "center",
    minWidth: 90,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  statLabel: {
    ...Typography.label,
    color: "rgba(255, 255, 255, 0.7)",
    marginBottom: Spacing.xs,
  },
  statValue: {
    ...Typography.scoreNumber,
    color: "#FFFFFF",
  },
});
