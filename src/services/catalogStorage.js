// Хранилище правок каталога (localStorage). Если ключа нет — каталог берётся из products.json.
export const CATALOG_KEY = "savio:catalog";
// Увеличьте, если меняете products.json так, что старые правки в браузерах нужно сбросить
export const CATALOG_SEED_VERSION = 6;

export function loadCatalogOverrides() {
  try {
    const data = JSON.parse(localStorage.getItem(CATALOG_KEY));
    if (data && data.v === CATALOG_SEED_VERSION && Array.isArray(data.items)) return data.items;
  } catch {
    /* повреждённые данные игнорируем */
  }
  return null;
}

export function saveCatalogOverrides(items) {
  try {
    if (items == null) localStorage.removeItem(CATALOG_KEY);
    else localStorage.setItem(CATALOG_KEY, JSON.stringify({ v: CATALOG_SEED_VERSION, items }));
    return true;
  } catch {
    return false; // квота / приватный режим — изменения живут до перезагрузки
  }
}

const toNum = (v, fallback = null) => {
  if (v === "" || v == null) return fallback;
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
};

// Приводит данные формы к «сырому» формату products.json
export function sanitizeRawProduct(input, id) {
  const specs = Array.isArray(input.specs)
    ? Object.fromEntries(input.specs.filter((s) => s.label && s.value).map((s) => [s.label, s.value]))
    : input.specs && typeof input.specs === "object"
      ? input.specs
      : {};
  const oldPrice = toNum(input.oldPrice);
  const price = Math.max(0, toNum(input.price, 0));
  const rating = toNum(input.rating);
  return {
    id,
    title: String(input.title ?? "").trim() || "Без названия",
    category: String(input.category ?? "").trim() || "Другое",
    price,
    oldPrice: oldPrice && oldPrice > price ? oldPrice : null,
    rating: rating == null ? null : Math.min(5, Math.max(0, rating)),
    reviews: toNum(input.reviews, 0),
    inStock: input.inStock !== false,
    image: String(input.image ?? "").trim(),
    description: String(input.description ?? "").trim(),
    specs,
    seller: String(input.seller ?? "").trim() || "SAVIO Store",
  };
}

export function nextProductId(list) {
  return list.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0) + 1;
}
