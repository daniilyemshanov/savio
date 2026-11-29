import { Link } from "react-router-dom";
import { useMemo } from "react";
import { ProductGrid, useCatalogProducts } from "../features/catalog";

// Геометрические золотые линии в духе баннеров
function Lines() {
  return (
    <svg aria-hidden="true" viewBox="0 0 600 400" className="pointer-events-none absolute inset-0 h-full w-full opacity-60" fill="none" stroke="#c9a876" strokeWidth="1" preserveAspectRatio="xMaxYMid slice">
      <path d="M330 20 L560 110 L590 280 L420 380 L250 300 Z" strokeOpacity=".35" />
      <path d="M380 60 L540 130 L560 260 L430 340 L300 280 Z" strokeOpacity=".25" />
      <path d="M0 330 L120 270 L240 330" strokeOpacity=".25" />
    </svg>
  );
}

export default function HomePage() {
  const { products, loading } = useCatalogProducts();
  const top = useMemo(() => [...products].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 4), [products]);
  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);

  return (
    <div className="space-y-14">
      <section className="frame-gold relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#111113] via-[#0a0a0c] to-[#17140f] px-6 py-14 sm:px-12 sm:py-20">
        <Lines />
        <div className="relative max-w-xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-gold">Маркетплейс</p>
          <h1 className="text-4xl font-extrabold leading-tight text-white sm:text-6xl">
            Всё, что нужно.<br />
            <span className="text-gold-gradient">В одном месте</span>
          </h1>
          <p className="mt-5 max-w-md text-zinc-400">Электроника, аксессуары, одежда и товары для дома. Подскажет SAVIO AI — просто напишите, что ищете и в какую цену.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/catalog" className="btn btn-gold px-8 hover:brightness-110">Перейти в SAVIO</Link>
            <Link to="/favorites" className="btn btn-outline px-8">Избранное</Link>
          </div>
        </div>
      </section>

      {categories.length > 0 && (
        <section aria-label="Категории" className="flex flex-wrap gap-3">
          {categories.map((c) => (
            <Link key={c} to={`/catalog?category=${encodeURIComponent(c)}`} className="rounded-full border border-gold/40 px-5 py-2 text-sm text-zinc-200 transition hover:bg-gold/10 hover:text-gold-light">
              {c}
            </Link>
          ))}
        </section>
      )}

      <section>
        <div className="mb-5 flex items-end justify-between">
          <h2 className="text-2xl font-bold text-white">Популярное</h2>
          <Link to="/catalog" className="text-sm text-gold hover:text-gold-light">Весь каталог →</Link>
        </div>
        <ProductGrid products={top} loading={loading} />
      </section>
    </div>
  );
}
