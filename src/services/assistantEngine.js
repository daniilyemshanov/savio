// SAVIO AI Assistant — локальный алгоритм подбора товаров (без внешних API).
// Принимает запрос на русском/английском, разбирает цену, ключевые слова и «намерение»,
// затем ранжирует товары локального каталога.
import { CATALOG_SETTINGS } from "../utils/catalogContract.js";
import { normalizeText, tokenize, stem } from "../utils/textUtils.js";

// ---------- Синонимы: слова из одной группы считаются одним понятием ----------
const SYNONYM_GROUPS = [
  ["смартфон", "телефон", "iphone", "айфон", "android", "мобильный", "smartphone", "phone"],
  ["наушники", "гарнитура", "airpods", "earbuds", "headphones", "беспроводные"],
  ["ноутбук", "laptop", "макбук", "macbook", "notebook"],
  ["планшет", "tablet", "ipad", "айпад"],
  ["рюкзак", "backpack", "сумка", "портфель"],
  ["футболка", "майка", "tshirt", "t-shirt", "tee"],
  ["худи", "толстовка", "свитшот", "hoodie", "кофта"],
  ["аккумулятор", "powerbank", "павербанк", "повербанк", "зарядка", "charger"],
  ["бутылка", "термос", "фляга", "bottle", "термокружка"],
  ["кроссовки", "обувь", "ботинки", "кеды", "sneakers", "shoes"],
  ["часы", "watch", "браслет"],
  ["чехол", "case", "кейс"],
  ["кружка", "чашка", "mug", "cup"],
  ["лампа", "светильник", "ночник", "lamp", "light"],
  ["плед", "одеяло", "покрывало", "blanket"],
];

const groupOf = new Map(); // stem -> индекс группы
SYNONYM_GROUPS.forEach((g, i) => g.forEach((w) => groupOf.set(stem(w), i)));

// ---------- Стоп-слова (не считаются ключевыми словами товара) ----------
const STOP = new Set(
  (
    "найди найти найдите покажи показать подбери подобрать мне хочу нужен нужна нужно нужны купить куплю " +
    "посоветуй порекомендуй пожалуйста привет что какой какая какие какое есть для или любой до от не " +
    "дороже дешевле цена цене цены стоимостью стоимость бюджет бюджетом около примерно под за на с со в и по у " +
    "мой моя еще можно подходящий хороший хорошие хороший недорогой недорогие недорого дешевый дешевые дешево " +
    "лучший лучшие лучшая популярный популярные популярное рейтинг рейтингом скидка скидкой скидки скидку " +
    "акция акции товар товары вещь что-нибудь что-то мне-нужен нибудь тоже ли бы же это эти этот " +
    "подарок подарка подарки подарить взять брать топ сравни сравнить сравнение против лучше или " +
    "долларов доллара доллар долл usd uzs сум сумов сумы тыс тысяч тысячи млн миллион миллиона " +
    "find show me i want need buy under below cheap best popular please a an the for with up to"
  ).split(/\s+/)
);

// ---------- Разбор цены ----------
const NUM = String.raw`(\d{1,3}(?:[ \u00a0]\d{3})+|\d+(?:[.,]\d+)?)`;
const MULT = String.raw`(тыс[\p{L}]*\.?|тр|млн[\p{L}]*|(?:k|к|m)(?![\p{L}]))`;
const CUR = String.raw`(\$|usd|долл[\p{L}]*|доллар[\p{L}]*|uzs|сум(?:ов|ы|а|ах|ам)?(?![\p{L}])|сўм|so'?m)`;
const MONEY_RE = new RegExp(String.raw`(\$)?\s*${NUM}\s*${MULT}?\s*${CUR}?`, "giu");

const MAX_CTX = /(до|дешевле|не\s+дороже|меньше|максимум|макс|под|бюджет|в\s+пределах|up\s+to|under|below|<=?)\s*$/u;
const MIN_CTX = /(от|дороже|больше|более|минимум|мин|above|over|from|>=?)\s*$/u;

function toNumber(str) {
  return parseFloat(str.replace(/[ \u00a0]/g, "").replace(",", "."));
}

function multiplier(m) {
  if (!m) return 1;
  const s = m.toLowerCase();
  if (s.startsWith("тыс") || s === "тр" || s === "k" || s === "к") return 1e3;
  return 1e6;
}

