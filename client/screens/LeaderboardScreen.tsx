import React, { useEffect, useState } from "react";
import { StyleSheet, View, Text, FlatList, ActivityIndicator, RefreshControl } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { apiRequest } from "@/lib/query-client";
import { useUser } from "@/context/UserContext";
import { GameColors, Spacing, BorderRadius, Typography } from "@/constants/theme";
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
  const { user } = useUser();
  const [leaderboard, setLeaderboard] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const fetchLeaderboard = async () => {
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
        <View style={[styles.avatar, isCurrentUser && styles.currentUserAvatar]}>
          <Text style={styles.avatarText}>{initial}</Text>
        </View>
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

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyTitle}>No scores yet</Text>
      <Text style={styles.emptySubtitle}>Be the first to play and set a high score!</Text>
    </View>
  );

  if (isLoading) {
    return (
      <View style={[styles.container, styles.centered, { paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={GameColors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { paddingTop: insets.top + Spacing.lg }]}>
      <Text style={styles.headerTitle}>Leaderboard</Text>
      
      <FlatList
        data={leaderboard}
        renderItem={renderItem}
        keyExtractor={(item, index) => `${item.username}-${index}`}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: insets.bottom + Spacing.xl },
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
    ...Typography.h2,
    color: GameColors.text,
    textAlign: "center",
    marginBottom: Spacing.xl,
  },
  listContent: {
    paddingHorizontal: Spacing.lg,
  },
  leaderboardItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: GameColors.surface,
    borderRadius: BorderRadius.lg,
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    marginBottom: Spacing.sm,
  },
  currentUserItem: {
    backgroundColor: "#E8F4FF",
    borderWidth: 2,
    borderColor: GameColors.primary,
  },
  rankContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: GameColors.background,
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  rankGold: {
    backgroundColor: "#FFD700",
  },
  rankSilver: {
    backgroundColor: "#C0C0C0",
  },
  rankBronze: {
    backgroundColor: "#CD7F32",
  },
  rankNumber: {
    fontSize: 14,
    fontWeight: "700",
    color: GameColors.text,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: GameColors.ballColors[1],
    justifyContent: "center",
    alignItems: "center",
    marginRight: Spacing.md,
  },
  currentUserAvatar: {
    backgroundColor: GameColors.primary,
  },
  avatarText: {
    fontSize: 16,
    fontWeight: "700",
    color: GameColors.text,
  },
  playerInfo: {
    flex: 1,
  },
  playerName: {
    fontSize: 16,
    fontWeight: "600",
    color: GameColors.text,
  },
  currentUserText: {
    color: GameColors.primary,
  },
  roundInfo: {
    fontSize: 12,
    color: GameColors.textSecondary,
    marginTop: 2,
  },
  scoreText: {
    ...Typography.scoreNumber,
    color: GameColors.text,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing["5xl"],
  },
  emptyTitle: {
    ...Typography.h3,
    color: GameColors.text,
    marginBottom: Spacing.sm,
  },
  emptySubtitle: {
    ...Typography.body,
    color: GameColors.textSecondary,
    textAlign: "center",
  },
});
