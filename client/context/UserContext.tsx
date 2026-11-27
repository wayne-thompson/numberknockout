import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest, hasApiServer } from "@/lib/query-client";

interface User {
  id: number;
  username: string;
  displayName: string;
  /** True when the player was created on this device only (no server). */
  local?: boolean;
}

interface UserStats {
  gamesPlayed: number;
  bestScore: number;
  bestRound: number;
}

interface UserContextType {
  user: User | null;
  stats: UserStats | null;
  stageProgress: number;
  isLoading: boolean;
  isOffline: boolean;
  login: (username: string) => Promise<boolean>;
  register: (username: string, displayName: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshStats: () => Promise<void>;
  updateStageProgress: (stage: number) => Promise<void>;
  submitScore: (score: number, round: number, stage: number) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const USER_STORAGE_KEY = "@number_knockout_user";
const LOCAL_STATS_KEY = "@number_knockout_local_stats";
const LOCAL_STAGE_KEY = "@number_knockout_local_stage";

const EMPTY_STATS: UserStats = { gamesPlayed: 0, bestScore: 0, bestRound: 0 };

async function readLocalStats(): Promise<UserStats> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_STATS_KEY);
    return raw ? { ...EMPTY_STATS, ...JSON.parse(raw) } : EMPTY_STATS;
  } catch {
    return EMPTY_STATS;
  }
}

async function readLocalStage(): Promise<number> {
  try {
    const raw = await AsyncStorage.getItem(LOCAL_STAGE_KEY);
    return raw ? Math.max(1, parseInt(raw, 10) || 1) : 1;
  } catch {
    return 1;
  }
}

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [stageProgress, setStageProgress] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(true);

  const isOffline = !user || !!user.local;

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const stored = await AsyncStorage.getItem(USER_STORAGE_KEY);
      if (stored) {
        const parsedUser = JSON.parse(stored) as User;
        setUser(parsedUser);
        await fetchStats(parsedUser);
        await fetchStageProgress(parsedUser);
      }
    } catch (error) {
      console.error("Failed to load stored user:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async (forUser: User) => {
    if (forUser.local) {
      setStats(await readLocalStats());
      return;
    }
    try {
      const response = await apiRequest("GET", `/api/users/${forUser.id}/stats`);
      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.warn("Failed to fetch stats, using local:", error);
      setStats(await readLocalStats());
    }
  };

  const fetchStageProgress = async (forUser: User) => {
    const local = await readLocalStage();
    if (forUser.local) {
      setStageProgress(local);
      return;
    }
    try {
      const response = await apiRequest("GET", `/api/users/${forUser.id}/stage-progress`);
      const data = await response.json();
      setStageProgress(Math.max(local, data.stageProgress ?? 1));
    } catch (error) {
      console.warn("Failed to fetch stage progress, using local:", error);
      setStageProgress(local);
    }
  };

  const login = async (username: string): Promise<boolean> => {
    try {
      const response = await apiRequest("POST", "/api/auth/login", { username });
      const data = await response.json();
      setUser(data.user);
      setStats(data.stats);
      setStageProgress(data.stageProgress ?? 1);
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      return true;
    } catch (error) {
      console.error("Login failed:", error);
      return false;
    }
  };

  const register = async (username: string, displayName: string): Promise<boolean> => {
    let newUser: User | null = null;

    if (hasApiServer()) {
      try {
        const response = await apiRequest("POST", "/api/auth/register", { username, displayName });
        const data = await response.json();
        newUser = data.user;
      } catch (error) {
        console.warn("Server registration failed, playing offline:", error);
      }
    }

    if (!newUser) {
      // No server available: keep the player on this device.
      newUser = { id: -Date.now(), username, displayName, local: true };
    }

    setUser(newUser);
    setStats(await readLocalStats());
    setStageProgress(await readLocalStage());
    await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(newUser));
    return true;
  };

  const logout = async () => {
    setUser(null);
    setStats(null);
    setStageProgress(1);
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
  };

  const refreshStats = async () => {
    if (user) {
      await fetchStats(user);
    }
  };

  const updateStageProgress = async (stage: number) => {
    if (!user) return;
    const next = Math.max(stageProgress, stage);
    setStageProgress(next);
    try {
      await AsyncStorage.setItem(LOCAL_STAGE_KEY, String(next));
    } catch {}

    if (user.local) return;
    try {
      const response = await apiRequest("POST", `/api/users/${user.id}/stage-progress`, { stage });
      const data = await response.json();
      setStageProgress(Math.max(next, data.stageProgress ?? 1));
    } catch (error) {
      console.warn("Failed to sync stage progress:", error);
    }
  };

  const submitScore = async (score: number, round: number, stage: number) => {
    if (!user) return;

    // Always keep local stats so the home screen works offline.
    const local = await readLocalStats();
    const updated: UserStats = {
      gamesPlayed: local.gamesPlayed + 1,
      bestScore: Math.max(local.bestScore, score),
      bestRound: Math.max(local.bestRound, round),
    };
    try {
      await AsyncStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(updated));
    } catch {}

    if (user.local) {
      setStats(updated);
      return;
    }
    try {
      await apiRequest("POST", "/api/scores", { userId: user.id, score, round, stage });
      await fetchStats(user);
    } catch (error) {
      console.warn("Failed to submit score, kept locally:", error);
      setStats(updated);
    }
  };

  return (
    <UserContext.Provider
      value={{
        user,
        stats,
        stageProgress,
        isLoading,
        isOffline,
        login,
        register,
        logout,
        refreshStats,
        updateStageProgress,
        submitScore,
      }}
    >
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
}