function currencyOf(pre, cur) {
  if (pre === "$") return "usd";
  if (!cur) return null;
  const c = cur.toLowerCase();
  if (c === "$" || c.startsWith("usd") || c.startsWith("долл")) return "usd";
  return "local";
}

export function parsePriceFromText(text, settings = CATALOG_SETTINGS) {
  const t = normalizeText(text);
  const tokens = [];
  for (const m of t.matchAll(MONEY_RE)) {
    if (!m[2]) continue;
    const start = m.index;
    tokens.push({
      start,
      end: start + m[0].length,
      mult: multiplier(m[3]),
      hasMult: Boolean(m[3]),
      value: toNumber(m[2]) * multiplier(m[3]),
      cur: currencyOf(m[1], m[4]),
      raw: m[0].trim(),
    });
  }

  let min = null;
  let max = null;
  let prevEnd = 0;
  let prev = null;
  const used = [];
  const rawInputs = [];

  tokens.forEach((tok) => {
    const ctx = t.slice(Math.max(prevEnd, tok.start - 20), tok.start);
    const between = prev ? t.slice(prev.end, tok.start) : "";
    let role = null;
    if (prev && /^\s*(?:[-–—]|до|to)\s*$/u.test(between) && prev.role === "min") role = "max";
    else if (prev && /^\s*[-–—]\s*$/u.test(between) && prev.role === "skip") {
      used.push(prev);
      prev.role = "min";
      role = "max";
    } else if (MAX_CTX.test(ctx)) role = "max";
    else if (MIN_CTX.test(ctx)) role = "min";
    else if (tok.cur) role = "max"; // «смартфон 300 долларов» → около/до 300
    else role = "skip"; // голое число без валюты — скорее модель, чем цена
    tok.role = role;
    // «от 100 до 200 тысяч»: множитель, указанный у одного числа диапазона, относится к обоим
    if (prev && role === "max" && prev.role === "min") {
      if (tok.hasMult && !prev.hasMult) prev.value *= tok.mult;
      else if (prev.hasMult && !tok.hasMult) tok.value *= prev.mult;
    }
    if (role !== "skip") {
      used.push(tok);
      rawInputs.push(tok);
    }
    prev = tok;
    prevEnd = tok.end;
  });

  // Валюта диапазона: если указана у одного из значений — применяем к обоим
  const sharedCur = used.find((u) => u.cur)?.cur ?? null;
  let assumedUsd = false;

  const convert = (tok) => {
    let cur = tok.cur ?? sharedCur;
    if (cur == null && settings.currency === "UZS" && tok.value < 10000) {
      cur = "usd"; // «до 300» без валюты в каталоге в сумах — разумно читать как доллары
      assumedUsd = true;
    }
    if (cur === "usd" && settings.currency === "UZS") return Math.round(tok.value * settings.usdRate);
    return Math.round(tok.value);
  };

  used.forEach((tok) => {
    const v = convert(tok);
    if (tok.role === "max") max = max == null ? v : Math.min(max, v);
    if (tok.role === "min") min = min == null ? v : Math.max(min, v);
  });

  const usdMentioned = used.some((u) => (u.cur ?? sharedCur) === "usd") || assumedUsd;
  return { min, max, usdMentioned, assumedUsd, spans: tokens.map((x) => [x.start, x.end]), t };
}

// ---------- Основная функция ----------
function fieldHit(groupIdx, stemKey, tokens) {
  return tokens.some((tok) => {
    const s = stem(tok);
    return s === stemKey || (groupIdx != null && groupOf.get(s) === groupIdx);
  });
}

function intentOf(t) {
  return {
    cheap: /(недорог|дешев|бюджетн|подешевле|cheap)/u.test(t),
    best: /(лучш|популярн|топ|рейтинг|best|popular)/u.test(t),
    sale: /(скидк|акци|sale|discount)/u.test(t),
    compare: /(сравни|сравнен|против|отличи|\bvs\b)/u.test(t),
  };
}

