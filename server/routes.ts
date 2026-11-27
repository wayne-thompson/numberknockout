import type { Express } from "express";
import { createServer, type Server } from "node:http";
import { storage } from "./storage";
import { insertUserSchema, insertScoreSchema } from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, displayName } = req.body;
      
      if (!username || !displayName) {
        return res.status(400).json({ error: "Username and display name are required" });
      }

      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(409).json({ error: "Username already exists" });
      }

      const user = await storage.createUser({ username, displayName });
      return res.status(201).json({ user });
    } catch (error) {
      console.error("Registration error:", error);
      return res.status(500).json({ error: "Failed to create user" });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username } = req.body;
      
      if (!username) {
        return res.status(400).json({ error: "Username is required" });
      }

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const stats = await storage.getUserStats(user.id);
      const stageProgress = await storage.getStageProgress(user.id);
      return res.json({ user, stats, stageProgress });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ error: "Failed to login" });
    }
  });

  app.get("/api/users/:id", async (req, res) => {
    try {
      const userId = parseInt(req.params.id, 10);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const stats = await storage.getUserStats(userId);
      const stageProgress = await storage.getStageProgress(userId);
      return res.json({ user, stats, stageProgress });
    } catch (error) {
      console.error("Get user error:", error);
      return res.status(500).json({ error: "Failed to get user" });
    }
  });

  app.post("/api/scores", async (req, res) => {
    try {
      const { userId, score, round } = req.body;
      
      if (!userId || score === undefined || !round) {
        return res.status(400).json({ error: "userId, score, and round are required" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const newScore = await storage.createScore({ userId, score, round });
      return res.status(201).json({ score: newScore });
    } catch (error) {
      console.error("Submit score error:", error);
      return res.status(500).json({ error: "Failed to submit score" });
    }
  });

  app.get("/api/leaderboard", async (req, res) => {
    try {
      const limit = parseInt(req.query.limit as string, 10) || 50;
      const leaderboard = await storage.getLeaderboard(limit);
      return res.json({ leaderboard });
    } catch (error) {
      console.error("Leaderboard error:", error);
      return res.status(500).json({ error: "Failed to get leaderboard" });
    }
  });

  app.get("/api/users/:id/stage-progress", async (req, res) => {
    try {
      const userId = parseInt(req.params.id, 10);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const stageProgress = await storage.getStageProgress(userId);
      return res.json({ stageProgress });
    } catch (error) {
      console.error("Get stage progress error:", error);
      return res.status(500).json({ error: "Failed to get stage progress" });
    }
  });

  app.post("/api/users/:id/stage-progress", async (req, res) => {
    try {
      const userId = parseInt(req.params.id, 10);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const { stage } = req.body;
      if (typeof stage !== "number" || stage < 1) {
        return res.status(400).json({ error: "Valid stage number is required" });
      }

      await storage.updateStageProgress(userId, stage);
      const stageProgress = await storage.getStageProgress(userId);
      return res.json({ stageProgress });
    } catch (error) {
      console.error("Update stage progress error:", error);
      return res.status(500).json({ error: "Failed to update stage progress" });
    }
  });

  app.get("/api/users/:id/stats", async (req, res) => {
    try {
      const userId = parseInt(req.params.id, 10);
      if (isNaN(userId)) {
        return res.status(400).json({ error: "Invalid user ID" });
      }

      const stats = await storage.getUserStats(userId);
      return res.json({ stats });
    } catch (error) {
      console.error("Get stats error:", error);
      return res.status(500).json({ error: "Failed to get stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
