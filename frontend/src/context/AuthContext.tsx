// ============================================================================
// AuthContext
//
// Demo authentication only. Stores the logged-in user (and seller profile,
// if applicable) in memory + localStorage so a page refresh during the demo
// doesn't log the judge out. There is no password/session/token handling -
// this is explicitly a hackathon-grade auth layer per the project brief.
// ============================================================================

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { authApi, sellerApi } from "../api/endpoints";
import { SellerProfile, User, UserRole } from "../api/types";

interface AuthContextValue {
  user: User | null;
  sellerProfile: SellerProfile | null;
  isLoading: boolean;
  loginAsDemo: (role: UserRole) => Promise<User>;
  loginWithEmail: (email: string) => Promise<User>;
  logout: () => void;
  refreshSellerProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const STORAGE_KEY = "dnk-demo-auth";

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [sellerProfile, setSellerProfile] = useState<SellerProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setUser(parsed.user ?? null);
        setSellerProfile(parsed.sellerProfile ?? null);
      } catch {
        localStorage.removeItem(STORAGE_KEY);
      }
    }
    setIsLoading(false);
  }, []);

  const persist = useCallback((nextUser: User | null, nextSeller: SellerProfile | null) => {
    setUser(nextUser);
    setSellerProfile(nextSeller);
    if (nextUser) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ user: nextUser, sellerProfile: nextSeller })
      );
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const loginAsDemo = useCallback(
    async (role: UserRole) => {
      const result = await authApi.demoLogin(role);
      persist(result.user, result.sellerProfile ?? null);
      return result.user;
    },
    [persist]
  );

  const loginWithEmail = useCallback(
    async (email: string) => {
      const result = await authApi.login(email);
      persist(result.user, result.sellerProfile ?? null);
      return result.user;
    },
    [persist]
  );

  const logout = useCallback(() => {
    persist(null, null);
  }, [persist]);

  const refreshSellerProfile = useCallback(async () => {
    if (!user || user.role !== "seller") return;
    const { seller } = await sellerApi.getByUserId(user.id);
    setSellerProfile(seller);
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ user, sellerProfile: seller }));
  }, [user]);

  return (
    <AuthContext.Provider
      value={{
        user,
        sellerProfile,
        isLoading,
        loginAsDemo,
        loginWithEmail,
        logout,
        refreshSellerProfile,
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
