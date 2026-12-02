import { askAssistant } from "./assistantEngine.js";

const PROXY_URL = "/api/ai";

let aiStatus = null;
let statusPromise = null;
function loadStatus() {
  if (!statusPromise) {
    statusPromise = fetch("/api/status")
      .then((r) => (r.ok ? r.json() : {}))
      .catch(() => ({}))
      .then((d) => {
        aiStatus = { ai: Boolean(d.ai), provider: d.provider || null, model: d.model || "" };
        return aiStatus;
      });
  }
  return statusPromise;
}

export const hasAiKey = () => aiStatus?.ai === true;
export function aiProviderLabel() {
  if (aiStatus?.provider === "gemini") return "SAVIO AI";
  if (aiStatus?.provider === "groq") return "SAVIO AI";
  return "SAVIO AI";
}
loadStatus();

async function aiAvailable() {
  return Boolean((await loadStatus()).ai);
}

function buildCompactCatalog(products) {
  return products.map((p) => ({
    id: String(p.id),
    title: p.title,
    category: p.category,
    price: p.price,
    discount: p.discount,
    rating: p.rating,
    inStock: p.inStock,
    specs: (p.specs || []).slice(0, 4).reduce((acc, s) => {
      acc[s.label] = s.value;
      return acc;
    }, {}),
  }));
}

function resolveProducts(ids, products) {
  if (!Array.isArray(ids) || !ids.length) return [];
  const byId = new Map();
  for (const p of products) {
    byId.set(String(p.id), p);
    byId.set(`product-${p.id}`, p);
  }
  const seen = new Set();
  const out = [];
  for (const raw of ids) {
    const key = String(raw).trim();
    const found = byId.get(key) || byId.get(key.replace(/^product-/i, ""));
    if (found && !seen.has(String(found.id))) {
      seen.add(String(found.id));
      out.push(found);
    }
  }
  return out;
}

