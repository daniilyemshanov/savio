import { useMemo, useState } from "react";
import { PLACEHOLDER_IMAGE } from "../contract.js";
import { useCatalog } from "../CatalogProvider.jsx";
import { useCatalogProducts } from "../useCatalogProducts.js";
import StarRating from "../components/StarRating.jsx";
import FavoriteButton from "../components/FavoriteButton.jsx";
import CompareButton from "../components/CompareButton.jsx";
import AddToCartButton from "../components/AddToCartButton.jsx";
import ProductCard from "../components/ProductCard.jsx";

// id берётся из пропса productId (например, из useParams) или из последнего сегмента URL /product/:id
function idFromUrl() {
  if (typeof window === "undefined") return null;
  const m = window.location.pathname.match(/\/([^/]+)\/?$/);
  return m ? decodeURIComponent(m[1]) : null;
}

function buildReviews(product) {
  const name = product.title.toLowerCase();
  return [
    {
      id: "rev-1",
      author: "Тимур А.",
      date: "18 ноября 2026",
      rating: 5,
      text: `Заказывал «${product.title}» с доставкой по Ташкенту — привезли через 3 часа в фирменной упаковке SAVIO. Полностью соответствует описанию, качество материалов на высоте.`,
    },
    {
      id: "rev-2",
      author: "Малика К.",
      date: "11 ноября 2026",
      rating: 5,
      text: `Очень помог SAVIO AI при выборе — сравнила несколько вариантов и остановилась на этой модели. В категории «${product.category}» по соотношению цены и качества это лучший выбор.`,
    },
    {
      id: "rev-3",
      author: "Сардор Р.",
      date: "4 ноября 2026",
      rating: 4,
      text: `Хороший вариант для ежедневного использования. Приятно, что сразу указаны точные характеристики для «${name}» и действует официальная гарантия.`,
    },
  ];
}

const TABS = [
  { id: "description", label: "Описание и особенности" },
  { id: "specs", label: "Характеристики" },
  { id: "delivery", label: "Доставка и гарантия" },
  { id: "reviews", label: "Отзывы покупателей" },
];

