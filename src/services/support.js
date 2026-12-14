// Заявки поддержки: localStorage + Supabase + опционально Telegram-бот.
import { TICKETS_KEY, readList, writeList } from "./adminStorage.js";
import { isSupabaseConfigured, supabase } from "../lib/supabase.js";

export { TICKETS_KEY };

// Новые заявки — первыми (в хранилище порядок «старые → новые», как ждёт админка)
export const loadTickets = () => [...readList(TICKETS_KEY)].reverse();

// Удаление обращения по id (админка и профиль читают тот же список — обновятся сами)
export function deleteTicket(id) {
  try {
    writeList(TICKETS_KEY, readList(TICKETS_KEY).filter((t) => t.id !== id));
    return true;
  } catch {
    return false;
  }
}

function saveTicket(ticket) {
  try {
    writeList(TICKETS_KEY, [...readList(TICKETS_KEY), ticket]);
    return true;
  } catch {
    return false;
  }
}

function makeId() {
  return `T-${Date.now().toString(36).toUpperCase()}${Math.random().toString(36).slice(2, 5).toUpperCase()}`;
}

// Telegram работает через локальный прокси (server-proxy.js): токен бота лежит в .env
// и никогда не попадает в браузер.
let statusPromise = null;
// Спрашиваем у прокси, что настроено на сервере (кэшируется)
export function getServerStatus() {
  if (!statusPromise) {
    statusPromise = fetch("/api/status")
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}));
  }
  return statusPromise;
}

export async function telegramConfigured() {
  return Boolean((await getServerStatus()).telegram);
}

// Общая отправка текста в Telegram. Возвращает { ok, error } — причина видна в консоли и на экране.
export async function sendTelegramText(text, { type = "ticket", website = "" } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch("/api/tg", {
      method: "POST",
      signal: controller.signal,
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ type, text: String(text || "").slice(0, 2500), website }),
    });
    const data = await res.json().catch(() => ({}));
    if (res.ok && data.ok !== false) return { ok: true };
    const error = data.description || data.error || `HTTP ${res.status}`;
    console.warn("[SAVIO] Telegram отклонил сообщение:", error);
    return { ok: false, error };
  } catch (e) {
    const error = e?.name === "AbortError" ? "таймаут запроса" : "нет связи с сервером";
    console.warn("[SAVIO] Telegram недоступен:", e);
    return { ok: false, error };
  } finally {
    clearTimeout(timer);
  }
}

function sendToTelegram(ticket, website = "") {
  return sendTelegramText(
    `📩 Новая заявка SAVIO #${ticket.id}\n\n` +
      `👤 Имя: ${ticket.name}\n` +
      `📞 Контакт: ${ticket.contact}\n` +
      `🏷 Тема: ${ticket.topic}\n` +
      `🕒 ${new Date(ticket.createdAt).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" })}\n\n` +
      `💬 ${ticket.message}`,
    { type: "ticket", website }
  );
}

const TICKET_COOLDOWN_MS = 15_000;
let lastTicketAt = 0;

function cleanStr(val, maxLen) {
  return String(val ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

// Возвращает { ticket, telegram: "sent" | "failed" | "off", saved }
export async function submitTicket({ name, contact, topic, message, website = "" }) {
  if (String(website || "").trim()) {
    return {
      ticket: { id: makeId(), name: cleanStr(name, 80), createdAt: new Date().toISOString() },
      telegram: "off",
      telegramError: "",
      saved: false,
    };
  }

  const now = Date.now();
  if (now - lastTicketAt < TICKET_COOLDOWN_MS) {
    throw new Error("Подождите несколько секунд перед отправкой новой заявки.");
  }

  const ticket = {
    id: makeId(),
    name: cleanStr(name, 80),
    contact: cleanStr(contact, 80),
    topic: cleanStr(topic, 60),
    message: cleanStr(message, 1500),
    status: "Новая",
    createdAt: new Date().toISOString(),
  };
  // Всегда сохраняем локально — независимо от результата Telegram
  const saved = saveTicket(ticket);

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: sess } = await supabase.auth.getUser();
      await supabase.from("support_tickets").insert({
        id: ticket.id,
        user_id: sess?.user?.id || null,
        user_email: sess?.user?.email ? sess.user.email.toLowerCase() : null,
        name: ticket.name,
        contact: ticket.contact,
        topic: ticket.topic,
        message: ticket.message,
        status: ticket.status,
      });
    } catch (e) {
      console.warn("[SAVIO Supabase] Support ticket sync error:", e);
    }
  }

  lastTicketAt = now;

  let telegram = "off";
  let telegramError = "";
  if (await telegramConfigured()) {
    const r = await sendToTelegram(ticket, website);
    telegram = r.ok ? "sent" : "failed";
    telegramError = r.error || "";
  } else {
    console.warn("[SAVIO] TG_BOT_TOKEN / TG_CHAT_ID не заданы в .env — Telegram отключён");
  }
  return { ticket, telegram, telegramError, saved };
}
