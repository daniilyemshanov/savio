import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { OWNER_EMAIL, isSupabaseConfigured, supabase } from "../lib/supabase.js";

const USERS_KEY = "savio:users";
const SESSION_KEY = "savio:auth_user";
const ADMINS_KEY = "savio:admins";

function readJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, val) {
  try {
    if (val === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage errors
  }
}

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
  const [user, setUser] = useState(() => (isSupabaseConfigured ? null : readJson(SESSION_KEY, null)));
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [admins, setAdmins] = useState(() => {
    const saved = readJson(ADMINS_KEY, null);
    if (Array.isArray(saved) && saved.length) return saved;
    return [{ email: OWNER_EMAIL, role: "owner", added_by: "system" }];
  });

  const refreshAdmins = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    const { data, error } = await supabase
      .from("app_admins")
      .select("email, role, added_by, created_at")
      .order("created_at", { ascending: true });
    if (!error && Array.isArray(data)) {
      const normalized = data.map((a) => ({ ...a, email: a.email.toLowerCase() }));
      if (!normalized.some((a) => a.email === OWNER_EMAIL)) {
        normalized.unshift({ email: OWNER_EMAIL, role: "owner", added_by: "system" });
      }
      setAdmins(normalized);
      writeJson(ADMINS_KEY, normalized);
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const mapped = mapSupabaseUser(data?.session?.user);
      setUser(mapped);
      setLoading(false);
      if (mapped) refreshAdmins();
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      const mapped = mapSupabaseUser(session?.user);
      setUser(mapped);
      setLoading(false);
      if (mapped) refreshAdmins();
    });

    return () => {
      mounted = false;
      sub?.subscription?.unsubscribe();
    };
  }, [refreshAdmins]);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      writeJson(SESSION_KEY, user);
    }
  }, [user]);

  const userEmail = (user?.email || "").toLowerCase();
  const isOwner = userEmail === OWNER_EMAIL;
  const isAdmin = isOwner || admins.some((a) => a.email.toLowerCase() === userEmail);

  const register = async ({ name, email, phone = "", password }) => {
    const normEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: normEmail,
        password,
        options: {
          data: { full_name: name.trim(), phone: phone.trim() },
        },
      });
      if (error) {
        const isExists = /already/i.test(error.message);
        return { ok: false, errorCode: isExists ? "EMAIL_EXISTS" : "AUTH_ERROR", message: error.message };
      }
      const mapped = mapSupabaseUser(data.user);
      if (mapped && data.session) setUser(mapped);
      return { ok: true, user: mapped, needsEmailConfirm: !data.session };
    }

    const users = readJson(USERS_KEY, []);
    if (users.some((u) => u.email === normEmail)) {
      return { ok: false, errorCode: "EMAIL_EXISTS" };
    }
    const newUser = {
      id: `U-${Date.now().toString(36).toUpperCase()}`,
      name: name.trim(),
      email: normEmail,
      phone: phone.trim(),
      password,
      provider: "email",
      createdAt: new Date().toISOString(),
    };
    writeJson(USERS_KEY, [...users, newUser]);
    const sessionUser = { ...newUser };
    delete sessionUser.password;
    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  };

  const login = async ({ email, password }) => {
    const normEmail = email.trim().toLowerCase();
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: normEmail,
        password,
      });
      if (error) {
        return { ok: false, errorCode: "INVALID_CREDENTIALS", message: error.message };
      }
      const mapped = mapSupabaseUser(data.user);
      setUser(mapped);
      await refreshAdmins();
      return { ok: true, user: mapped };
    }

    const users = readJson(USERS_KEY, []);
    const found = users.find((u) => u.email === normEmail && u.password === password);
    if (!found) {
      return { ok: false, errorCode: "INVALID_CREDENTIALS" };
    }
    const sessionUser = { ...found };
    delete sessionUser.password;
    setUser(sessionUser);
    return { ok: true, user: sessionUser };
  };

  // Кнопка Google: при настроенном Supabase — OAuth (или демо-заглушка, если провайдер не включён)
  const loginWithGoogle = async () => {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: window.location.origin + "/profile" },
      });
      if (!error) return { ok: true, redirecting: true };
    }
    await new Promise((r) => setTimeout(r, 400));
    const googleUser = {
      id: "G-SAVIO-DEMO",
      name: "Google User",
      email: "savio.google@gmail.com",
      phone: "+998 90 000 00 00",
      provider: "google",
      createdAt: new Date().toISOString(),
    };
    setUser(googleUser);
    return { ok: true, user: googleUser };
  };

  const logout = async () => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
  };

  const appointAdmin = async (email) => {
    if (!isOwner) return { ok: false, error: "Only owner can appoint admins" };
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return { ok: false, error: "Invalid email" };
    if (admins.some((a) => a.email.toLowerCase() === clean)) return { ok: false, error: "Already admin" };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase
        .from("app_admins")
        .insert({ email: clean, role: "admin", added_by: OWNER_EMAIL });
      if (error) return { ok: false, error: error.message };
      await refreshAdmins();
      return { ok: true };
    }

    const next = [...admins, { email: clean, role: "admin", added_by: OWNER_EMAIL, created_at: new Date().toISOString() }];
    setAdmins(next);
    writeJson(ADMINS_KEY, next);
    return { ok: true };
  };

  const removeAdmin = async (email) => {
    if (!isOwner) return { ok: false, error: "Only owner can remove admins" };
    const clean = email.trim().toLowerCase();
    if (clean === OWNER_EMAIL) return { ok: false, error: "Cannot remove owner" };

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from("app_admins").delete().eq("email", clean);
      if (error) return { ok: false, error: error.message };
      await refreshAdmins();
      return { ok: true };
    }

    const next = admins.filter((a) => a.email.toLowerCase() !== clean);
    setAdmins(next);
    writeJson(ADMINS_KEY, next);
    return { ok: true };
  };

  return (
    <AuthContext.Provider
      value={{
        user,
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
