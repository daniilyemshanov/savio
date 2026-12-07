import { createClient } from "@supabase/supabase-js";

export const OWNER_EMAIL = "daniilemsanov004@gmail.com";

const supabaseUrl = (import.meta.env?.VITE_SUPABASE_URL || "").trim();
const supabaseAnonKey = (import.meta.env?.VITE_SUPABASE_ANON_KEY || "").trim();

function detectSecretKey(key) {
  if (!key) return false;
  if (key.startsWith("sb_secret_")) return true;
  const parts = key.split(".");
  if (parts.length === 3) {
    try {
      const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
      if (payload?.role === "service_role") return true;
    } catch {
      // ignore non-JWT keys
    }
  }
  return false;
}

export const isSecretKeyProvided = detectSecretKey(supabaseAnonKey);
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey && !isSecretKeyProvided);

if (isSecretKeyProvided) {
  console.error(
    "[SAVIO Security] Обнаружен секретный ключ Supabase (sb_secret_ / service_role) в VITE_SUPABASE_ANON_KEY! " +
      "Использование секретного ключа в браузере запрещено. Замените его на публичный anon / sb_publishable_ ключ."
  );
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    })
  : null;
