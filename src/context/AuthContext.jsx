import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { OWNER_EMAIL, isSupabaseConfigured, supabase } from "../lib/supabase.js";

function mapSupabaseUser(sbUser) {
  if (!sbUser) return null;
  const meta = sbUser.user_metadata || {};
  return {
    id: sbUser.id,
    name: meta.full_name || meta.name || sbUser.email?.split("@")[0] || "SAVIO User",
    email: (sbUser.email || "").toLowerCase(),
    phone: meta.phone || "",
    provider: sbUser.app_metadata?.provider === "google" ? "google" : "email",
    createdAt: sbUser.created_at || new Date().toISOString(),
  };
}

const AuthContext = createContext({
  user: null,
  session: null,
  loading: false,
  isOwner: false,
  isAdmin: false,
  admins: [],
  register: async () => ({ ok: false }),
  login: async () => ({ ok: false }),
  loginWithGoogle: async () => ({ ok: false }),
  logout: async () => {},
  appointAdmin: async () => ({ ok: false }),
  removeAdmin: async () => ({ ok: false }),
});

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [admins, setAdmins] = useState([]);

  // Clear legacy insecure client-side auth/admin flags if any exist from older builds
  useEffect(() => {
    try {
      localStorage.removeItem("savio:admins");
      localStorage.removeItem("savio:auth_user");
      localStorage.removeItem("savio:users");
    } catch {
      // ignore storage errors
    }
  }, []);

  const refreshAdmins = useCallback(async (activeSession) => {
    if (!isSupabaseConfigured || !supabase || !activeSession?.access_token) {
      setAdmins([]);
      return [];
    }
    try {
      const { data, error } = await supabase
        .from("app_admins")
        .select("email, role, added_by, created_at")
        .order("created_at", { ascending: true });
      if (!error && Array.isArray(data)) {
        const normalized = data.map((a) => ({ ...a, email: String(a.email || "").toLowerCase() }));
        setAdmins(normalized);
        return normalized;
      }
    } catch {
      // fail closed on network/RLS errors
    }
    setAdmins([]);
    return [];
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setSession(null);
      setUser(null);
      setAdmins([]);
      setLoading(false);
      return;
    }

    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      const activeSession = data?.session || null;
      const mapped = mapSupabaseUser(activeSession?.user);
      setSession(activeSession);
      setUser(mapped);
      if (activeSession && mapped) {
        await refreshAdmins(activeSession);
      } else {
        setAdmins([]);
      }
      if (mounted) setLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      const activeSession = nextSession || null;
      const mapped = mapSupabaseUser(activeSession?.user);
      setSession(activeSession);
      setUser(mapped);
      if (activeSession && mapped) {
        setLoading(true);
        refreshAdmins(activeSession).finally(() => {
          if (mounted) setLoading(false);
        });
      } else {
        setAdmins([]);
        setLoading(false);
      }
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, [refreshAdmins]);

  // Admin privileges require a live Supabase Auth session; never granted via localStorage/client state
  const hasVerifiedSession = Boolean(isSupabaseConfigured && session?.access_token && user?.id);
  const userEmail = (user?.email || "").toLowerCase();
  const isOwner = hasVerifiedSession && userEmail === OWNER_EMAIL;
  const isAdmin =
    hasVerifiedSession &&
    (isOwner || admins.some((a) => a.email.toLowerCase() === userEmail && (a.role === "admin" || a.role === "owner")));

  const register = async ({ name, email, phone = "", password }) => {
    const normEmail = email.trim().toLowerCase();
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, errorCode: "AUTH_UNAVAILABLE", message: "Сервис авторизации Supabase не настроен." };
    }
    const { data, error } = await supabase.auth.signUp({
      email: normEmail,
      password,
      options: {
        data: { full_name: name.trim().slice(0, 80), phone: phone.trim().slice(0, 25) },
      },
    });
    if (error) {
      const isExists = /already/i.test(error.message);
      return { ok: false, errorCode: isExists ? "EMAIL_EXISTS" : "AUTH_ERROR", message: error.message };
    }
    const mapped = mapSupabaseUser(data.user);
    if (mapped && data.session) {
      setSession(data.session);
      setUser(mapped);
      await refreshAdmins(data.session);
    }
    return { ok: true, user: mapped, needsEmailConfirm: !data.session };
  };

  const login = async ({ email, password }) => {
    const normEmail = email.trim().toLowerCase();
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, errorCode: "AUTH_UNAVAILABLE", message: "Сервис авторизации Supabase не настроен." };
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: normEmail,
      password,
    });
    if (error) {
      return { ok: false, errorCode: "INVALID_CREDENTIALS", message: error.message };
    }
    const mapped = mapSupabaseUser(data.user);
    setSession(data.session);
    setUser(mapped);
    await refreshAdmins(data.session);
    return { ok: true, user: mapped };
  };

  const loginWithGoogle = async () => {
    if (!isSupabaseConfigured || !supabase) {
      return { ok: false, errorCode: "AUTH_UNAVAILABLE", message: "Сервис авторизации Supabase не настроен." };
    }
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: window.location.origin + "/profile" },
    });
    if (error) {
      return { ok: false, errorCode: "OAUTH_ERROR", message: error.message };
    }
    return { ok: true, redirecting: true };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setSession(null);
    setUser(null);
    setAdmins([]);
  };

  const appointAdmin = async (email) => {
    if (!isOwner || !isSupabaseConfigured || !supabase) {
      return { ok: false, error: "Only owner can appoint admins" };
    }
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { ok: false, error: "Invalid email" };
    if (admins.some((a) => a.email.toLowerCase() === clean)) return { ok: false, error: "Already admin" };

    const { error } = await supabase
      .from("app_admins")
      .insert({ email: clean, role: "admin", added_by: OWNER_EMAIL });
    if (error) return { ok: false, error: error.message };
    await refreshAdmins(session);
    return { ok: true };
  };

  const removeAdmin = async (email) => {
    if (!isOwner || !isSupabaseConfigured || !supabase) {
      return { ok: false, error: "Only owner can remove admins" };
    }
    const clean = email.trim().toLowerCase();
    if (clean === OWNER_EMAIL) return { ok: false, error: "Cannot remove owner" };

    const { error } = await supabase.from("app_admins").delete().eq("email", clean);
    if (error) return { ok: false, error: error.message };
    await refreshAdmins(session);
    return { ok: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        isOwner,
        isAdmin,
        admins,
        register,
        login,
        loginWithGoogle,
        logout,
        appointAdmin,
        removeAdmin,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
