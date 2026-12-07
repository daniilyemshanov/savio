// Публичный API модуля каталога. Импортируйте только отсюда:
//   import { CatalogPage, ProductPage, FavoritesPage, SavioAssistant, ProductCard } from "./features/catalog";
export { default as CatalogPage } from "./pages/CatalogPage.jsx";
export { default as ProductPage } from "./pages/ProductPage.jsx";
export { default as FavoritesPage } from "./pages/FavoritesPage.jsx";
export { default as SavioAssistant } from "./components/SavioAssistant.jsx";
export { default as ProductCard } from "./components/ProductCard.jsx";
export { default as ProductGrid } from "./components/ProductGrid.jsx";
export { default as FavoriteButton } from "./components/FavoriteButton.jsx";
export { default as CompareButton } from "./components/CompareButton.jsx";
export { default as AddToCartButton } from "./components/AddToCartButton.jsx";
export { default as StarRating } from "./components/StarRating.jsx";
export { CatalogProvider, useCatalog } from "./CatalogProvider.jsx";
export { useCatalogProducts } from "./useCatalogProducts.js";
export { normalizeProduct, CATALOG_SETTINGS, DEFAULT_ROUTES, PLACEHOLDER_IMAGE } from "./contract.js";
export { askAssistant } from "./assistant.js";
