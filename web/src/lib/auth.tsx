import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "./supabase";

type LiteUser = { id: string; email?: string | null };

type AuthCtx = {
  user: LiteUser | null;
  session: Session | null;
  loading: boolean;
  /** Đăng xuất an toàn (đã bắt lỗi) */
  signOut: () => Promise<void>;
  /** OAuth nhanh (hiện dùng Google) */
  signInWithGoogle: (redirectTo?: string) => Promise<void>;
  /** Làm mới trạng thái user/session ngay lập tức */
  refresh: () => Promise<void>;
};

const Ctx = createContext<AuthCtx>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
  signInWithGoogle: async () => {},
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<LiteUser | null>(null);
  const [loading, setLoading] = useState(true);
  const initialized = useRef(false);

  // Site URL cho redirect (ưu tiên env khi deploy)
  const site =
    (import.meta.env.VITE_SITE_URL as string | undefined)?.trim() ||
    (typeof window !== "undefined" ? window.location.origin : "");

  // Map User -> LiteUser
  const toLite = (u: User | null | undefined): LiteUser | null =>
    u ? { id: u.id, email: u.email } : null;

  // Initial load
  useEffect(() => {
    let mounted = true;

    (async () => {
      try {
        const { data } = await supabase.auth.getSession();
        if (!mounted) return;
        setSession(data.session ?? null);
        setUser(toLite(data.session?.user));
      } catch {
        setSession(null);
        setUser(null);
      } finally {
        if (mounted) {
          setLoading(false);
          initialized.current = true;
        }
      }
    })();

    // Live updates
    const { data: sub } = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s ?? null);
      setUser(toLite(s?.user));
      if (!initialized.current) {
        setLoading(false);
        initialized.current = true;
      }
    });

    return () => {
      sub.subscription.unsubscribe();
      mounted = false;
    };
  }, []);

  // Actions
  async function signOut() {
    try {
      await supabase.auth.signOut();
      // state sẽ cập nhật qua onAuthStateChange
    } catch (e) {
      console.warn("[auth] signOut failed:", e);
    }
  }

  async function signInWithGoogle(redirectTo?: string) {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: redirectTo ?? `${site}/auth/callback` },
      });
      if (error) throw error;
      // Supabase sẽ tự redirect
    } catch (e) {
      console.warn("[auth] signInWithGoogle failed:", e);
      throw e;
    }
  }

  async function refresh() {
    try {
      const { data } = await supabase.auth.getSession();
      setSession(data.session ?? null);
      setUser(toLite(data.session?.user));
    } catch (e) {
      console.warn("[auth] refresh failed:", e);
    }
  }

  const value = useMemo<AuthCtx>(
    () => ({ user, session, loading, signOut, signInWithGoogle, refresh }),
    [user, session, loading]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  return useContext(Ctx);
}
