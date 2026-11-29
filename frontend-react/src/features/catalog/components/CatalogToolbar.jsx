import { SORT_OPTIONS } from "../filters.js";

const field =
  "w-full rounded-lg border border-white/10 bg-[#141416] px-3 py-2 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#D9A64E] focus:ring-2 focus:ring-[#D9A64E]/20";

function Toggle({ checked, onChange, children }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-zinc-300">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 accent-[#D9A64E]" />
      {children}
    </label>
  );
}

// Панель: поиск, категории, цена, сортировка, переключатели
export default function CatalogToolbar({ filters, setFilters, categories, total, shown, onReset }) {
  const set = (patch) => setFilters((f) => ({ ...f, ...patch }));
  const chip = (active) =>
    `whitespace-nowrap rounded-full border px-4 py-1.5 text-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] ${
      active ? "border-[#D9A64E] bg-[#D9A64E] font-semibold text-black" : "border-white/15 text-zinc-300 hover:border-[#D9A64E] hover:text-white"
    }`;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <svg viewBox="0 0 24 24" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="M20 20l-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={filters.query}
            onChange={(e) => set({ query: e.target.value })}
            placeholder="Поиск по названию и описанию"
            aria-label="Поиск товаров"
            className={`${field} pl-9`}
          />
        </div>
        <select value={filters.sort} onChange={(e) => set({ sort: e.target.value })} aria-label="Сортировка" className={`${field} sm:w-56`}>
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1" role="tablist" aria-label="Категории">
        <button type="button" className={chip(filters.category === "all")} onClick={() => set({ category: "all" })}>
          Все · {total}
        </button>
        {categories.map((c) => (
          <button key={c.name} type="button" className={chip(filters.category === c.name)} onClick={() => set({ category: c.name })}>
            {c.name} · {c.count}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
        <div className="flex items-center gap-2">
          <input type="number" min="0" inputMode="numeric" value={filters.minPrice} onChange={(e) => set({ minPrice: e.target.value })} placeholder="Цена от" aria-label="Цена от" className={`${field} w-28`} />
          <span className="text-zinc-600">—</span>
          <input type="number" min="0" inputMode="numeric" value={filters.maxPrice} onChange={(e) => set({ maxPrice: e.target.value })} placeholder="до" aria-label="Цена до" className={`${field} w-28`} />
        </div>
        <Toggle checked={filters.inStockOnly} onChange={(v) => set({ inStockOnly: v })}>В наличии</Toggle>
        <Toggle checked={filters.onSale} onChange={(v) => set({ onSale: v })}>Со скидкой</Toggle>
        <button type="button" onClick={onReset} className="text-sm text-zinc-400 underline-offset-4 hover:text-[#D9A64E] hover:underline">
          Сбросить
        </button>
        <span className="ml-auto text-sm text-zinc-500" aria-live="polite">Найдено: {shown}</span>
      </div>
    </div>
  );
}
