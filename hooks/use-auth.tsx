"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  token: string | null;
  loading: boolean;
}

interface AuthContextType extends AuthState {
  login: (username: string, password: string, rememberMe: boolean) => Promise<{ success: boolean; error?: string }>;
  register: (username: string, displayName: string, password: string, schoolName?: string) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const TOKEN_KEY = "grade-report-token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    token: null,
    loading: true,
  });

  useEffect(() => {
    const stored = localStorage.getItem(TOKEN_KEY);
    if (stored) {
      fetchUser(stored);
    } else {
      setState((prev) => ({ ...prev, loading: false }));
    }
  }, []);

  async function fetchUser(token: string) {
    try {
      const res = await fetch("/api/auth/me", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const data = await res.json();
        setState({ user: data.user, token, loading: false });
      } else {
        localStorage.removeItem(TOKEN_KEY);
        setState({ user: null, token: null, loading: false });
      }
    } catch {
      setState({ user: null, token: null, loading: false });
    }
  }

  const login = useCallback(
    async (username: string, password: string, rememberMe: boolean) => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password, rememberMe }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { success: false, error: data.error || "登录失败" };
        }
        localStorage.setItem(TOKEN_KEY, data.token);
        setState({ user: data.user, token: data.token, loading: false });
        return { success: true };
      } catch {
        return { success: false, error: "网络错误，请稍后重试" };
      }
    },
    []
  );

  const register = useCallback(
    async (
      username: string,
      displayName: string,
      password: string,
      schoolName?: string
    ) => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, displayName, password, schoolName }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { success: false, error: data.error || "注册失败" };
        }
        return { success: true };
      } catch {
        return { success: false, error: "网络错误，请稍后重试" };
      }
    },
    []
  );

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setState({ user: null, token: null, loading: false });
  }, []);

  return (
    <AuthContext.Provider value={{ ...state, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextType {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
