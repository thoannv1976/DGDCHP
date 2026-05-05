"use client";
import * as React from "react";
import {
  onIdTokenChanged,
  signInWithPopup,
  signOut,
  type User,
} from "firebase/auth";
import { clientAuth, googleProvider } from "@/lib/firebase/client";

interface AuthCtx {
  user: User | null;
  loading: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutAll: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
}

const Ctx = React.createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }): JSX.Element {
  const [user, setUser] = React.useState<User | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [isAdmin, setIsAdmin] = React.useState(false);

  React.useEffect(() => {
    const auth = clientAuth();
    const unsub = onIdTokenChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const tokenResult = await u.getIdTokenResult();
        setIsAdmin(tokenResult.claims.role === "admin");
      } else {
        setIsAdmin(false);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  const signInWithGoogle = React.useCallback(async () => {
    const cred = await signInWithPopup(clientAuth(), googleProvider);
    const idToken = await cred.user.getIdToken();
    const res = await fetch("/api/auth/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    if (!res.ok) {
      throw new Error("Tạo session thất bại.");
    }
  }, []);

  const signOutAll = React.useCallback(async () => {
    await fetch("/api/auth/session", { method: "DELETE" });
    await signOut(clientAuth());
  }, []);

  const getIdToken = React.useCallback(async (): Promise<string | null> => {
    const u = clientAuth().currentUser;
    if (!u) return null;
    return u.getIdToken();
  }, []);

  const value: AuthCtx = {
    user,
    loading,
    isAdmin,
    signInWithGoogle,
    signOutAll,
    getIdToken,
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
  const ctx = React.useContext(Ctx);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
