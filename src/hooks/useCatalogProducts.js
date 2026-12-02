import { useMemo } from "react";
import { useProducts } from "./useProducts.js";
import { normalizeProduct } from "../utils/catalogContract.js";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { localizeProduct } from "../utils/productI18n.js";
import { loadCatalogOverrides } from "../services/catalogStorage.js";

export function useCatalogProducts() {
  const ctx = useCatalog();
  const { lang } = useLanguage();
  const fetched = useProducts(!ctx.hasProvider);
  const source = ctx.hasProvider ? ctx.products : (loadCatalogOverrides() ?? fetched.products);
  const products = useMemo(
    () => source.map(normalizeProduct).map((p) => localizeProduct(p, lang)),
    [source, lang]
  );
  return {
    products,
    loading: ctx.hasProvider ? ctx.loading : fetched.loading,
    error: ctx.hasProvider ? ctx.error : fetched.error,
  };
}
