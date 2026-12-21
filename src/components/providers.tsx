"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ThemeProvider } from "next-themes";
import { TooltipProvider } from "@radix-ui/react-tooltip";
import type { UserSummary } from "@/types/lesson";

interface AppContextValue {
  user: UserSummary | null;
  authLoading: boolean;
  viewMode: "tutor" | "learner";
  setViewMode: (mode: "tutor" | "learner") => void;
  refreshUser: () => Promise<void>;
  setUser: (user: UserSummary | null) => void;
  logout: () => Promise<void>;
}

const AppContext = createContext<AppContextValue>({
  user: null,
  authLoading: true,
  viewMode: "tutor",
  setViewMode: () => {},
  refreshUser: async () => {},
  setUser: () => {},
  logout: async () => {},
});

export function useAppContext() {
  return useContext(AppContext);
}

function AppStateProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<UserSummary | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [viewMode, setViewModeState] = useState<"tutor" | "learner">("tutor");

  const setViewMode = useCallback((mode: "tutor" | "learner") => {
    setViewModeState(mode);
    try {
      window.localStorage.setItem("qualcraft_view_mode", mode);
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user ?? null);
        if (data.user?.role) {
          setViewModeState(data.user.role === "tutor" ? "tutor" : "learner");
        } else {
          const saved = window.localStorage.getItem("qualcraft_view_mode");
          if (saved === "tutor" || saved === "learner") setViewModeState(saved);
        }
      }
    } catch {
      // ignore network failure on initial probe
    } finally {
      setAuthLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    const response = await fetch("/api/auth/logout", { method: "POST" });
    if (!response.ok) throw new Error("Sign out failed. Please try again.");
    setUser(null);
    router.push("/");
    router.refresh();
  }, [router]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then(async (res) => res.ok ? res.json() : null)
      .then((data) => {
        if (cancelled || !data) return;
        setUser(data.user ?? null);
        if (data.user?.role) setViewModeState(data.user.role === "tutor" ? "tutor" : "learner");
        else {
          try {
            const saved = window.localStorage.getItem("qualcraft_view_mode");
            if (saved === "tutor" || saved === "learner") setViewModeState(saved);
          } catch { /* storage may be unavailable */ }
        }
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setAuthLoading(false); });
    return () => { cancelled = true; };
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        viewMode,
        setViewMode,
        refreshUser,
        setUser,
        logout,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <TooltipProvider delayDuration={200}>
        <AppStateProvider>{children}</AppStateProvider>
      </TooltipProvider>
    </ThemeProvider>
  );
}
