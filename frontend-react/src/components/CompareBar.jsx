import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import { useCompare } from "../context/CompareContext.jsx";
import { PLACEHOLDER_IMAGE, useCatalogProducts } from "../features/catalog";

export default function CompareBar() {
  const { ids, count, max, notice, remove, clear } = useCompare();
  const { products } = useCatalogProducts();
  const { pathname } = useLocation();

  const selected = useMemo(() => {
    const byId = new Map(products.map((p) => [String(p.id), p]));
    return ids.map((id) => byId.get(String(id))).filter(Boolean);
  }, [ids, products]);

  const visible = count > 0 && pathname !== "/compare";

  return (
    <>
      {notice && (
        <div
          role="status"
          className="fixed bottom-24 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#D9A64E]/60 bg-[#121215]/95 px-4 py-2 text-xs font-semibold text-[#D9A64E] shadow-xl backdrop-blur"
        >
          {notice}
        </div>
      )}

      <aside
        aria-label="Панель сравнения товаров"
        aria-hidden={!visible}
        className={`fixed bottom-4 left-4 right-24 z-40 mx-auto max-w-3xl transition-all duration-300 ease-out sm:bottom-6 sm:left-6 sm:right-28 ${
          visible ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-8 opacity-0"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D9A64E]/35 bg-[#121215]/95 px-3.5 py-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.75)] backdrop-blur-md sm:px-4">
          <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-x-auto py-0.5">
            <span className="hidden shrink-0 text-xs font-semibold uppercase tracking-wider text-zinc-400 sm:inline">
              Сравнение {count}/{max}
            </span>
            {selected.map((p) => (
              <div
                key={p.id}
                className="group relative flex shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-[#1A1A1F] p-1 pr-6"
              >
                <img
                  src={p.image || PLACEHOLDER_IMAGE}
                  alt={p.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = PLACEHOLDER_IMAGE;
                  }}
                  className="h-9 w-9 rounded-lg bg-[#0A0A0B] object-cover"
                />
                <span className="hidden max-w-[110px] truncate text-xs text-zinc-200 md:inline">
                  {p.title}
                </span>
                <button
                  type="button"
                  onClick={() => remove(p.id)}
                  aria-label={`Убрать ${p.title} из сравнения`}
                  className="absolute right-1.5 top-1/2 flex h-4 w-4 -translate-y-1/2 items-center justify-center rounded-full text-[11px] text-zinc-400 transition hover:bg-white/10 hover:text-white"
                >
                  ✕
                </button>
              </div>
            ))}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={clear}
              className="rounded-full border border-white/15 px-3 py-2 text-xs font-medium text-zinc-300 transition hover:border-white/30 hover:text-white"
            >
              Очистить
            </button>
            <Link
              to="/compare"
              className="inline-flex items-center gap-1.5 rounded-full btn-gold px-4 py-2 text-xs font-bold text-[#0A0A0B] transition hover:brightness-110 sm:text-sm"
            >
              Сравнить ({count})
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
