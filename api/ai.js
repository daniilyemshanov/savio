// Vercel Serverless Function: POST /api/ai (keeps AI keys strictly server-side, prevents open relay)
import {
  buildSavioSystemPrompt,
  checkRateLimit,
  checkSameOrigin,
  getClientIp,
  sanitizeMessages,
} from "./_security.js";

const GEMINI_FALLBACKS = ["gemini-3.8-flash", "gemini-3.6-flash", "gemini-3.5-flash-lite"];

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!checkSameOrigin(req)) {
    return res.status(403).json({ error: "Forbidden origin" });
  }

  const ip = getClientIp(req);
  const rl = checkRateLimit("ai", ip, 20, 10 * 60 * 1000);
  if (!rl.ok) {
    res.setHeader("Retry-After", String(rl.retryAfter));
    return res.status(429).json({ error: "Too many requests" });
  }

  const geminiKey = (process.env.GEMINI_API_KEY || "").trim();
  const groqKey = (process.env.GROQ_API_KEY || "").trim();
  if (!geminiKey && !groqKey) {
    return res.status(503).json({ error: "AI not configured" });
  }

  const messages = sanitizeMessages(req.body?.messages);
  if (!messages.length) {
    return res.status(400).json({ error: "No valid messages" });
  }

  // Server builds the system prompt; arbitrary client-supplied system prompts are ignored
  const system = buildSavioSystemPrompt({
    catalog: req.body?.catalog,
    lang: req.body?.lang,
  });
  const maxTokens = Math.min(800, Math.max(128, Number(req.body?.maxTokens) || 700));

  if (geminiKey) {
    const model = (process.env.GEMINI_MODEL || GEMINI_FALLBACKS[0]).trim();
    const chain = [...new Set([model, ...GEMINI_FALLBACKS])];
    for (const m of chain) {
      try {
        const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(m)}:generateContent`, {
          method: "POST",
          headers: { "content-type": "application/json", "x-goog-api-key": geminiKey },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: system }] },
            contents: messages.map((msg) => ({ role: msg.role === "user" ? "user" : "model", parts: [{ text: msg.content }] })),
            generationConfig: { maxOutputTokens: Math.max(maxTokens, 1024), temperature: 0.4, responseMimeType: "application/json" },
          }),
          signal: AbortSignal.timeout(20000),
        });
        const data = await r.json().catch(() => ({}));
        if (r.ok) {
          const text = (data?.candidates?.[0]?.content?.parts || []).filter((p) => !p.thought).map((p) => p.text || "").join("");
          if (text) return res.status(200).json({ text });
        }
        if (r.status === 401 || r.status === 403) break;
      } catch {
        // try next fallback model
      }
    }
  }

  if (groqKey) {
    try {
      const model = (process.env.GROQ_MODEL || "llama-3.3-70b-versatile").trim();
      const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
        method: "POST",
        headers: { "content-type": "application/json", authorization: `Bearer ${groqKey}` },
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
      const text = data?.choices?.[0]?.message?.content || "";
      if (r.ok && text) return res.status(200).json({ text });
    } catch {
      // fall through
    }
  }

  return res.status(502).json({ error: "AI service unavailable" });
}
