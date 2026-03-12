import AsyncStorage from "@react-native-async-storage/async-storage";
import * as WebBrowser from "expo-web-browser";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Platform } from "react-native";

import { authToken } from "@/lib/authToken";

export interface AuthUser {
  id: string;
  firstName: string | null;
  lastName: string | null;
  profileImage: string | null;
  email: string | null;
  isPremium: boolean;
  subscriptionEndsAt: string | null;
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isPremium: boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const domain = process.env.EXPO_PUBLIC_DOMAIN ?? "";
const BASE = domain ? `https://${domain}` : "";
const TOKEN_KEY = "soothe_auth_token";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchUser = useCallback(async () => {
    try {
      const res = await fetch(`${BASE}/api/auth/user`, {
        credentials: "include",
      });
      if (!res.ok) {
        setUser(null);
        return;
      }
      const data = await res.json();
      setUser(data.user ?? null);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // On mount: restore any persisted token so every request is authenticated
  // before the first fetchUser call — this covers cold starts and relaunches.
  useEffect(() => {
    const init = async () => {
      try {
        const stored = await AsyncStorage.getItem(TOKEN_KEY);
        if (stored) {
          authToken.set(stored);
        }
      } catch {
        // AsyncStorage unavailable — proceed without stored token
      }
      await fetchUser();
    };
    init();
  }, [fetchUser]);

  const login = useCallback(async () => {
    const loginUrl = `${BASE}/api/login?returnTo=/`;
    if (Platform.OS === "web") {
      window.location.href = loginUrl;
      return;
    }

    await WebBrowser.openBrowserAsync(loginUrl);

    // The browser flow sets a session cookie in the iOS cookie store.
    // Immediately capture the session ID as a Bearer token and persist it
    // in AsyncStorage so future cold-starts work without any cookie.
    try {
      const res = await fetch(`${BASE}/api/auth/session-token`, {
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data.token) {
          authToken.set(data.token);
          await AsyncStorage.setItem(TOKEN_KEY, data.token);
        }
      }
    } catch {
      // Token capture failed — fetchUser may still work via cookie this session
    }

    await fetchUser();
  }, [fetchUser]);

  const logout = useCallback(async () => {
    if (Platform.OS === "web") {
      window.location.href = `${BASE}/api/logout`;
      return;
    }

    try {
      await fetch(`${BASE}/api/mobile-auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch {
      // ignore network errors on logout
    }

    authToken.set(null);
    try {
      await AsyncStorage.removeItem(TOKEN_KEY);
    } catch {
      // ignore
    }
    setUser(null);
  }, []);

  const refresh = useCallback(async () => {
    await fetchUser();
  }, [fetchUser]);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        isPremium: !!user?.isPremium,
        login,
        logout,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
