import { useMemo } from "react";
import { useCatalog } from "../CatalogProvider.jsx";
import { useCatalogProducts } from "../useCatalogProducts.js";
import ProductGrid from "../components/ProductGrid.jsx";

export default function FavoritesPage() {
  const { favorites, Link, routes } = useCatalog();
  const { products, loading, error } = useCatalogProducts();
  const items = useMemo(() => {
    const set = new Set(favorites.ids);
    return products.filter((p) => set.has(p.id));
  }, [products, favorites.ids]);

  return (
    <section className="rounded-2xl bg-[#0b0b0c] p-4 text-white sm:p-6">
      <h1 className="font-display text-3xl font-bold tracking-tight">Избранное</h1>
      <p className="mt-1 text-sm text-zinc-400">{items.length ? `Товаров: ${items.length}` : "Сохраняйте понравившееся, чтобы вернуться позже."}</p>
      <div className="mt-6">
        {error && <p role="alert" className="text-red-300">{error}</p>}
        {!error && !loading && items.length === 0 && (
          <div className="rounded-2xl border border-dashed border-white/15 p-10 text-center">
            <p className="text-lg font-medium">Пока пусто</p>
            <p className="mt-1 text-sm text-zinc-400">Нажмите ♡ на карточке товара, чтобы добавить его сюда.</p>
            <Link href={routes.catalog} className="mt-4 inline-block rounded-lg bg-[#D9A64E] px-4 py-2 text-sm font-semibold text-black hover:bg-[#e6b865]">
              Перейти в каталог
            </Link>
          </div>
        )}
        {(loading || items.length > 0) && <ProductGrid products={items} loading={loading} />}
      </div>
    </section>
  );
}
