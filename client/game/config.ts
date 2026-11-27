export const GAME_CONFIG = {
  startingCredits: 3,
  
  baseBallRadius: 80,
  minBallRadius: 45,
  
  playfieldPadding: 20,
  
  maxPlacementAttempts: 100,
  ballSpacing: 15,
};

export function getBallRadius(round: number, ballCount: number): number {
  const progress = Math.min(ballCount / 15, 1);
  
  return GAME_CONFIG.baseBallRadius - 
    (GAME_CONFIG.baseBallRadius - GAME_CONFIG.minBallRadius) * progress;
}
