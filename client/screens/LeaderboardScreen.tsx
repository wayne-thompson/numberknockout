import React, { useEffect, useState } from "react";
import { StyleSheet, View, Text, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { apiRequest } from "@/lib/query-client";
import { useUser } from "@/context/UserContext";
import { GameColors, GameFonts, Spacing, BorderRadius } from "@/constants/theme";
import { Sunburst } from "@/components/ui/Sunburst";
import { GlossyBall } from "@/components/ui/GlossyBall";
import { Feather } from "@expo/vector-icons";
import { formatRoundLabel } from "@/game/stageConfig";

interface LeaderboardEntry {
  username: string;
  displayName: string;
  score: number;
  round: number;
  createdAt: string;
}

export default function LeaderboardScreen() {
  const insets = useSafeAreaInsets();
  const { user, isOffline, stats } = useUser();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchLeaderboard = async () => {
    if (isOffline) {
      setIsLoading(false);
      setIsRefreshing(false);
      return;
    }
    try {
      const response = await apiRequest("GET", "/api/leaderboard?limit=50");
      const data = await response.json();
      setLeaderboard(data.leaderboard);
    } catch (error) {
      console.error("Failed to fetch leaderboard:", error);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchLeaderboard();
  };

  const renderItem = ({ item, index }: { item: LeaderboardEntry; index: number }) => {
    const isCurrentUser = user?.username === item.username;
    const rank = index + 1;
    const initial = item.displayName.charAt(0).toUpperCase();

    const rankContainerStyle = [
      styles.rankContainer,
      rank === 1 ? styles.rankGold : null,
      rank === 2 ? styles.rankSilver : null,
      rank === 3 ? styles.rankBronze : null,
    ];

    return (
      <View style={[styles.leaderboardItem, isCurrentUser && styles.currentUserItem]}>
        <View style={rankContainerStyle}>
          <Text style={styles.rankNumber}>{rank}</Text>
        </View>
        <GlossyBall
          size={40}
          color={isCurrentUser ? GameColors.ballColors[4] : GameColors.ballColors[index % GameColors.ballColors.length]}
          label={initial}
          outline={2}
          style={styles.avatar}
        />
        <View style={styles.playerInfo}>
          <Text style={[styles.playerName, isCurrentUser && styles.currentUserText]}>
            {item.displayName}
            {isCurrentUser ? " (You)" : ""}
          </Text>
          <Text style={styles.roundInfo}>{formatRoundLabel(item.round)}</Text>
        </View>
        <Text style={[styles.scoreText, isCurrentUser && styles.currentUserText]}>{item.score}</Text>
      </View>
    );
  };

  const renderEmpty = () =>
    isOffline ? (
      <View style={styles.emptyCard}>
        <Feather name="wifi-off" size={28} color={GameColors.ink} />
        <Text style={styles.emptyTitle}>Playing offline</Text>
        <Text style={styles.emptySubtitle}>
          The online leaderboard isn't connected yet. Your best so far:
        </Text>
        <Text style={styles.offlineBest}>{stats?.bestScore ?? 0}</Text>
      </View>
    ) : (
      <View style={styles.emptyCard}>
        <Text style={styles.emptyTitle}>No scores yet</Text>
        <Text style={styles.emptySubtitle}>Be the first to play and set a high score!</Text>
      </View>
    );

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <Sunburst />
        <ActivityIndicator size="large" color={GameColors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.lg }]}>
      <Sunburst centerY={8} />
      <Text style={styles.headerTitle}>Leaderboard</Text>
      
      <FlatList
        data={leaderboard}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.username}-${index}`}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + 110 },
        ]}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={handleRefresh}
            tintColor={GameColors.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  centered: {
    justifyContent: "center",
    alignItems: "center",
  },
  headerTitle: {
    fontFamily: GameFonts.display,
    fontSize: 40,
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.xl,
    textShadowColor: GameColors.ink,
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  leaderboardItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: BorderRadius.lg,
    borderWidth: 2.5,
    borderColor: GameColors.ink,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.sm,
  },
  currentUserItem: {
    backgroundColor: "#E6EEFF",
    borderColor: GameColors.primary,
    borderWidth: 3,
  },
  rankContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: GameColors.surfaceMuted,
    borderWidth: 2,
    borderColor: GameColors.ink,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.sm,
  },
  rankGold: {
    backgroundColor: GameColors.gold,
  },
  rankSilver: {
    backgroundColor: "#D3D7E0",
  },
  rankBronze: {
    backgroundColor: "#E39B5B",
  },
  rankNumber: {
    fontFamily: GameFonts.display,
    fontSize: 15,
    color: GameColors.ink,
  },
  avatar: {
    marginRight: Spacing.md,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontFamily: GameFonts.heavy,
    fontSize: 16,
    color: GameColors.ink,
  },
  currentUserText: {
    color: GameColors.primary,
  },
  roundInfo: {
    fontFamily: GameFonts.bold,
    fontSize: 12,
    color: GameColors.textSecondary,
    marginTop: 1,
  },
  scoreText: {
    fontFamily: GameFonts.display,
    fontSize: 26,
    color: GameColors.ink,
  },
  emptyCard: {
    alignItems: "center",
    gap: Spacing.sm,
    backgroundColor: GameColors.background,
    borderRadius: BorderRadius.xl,
    borderWidth: 3,
    borderColor: GameColors.ink,
    paddingVertical: Spacing["2xl"],
    paddingHorizontal: Spacing.xl,
    marginTop: Spacing.xl,
  },
  emptyTitle: {
    fontFamily: GameFonts.display,
    fontSize: 24,
    color: GameColors.ink,
  },
  emptySubtitle: {
    fontFamily: GameFonts.bold,
    fontSize: 15,
    color: GameColors.textSecondary,
    textAlign: "center",
  },
  offlineBest: {
    fontFamily: GameFonts.display,
    fontSize: 48,
    color: GameColors.accent,
    textShadowColor: GameColors.ink,
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
});
