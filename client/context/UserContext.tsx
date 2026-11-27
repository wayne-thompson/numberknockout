import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { apiRequest } from "@/lib/query-client";

interface User {
  id: number;
  username: string;
  displayName: string;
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
  login: (username: string) => Promise<boolean>;
  register: (username: string, displayName: string) => Promise<boolean>;
  logout: () => Promise<void>;
  refreshStats: () => Promise<void>;
  updateStageProgress: (stage: number) => Promise<void>;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

const USER_STORAGE_KEY = "@number_knockout_user";

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [stageProgress, setStageProgress] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStoredUser();
  }, []);

  const loadStoredUser = async () => {
    try {
      const stored = await AsyncStorage.getItem(USER_STORAGE_KEY);
      if (stored) {
        const parsedUser = JSON.parse(stored) as User;
        setUser(parsedUser);
        await fetchStats(parsedUser.id);
        await fetchStageProgress(parsedUser.id);
      }
    } catch (error) {
      console.error("Failed to load stored user:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStats = async (userId: number) => {
    try {
      const response = await apiRequest("GET", `/api/users/${userId}/stats`);
      const data = await response.json();
      setStats(data.stats);
    } catch (error) {
      console.error("Failed to fetch stats:", error);
      setStats({ gamesPlayed: 0, bestScore: 0, bestRound: 0 });
    }
  };

  const fetchStageProgress = async (userId: number) => {
    try {
      const response = await apiRequest("GET", `/api/users/${userId}/stage-progress`);
      const data = await response.json();
      setStageProgress(data.stageProgress);
    } catch (error) {
      console.error("Failed to fetch stage progress:", error);
      setStageProgress(1);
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
    try {
      const response = await apiRequest("POST", "/api/auth/register", { username, displayName });
      const data = await response.json();
      setUser(data.user);
      setStats({ gamesPlayed: 0, bestScore: 0, bestRound: 0 });
      setStageProgress(1);
      await AsyncStorage.setItem(USER_STORAGE_KEY, JSON.stringify(data.user));
      return true;
    } catch (error) {
      console.error("Registration failed:", error);
      return false;
    }
  };

  const logout = async () => {
    setUser(null);
    setStats(null);
    setStageProgress(1);
    await AsyncStorage.removeItem(USER_STORAGE_KEY);
  };

  const refreshStats = async () => {
    if (user) {
      await fetchStats(user.id);
    }
  };

  const updateStageProgress = async (stage: number) => {
    if (!user) return;
    try {
      const response = await apiRequest("POST", `/api/users/${user.id}/stage-progress`, { stage });
      const data = await response.json();
      setStageProgress(data.stageProgress);
    } catch (error) {
      console.error("Failed to update stage progress:", error);
    }
  };

  return (
    <UserContext.Provider value={{ user, stats, stageProgress, isLoading, login, register, logout, refreshStats, updateStageProgress }}>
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
