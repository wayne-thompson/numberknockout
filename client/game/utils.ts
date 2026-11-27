import { Ball } from "./types";
import { GAME_CONFIG, getBallRadius } from "./config";
import { GameColors } from "@/constants/theme";

interface PlayfieldSize {
  width: number;
  height: number;
}

function getRandomColor(): string {
  const colors = GameColors.ballColors;
  return colors[Math.floor(Math.random() * colors.length)];
}

function checkOverlap(
  x: number,
  y: number,
  radius: number,
  existingBalls: Ball[]
): boolean {
  for (const ball of existingBalls) {
    const dx = x - ball.x;
    const dy = y - ball.y;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const minDistance = radius + ball.radius + GAME_CONFIG.ballSpacing;
    
    if (distance < minDistance) {
      return true;
    }
  }
  return false;
}

export function spawnBalls(
  displayedNumbers: number[],
  targetSequence: number[],
  round: number,
  playfieldSize: PlayfieldSize
): Ball[] {
  const count = displayedNumbers.length;
  const baseRadius = getBallRadius(round, count);
  const balls: Ball[] = [];
  const spawnId = Date.now();
  const targetSet = new Set(targetSequence);
  
  let currentRadius = baseRadius;
  
  for (let i = 0; i < count; i++) {
    let placed = false;
    let attempts = 0;
    const value = displayedNumbers[i];
    
    while (!placed) {
      const padding = GAME_CONFIG.playfieldPadding + currentRadius;
      const minX = padding;
      const maxX = playfieldSize.width - padding;
      const minY = padding;
      const maxY = playfieldSize.height - padding;
      
      if (maxX <= minX || maxY <= minY) {
        currentRadius *= 0.9;
        attempts = 0;
        continue;
      }
      
      const x = minX + Math.random() * (maxX - minX);
      const y = minY + Math.random() * (maxY - minY);
      
      if (!checkOverlap(x, y, currentRadius, balls)) {
        balls.push({
          id: `ball-${round}-${i}-${spawnId}`,
          value,
          color: getRandomColor(),
          x,
          y,
          radius: currentRadius,
          state: "default",
          isTarget: targetSet.has(value),
        });
        placed = true;
      }
      
      attempts++;
      
      if (attempts >= 50) {
        currentRadius *= 0.85;
        attempts = 0;
      }
    }
  }
  
  return balls;
}

export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
