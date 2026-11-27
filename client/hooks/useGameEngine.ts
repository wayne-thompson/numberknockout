import { useState, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Haptics from "expo-haptics";
import { Platform } from "react-native";

import { GameData, Ball } from "@/game/types";
import { GAME_CONFIG } from "@/game/config";
import { spawnBalls } from "@/game/utils";
import {
  getRoundConfig,
  generateTargetSequence,
  generateDisplayedNumbers,
  getRuleDescription,
  MAX_STAGE,
  ROUNDS_PER_STAGE,
} from "@/game/stageConfig";

const BEST_SCORE_KEY = "@number_knockout_best_score";

interface PlayfieldSize {
  width: number;
  height: number;
}

interface UseGameEngineReturn {
  gameData: GameData;
  playfieldSize: PlayfieldSize;
  setPlayfieldSize: (size: PlayfieldSize) => void;
  startGame: () => void;
  startGameFromStage: (stageIndex: number) => void;
  beginRound: () => void;
  handleBallTap: (ball: Ball) => void;
  usePowerUp: () => void;
  resetGame: () => void;
  continueGame: () => void;
  restartStage: () => void;
}

function createInitialGameData(bestScore: number = 0): GameData {
  const config = getRoundConfig(1, 1);
  return {
    stageIndex: 1,
    roundIndex: 1,
    round: 1,
    credits: GAME_CONFIG.startingCredits,
    score: 0,
    bestScore,
    nextExpectedIdx: 0,
    targetSequence: [],
    balls: [],
    timeRemaining: config.timeLimitSeconds,
    totalTime: config.timeLimitSeconds,
    gameState: "idle",
    ruleDescription: getRuleDescription(config),
    lastRoundCleared: null,
    lastMiss: null,
  };
}

function buildRoundState(
  stageIndex: number,
  roundIndex: number,
  overallRound: number,
  playfieldSize: PlayfieldSize
) {
  const config = getRoundConfig(stageIndex, roundIndex);
  const targetSequence = generateTargetSequence(config);
  const displayedNumbers = generateDisplayedNumbers(targetSequence, config);
  const balls = spawnBalls(displayedNumbers, targetSequence, overallRound, playfieldSize);

  return {
    config,
    targetSequence,
    balls,
    ruleDescription: getRuleDescription(config, targetSequence),
  };
}

export function useGameEngine(): UseGameEngineReturn {
  const [gameData, setGameData] = useState<GameData>(() => {
    loadBestScoreSync().then(bestScore => {
      if (bestScore > 0) {
        setGameData(prev => ({ ...prev, bestScore }));
      }
    });
    return createInitialGameData();
  });
  
  const [playfieldSize, setPlayfieldSizeState] = useState<PlayfieldSize>({ width: 0, height: 0 });
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const playfieldSizeRef = useRef<PlayfieldSize>({ width: 0, height: 0 });

  const setPlayfieldSize = useCallback((size: PlayfieldSize) => {
    playfieldSizeRef.current = size;
    setPlayfieldSizeState(size);
  }, []);

  const triggerHaptic = useCallback((type: "success" | "error" | "light") => {
    if (Platform.OS === "web") return;
    
    switch (type) {
      case "success":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case "error":
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        break;
      case "light":
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
    }
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    
    timerRef.current = setInterval(() => {
      setGameData((prev) => {
        if (prev.gameState !== "playing") {
          return prev;
        }
        
        const newTime = Math.max(0, prev.timeRemaining - 0.05);
        
        if (newTime <= 0) {
          triggerHaptic("error");
          const newCredits = prev.credits - 1;
          
          if (newCredits <= 0) {
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            saveBestScore(Math.max(prev.bestScore, prev.score));
            return {
              ...prev,
              timeRemaining: 0,
              credits: 0,
              gameState: "gameOver",
              lastRoundCleared: null,
              lastMiss: null,
            };
          }
          
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }

          const { config, targetSequence, balls, ruleDescription } = buildRoundState(
            prev.stageIndex,
            prev.roundIndex,
            prev.round,
            playfieldSizeRef.current
          );
          
          return {
            ...prev,
            timeRemaining: config.timeLimitSeconds,
            totalTime: config.timeLimitSeconds,
            credits: newCredits,
            nextExpectedIdx: 0,
            targetSequence,
            balls,
            ruleDescription,
            gameState: "ready",
            lastRoundCleared: null,
            lastMiss: "timeout",
          };
        }
        
        return { ...prev, timeRemaining: newTime };
      });
    }, 50);
  }, [stopTimer, triggerHaptic]);

  const startGame = useCallback(() => {
    stopTimer();
    
    const size = playfieldSizeRef.current;
    if (size.width <= 0 || size.height <= 0) {
      console.warn("Cannot start game: playfield size not available");
      return;
    }
    
    const { config, targetSequence, balls, ruleDescription } = buildRoundState(1, 1, 1, size);
    
    setGameData((prev) => ({
      stageIndex: 1,
      roundIndex: 1,
      round: 1,
      credits: GAME_CONFIG.startingCredits,
      score: 0,
      bestScore: prev.bestScore,
      nextExpectedIdx: 0,
      targetSequence,
      balls,
      timeRemaining: config.timeLimitSeconds,
      totalTime: config.timeLimitSeconds,
      gameState: "ready",
      ruleDescription,
      lastRoundCleared: null,
      lastMiss: null,
    }));
  }, [stopTimer]);

  const startGameFromStage = useCallback((stageIndex: number) => {
    stopTimer();
    
    const size = playfieldSizeRef.current;
    if (size.width <= 0 || size.height <= 0) {
      console.warn("Cannot start game: playfield size not available");
      return;
    }
    
    const { config, targetSequence, balls, ruleDescription } = buildRoundState(stageIndex, 1, 1, size);
    
    setGameData((prev) => ({
      stageIndex,
      roundIndex: 1,
      round: 1,
      credits: GAME_CONFIG.startingCredits,
      score: 0,
      bestScore: prev.bestScore,
      nextExpectedIdx: 0,
      targetSequence,
      balls,
      timeRemaining: config.timeLimitSeconds,
      totalTime: config.timeLimitSeconds,
      gameState: "ready",
      ruleDescription,
      lastRoundCleared: null,
      lastMiss: null,
    }));
  }, [stopTimer]);

  const beginRound = useCallback(() => {
    setGameData((prev) => {
      if (prev.gameState !== "ready") return prev;
      return { ...prev, gameState: "playing" };
    });
    startTimer();
  }, [startTimer]);

  const handleBallTap = useCallback((ball: Ball) => {
    setGameData((prev) => {
      if (prev.gameState !== "playing") return prev;
      if (ball.state === "cleared") return prev;

      const expectedValue = prev.targetSequence[prev.nextExpectedIdx];

      if (ball.value === expectedValue) {
        triggerHaptic("light");
        
        const updatedBalls = prev.balls.map((b) =>
          b.id === ball.id ? { ...b, state: "cleared" as const } : b
        );

        const newIdx = prev.nextExpectedIdx + 1;
        const allTargetsCleared = newIdx >= prev.targetSequence.length;

        if (allTargetsCleared) {
          triggerHaptic("success");
          const newScore = prev.score + 1;
          const newBestScore = Math.max(prev.bestScore, newScore);
          if (newScore > prev.bestScore) {
            saveBestScore(newScore);
          }

          const isLastRound = prev.roundIndex >= ROUNDS_PER_STAGE;

          if (isLastRound) {
            if (timerRef.current) {
              clearInterval(timerRef.current);
              timerRef.current = null;
            }
            return {
              ...prev,
              score: newScore,
              bestScore: newBestScore,
              nextExpectedIdx: newIdx,
              balls: updatedBalls.map(b => ({ ...b, state: "cleared" as const })),
              gameState: "stageComplete",
              lastRoundCleared: null,
              lastMiss: null,
            };
          }

          const clearedRound = prev.roundIndex;
          const newRoundIndex = prev.roundIndex + 1;
          const newOverallRound = prev.round + 1;
          const { config, targetSequence, balls, ruleDescription } = buildRoundState(
            prev.stageIndex,
            newRoundIndex,
            newOverallRound,
            playfieldSizeRef.current
          );

          return {
            ...prev,
            roundIndex: newRoundIndex,
            round: newOverallRound,
            score: newScore,
            bestScore: newBestScore,
            nextExpectedIdx: 0,
            targetSequence,
            balls,
            ruleDescription,
            timeRemaining: config.timeLimitSeconds,
            totalTime: config.timeLimitSeconds,
            gameState: "ready",
            lastRoundCleared: clearedRound,
            lastMiss: null,
          };
        }

        return {
          ...prev,
          nextExpectedIdx: newIdx,
          balls: updatedBalls,
        };
      } else {
        triggerHaptic("error");
        
        const newCredits = prev.credits - 1;

        if (newCredits <= 0) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          const newBestScore = Math.max(prev.bestScore, prev.score);
          saveBestScore(newBestScore);
          return {
            ...prev,
            credits: 0,
            bestScore: newBestScore,
            gameState: "gameOver",
            lastRoundCleared: null,
            lastMiss: null,
          };
        }

        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }

        const { config, targetSequence, balls, ruleDescription } = buildRoundState(
          prev.stageIndex,
          prev.roundIndex,
          prev.round,
          playfieldSizeRef.current
        );

        return {
          ...prev,
          credits: newCredits,
          nextExpectedIdx: 0,
          targetSequence,
          balls,
          ruleDescription,
          timeRemaining: config.timeLimitSeconds,
          totalTime: config.timeLimitSeconds,
          gameState: "ready",
          lastRoundCleared: null,
          lastMiss: "wrong",
        };
      }
    });
  }, [triggerHaptic]);

  const usePowerUp = useCallback(() => {
    setGameData((prev) => {
      if (prev.gameState !== "playing") return prev;
      if (prev.credits <= 0) return prev;

      triggerHaptic("success");

      const newScore = prev.score + 1;
      const newCredits = prev.credits - 1;
      const newBestScore = Math.max(prev.bestScore, newScore);
      if (newScore > prev.bestScore) {
        saveBestScore(newScore);
      }

      const isLastRound = prev.roundIndex >= ROUNDS_PER_STAGE;

      if (isLastRound) {
        if (timerRef.current) {
          clearInterval(timerRef.current);
          timerRef.current = null;
        }
        return {
          ...prev,
          score: newScore,
          bestScore: newBestScore,
          credits: newCredits,
          balls: prev.balls.map(b => ({ ...b, state: "cleared" as const })),
          gameState: "stageComplete",
          lastRoundCleared: null,
          lastMiss: null,
        };
      }

      const clearedRound = prev.roundIndex;
      const newRoundIndex = prev.roundIndex + 1;
      const newOverallRound = prev.round + 1;

      const { config, targetSequence, balls, ruleDescription } = buildRoundState(
        prev.stageIndex,
        newRoundIndex,
        newOverallRound,
        playfieldSizeRef.current
      );

      return {
        ...prev,
        roundIndex: newRoundIndex,
        round: newOverallRound,
        score: newScore,
        bestScore: newBestScore,
        credits: newCredits,
        nextExpectedIdx: 0,
        targetSequence,
        balls,
        ruleDescription,
        timeRemaining: config.timeLimitSeconds,
        totalTime: config.timeLimitSeconds,
        lastRoundCleared: clearedRound,
        lastMiss: null,
      };
    });
  }, [triggerHaptic]);

  const continueGame = useCallback(() => {
    setGameData((prev) => {
      if (prev.gameState !== "roundComplete" && prev.gameState !== "stageComplete") return prev;

      let newStageIndex = prev.stageIndex;
      let newRoundIndex = prev.roundIndex + 1;
      const newOverallRound = prev.round + 1;

      if (prev.gameState === "stageComplete") {
        if (prev.stageIndex < MAX_STAGE) {
          newStageIndex = prev.stageIndex + 1;
        }
        newRoundIndex = 1;
      }

      const { config, targetSequence, balls, ruleDescription } = buildRoundState(
        newStageIndex,
        newRoundIndex,
        newOverallRound,
        playfieldSizeRef.current
      );

      const newCredits = prev.gameState === "stageComplete"
        ? GAME_CONFIG.startingCredits
        : prev.credits;

      return {
        ...prev,
        stageIndex: newStageIndex,
        roundIndex: newRoundIndex,
        round: newOverallRound,
        credits: newCredits,
        nextExpectedIdx: 0,
        targetSequence,
        balls,
        ruleDescription,
        timeRemaining: config.timeLimitSeconds,
        totalTime: config.timeLimitSeconds,
        gameState: "ready",
        lastRoundCleared: null,
        lastMiss: null,
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    stopTimer();
    setGameData((prev) => createInitialGameData(prev.bestScore));
  }, [stopTimer]);

  const restartStage = useCallback(() => {
    stopTimer();

    const size = playfieldSizeRef.current;
    if (size.width <= 0 || size.height <= 0) return;

    setGameData((prev) => {
      const stageIndex = prev.stageIndex;
      const { config, targetSequence, balls, ruleDescription } = buildRoundState(
        stageIndex,
        1,
        prev.round + 1,
        size
      );

      return {
        ...prev,
        roundIndex: 1,
        round: prev.round + 1,
        credits: GAME_CONFIG.startingCredits,
        nextExpectedIdx: 0,
        targetSequence,
        balls,
        ruleDescription,
        timeRemaining: config.timeLimitSeconds,
        totalTime: config.timeLimitSeconds,
        gameState: "ready",
        lastRoundCleared: null,
        lastMiss: null,
      };
    });
  }, [stopTimer]);

  return {
    gameData,
    playfieldSize,
    setPlayfieldSize,
    startGame,
    startGameFromStage,
    beginRound,
    handleBallTap,
    usePowerUp,
    resetGame,
    continueGame,
    restartStage,
  };
}

async function loadBestScoreSync(): Promise<number> {
  try {
    const stored = await AsyncStorage.getItem(BEST_SCORE_KEY);
    return stored ? parseInt(stored, 10) : 0;
  } catch {
    return 0;
  }
}

async function saveBestScore(score: number): Promise<void> {
  try {
    await AsyncStorage.setItem(BEST_SCORE_KEY, score.toString());
  } catch (error) {
    console.error("Failed to save best score:", error);
  }
}