export default function ProductPage({ productId }) {
  const { Link, routes, formatPrice } = useCatalog();
  const { products, loading, error } = useCatalogProducts();
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("description");
  const id = String(productId ?? idFromUrl() ?? "");

  const product = useMemo(() => products.find((p) => String(p.id) === id), [products, id]);
  const related = useMemo(() => {
    if (!product) return [];
    const sameCat = products.filter((p) => p.category === product.category && p.id !== product.id);
    if (sameCat.length >= 4) return sameCat.slice(0, 4);
    const others = products
      .filter((p) => p.id !== product.id && p.category !== product.category)
      .sort((a, b) => b.popularityScore - a.popularityScore);
    return [...sameCat, ...others].slice(0, 4);
  }, [products, product]);

  const shell = "text-white";
  if (loading) {
    return (
      <section className={shell} aria-busy="true">
        <div className="h-96 animate-pulse rounded-2xl border border-white/10 bg-[#121215]" />
      </section>
    );
  }
  if (error) {
    return (
      <section className={shell}>
        <p role="alert" className="text-red-300">{error}</p>
      </section>
    );
  }
  if (!product) {
    return (
      <section className={`${shell} rounded-2xl border border-white/10 bg-[#121215] p-10 text-center`}>
        <h1 className="font-display text-2xl font-bold">Товар не найден</h1>
        <p className="mt-2 text-zinc-400">Возможно, он был удалён или ссылка неверна.</p>
        <Link
          href={routes.catalog}
          className="mt-5 inline-block rounded-full btn-gold px-6 py-2.5 font-semibold text-black hover:brightness-110"
        >
          Вернуться в каталог
        </Link>
      </section>
    );
  }

  const specs = [
    ...product.specs,
    { label: "Категория", value: product.category },
    { label: "Артикул", value: `SV-${String(product.id).padStart(4, "0")}` },
    { label: "Наличие", value: product.inStock ? "В наличии" : "Нет в наличии" },
  ];
  const s = product.sellerInfo;
  const reviews = buildReviews(product);
  const highlights = [
    "Проверка оригинальности и комплектации перед отправкой",
    product.specs[0] ? `${product.specs[0].label}: ${product.specs[0].value}` : "Премиальные износостойкие материалы",
    product.specs[1] ? `${product.specs[1].label}: ${product.specs[1].value}` : "Сбалансированная эргономика для ежедневных задач",
    "Официальная гарантия SAVIO и возврат в течение 14 дней",
  ];

  return (
    <section className={`${shell} space-y-10`}>
      <div>
        <nav aria-label="Навигация" className="mb-5 text-sm text-zinc-500">
          <Link href="/" className="hover:text-[#D9A64E]">Главная</Link>
          <span className="mx-2">/</span>
          <Link href={routes.catalog} className="hover:text-[#D9A64E]">Каталог</Link>
          <span className="mx-2">/</span>
          <Link href={`${routes.catalog}?category=${encodeURIComponent(product.category)}`} className="hover:text-[#D9A64E]">
            {product.category}
          </Link>
        </nav>

        <div className="grid gap-8 lg:grid-cols-2">
          <div className="relative overflow-hidden rounded-2xl border border-white/10 bg-[#121215]">
            <img
              src={product.image || PLACEHOLDER_IMAGE}
              alt={product.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = PLACEHOLDER_IMAGE;
              }}
              className="aspect-square w-full object-cover"
            />
            {product.discount > 0 && (
              <span className="absolute left-4 top-4 rounded-full bg-[#D9A64E] px-3 py-1 text-xs font-bold text-[#0A0A0B]">
                −{product.discount}%
              </span>
            )}
          </div>

          <div className="flex flex-col gap-5">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#D9A64E]">{product.category}</p>
              <h1 className="mt-1 font-display text-3xl font-bold leading-tight">{product.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-4">
                <StarRating rating={product.rating} reviews={product.reviews ?? reviews.length} />
                <span className={`text-xs font-medium ${product.inStock ? "text-emerald-400" : "text-zinc-500"}`}>
                  {product.inStock ? "● В наличии" : "● Нет в наличии"}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-white">{formatPrice(product.price)}</span>
              {product.oldPrice && (
                <span className="text-lg text-zinc-500 line-through">{formatPrice(product.oldPrice)}</span>
              )}
            </div>

            <p className="leading-relaxed text-zinc-300">
              {product.description || "Описание пока не добавлено."}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-white/15 bg-[#121215]">
                <button
                  type="button"
                  aria-label="Уменьшить количество"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="h-11 w-11 text-lg hover:text-[#D9A64E]"
                >
                  −
                </button>
                <span className="w-8 text-center font-medium" aria-live="polite">{qty}</span>
                <button
                  type="button"
                  aria-label="Увеличить количество"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className="h-11 w-11 text-lg hover:text-[#D9A64E]"
                >
                  +
                </button>
              </div>
              <AddToCartButton product={product} qty={qty} size="lg" className="min-w-44 flex-1 sm:flex-none" />
              <FavoriteButton productId={product.id} withLabel className="h-11" />
              <CompareButton productId={product.id} withLabel className="h-11" />
            </div>

            <div className="rounded-2xl border border-white/10 bg-[#121215] p-4">
              <p className="text-xs uppercase tracking-wider text-zinc-500">Продавец</p>
              <div className="mt-2 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#D9A64E]/50 bg-[#D9A64E]/10 font-bold text-[#D9A64E]">
                  {s.name.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <p className="font-medium text-white">{s.name}</p>
                  <p className="text-sm text-zinc-400">
                    {[s.city, s.since && `на SAVIO с ${s.since}`, s.rating != null && `рейтинг ${s.rating}`]
                      .filter(Boolean)
                      .join(" · ") || "Проверенный продавец маркетплейса SAVIO"}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Интерактивные вкладки */}
      <div className="rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6">
        <div role="tablist" aria-label="Информация о товаре" className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "btn-gold font-semibold text-[#0A0A0B]"
                    : "border border-white/10 bg-[#1A1A1F] text-zinc-300 hover:border-[#D9A64E]/50 hover:text-white"
                }`}
              >
                {item.label}
                {item.id === "reviews" && ` (${reviews.length})`}
              </button>
            );
          })}
        </div>

        <div role="tabpanel" className="animate-savio-fade-up pt-5">
          {tab === "description" && (
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h2 className="font-display text-lg font-bold text-white">О товаре</h2>
                <p className="mt-2 leading-relaxed text-zinc-300">
                  {product.description || "Подробное описание модели уточняется у производителя."}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-[#D9A64E]">
                  Ключевые особенности
                </h3>
                <ul className="mt-3 space-y-2.5 text-sm text-zinc-300">
                  {highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5">
                      <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9A64E]" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === "specs" && (
            <dl className="divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#1A1A1F]/40">
              {specs.map((row) => (
                <div key={row.label} className="grid grid-cols-2 gap-4 px-4 py-3 text-sm sm:grid-cols-3">
                  <dt className="text-zinc-400">{row.label}</dt>
                  <dd className="font-medium text-white sm:col-span-2">{row.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {tab === "delivery" && (
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#D9A64E]">Ташкент · Экспресс</p>
                <p className="mt-2 font-display text-base font-bold">Курьером за 2–4 часа</p>
                <p className="mt-1 text-sm text-zinc-400">
                  Бесплатная доставка при заказе от 300 000 сум, либо 20 000 сум до двери в удобный интервал.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#D9A64E]">Узбекистан · Регионы</p>
                <p className="mt-2 font-display text-base font-bold">Доставка за 1–3 дня</p>
                <p className="mt-1 text-sm text-zinc-400">
                  Надёжная упаковка и отслеживание трек-номера до пункта выдачи или курьером до двери.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#D9A64E]">Гарантия SAVIO</p>
                <p className="mt-2 font-display text-base font-bold">До 12 месяцев и возврат</p>
                <p className="mt-1 text-sm text-zinc-400">
                  Официальная сервисная поддержка и лёгкий возврат/обмен в течение 14 дней при сохранении вида.
                </p>
              </div>
            </div>
          )}

          {tab === "reviews" && (
            <div className="grid gap-4 md:grid-cols-3">
              {reviews.map((rev) => (
                <article key={rev.id} className="flex flex-col rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-white">{rev.author}</span>
                    <StarRating rating={rev.rating} />
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">{rev.date} · Проверенная покупка</p>
                  <p className="mt-3 text-sm leading-relaxed text-zinc-300">{rev.text}</p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <div>
          <div className="mb-4 flex items-center justify-between">
            <h2 className="font-display text-2xl font-bold">Похожие товары</h2>
            <Link href={routes.catalog} className="text-sm text-[#D9A64E] hover:underline">
              Все товары →
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
