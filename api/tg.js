// Vercel Serverless Function: POST /api/tg (keeps TG_BOT_TOKEN server-side)
export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const token = (process.env.TG_BOT_TOKEN || "").trim();
  const chatId = (process.env.TG_CHAT_ID || "").trim();
  if (!token || !chatId) {
    return res.status(503).json({ ok: false, error: "Telegram not configured" });
  }

  const text = typeof req.body?.text === "string" ? req.body.text.trim().slice(0, 4000) : "";
  if (!text) {
    return res.status(400).json({ ok: false, error: "Empty text" });
  }

  try {
    const r = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text, disable_web_page_preview: true }),
      signal: AbortSignal.timeout(12000),
    });
    const data = await r.json().catch(() => ({}));
    return res.status(r.ok ? 200 : r.status).json({ ok: Boolean(r.ok && data.ok !== false) });
  } catch {
    return res.status(502).json({ ok: false, error: "Telegram request failed" });
  }
}
