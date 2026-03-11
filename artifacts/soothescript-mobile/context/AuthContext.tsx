import * as WebBrowser from "expo-web-browser";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { Platform } from "react-native";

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

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  const login = useCallback(async () => {
    const loginUrl = `${BASE}/api/login?returnTo=/`;
    if (Platform.OS === "web") {
      window.location.href = loginUrl;
      return;
    }
    await WebBrowser.openBrowserAsync(loginUrl);
    await fetchUser();
  }, [fetchUser]);

  const logout = useCallback(async () => {
    const logoutUrl = `${BASE}/api/logout`;
    if (Platform.OS === "web") {
      window.location.href = logoutUrl;
      return;
    }
    try {
      await fetch(logoutUrl, { credentials: "include" });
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
