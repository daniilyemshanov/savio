import { useMemo, useState } from "react";
import { useCatalogProducts } from "../useCatalogProducts.js";
import { DEFAULT_FILTERS, filterProducts, getCategories, sortProducts } from "../filters.js";
import CatalogToolbar from "../components/CatalogToolbar.jsx";
import ProductGrid from "../components/ProductGrid.jsx";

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

export default function CatalogPage({ title = "Каталог" }) {
  const { products, loading, error } = useCatalogProducts();
  const [filters, setFilters] = useState(initialFilters);

  const categories = useMemo(() => getCategories(products), [products]);
  const visible = useMemo(() => sortProducts(filterProducts(products, filters), filters.sort), [products, filters]);

  return (
    <section className="rounded-2xl bg-[#0b0b0c] p-4 text-white sm:p-6">
      <header className="mb-6">
        <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-1 text-sm text-zinc-400">Найдите нужное: поиск, категории, цена и сортировка.</p>
      </header>

      <CatalogToolbar
        filters={filters}
        setFilters={setFilters}
        categories={categories}
        total={products.length}
        shown={visible.length}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      <div className="mt-6">
        {error && <p role="alert" className="rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-300">{error}</p>}
        {!error && !loading && visible.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center">
            <p className="text-lg font-medium">Ничего не найдено</p>
            <p className="mt-1 text-sm text-zinc-400">Измените запрос или сбросьте фильтры.</p>
            <button type="button" onClick={() => setFilters(DEFAULT_FILTERS)} className="mt-4 rounded-lg bg-[#D9A64E] px-4 py-2 text-sm font-semibold text-black hover:bg-[#e6b865]">
              Сбросить фильтры
            </button>
          </div>
        )}
        {!error && (loading || visible.length > 0) && <ProductGrid products={visible} loading={loading} />}
      </div>
    </section>
  );
}