function parseJsonPayload(text) {
  if (!text) return null;
  const cleaned = text
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "");
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(cleaned.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

function buildMessages(history, query) {
  const prior = history
    .filter((m) => m.id !== "welcome" && (m.role === "user" || m.role === "bot" || m.role === "assistant"))
    .map((m) => ({ role: m.role === "user" ? "user" : "assistant", content: String(m.text || m.content || "").trim() }))
    .filter((m) => m.content);

  const last = prior[prior.length - 1];
  if (last && last.role === "user" && last.content === query.trim()) prior.pop();

  const merged = [];
  for (const m of [...prior.slice(-5), { role: "user", content: query }]) {
    const tail = merged[merged.length - 1];
    if (tail && tail.role === m.role) tail.content += `\n${m.content}`;
    else merged.push({ ...m });
  }
  while (merged.length > 1 && merged[0].role !== "user") merged.shift();
  return merged.slice(-6);
}

function getLastDiscussedProducts(history, products) {
  const byId = new Map(products.map((p) => [String(p.id), p]));
  for (let i = history.length - 1; i >= 0; i--) {
    const msg = history[i];
    if (msg.role === "bot" && Array.isArray(msg.results) && msg.results.length > 0) {
      return msg.results.map((r) => byId.get(String(r.id)) || r).filter(Boolean);
    }
  }
  return [];
}

function handleConversationalFallback(query, history, products, formatPrice, lang) {
  const q = query.trim().toLowerCase();

  // 1. Greetings
  if (/^(привет|здравствуй|здравствуйте|хай|салам|salom|assalomu|hello|hi|hey)\b/i.test(q) && q.split(/\s+/).length <= 3) {
    const replies = {
      ru: "Привет! С радостью помогу выбрать товар в SAVIO. Расскажите, что ищете, какой бюджет или для какого случая — можем обсудить варианты и сравнить характеристики.",
      uz: "Salom! SAVIO da mahsulot tanlashda mamnuniyat bilan yordam beraman. Nima qidiryapsiz, byudjetingiz qancha — variantlarni muhokama qilib, xususiyatlarini solishtiramiz.",
      en: "Hello! I'd be happy to help you pick something on SAVIO. Tell me what you're looking for or your budget — we can discuss options and compare specs.",
    };
    return { reply: replies[lang] || replies.ru, results: [], compareProducts: [], suggestions: [], source: "local" };
  }

  // 2. Follow-up discussion about previously shown products
  const prev = getLastDiscussedProducts(history, products);
  const isFollowUp =
    prev.length > 0 &&
    /(подробн|почему|какой лучше|что лучше|сравни|дешевл|дорож|подарок|плюсы|минусы|расскажи|стоит ли|совет|batafsil|qaysi biri|nega|solishtir|taqqosla|arzon|qimmat|sovg|maslahat|detail|why|which one|better|compare|cheaper|worth|recommend)/i.test(q);

  if (isFollowUp) {
    const sortedRating = [...prev].sort((a, b) => (b.rating || 0) - (a.rating || 0));
    const sortedPrice = [...prev].sort((a, b) => a.price - b.price);
    const topRated = sortedRating[0];
    const cheapest = sortedPrice[0];
    const wantsCompare = /(сравни|compare|taqqosla|solishtir|какой лучше|qaysi biri|which one|плюсы|минусы)/i.test(q);

    if (prev.length >= 2 && wantsCompare) {
      const replies = {
        ru: `Из обсуждаемых вариантов:\n• По рейтингу лидирует «${topRated.title}» (${topRated.rating ?? "—"}★, ${formatPrice(topRated.price)}).\n• Самый доступный — «${cheapest.title}» (${formatPrice(cheapest.price)}).\nМогу открыть наглядную таблицу сравнения ниже!`,
        uz: `Muhokama qilinayotgan variantlardan:\n• Reyting bo'yicha «${topRated.title}» yetakchi (${topRated.rating ?? "—"}★, ${formatPrice(topRated.price)}).\n• Eng hamyonbopi — «${cheapest.title}» (${formatPrice(cheapest.price)}).\nQuyida taqqoslash jadvalini ochishingiz mumkin!`,
        en: `From the options we're discussing:\n• Highest rated: “${topRated.title}” (${topRated.rating ?? "—"}★, ${formatPrice(topRated.price)}).\n• Most affordable: “${cheapest.title}” (${formatPrice(cheapest.price)}).\nYou can open the side-by-side comparison below!`,
      };
      return {
        reply: replies[lang] || replies.ru,
        results: prev.slice(0, 4),
        compareProducts: prev.slice(0, 4),
        suggestions: [],
        source: "local",
      };
    }

    const focus = /(дешев|cheaper|arzon)/i.test(q) ? cheapest : topRated;
    const specsLine = (focus.specs || []).slice(0, 3).map((s) => `${s.label}: ${s.value}`).join(", ");
    const replies = {
      ru: `Я бы обратил внимание на «${focus.title}» (${formatPrice(focus.price)}, рейтинг ${focus.rating ?? "—"}★). ${focus.description ? focus.description.slice(0, 140) + "…" : ""} ${specsLine ? `\nКлючевое: ${specsLine}.` : ""}`,
      uz: `Men «${focus.title}» ni tavsiya qilaman (${formatPrice(focus.price)}, reyting ${focus.rating ?? "—"}★). ${focus.description ? focus.description.slice(0, 140) + "…" : ""} ${specsLine ? `\nAsosiy: ${specsLine}.` : ""}`,
      en: `I'd recommend looking closely at “${focus.title}” (${formatPrice(focus.price)}, rated ${focus.rating ?? "—"}★). ${focus.description ? focus.description.slice(0, 140) + "…" : ""} ${specsLine ? `\nKey specs: ${specsLine}.` : ""}`,
    };
    return {
      reply: replies[lang] || replies.ru,
      results: [focus],
      compareProducts: [],
      suggestions: [],
      source: "local",
    };
  }

  return null;
}

export async function askSavioAI({ query, history = [], products = [], formatPrice, lang = "ru" }) {
  const useAi = await aiAvailable();
  let aiError = "";

  const langPrompt =
    lang === "uz"
      ? "Отвечай на узбекском языке (ТОЛЬКО латиница, O'zbekcha)."
      : lang === "en"
        ? "Reply in English."
        : "Отвечай на русском языке.";

  if (useAi && products.length > 0) {
    try {
      const compactCatalog = JSON.stringify(buildCompactCatalog(products));
      const systemPrompt =
        `Ты — дружелюбный консультант маркетплейса SAVIO. ${langPrompt} Цены в сумах (1 USD ≈ 12600).\n` +
        `Веди живой диалог с пользователем: обсуждай товары, объясняй плюсы и минусы, отвечай на уточняющие вопросы по истории переписки.\n` +
        `Каталог товаров (JSON):\n${compactCatalog}\n\n` +
        `Возвращай ответ СТРОГО в валидном JSON-формате без markdown-разметки:\n` +
        `{"reply":"текст ответа","recommendedIds":["1"],"compareIds":[]}\n` +
        `Правила:\n` +
        `- В recommendedIds указывай id подходящих товаров (до 4 штук), или [] если это чисто разговорный ответ.\n` +
        `- Если пользователь просит сравнить товары — сделай краткий аналитический вывод в reply и укажи 2–4 id в compareIds и recommendedIds.\n` +
        `- reply — до 420 символов; используй только id из каталога.\n` +
        `- Товары с inStock:false закончились: не рекомендуй их, предложи альтернативу.`;

      const messages = buildMessages(history, query);

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 25000);
      let response;
      try {
        response = await fetch(PROXY_URL, {
          method: "POST",
          signal: controller.signal,
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ system: systemPrompt, messages, maxTokens: 750 }),
        });
      } finally {
        clearTimeout(timeout);
      }

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(`AI ${response.status}${data?.error ? `: ${data.error}` : ""}`);
      }

      const parsed = parseJsonPayload(data?.text || "");
      if (parsed && typeof parsed.reply === "string") {
        const results = resolveProducts(parsed.recommendedIds, products);
        const compareProducts = resolveProducts(parsed.compareIds, products);
        return {
          reply: parsed.reply,
          results: results.length ? results : compareProducts,
          compareProducts,
          suggestions: [],
          source: "ai",
        };
      }
    } catch (e) {
      aiError = e?.name === "AbortError" ? "timeout" : String(e?.message || e);
    }
  }

  // Conversational local fallback
  const conv = handleConversationalFallback(query, history, products, formatPrice, lang);
  if (conv) return { ...conv, aiError: useAi ? aiError : "" };

  // Local search engine fallback
  const local = askAssistant(query, products, { formatPrice, limit: 4 });
  const compareProducts = resolveProducts(local.compareIds, products);
  let reply = local.reply;
  if (lang === "uz") {
    reply = local.results.length
      ? `Sizning so'rovingiz bo'yicha ${local.results.length} ta mos variant topdim. Keling, ularni muhokama qilamiz yoki taqqoslaymiz:`
      : "Afsuski, aniq mos mahsulot topilmadi. Boshqa so'z yoki byudjet bilan urinib ko'ring:";
  } else if (lang === "en") {
    reply = local.results.length
      ? `Found ${local.results.length} matching options for your request. Feel free to ask details or compare them:`
      : "No exact matches found. Try another keyword or budget:";
  }

  return {
    reply,
    results: local.results,
    compareProducts,
    suggestions: local.suggestions || [],
    source: "local",
    aiError: useAi ? aiError || "fallback" : "",
  };
}
