// Dev/preview-прокси: ключи ИИ (Gemini / Groq) и Telegram живут в .env БЕЗ префикса VITE_
// и не попадают в браузер. Эндпоинты: GET /api/status, POST /api/tg, POST /api/ai
// .env читается заново на каждый запрос — перезапускать сервер после правки не нужно.
import { readEnv } from "./env-loader.js";
import {
  buildSavioSystemPrompt,
  checkRateLimit,
  checkSameOrigin,
  getClientIp,
  sanitizeMessages,
  validateTelegramPayload,
} from "./api/_security.js";

// Бесплатные модели Gemini (актуально на конец 2026). Если первая недоступна или упёрлась в лимит —
// автоматически пробуем следующую. Свою модель можно задать в .env: GEMINI_MODEL=...
const GEMINI_FALLBACKS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];
const GEMINI_DEFAULT_MODEL = GEMINI_FALLBACKS[0];
const GROQ_DEFAULT_MODEL = "llama-3.3-70b-versatile";

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = "";
    req.on("data", (c) => {
      data += c;
      if (data.length > 1e6) reject(new Error("too large"));
    });
    req.on("end", () => resolve(data));
    req.on("error", reject);
  });
}

function send(res, code, obj) {
  res.statusCode = code;
  res.setHeader("content-type", "application/json");
  res.end(JSON.stringify(obj));
}

// Выбор ИИ-провайдера: явный AI_PROVIDER или первый, для которого задан ключ
function pickProvider(env) {
  const gemini = (env.GEMINI_API_KEY || "").trim();
  const groq = (env.GROQ_API_KEY || "").trim();
  const want = (env.AI_PROVIDER || "").trim().toLowerCase();
  if (want === "groq" && groq) return { name: "groq", key: groq, model: (env.GROQ_MODEL || GROQ_DEFAULT_MODEL).trim() };
  if (want === "gemini" && gemini) return { name: "gemini", key: gemini, model: (env.GEMINI_MODEL || GEMINI_DEFAULT_MODEL).trim() };
  if (gemini) return { name: "gemini", key: gemini, model: (env.GEMINI_MODEL || GEMINI_DEFAULT_MODEL).trim() };
  if (groq) return { name: "groq", key: groq, model: (env.GROQ_MODEL || GROQ_DEFAULT_MODEL).trim() };
  return null;
}

// body: { system, messages: [{role: "user"|"assistant", content}], maxTokens }
async function geminiOnce(key, model, { system, messages, maxTokens }) {
  const generationConfig = {
    // Модели 3.x «размышляют» и тратят часть лимита токенов — даём запас
    maxOutputTokens: Math.max(maxTokens, 2048),
    temperature: 0.4,
    responseMimeType: "application/json",
  };
  // Только у 2.5-flash размышления отключаются через thinkingBudget
  if (/2\.5-flash/.test(model)) generationConfig.thinkingConfig = { thinkingBudget: 0 };
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: messages.map((m) => ({ role: m.role === "user" ? "user" : "model", parts: [{ text: m.content }] })),
      generationConfig,
    }),
    signal: AbortSignal.timeout(20000),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) return { status: r.status, error: data?.error?.message || `Gemini HTTP ${r.status}` };
  const text = (data?.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
  if (!text) return { status: 502, error: data?.promptFeedback?.blockReason ? `Gemini заблокировал запрос: ${data.promptFeedback.blockReason}` : "Gemini вернул пустой ответ" };
  return { status: 200, text };
}

async function askGemini({ key, model, explicit }, input) {
  // Явно заданная GEMINI_MODEL пробуется первой, дальше — запасные
  const chain = [...new Set([model, ...GEMINI_FALLBACKS])];
  let last = { status: 502, error: "Gemini недоступен" };
  for (const m of chain) {
    try {
      const out = await geminiOnce(key, m, input);
      if (out.status === 200) return { ...out, model: m };
      last = out;
      // 401/403 — проблема в ключе, другая модель не поможет
      if (out.status === 401 || out.status === 403) break;
    } catch (e) {
      last = { status: 502, error: String(e?.message || e) };
    }
  }
  return last;
}

async function askGroq({ key, model }, { system, messages, maxTokens }) {
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model,
      max_tokens: maxTokens,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages: [{ role: "system", content: system }, ...messages],
    }),
    signal: AbortSignal.timeout(22000),
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) return { status: r.status, error: data?.error?.message || `Groq HTTP ${r.status}` };
  const text = data?.choices?.[0]?.message?.content || "";
  if (!text) return { status: 502, error: "Groq вернул пустой ответ" };
  return { status: 200, text };
}

