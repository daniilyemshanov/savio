import { normalizeText, tokenize } from "./textUtils.js";

export const SORT_OPTIONS = [
  { value: "popular", label: "Популярные" },
  { value: "price-asc", label: "Сначала дешёвые" },
  { value: "price-desc", label: "Сначала дорогие" },
  { value: "rating", label: "По рейтингу" },
];

export const DEFAULT_FILTERS = {
  query: "",
  category: "all",
  minPrice: "",
  maxPrice: "",
  inStockOnly: false,
  onSale: false,
  sort: "popular",
};

export function getCategories(products) {
  const map = new Map();
  for (const p of products) map.set(p.category, (map.get(p.category) || 0) + 1);
  return [...map.entries()].map(([name, count]) => ({ name, count }));
}

// Поиск по названию, описанию и категории: все слова запроса должны встретиться
export function matchesQuery(product, query) {
  const tokens = tokenize(query);
  if (!tokens.length) return true;
  const hay = normalizeText(`${product.title} ${product.description} ${product.category}`);
  return tokens.every((t) => hay.includes(t));
}

export function filterProducts(products, f) {
  const min = f.minPrice === "" ? null : Number(f.minPrice);
  const max = f.maxPrice === "" ? null : Number(f.maxPrice);
  return products.filter((p) => {
    if (f.category !== "all" && p.category !== f.category) return false;
    if (f.inStockOnly && !p.inStock) return false;
    if (f.onSale && !p.oldPrice) return false;
    if (min != null && Number.isFinite(min) && p.price < min) return false;
    if (max != null && Number.isFinite(max) && p.price > max) return false;
    return matchesQuery(p, f.query);
  });
}

export function sortProducts(list, sort) {
  const arr = [...list];
  switch (sort) {
    case "price-asc":
      return arr.sort((a, b) => a.price - b.price);
    case "price-desc":
      return arr.sort((a, b) => b.price - a.price);
    case "rating":
      return arr.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || b.popularityScore - a.popularityScore);
    default:
      return arr.sort((a, b) => b.popularityScore - a.popularityScore || (b.rating ?? 0) - (a.rating ?? 0));
  }
}
