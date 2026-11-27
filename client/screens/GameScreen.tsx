import React, { useCallback, useState, useEffect, useRef } from "react";
import { StyleSheet, View, LayoutChangeEvent } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation, useRoute } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import type { RouteProp } from "@react-navigation/native";

import { useGameEngine } from "@/hooks/useGameEngine";
import { useUser } from "@/context/UserContext";
import { apiRequest } from "@/lib/query-client";
import { HUD } from "@/components/game/HUD";
import { TimerBar } from "@/components/game/TimerBar";
import { Playfield } from "@/components/game/Playfield";
import { GameOverScreen } from "@/components/game/GameOverScreen";
import { RoundWinScreen } from "@/components/game/RoundWinScreen";
import { RoundIntroModal } from "@/components/game/RoundIntroModal";
import { GameColors, Spacing } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";
import { MAX_STAGE } from "@/game/stageConfig";

export default function GameScreen() {
  const insets = useSafeAreaInsets();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const route = useRoute<RouteProp<RootStackParamList, "Game">>();
  const startStage = route.params?.startStage;
  const { user, refreshStats, updateStageProgress } = useUser();
  const [layoutReady, setLayoutReady] = useState(false);
  const hasStartedRef = useRef(false);
  const hasSubmittedScoreRef = useRef(false);
  const hasUpdatedStageProgressRef = useRef(false);
  
  const {
    gameData,
    setPlayfieldSize,
    startGame,
    startGameFromStage,
    beginRound,
    handleBallTap,
    usePowerUp,
    resetGame,
    continueGame,
    restartStage,
  } = useGameEngine();

  const handlePlayfieldLayout = useCallback(
    (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      if (width > 0 && height > 0) {
        setPlayfieldSize({ width, height });
        setLayoutReady(true);
      }
    },
    [setPlayfieldSize]
  );

  useEffect(() => {
    if (layoutReady && !hasStartedRef.current && gameData.gameState === "idle") {
      hasStartedRef.current = true;
      if (startStage && startStage > 0) {
        startGameFromStage(startStage);
      } else {
        startGame();
      }
    }
  }, [layoutReady, gameData.gameState, startGame, startGameFromStage, startStage]);

  useEffect(() => {
    if (gameData.gameState === "gameOver" && !hasSubmittedScoreRef.current && user) {
      hasSubmittedScoreRef.current = true;
      submitScore();
    }
  }, [gameData.gameState, user]);

  useEffect(() => {
    if (gameData.gameState === "stageComplete" && !hasUpdatedStageProgressRef.current) {
      hasUpdatedStageProgressRef.current = true;
      if (gameData.stageIndex < MAX_STAGE) {
        updateStageProgress(gameData.stageIndex + 1);
      }
    }
    if (gameData.gameState === "playing") {
      hasUpdatedStageProgressRef.current = false;
    }
  }, [gameData.gameState, gameData.stageIndex, updateStageProgress]);

  const submitScore = async () => {
    if (!user) return;
    
    try {
      await apiRequest("POST", "/api/scores", {
        userId: user.id,
        score: gameData.score,
        round: gameData.round,
        stage: gameData.stageIndex,
      });
      await refreshStats();
    } catch (error) {
      console.error("Failed to submit score:", error);
    }
  };

  const handlePlayAgain = useCallback(() => {
    hasSubmittedScoreRef.current = false;
    hasUpdatedStageProgressRef.current = false;
    resetGame();
    setTimeout(() => {
      if (startStage && startStage > 0) {
        startGameFromStage(startStage);
      } else {
        startGame();
      }
    }, 50);
  }, [resetGame, startGame, startGameFromStage, startStage]);

  const handleGoHome = useCallback(() => {
    hasStartedRef.current = false;
    hasSubmittedScoreRef.current = false;
    hasUpdatedStageProgressRef.current = false;
    resetGame();
    navigation.goBack();
  }, [resetGame, navigation]);

  const handleKeepGoing = useCallback(() => {
    hasUpdatedStageProgressRef.current = false;
    continueGame();
  }, [continueGame]);

  const handleRestartStage = useCallback(() => {
    hasSubmittedScoreRef.current = false;
    hasUpdatedStageProgressRef.current = false;
    restartStage();
  }, [restartStage]);

  const isReady = gameData.gameState === "ready";
  const isGameOver = gameData.gameState === "gameOver";
  const isStageComplete = gameData.gameState === "stageComplete";

  return (
    <View
      style={[
        styles.container,
        { paddingTop: insets.top + Spacing.lg, paddingBottom: insets.bottom },
      ]}
    >
      <HUD
        stageIndex={gameData.stageIndex}
        roundIndex={gameData.roundIndex}
        credits={gameData.credits}
        score={gameData.score}
        bestScore={gameData.bestScore}
        ruleDescription={gameData.ruleDescription}
        onPowerUp={usePowerUp}
        powerUpDisabled={gameData.credits <= 0 || gameData.gameState !== "playing"}
      />

      <View style={styles.timerSection}>
        <TimerBar
          timeRemaining={gameData.timeRemaining}
          totalTime={gameData.totalTime}
        />
      </View>

      <View style={styles.playfieldWrapper}>
        <Playfield
          balls={gameData.balls}
          onBallTap={handleBallTap}
          onLayout={handlePlayfieldLayout}
        />
      </View>

      <RoundIntroModal
        visible={isReady}
        stageIndex={gameData.stageIndex}
        roundIndex={gameData.roundIndex}
        ruleDescription={gameData.ruleDescription}
        targetSequence={gameData.targetSequence}
        lastRoundCleared={gameData.lastRoundCleared}
        onGo={beginRound}
      />

      <GameOverScreen
        visible={isGameOver}
        score={gameData.score}
        bestScore={gameData.bestScore}
        stageIndex={gameData.stageIndex}
        onPlayAgain={handlePlayAgain}
        onGoHome={handleGoHome}
        onRestartStage={handleRestartStage}
      />

      <RoundWinScreen
        visible={isStageComplete}
        isStageComplete={isStageComplete}
        stageIndex={gameData.stageIndex}
        roundIndex={gameData.roundIndex}
        score={gameData.score}
        onKeepGoing={handleKeepGoing}
        onPlayAgain={handlePlayAgain}
        onGoHome={handleGoHome}
      />

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: GameColors.background,
  },
  timerSection: {
    marginTop: Spacing.lg,
    marginBottom: Spacing.md,
  },
  playfieldWrapper: {
    flex: 1,
  },
});
