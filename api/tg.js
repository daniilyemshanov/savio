// Vercel Serverless Function: POST /api/tg (keeps TG_BOT_TOKEN server-side, rate-limited & validated)
import {
  checkRateLimit,
  checkSameOrigin,
  getClientIp,
  validateTelegramPayload,
} from "./_security.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ ok: false, error: "Method not allowed" });
  }
  if (!checkSameOrigin(req)) {
    return res.status(403).json({ ok: false, error: "Forbidden origin" });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit("tg", ip, 5, 10 * 60 * 1000);
  if (!rl.ok) {
    res.setHeader("Retry-After", String(rl.retryAfter));
    return res.status(429).json({ ok: false, error: "Too many requests" });
  }

  const token = (process.env.TG_BOT_TOKEN || "").trim();
  const chatId = (process.env.TG_CHAT_ID || "").trim();
  if (!token || !chatId) {
    return res.status(503).json({ ok: false, error: "Telegram not configured" });
  }

  const check = validateTelegramPayload(req.body);
  if (!check.ok) {
    return res.status(check.status).json({ ok: false, error: check.error });
  }

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: check.text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(12000),
    });
    const data = await r.json().catch(() => ({}));
    return res.status(r.ok ? 200 : 502).json({ ok: Boolean(r.ok && data.ok !== false) });
  } catch {
    return res.status(502).json({ ok: false, error: "Telegram request failed" });
  }
}
