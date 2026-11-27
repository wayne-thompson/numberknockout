export type BallState = "default" | "correct" | "wrong" | "cleared";

export interface Ball {
  id: string;
  value: number;
  color: string;
  x: number;
  y: number;
  radius: number;
  state: BallState;
  isTarget: boolean;
}

export type GameState = "idle" | "ready" | "playing" | "roundComplete" | "stageComplete" | "gameOver";

export interface GameData {
  stageIndex: number;
  roundIndex: number;
  round: number;
  credits: number;
  score: number;
  bestScore: number;
  nextExpectedIdx: number;
  targetSequence: number[];
  balls: Ball[];
  timeRemaining: number;
  totalTime: number;
  gameState: GameState;
  ruleDescription: string;
  lastRoundCleared: number | null;
  /** Why the current round is being replayed, if it is. */
  lastMiss: "wrong" | "timeout" | null;
}
