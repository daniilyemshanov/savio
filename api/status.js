// Vercel Serverless Function: GET /api/status (never exposes secret keys)
export default function handler(req, res) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  const gemini = Boolean((process.env.GEMINI_API_KEY || "").trim());
  const groq = Boolean((process.env.GROQ_API_KEY || "").trim());
  const telegram = Boolean((process.env.TG_BOT_TOKEN || "").trim() && (process.env.TG_CHAT_ID || "").trim());

  let provider = null;
  if (gemini) provider = "gemini";
  else if (groq) provider = "groq";

  return res.status(200).json({
    ai: gemini || groq,
    provider,
    telegram,
  });
}