const TG_HINTS = {
  401: "неверный TG_BOT_TOKEN — скопируйте токен у @BotFather заново",
  404: "неверный TG_BOT_TOKEN — скопируйте токен у @BotFather заново",
  400: "неверный TG_CHAT_ID или бот не знает этот чат — напишите боту /start и выполните npm run tg:chat-id",
  403: "бот не может писать в этот чат — нажмите Start у бота (или добавьте его в группу)",
};

async function sendTelegram(token, chatId, text) {
  const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: String(text || "").slice(0, 4000), disable_web_page_preview: true }),
    signal: AbortSignal.timeout(12000),
  });
  const data = await r.json().catch(() => ({}));
  if (r.ok && data.ok) return { code: 200, body: { ok: true } };
  const hint = TG_HINTS[r.status];
  const desc = data.description ? `${data.description}${hint ? ` (${hint})` : ""}` : hint || `Telegram HTTP ${r.status}`;
  return { code: 502, body: { ok: false, description: desc } };
}

export { GEMINI_FALLBACKS, geminiOnce, askGroq, pickProvider, sendTelegram };

export default function savioProxy() {
  const getEnv = () => readEnv().env;

  const handler = async (req, res, next) => {
    const url = (req.url || "").split("?")[0];
    if (!url.startsWith("/api/")) return next();
    const env = getEnv();
    const tgToken = (env.TG_BOT_TOKEN || "").trim();
    const tgChat = (env.TG_CHAT_ID || "").trim();
    const ai = pickProvider(env);

    if (url === "/api/status" && req.method === "GET") {
      return send(res, 200, { telegram: Boolean(tgToken && tgChat), ai: Boolean(ai) });
    }
    if (req.method !== "POST") return send(res, 405, { error: "method not allowed" });
    if (!checkSameOrigin(req)) return send(res, 403, { error: "forbidden origin" });

    try {
      const body = JSON.parse((await readBody(req)) || "{}");
      const ip = getClientIp(req);
      if (url === "/api/tg") {
        const rl = checkRateLimit("tg", ip, 5, 10 * 60 * 1000);
        if (!rl.ok) {
          res.setHeader("Retry-After", String(rl.retryAfter));
          return send(res, 429, { ok: false, error: "Too many requests" });
        }
        if (!tgToken || !tgChat) return send(res, 503, { ok: false, description: "Telegram не настроен" });
        const check = validateTelegramPayload(body);
        if (!check.ok) return send(res, check.status, { ok: false, error: check.error });
        const { code, body: out } = await sendTelegram(tgToken, tgChat, check.text);
        return send(res, code, out);
      }
      if (url === "/api/ai") {
        const rl = checkRateLimit("ai", ip, 20, 10 * 60 * 1000);
        if (!rl.ok) {
          res.setHeader("Retry-After", String(rl.retryAfter));
          return send(res, 429, { error: "Too many requests" });
        }
        if (!ai) return send(res, 503, { error: "AI не настроен" });
        const messages = sanitizeMessages(body.messages);
        if (!messages.length) return send(res, 400, { error: "No valid messages" });
        const input = {
          system: buildSavioSystemPrompt({ catalog: body.catalog, lang: body.lang }),
          messages,
          maxTokens: Math.min(800, Math.max(128, Number(body.maxTokens) || 600)),
        };
        let out = ai.name === "gemini" ? await askGemini(ai, input) : await askGroq(ai, input);
        if (out.status !== 200 && ai.name === "gemini" && (env.GROQ_API_KEY || "").trim()) {
          out = await askGroq(
            { key: env.GROQ_API_KEY.trim(), model: (env.GROQ_MODEL || GROQ_DEFAULT_MODEL).trim() },
            input
          );
        }
        if (out.status !== 200) return send(res, out.status === 429 ? 429 : 502, { error: "AI service unavailable" });
        return send(res, 200, { text: out.text });
      }
      return send(res, 404, { error: "not found" });
    } catch {
      return send(res, 400, { ok: false, error: "Invalid request" });
    }
  };

  return {
    name: "savio-proxy",
    configureServer(server) {
      server.middlewares.use(handler);
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler);
    },
  };
}
