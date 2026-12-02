// ===== Контракт каталога SAVIO =====
// Единственное место, где описан формат товара и настройки каталога.
// Team Lead: если формат товара поменяется — правится только normalizeProduct().

export const CATALOG_SETTINGS = {
  // В какой валюте хранятся цены в products.json ("UZS" — сумы, "USD" — доллары).
  currency: "UZS",
  // Курс для AI-помощника: запрос «до 300 долларов» переводится в валюту каталога.
  // Демонстрационное значение — поменяйте на актуальное.
  usdRate: 12600,
  defaultSeller: "SAVIO Store",
};

// Маршруты по умолчанию. Переопределяются через <CatalogProvider routes={...}>.
export const DEFAULT_ROUTES = {
  catalog: "/catalog",
  favorites: "/favorites",
  compare: "/compare",
  cart: "/cart",
  product: (id) => `/product/${id}`,
};

export const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A1A1F"/><stop offset="1" stop-color="#0A0A0B"/></linearGradient></defs><rect width="400" height="400" fill="url(#bg)"/><path d="M200 110l68 39v78l-68 39-68-39v-78z" fill="none" stroke="#D9A64E" stroke-width="4" stroke-linejoin="round"/><path d="M200 138l44 25v51l-44 25-44-25v-51z" fill="none" stroke="#D9A64E" stroke-opacity="0.45" stroke-width="2.5" stroke-linejoin="round"/><text x="200" y="315" text-anchor="middle" font-family="Inter, Arial, sans-serif" font-size="18" font-weight="700" letter-spacing="8" fill="#D9A64E" opacity="0.85">SAVIO</text></svg>`
  );

const num = (v, fallback = 0) => {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

// specs может прийти объектом {"Цвет": "Чёрный"} или массивом [{label, value}]
function normalizeSpecs(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw
      .map((s) => ({ label: String(s.label ?? s.name ?? ""), value: String(s.value ?? "") }))
      .filter((s) => s.label && s.value);
  }
  if (typeof raw === "object") {
    return Object.entries(raw).map(([label, value]) => ({ label, value: String(value) }));
  }
  return [];
}

function normalizeImage(src) {
  if (typeof src !== "string") return PLACEHOLDER_IMAGE;
  const trimmed = src.trim();
  if (!trimmed || trimmed === "null" || trimmed === "undefined" || trimmed.includes("placeholder.com")) {
    return PLACEHOLDER_IMAGE;
  }
  return /^(https?:|data:|\/)/.test(trimmed) ? trimmed : `/${trimmed}`;
}

/**
 * Приводит товар из products.json / API к единому формату каталога.
 * Формат результата:
 * { id, title, price, oldPrice|null, discount, category, image, description,
 *   rating|null, reviews|null, popularityScore, seller (строка), sellerInfo{name,rating,city,since},
 *   specs[{label,value}], inStock }
 */
export function normalizeProduct(raw) {
  const price = num(raw.price);
  const oldPrice = raw.oldPrice && num(raw.oldPrice) > price ? num(raw.oldPrice) : null;
  const rating = raw.rating == null ? null : num(raw.rating, null);
  const reviews = raw.reviews ?? raw.reviewsCount ?? null;

  const sellerRaw = raw.seller && typeof raw.seller === "object" ? raw.seller : { name: raw.seller };
  const sellerInfo = {
    name: String(sellerRaw.name || CATALOG_SETTINGS.defaultSeller),
    rating: sellerRaw.rating ?? raw.sellerRating ?? null,
    city: sellerRaw.city ?? raw.sellerCity ?? null,
    since: sellerRaw.since ?? null,
  };

  // Популярность: явное поле (popularity/sold/sales) или оценка по рейтингу и отзывам
  const explicit = raw.popularity ?? raw.sold ?? raw.sales;
  const popularityScore =
    explicit != null
      ? num(explicit)
      : (rating ?? 0) * Math.log10(10 + num(reviews, 0)) * 10;

  const image = normalizeImage(raw.image);
  const images = Array.isArray(raw.images) && raw.images.length
    ? raw.images.map(normalizeImage).filter((src) => src !== PLACEHOLDER_IMAGE)
    : [image];
  // Нет реального фото (заглушка) — считаем, что товара нет в наличии
  const hasPhoto = image !== PLACEHOLDER_IMAGE || images.some((src) => src !== PLACEHOLDER_IMAGE);

  return {
    id: raw.id,
    title: String(raw.title ?? raw.name ?? "Без названия"),
    price,
    oldPrice,
    discount: oldPrice ? Math.round((1 - price / oldPrice) * 100) : 0,
    category: raw.category || "Другое",
    image,
    images,
    description: String(raw.description ?? ""),
    rating,
    reviews: reviews == null ? null : num(reviews),
    popularityScore,
    seller: sellerInfo.name,
    sellerInfo,
    specs: normalizeSpecs(raw.specs ?? raw.characteristics ?? raw.attributes),
    inStock: raw.inStock !== false && hasPhoto,
  };
}
