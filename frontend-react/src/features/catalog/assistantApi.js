import { askAssistant } from "./assistant.js";

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-haiku-5-5";

export function hasAnthropicKey() {
  return Boolean(import.meta.env?.VITE_ANTHROPIC_API_KEY?.trim());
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

export async function askSavioAI({ query, history = [], products = [], formatPrice }) {
  const apiKey = import.meta.env?.VITE_ANTHROPIC_API_KEY?.trim();

  if (apiKey && products.length > 0) {
    try {
      const compactCatalog = JSON.stringify(buildCompactCatalog(products));
      const systemPrompt =
        `Ты — интеллектуальный консультант маркетплейса SAVIO. Отвечай кратко, дружелюбно и по делу на русском языке (цены в сумах, 1 USD ≈ 12600 сум).\n` +
        `Каталог товаров (JSON):\n${compactCatalog}\n\n` +
        `Возвращай ответ СТРОГО в валидном JSON-формате без markdown-разметки:\n` +
        `{"reply":"текст ответа","recommendedIds":["1"],"compareIds":["1","2"]}\n` +
        `Правила:\n` +
        `- В recommendedIds указывай id подходящих товаров (до 4 штук).\n` +
        `- Если пользователь просит сравнить товары — сделай краткий аналитический вывод (плюсы/минусы) в reply и укажи их id в compareIds (2–4 штуки) и в recommendedIds.\n` +
        `- Если сравнение не запрашивалось — верни compareIds: [].`;

      // Отправляем только последние 4 сообщения диалога для экономии токенов
      const recent = history
        .filter((m) => m.role === "user" || m.role === "bot" || m.role === "assistant")
        .slice(-3)
        .map((m) => ({
          role: m.role === "bot" ? "assistant" : m.role,
          content: String(m.text || m.content || ""),
        }));

      const messages = [...recent, { role: "user", content: query }].slice(-4);

      const response = await fetch(ANTHROPIC_URL, {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: MODEL,
          max_tokens: 450,
          system: systemPrompt,
          messages,
        }),
      });

      if (!response.ok) {
        throw new Error(`Anthropic API error ${response.status}`);
      }

      const data = await response.json();
      const rawText = data?.content?.find((c) => c.type === "text")?.text || "";
      const parsed = parseJsonPayload(rawText);

      if (parsed && typeof parsed.reply === "string") {
        const results = resolveProducts(parsed.recommendedIds, products);
        const compareProducts = resolveProducts(parsed.compareIds, products);
        return {
          reply: parsed.reply,
          results: results.length ? results : compareProducts,
          compareProducts,
          suggestions: [],
          source: "haiku",
        };
      }
    } catch {
      // Бесшовный fallback на локальный движок
    }
  }

  // Локальный умный движок подбора
  const local = askAssistant(query, products, { formatPrice, limit: 4 });
  const compareProducts = resolveProducts(local.compareIds, products);
  return {
    reply: local.reply,
    results: local.results,
    compareProducts,
    suggestions: local.suggestions || [],
    source: "local",
  };
}
