import { useMemo } from "react";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useCatalogProducts } from "../hooks/useCatalogProducts.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import ProductGrid from "../components/ProductGrid.jsx";
import Reveal from "../components/Reveal.jsx";

import styles from "./FavoritesPage.module.css";
import { cx } from "../utils/cx.js";

export default function FavoritesPage() {
  const { favorites, Link, routes } = useCatalog();
  const { products, loading, error } = useCatalogProducts();
  const { t } = useLanguage();

  const items = useMemo(() => {
    const set = new Set(favorites.ids);
    return products.filter((p) => set.has(p.id));
  }, [products, favorites.ids]);

  return (
    <section className={cx(styles, "text-white")}>
      <Reveal y={20}>
        <h1 className={cx(styles, "font-display text-3xl font-bold tracking-tight")}>{t.favorites.title}</h1>
        <p className={cx(styles, "mt-1 text-sm text-zinc-400")}>
          {items.length ? `${items.length}` : t.favorites.emptyDesc}
        </p>
      </Reveal>
      <div className={cx(styles, "mt-6")}>
        {error && <p role="alert" className={cx(styles, "text-red-300")}>{error}</p>}
        {!error && !loading && items.length === 0 && (
          <div className={cx(styles, "savio-surface rounded-2xl border border-dashed border-white/15 p-10 text-center")}>
            <p className={cx(styles, "text-lg font-medium")}>{t.favorites.emptyTitle}</p>
            <p className={cx(styles, "mt-1 text-sm text-zinc-400")}>{t.favorites.emptyDesc}</p>
            <Link href={routes.catalog} className={cx(styles, "mt-4 inline-block rounded-full btn-gold savio-btn-cta-primary px-4 py-2 text-sm font-semibold hover:brightness-110")}>
              {t.common.toCatalog}
            </Link>
          </div>
        )}
        {(loading || items.length > 0) && <ProductGrid products={items} loading={loading} />}
      </div>
    </section>
  );
}
