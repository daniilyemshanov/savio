import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useCompare } from "../context/CompareContext.jsx";
import AddToCartButton from "../components/AddToCartButton.jsx";
import StarRating from "../components/StarRating.jsx";
import { PLACEHOLDER_IMAGE } from "../utils/catalogContract.js";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useCatalogProducts } from "../hooks/useCatalogProducts.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import Reveal from "../components/Reveal.jsx";

import styles from "./ComparePage.module.css";
import { cx } from "../utils/cx.js";
export default function ComparePage() {
  const { ids, remove, clear, addMany } = useCompare();
  const { products, loading } = useCatalogProducts();
  const { formatPrice } = useCatalog();
  const { t } = useLanguage();
  const [onlyDiff, setOnlyDiff] = useState(false);

  const items = useMemo(() => {
    const byId = new Map(products.map((p) => [String(p.id), p]));
    return ids.map((id) => byId.get(String(id))).filter(Boolean);
  }, [ids, products]);

  // Лучшая (минимальная) цена и лучший (максимальный) рейтинг для подсветки #D9A64E
  const { bestPrice, bestRating, hasPriceDiff, hasRatingDiff } = useMemo(() => {
    if (items.length < 2) {
      return { bestPrice: null, bestRating: null, hasPriceDiff: false, hasRatingDiff: false };
    }
    const prices = items.map((p) => p.price);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const ratings = items.map((p) => p.rating).filter((r) => r != null);
    const maxR = ratings.length ? Math.max(...ratings) : null;
    const minR = ratings.length ? Math.min(...ratings) : null;
    return {
      bestPrice: minP,
      bestRating: maxR,
      hasPriceDiff: minP !== maxP,
      hasRatingDiff: maxR != null && minR != null && maxR !== minR,
    };
  }, [items]);

  // Собираем строки сравнения: базовые параметры + все характеристики из specs
  const rows = useMemo(() => {
    if (!items.length) return [];
    const base = [
      {
        key: "category",
        label: "Категория",
        values: items.map((p) => p.category),
        render: (p) => <span className={cx(styles, "text-zinc-200")}>{p.category}</span>,
      },
      {
        key: "price",
        label: "Цена",
        values: items.map((p) => String(p.price)),
        render: (p) => {
          const isBest = hasPriceDiff && p.price === bestPrice;
          return (
            <div className={cx(styles, "flex flex-col gap-1")}>
              <div className={cx(styles, "flex flex-wrap items-baseline gap-2")}>
                <span className={cx(styles, (`text-base font-bold ${isBest ? "text-[#D9A64E]" : "text-white"}`))}>
                  {formatPrice(p.price)}
                </span>
                {p.oldPrice && (
                  <span className={cx(styles, "text-xs text-zinc-500 line-through")}>{formatPrice(p.oldPrice)}</span>
                )}
              </div>
              {isBest && (
                <span className={cx(styles, "w-fit rounded-full bg-[#D9A64E]/15 px-2 py-0.5 text-[11px] font-semibold text-[#D9A64E] ring-1 ring-[#D9A64E]/40")}>
                  Лучшая цена
                </span>
              )}
            </div>
          );
        },
      },
      {
        key: "discount",
        label: "Скидка",
        values: items.map((p) => (p.discount > 0 ? `${p.discount}%` : "Нет")),
        render: (p) =>
          p.discount > 0 ? (
            <span className={cx(styles, "inline-flex rounded-full bg-[#D9A64E]/15 px-2.5 py-0.5 text-xs font-semibold text-[#D9A64E]")}>
              −{p.discount}%
            </span>
          ) : (
            <span className={cx(styles, "text-zinc-500")}>Без скидки</span>
          ),
      },
      {
        key: "rating",
        label: "Рейтинг",
        values: items.map((p) => (p.rating == null ? "—" : Number(p.rating).toFixed(1))),
        render: (p) => {
          const isBest = hasRatingDiff && p.rating != null && p.rating === bestRating;
          return (
            <div className={cx(styles, "flex flex-col gap-1")}>
              <div className={cx(styles, (isBest ? "text-[#D9A64E]" : ""))}>
                <StarRating rating={p.rating} reviews={p.reviews} />
              </div>
              {isBest && (
                <span className={cx(styles, "w-fit rounded-full bg-[#D9A64E]/15 px-2 py-0.5 text-[11px] font-semibold text-[#D9A64E] ring-1 ring-[#D9A64E]/40")}>
                  Высший рейтинг
                </span>
              )}
            </div>
          );
        },
      },
      {
        key: "inStock",
        label: "Наличие",
        values: items.map((p) => (p.inStock ? "В наличии" : "Нет в наличии")),
        render: (p) =>
          p.inStock ? (
            <span className={cx(styles, "inline-flex items-center gap-1.5 text-sm text-emerald-400")}>
              <span className={cx(styles, "h-2 w-2 rounded-full bg-emerald-400")} />В наличии
            </span>
          ) : (
            <span className={cx(styles, "inline-flex items-center gap-1.5 text-sm text-zinc-500")}>
              <span className={cx(styles, "h-2 w-2 rounded-full bg-zinc-600")} />Нет в наличии
            </span>
          ),
      },
    ];

    const specKeys = [];
    for (const p of items) {
      for (const s of p.specs || []) {
        if (!specKeys.includes(s.label)) specKeys.push(s.label);
      }
    }

    const specRows = specKeys.map((label) => {
      const vals = items.map((p) => p.specs?.find((s) => s.label === label)?.value || "—");
      return {
        key: `spec:${label}`,
        label,
        values: vals,
        render: (p) => {
          const val = p.specs?.find((s) => s.label === label)?.value;
          return val ? <span className={cx(styles, "text-zinc-200")}>{val}</span> : <span className={cx(styles, "text-zinc-600")}>—</span>;
        },
      };
    });

    const allRows = [...base, ...specRows];
    if (!onlyDiff || items.length < 2) return allRows;
    return allRows.filter((row) => new Set(row.values).size > 1);
  }, [items, onlyDiff, bestPrice, bestRating, hasPriceDiff, hasRatingDiff, formatPrice]);

  if (loading) {
    return <div className={cx(styles, "h-80 animate-pulse rounded-2xl border border-white/10 bg-[#121215]")} />;
  }

  if (items.length === 0) {
    return (
      <section className={cx(styles, "rounded-3xl border border-white/10 bg-[#121215] px-6 py-14 text-center text-white")}>
        <div className={cx(styles, "mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D9A64E]/40 bg-[#D9A64E]/10 text-[#D9A64E]")}>
          <svg viewBox="0 0 24 24" className={cx(styles, "h-8 w-8")} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v18" />
            <path d="M5 7h14" />
            <path d="M5 7l-2.5 6a3.5 3.5 0 0 0 5 0L5 7z" />
            <path d="M19 7l-2.5 6a3.5 3.5 0 0 0 5 0L19 7z" />
            <path d="M8 21h8" />
          </svg>
        </div>
        <h1 className={cx(styles, "font-display text-3xl font-bold")}>Список сравнения пуст</h1>
        <p className={cx(styles, "mx-auto mt-2 max-w-md text-sm text-zinc-400")}>
          Добавьте до 4 товаров из каталога, чтобы сравнить цены, рейтинг и ключевые характеристики в одной таблице.
        </p>
        <div className={cx(styles, "mt-6 flex flex-wrap justify-center gap-3")}>
          <Link to="/catalog" className={cx(styles, "rounded-full btn-gold px-6 py-3 text-sm font-semibold text-[#0A0A0B] transition hover:brightness-110")}>
            Перейти в каталог
          </Link>
          {products.length >= 2 && (
            <button
              type="button"
              onClick={() => addMany(products.slice(0, 3).map((p) => p.id))}
              className={cx(styles, "rounded-full border border-[#D9A64E]/50 px-6 py-3 text-sm font-semibold text-[#D9A64E] transition hover:bg-[#D9A64E]/10")}
            >
              Сравнить популярные товары
            </button>
          )}
        </div>
      </section>
    );
  }

  return (
    <section className={cx(styles, "space-y-6 text-white")}>
      <div className={cx(styles, "flex flex-wrap items-center justify-between gap-4")}>
        <div>
          <h1 className={cx(styles, "mt-1 font-display text-3xl font-bold")}>
            {t.compare.title} <span className={cx(styles, "text-lg font-normal text-zinc-500")}>({items.length} / 4)</span>
          </h1>
        </div>

        <div className={cx(styles, "flex flex-wrap items-center gap-4")}>
          <label className={cx(styles, "inline-flex cursor-pointer items-center gap-3 rounded-full border border-white/10 bg-[#121215] px-4 py-2 text-sm text-zinc-200 transition hover:border-[#D9A64E]/40")}>
            <span className={cx(styles, "relative inline-flex h-5 w-9 items-center")}>
              <input
                type="checkbox"
                checked={onlyDiff}
                onChange={(e) => setOnlyDiff(e.target.checked)}
                className={cx(styles, "peer sr-only")}
              />
              <span className={cx(styles, "h-5 w-9 rounded-full bg-zinc-700 transition peer-checked:bg-[#D9A64E]")} />
              <span className={cx(styles, "absolute left-0.5 h-4 w-4 rounded-full bg-white transition peer-checked:translate-x-4 peer-checked:bg-[#0A0A0B]")} />
            </span>
            <span>{t.compare.diffOnly}</span>
          </label>

          <button
            type="button"
            onClick={clear}
            className={cx(styles, "rounded-full border border-white/15 px-4 py-2 text-sm text-zinc-300 transition hover:border-red-400/50 hover:text-red-300")}
          >
            {t.common.clear}
          </button>
        </div>
      </div>

      {items.length === 1 && (
        <div className={cx(styles, "flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9A64E]/30 bg-[#D9A64E]/5 px-4 py-3 text-sm text-zinc-300")}>
          <span>Добавьте ещё хотя бы один товар, чтобы увидеть различия и подсветку лучших значений.</span>
          <Link to="/catalog" className={cx(styles, "font-semibold text-[#D9A64E] hover:underline")}>
            Выбрать в каталоге →
          </Link>
        </div>
      )}

      <Reveal delay={80}>
        <div className={cx(styles, "overflow-x-auto rounded-2xl border border-white/10 bg-[#121215] shadow-2xl")}>
        <table className={cx(styles, "w-full min-w-[680px] border-collapse text-left text-sm")}>
          <thead>
            <tr className={cx(styles, "border-b border-white/10 bg-[#1A1A1F]/70")}>
              <th className={cx(styles, "w-48 p-4 align-bottom text-xs font-semibold uppercase tracking-wider text-zinc-500")}>
                Параметр
              </th>
              {items.map((p) => (
                <th key={p.id} className={cx(styles, "min-w-[200px] p-4 align-top font-normal")}>
                  <div className={cx(styles, "relative flex flex-col gap-3")}>
                    <button
                      type="button"
                      onClick={() => remove(p.id)}
                      aria-label={`Удалить ${p.title} из сравнения`}
                      className={cx(styles, "absolute right-0 top-0 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-white/15 bg-[#0A0A0B]/80 text-xs text-zinc-400 transition hover:border-red-400/60 hover:text-red-300")}
                    >
                      ✕
                    </button>
                    <Link to={`/product/${p.id}`} className={cx(styles, "block overflow-hidden rounded-xl border border-white/10 bg-[#0A0A0B]")}>
                      <img
                        src={p.image || PLACEHOLDER_IMAGE}
                        alt={p.title}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = PLACEHOLDER_IMAGE;
                        }}
                        className={cx(styles, "aspect-square w-full object-contain transition duration-300 hover:scale-105")}
                      />
                    </Link>
                    <Link to={`/product/${p.id}`} className={cx(styles, "line-clamp-2 font-display text-base font-bold text-white transition hover:text-[#D9A64E]")}>
                      {p.title}
                    </Link>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className={cx(styles, "divide-y divide-white/10")}>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={items.length + 1} className={cx(styles, "p-8 text-center text-zinc-400")}>
                  Все характеристики выбранных товаров совпадают. Отключите фильтр «Показать только различия», чтобы увидеть полную таблицу.
                </td>
              </tr>
            ) : (
              rows.map((row) => (
                <tr key={row.key} className={cx(styles, "transition-colors hover:bg-white/[0.02]")}>
                  <th scope="row" className={cx(styles, "p-4 font-medium text-zinc-400")}>
                    {row.label}
                  </th>
                  {items.map((p) => (
                    <td key={p.id} className={cx(styles, "p-4 align-middle")}>
                      {row.render(p)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>

          <tfoot>
            <tr className={cx(styles, "border-t border-white/10 bg-[#1A1A1F]/40")}>
              <th scope="row" className={cx(styles, "p-4 text-xs font-semibold uppercase tracking-wider text-zinc-500")}>
                Покупка
              </th>
              {items.map((p) => (
                <td key={p.id} className={cx(styles, "p-4")}>
                  <AddToCartButton product={p} className={cx(styles, "w-full")} />
                </td>
              ))}
            </tr>
          </tfoot>
        </table>
        </div>
      </Reveal>
    </section>
  );
}
