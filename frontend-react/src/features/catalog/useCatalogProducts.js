import { useMemo } from "react";
import { useProducts } from "../../hooks/useProducts.js";
import { normalizeProduct } from "./contract.js";
import { useCatalog } from "./CatalogProvider.jsx";

// Единый источник товаров: общий useProducts проекта (или products из CatalogProvider),
// приведённый к формату каталога. Своей базы товаров нет.
export function useCatalogProducts() {
  const { products: injected } = useCatalog();
  const fetched = useProducts();
  const source = injected ?? fetched.products;
  const products = useMemo(() => source.map(normalizeProduct), [source]);
  return {
    products,
    loading: injected ? false : fetched.loading,
    error: injected ? null : fetched.error,
  };
}
