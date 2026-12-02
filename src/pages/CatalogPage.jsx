import { useMemo, useState } from "react";
import { useCatalogProducts } from "../hooks/useCatalogProducts.js";
import { DEFAULT_FILTERS, filterProducts, getCategories, sortProducts } from "../utils/catalogFilters.js";
import CatalogToolbar from "../components/CatalogToolbar.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import Reveal from "../components/Reveal.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

import styles from "./CatalogPage.module.css";
import { cx } from "../utils/cx.js";
// Начальные значения можно передать ссылкой: /catalog?q=рюкзак&category=Одежда
function initialFilters() {
  if (typeof window === "undefined") return DEFAULT_FILTERS;
  const sp = new URLSearchParams(window.location.search);
  return {
    ...DEFAULT_FILTERS,
    query: sp.get("q") || "",
    category: sp.get("category") || "all",
  };
}

export default function CatalogPage({ title }) {
  const { products, loading, error } = useCatalogProducts();
  const { t } = useLanguage();
  const [filters, setFilters] = useState(initialFilters);

  const categories = useMemo(() => getCategories(products), [products]);
  const visible = useMemo(() => sortProducts(filterProducts(products, filters), filters.sort), [products, filters]);

  return (
    <section className={cx(styles, "text-white")}>
      <Reveal y={24}>
        <header className={cx(styles, "mb-6")}>
          <h1 className={cx(styles, "font-display text-3xl font-bold tracking-tight")}>{title || t.catalog.title}</h1>
          <p className={cx(styles, "mt-1 text-sm text-zinc-400")}>{t.catalog.subtitle}</p>
        </header>

        <CatalogToolbar
          filters={filters}
          setFilters={setFilters}
          categories={categories}
          total={products.length}
          shown={visible.length}
          onReset={() => setFilters(DEFAULT_FILTERS)}
        />
      </Reveal>

      <div className={cx(styles, "mt-6")}>
        {error && <p role="alert" className={cx(styles, "rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-300")}>{error}</p>}
        {!error && !loading && visible.length === 0 && (
          <div className={cx(styles, "rounded-2xl border border-dashed border-white/15 p-10 text-center")}>
            <p className={cx(styles, "text-lg font-medium")}>{t.catalog.emptyTitle}</p>
            <p className={cx(styles, "mt-1 text-sm text-zinc-400")}>{t.catalog.emptyDesc}</p>
            <button type="button" onClick={() => setFilters(DEFAULT_FILTERS)} className={cx(styles, "mt-4 rounded-full btn-gold px-4 py-2 text-sm font-semibold text-black hover:brightness-110")}>
              {t.catalog.reset}
            </button>
          </div>
        )}
        {!error && (loading || visible.length > 0) && <ProductGrid products={visible} loading={loading} />}
      </div>
    </section>
  );
}
