import { SORT_OPTIONS } from "../utils/catalogFilters.js";
import { useLanguage } from "../context/LanguageContext.jsx";

import styles from "./CatalogToolbar.module.css";
import { cx } from "../utils/cx.js";
const field =
  "w-full rounded-lg border border-white/10 bg-[#141416] px-3 py-2 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#D9A64E] focus:ring-2 focus:ring-[#D9A64E]/20";

function Toggle({ checked, onChange, children }) {
  return (
    <label className={cx(styles, "inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-300")}>
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className={cx(styles, "h-4 w-4 accent-[#D9A64E]")} />
      {children}
    </label>
  );
}

// Панель: поиск, категории, цена, сортировка, переключатели
export default function CatalogToolbar({ filters, setFilters, categories, total, shown, onReset }) {
  const { t } = useLanguage();
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));
  const chip = (active) =>
    `whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] ${
      active ? "border-[#D9A64E] btn-gold font-semibold text-black" : "border-white/15 text-zinc-300 hover:border-[#D9A64E] hover:text-white"
    }`;

  const sortLabels = {
    popular: t.catalog.sortPopular,
    "price-asc": t.catalog.sortPriceAsc,
    "price-desc": t.catalog.sortPriceDesc,
    rating: t.catalog.sortRating,
  };

  return (
    <div className={cx(styles, "space-y-4")}>
      <div className={cx(styles, "flex flex-col gap-3 sm:flex-row")}>
        <div className={cx(styles, "relative flex-1")}>
          <svg viewBox="0 0 24 24" className={cx(styles, "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500")} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder={t.catalog.searchPh}
            aria-label={t.common.search}
            className={cx(styles, (`${field} pl-9`))}
          />
        </div>
        <select value={filters.sort} onChange={(e) => set({ sort: e.target.value })} aria-label="Sort" className={cx(styles, (`${field} sm:w-56`))}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {sortLabels[o.value] || o.label}
            </option>
          ))}
        </select>
      </div>

      <div className={cx(styles, "scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1 pb-1")} role="tablist" aria-label={t.common.category}>
        <button type="button" className={cx(styles, (chip(filters.category === "all")))} onClick={() => set({ category: "all" })}>
          {t.common.all} · {total}
        </button>
        {categories.map((c) => (
          <button key={c.name} type="button" className={cx(styles, (chip(filters.category === c.name)))} onClick={() => set({ category: c.name })}>
            {c.name} · {c.count}
          </button>
        ))}
      </div>

      <div className={cx(styles, "flex flex-wrap items-center gap-x-5 gap-y-3")}>
        <div className={cx(styles, "flex items-center gap-2")}>
          <input type="number" min="0" inputMode="numeric" value={filters.minPrice} onChange={(e) => set({ minPrice: e.target.value })} placeholder={t.catalog.priceFrom} aria-label={t.catalog.priceFrom} className={cx(styles, (`${field} w-28`))} />
          <span className={cx(styles, "text-zinc-600")}>—</span>
          <input type="number" min="0" inputMode="numeric" value={filters.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })} placeholder={t.catalog.priceTo} aria-label={t.catalog.priceTo} className={cx(styles, (`${field} w-28`))} />
        </div>
        <Toggle checked={filters.inStockOnly} onChange={(v) => set({ inStockOnly: v })}>{t.common.inStock}</Toggle>
        <button type="button" onClick={onReset} className={cx(styles, "text-sm text-zinc-400 underline-offset-4 hover:text-[#D9A64E] hover:underline")}>
          {t.catalog.reset}
        </button>
        <span className={cx(styles, "ml-auto text-sm text-zinc-500")} aria-live="polite">{t.catalog.found} {shown}</span>
      </div>
    </div>
  );
}
