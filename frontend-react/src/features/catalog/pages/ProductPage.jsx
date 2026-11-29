import { useMemo, useState } from "react";
import { PLACEHOLDER_IMAGE } from "../contract.js";
import { useCatalog } from "../CatalogProvider.jsx";
import { useCatalogProducts } from "../useCatalogProducts.js";
import StarRating from "../components/StarRating.jsx";
import FavoriteButton from "../components/FavoriteButton.jsx";
import AddToCartButton from "../components/AddToCartButton.jsx";
import ProductCard from "../components/ProductCard.jsx";

// id берётся из пропса productId (например, из useParams) или из последнего сегмента URL /product/:id
function idFromUrl() {
  if (typeof window === "undefined") return null;
  const m = window.location.pathname.match(/\/([^/]+)\/?$/);
  return m ? decodeURIComponent(m[1]) : null;
}

export default function ProductPage({ productId }) {
  const { Link, routes, formatPrice } = useCatalog();
  const { products, loading, error } = useCatalogProducts();
  const [qty, setQty] = useState(1);
  const id = String(productId ?? idFromUrl() ?? "");

  const product = useMemo(() => products.find((p) => String(p.id) === id), [products, id]);
  const related = useMemo(
    () => (product ? products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4) : []),
    [products, product]
  );

  const shell = "rounded-2xl bg-[#0b0b0c] p-4 text-white sm:p-6";
  if (loading) return <section className={shell} aria-busy="true"><div className="h-96 animate-pulse rounded-2xl bg-[#141416]" /></section>;
  if (error) return <section className={shell}><p role="alert" className="text-red-300">{error}</p></section>;
  if (!product) {
    return (
      <section className={`${shell} text-center`}>
        <h1 className="font-display text-2xl font-bold">Товар не найден</h1>
        <p className="mt-2 text-zinc-400">Возможно, он был удалён или ссылка неверна.</p>
        <Link href={routes.catalog} className="mt-5 inline-block rounded-lg bg-[#D9A64E] px-5 py-2.5 font-semibold text-black hover:bg-[#e6b865]">
          Вернуться в каталог
        </Link>
      </section>
    );
  }

  // Характеристики: из данных товара + базовые поля, которые есть у любого товара
  const specs = [
    ...product.specs,
    { label: "Категория", value: product.category },
    { label: "Артикул", value: `SV-${String(product.id).padStart(4, "0")}` },
    { label: "Наличие", value: product.inStock ? "В наличии" : "Нет в наличии" },
  ];
  const s = product.sellerInfo;

  return (
    <section className={shell}>
      <nav aria-label="Навигация" className="mb-5 text-sm text-zinc-500">
        <Link href={routes.catalog} className="hover:text-[#D9A64E]">Каталог</Link>
        <span className="mx-2">/</span>
        <span>{product.category}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#141416]">
          <img
            src={product.image}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = PLACEHOLDER_IMAGE;
            }}
            className="aspect-square w-full object-cover"
          />
        </div>

        <div className="flex flex-col gap-5">
          <div>
            <p className="text-xs uppercase tracking-wider text-[#D9A64E]">{product.category}</p>
            <h1 className="mt-1 font-display text-3xl font-bold leading-tight">{product.title}</h1>
            <StarRating rating={product.rating} reviews={product.reviews} className="mt-2" />
          </div>

          <div className="flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-extrabold">{formatPrice(product.price)}</span>
            {product.oldPrice && (
              <>
                <span className="text-lg text-zinc-500 line-through">{formatPrice(product.oldPrice)}</span>
                <span className="rounded-full bg-[#D9A64E] px-2.5 py-1 text-xs font-bold text-black">−{product.discount}%</span>
              </>
            )}
          </div>

          <p className="leading-relaxed text-zinc-300">{product.description || "Описание пока не добавлено."}</p>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg border border-white/15">
              <button type="button" aria-label="Уменьшить количество" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-11 w-11 text-lg hover:text-[#D9A64E]">−</button>
              <span className="w-8 text-center font-medium" aria-live="polite">{qty}</span>
              <button type="button" aria-label="Увеличить количество" onClick={() => setQty((q) => Math.min(99, q + 1))} className="h-11 w-11 text-lg hover:text-[#D9A64E]">+</button>
            </div>
            <AddToCartButton product={product} qty={qty} size="lg" className="min-w-44 flex-1 sm:flex-none" />
            <FavoriteButton productId={product.id} withLabel className="h-11" />
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#141416] p-4">
            <p className="text-xs uppercase tracking-wider text-zinc-500">Продавец</p>
            <div className="mt-2 flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D9A64E]/50 bg-[#D9A64E]/10 font-bold text-[#D9A64E]">
                {s.name.slice(0, 1).toUpperCase()}
              </span>
              <div>
                <p className="font-medium">{s.name}</p>
                <p className="text-sm text-zinc-400">
                  {[s.city, s.since && `на SAVIO с ${s.since}`, s.rating != null && `рейтинг ${s.rating}`].filter(Boolean).join(" · ") || "Продавец маркетплейса SAVIO"}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-10">
        <h2 className="font-display text-xl font-bold">Характеристики</h2>
        <dl className="mt-3 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-[#141416]">
          {specs.map((row) => (
            <div key={row.label} className="grid grid-cols-2 gap-4 px-4 py-3 text-sm sm:grid-cols-3">
              <dt className="text-zinc-400">{row.label}</dt>
              <dd className="sm:col-span-2">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      {related.length > 0 && (
        <div className="mt-10">
          <h2 className="font-display text-xl font-bold">Похожие товары</h2>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </div>
      )}
    </section>
  );
}