function buildCompareReply(items, fmt) {
  if (items.length < 2) return null;
  const [a, b] = items;
  const cheaper = a.price <= b.price ? a : b;
  const betterRated = (a.rating ?? 0) >= (b.rating ?? 0) ? a : b;
  const lines = [
    `Сравнил «${a.title}» и «${b.title}»:`,
    `• «${a.title}»: ${fmt(a.price)}, рейтинг ${a.rating ?? "—"}★${a.discount ? `, скидка −${a.discount}%` : ""}.`,
    `• «${b.title}»: ${fmt(b.price)}, рейтинг ${b.rating ?? "—"}★${b.discount ? `, скидка −${b.discount}%` : ""}.`,
    `Вывод: по цене выгоднее «${cheaper.title}» (${fmt(cheaper.price)}), а по оценкам покупателей лидирует «${betterRated.title}» (${betterRated.rating ?? "—"}★).`,
  ];
  return lines.join("\n");
}

export function askAssistant(query, products, options = {}) {
  const settings = options.settings || CATALOG_SETTINGS;
  const fmt = options.formatPrice || ((v) => `${Math.round(v)}`);
  const limit = options.limit ?? 6;

  const price = parsePriceFromText(query, settings);
  const t = price.t;
  const intent = intentOf(t);

  // Убираем из текста цену, затем собираем ключевые слова
  let cleaned = t;
  [...price.spans].reverse().forEach(([s, e]) => {
    cleaned = cleaned.slice(0, s) + " " + cleaned.slice(e);
  });
  const keywords = [];
  for (const w of tokenize(cleaned)) {
    if (STOP.has(w) || /^\d+$/.test(w) || w.length < 3) continue;
    const key = stem(w);
    if (!keywords.some((k) => k.key === key)) keywords.push({ word: w, key, group: groupOf.get(key) ?? null });
  }

  const interpretation = {
    keywords: keywords.map((k) => k.word),
    minPrice: price.min,
    maxPrice: price.max,
    usdMentioned: price.usdMentioned,
    assumedUsd: price.assumedUsd,
    cheap: intent.cheap,
    best: intent.best,
    onlySale: intent.sale,
  };

  // Запрос ни о чём («привет», пустая строка) — подсказываем, как спрашивать
  if (!keywords.length && price.min == null && price.max == null && !intent.sale && !intent.best && !intent.cheap && !intent.compare) {
    return {
      reply: "Опишите, что ищете: например, «рюкзак до 300 000 сум» или «лучшие наушники со скидкой».",
      results: [],
      compareIds: [],
      total: 0,
      interpretation,
      suggestions: ASSISTANT_EXAMPLES,
    };
  }

  // 1. Фильтр по цене / скидке / наличию
  let pool = products.filter((p) => {
    if (price.min != null && p.price < price.min) return false;
    if (price.max != null && p.price > price.max) return false;
    if (intent.sale && !p.oldPrice) return false;
    return true;
  });
  const priceOnlyPool = pool;

  // Особый режим ИИ-сравнения: «Сравни наушники и аккумулятор»
  if (intent.compare) {
    const comparePicked = [];
    for (const k of keywords) {
      let bestItem = null;
      let bestScore = 0;
      for (const p of pool) {
        if (comparePicked.some((x) => x.id === p.id)) continue;
        const tTitle = tokenize(p.title);
        const tCat = tokenize(p.category);
        const tSpecs = tokenize(p.specs.map((s) => `${s.label} ${s.value}`).join(" "));
        const s =
          (fieldHit(k.group, k.key, tTitle) ? 4 : 0) +
          (fieldHit(k.group, k.key, tCat) ? 2 : 0) +
          (fieldHit(k.group, k.key, tSpecs) ? 1 : 0);
        if (s > bestScore) {
          bestScore = s;
          bestItem = p;
        }
      }
      if (bestItem) comparePicked.push(bestItem);
    }
    if (comparePicked.length < 2 && pool.length >= 2) {
      const topByPop = [...pool].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
      for (const p of topByPop) {
        if (!comparePicked.some((x) => x.id === p.id)) comparePicked.push(p);
        if (comparePicked.length >= 2) break;
      }
    }
    if (comparePicked.length >= 2) {
      const pair = comparePicked.slice(0, 2);
      return {
        reply: buildCompareReply(pair, fmt),
        results: pair,
        compareIds: pair.map((p) => p.id),
        total: pair.length,
        interpretation,
        suggestions: [],
      };
    }
  }

  // 2. Релевантность по ключевым словам
  let scored = pool.map((p) => ({ p, score: 0, matched: 0 }));
  if (keywords.length) {
    scored = pool.map((p) => {
      const tTitle = tokenize(p.title);
      const tCat = tokenize(p.category);
      const tDesc = tokenize(p.description);
      const tSpecs = tokenize(p.specs.map((s) => `${s.label} ${s.value}`).join(" "));
      let score = 0;
      let matched = 0;
      for (const k of keywords) {
        const s =
          (fieldHit(k.group, k.key, tTitle) ? 3 : 0) +
          (fieldHit(k.group, k.key, tCat) ? 2 : 0) +
          (fieldHit(k.group, k.key, tSpecs) ? 1 : 0) +
          (fieldHit(k.group, k.key, tDesc) ? 1 : 0);
        if (s > 0) matched += 1;
        score += s;
      }
      return { p, score, matched };
    });
    scored = scored.filter((x) => x.matched > 0);
  }

  // 3. Предпочитаем товары в наличии (если они есть)
  if (scored.some((x) => x.p.inStock)) scored = scored.filter((x) => x.p.inStock);

  // 4. Сортировка
  scored.sort((a, b) => {
    if (intent.cheap) return a.p.price - b.p.price || b.score - a.score;
    return (
      b.matched - a.matched ||
      b.score - a.score ||
      (b.p.rating ?? 0) - (a.p.rating ?? 0) ||
      a.p.price - b.p.price
    );
  });

  const results = scored.slice(0, limit).map((x) => x.p);
  const total = scored.length;

  // 5. Человеческий ответ
  const parts = [];
  if (keywords.length) parts.push(`«${keywords.map((k) => k.word).join(" ")}»`);
  if (price.min != null && price.max != null) parts.push(`${fmt(price.min)} – ${fmt(price.max)}`);
  else if (price.max != null) parts.push(`до ${fmt(price.max)}`);
  else if (price.min != null) parts.push(`от ${fmt(price.min)}`);
  if (intent.sale) parts.push("со скидкой");
  const what = parts.join(", ");

  let reply;
  const notes = [];
  if (price.assumedUsd) notes.push(`Цену без валюты я прочитал как доллары (курс ${settings.usdRate} сум).`);
  else if (price.usdMentioned && settings.currency === "UZS") notes.push(`Пересчитал доллары по курсу ${settings.usdRate} сум.`);

  if (total > 0) {
    const order = intent.cheap ? "Сначала самые доступные." : keywords.length ? "Самые подходящие — выше." : "Лучшие по рейтингу — выше.";
    reply = `Нашёл ${total} ${plural(total, "товар", "товара", "товаров")}${what ? " по запросу " + what : ""}. ${order}`;
  } else if (!what && !intent.best) {
    reply = "Опишите, что ищете: например, «рюкзак до 300 000 сум» или «лучшие наушники со скидкой».";
  } else {
    reply = `По запросу ${what || "без уточнений"} ничего не нашлось.`;
  }

  let suggestions = [];
  if (total === 0) {
    const cats = [...new Set(products.map((p) => p.category))].slice(0, 4);
    suggestions = cats.map((c) => `Показать ${c}`);
    // Мягкий запасной вариант: ничего не нашли по словам — покажем подходящее по цене
    if (keywords.length && priceOnlyPool.length) {
      const fallback = [...priceOnlyPool].filter((p) => p.inStock).sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0)).slice(0, 3);
      if (fallback.length) {
        reply += " Вот что подходит по цене.";
        return { reply: [reply, ...notes].join(" "), results: fallback, total: 0, interpretation, suggestions };
      }
    }
    if (price.max != null || price.min != null) reply += " Попробуйте расширить бюджет.";
  }

  return { reply: [reply, ...notes].join(" "), results, compareIds: [], total, interpretation, suggestions };
}

function plural(n, one, few, many) {
  const m10 = n % 10;
  const m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return few;
  return many;
}

export const ASSISTANT_EXAMPLES = [
  "Подарок до 300 000 сум",
  "Что взять со скидкой?",
  "Топ по рейтингу",
  "Сравни наушники и аккумулятор",
];
