import { eq, desc, gt, and } from "drizzle-orm";
import { db } from "./db";
import { users, scores, type User, type InsertUser, type Score, type InsertScore } from "@shared/schema";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  createScore(score: InsertScore): Promise<Score>;
  getLeaderboard(limit?: number): Promise<Array<{ username: string; displayName: string; score: number; round: number; createdAt: Date }>>;
  getUserBestScore(userId: number): Promise<number>;
  getUserStats(userId: number): Promise<{ gamesPlayed: number; bestScore: number; bestRound: number }>;
  getStageProgress(userId: number): Promise<number>;
  updateStageProgress(userId: number, stage: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username.toLowerCase())).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values({
      username: insertUser.username.toLowerCase(),
      displayName: insertUser.displayName,
    }).returning();
    return result[0];
  }

  async createScore(insertScore: InsertScore): Promise<Score> {
    const result = await db.insert(scores).values(insertScore).returning();
    return result[0];
  }

  async getLeaderboard(limit: number = 50): Promise<Array<{ username: string; displayName: string; score: number; round: number; createdAt: Date }>> {
    const result = await db
      .select({
        username: users.username,
        displayName: users.displayName,
        score: scores.score,
        round: scores.round,
        createdAt: scores.createdAt,
      })
      .from(scores)
      .innerJoin(users, eq(scores.userId, users.id))
      .orderBy(desc(scores.score))
      .limit(limit);
    return result;
  }

  async getUserBestScore(userId: number): Promise<number> {
    const result = await db
      .select({ score: scores.score })
      .from(scores)
      .where(eq(scores.userId, userId))
      .orderBy(desc(scores.score))
      .limit(1);
    return result[0]?.score ?? 0;
  }

  async getUserStats(userId: number): Promise<{ gamesPlayed: number; bestScore: number; bestRound: number }> {
    const allScores = await db
      .select({ score: scores.score, round: scores.round })
      .from(scores)
      .where(eq(scores.userId, userId));

    const gamesPlayed = allScores.length;
    const bestScore = allScores.length > 0 ? Math.max(...allScores.map(s => s.score)) : 0;
    const bestRound = allScores.length > 0 ? Math.max(...allScores.map(s => s.round)) : 0;

    return { gamesPlayed, bestScore, bestRound };
  }

  async getStageProgress(userId: number): Promise<number> {
    const result = await db.select({ stageProgress: users.stageProgress }).from(users).where(eq(users.id, userId)).limit(1);
    return result[0]?.stageProgress ?? 1;
  }

  async updateStageProgress(userId: number, stage: number): Promise<void> {
    const current = await this.getStageProgress(userId);
    if (stage > current) {
      await db.update(users).set({ stageProgress: stage }).where(eq(users.id, userId));
    }
  }
}

export const storage = new DatabaseStorage();
