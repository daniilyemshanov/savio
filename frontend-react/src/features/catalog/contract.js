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
  cart: "/cart",
  product: (id) => `/product/${id}`,
};

export const PLACEHOLDER_IMAGE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="#161618"/><path d="M200 120l70 40v80l-70 40-70-40v-80z" fill="none" stroke="#D9A64E" stroke-width="6" stroke-linejoin="round"/></svg>`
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
  if (!src) return PLACEHOLDER_IMAGE;
  return /^(https?:|data:|\/)/.test(src) ? src : `/${src}`;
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

  return {
    id: raw.id,
    title: String(raw.title ?? raw.name ?? "Без названия"),
    price,
    oldPrice,
    discount: oldPrice ? Math.round((1 - price / oldPrice) * 100) : 0,
    category: raw.category || "Другое",
    image: normalizeImage(raw.image),
    description: String(raw.description ?? ""),
    rating,
    reviews: reviews == null ? null : num(reviews),
    popularityScore,
    seller: sellerInfo.name,
    sellerInfo,
    specs: normalizeSpecs(raw.specs ?? raw.characteristics ?? raw.attributes),
    inStock: raw.inStock !== false,
  };
}
