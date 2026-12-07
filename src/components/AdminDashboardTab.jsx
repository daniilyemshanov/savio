import { useMemo } from "react";
import { useCatalog } from "../context/CatalogContext.jsx";
import { ORDERS_KEY, TICKETS_KEY, clearDemoData, formatDate, normalizeStatus, seedDemoData } from "../services/adminStorage.js";
import { useStoredList } from "../hooks/useStoredList.js";
import { GhostButton, Panel } from "./AdminUI.jsx";

import styles from "./AdminDashboardTab.module.css";
import { cx } from "../utils/cx.js";
function Kpi({ label, value, hint, accent }) {
  return (
    <Panel className={cx(styles, "relative overflow-hidden p-5 transition hover:border-[#D9A64E]/40")}>
      <div aria-hidden="true" className={cx(styles, "pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-[#D9A64E]/10 blur-2xl")} />
      <p className={cx(styles, "text-xs font-semibold uppercase tracking-wider text-zinc-500")}>{label}</p>
      <p className={cx(styles, (`mt-2 font-display text-2xl font-extrabold sm:text-3xl ${accent ? "text-[#D9A64E]" : "text-white"}`))} data-testid={`kpi-${label}`}>{value}</p>
      {hint && <p className={cx(styles, "mt-1 text-xs text-zinc-500")}>{hint}</p>}
    </Panel>
  );
}

export default function DashboardTab() {
  const { products, formatPrice } = useCatalog();
  const orders = useStoredList(ORDERS_KEY);
  const tickets = useStoredList(TICKETS_KEY);

  const revenue = orders.reduce((s, o) => s + (Number(o.total) || 0), 0);
  const newTickets = tickets.filter((t) => normalizeStatus(t.status) === "Новая").length;
  const inStock = products.filter((p) => p.inStock !== false).length;
  const hasDemo = orders.some((o) => o.demo) || tickets.some((t) => t.demo);

  const byCategory = useMemo(() => {
    const m = new Map();
    for (const p of products) {
      const c = m.get(p.category) || { name: p.category, count: 0, sum: 0 };
      c.count += 1;
      c.sum += Number(p.price) || 0;
      m.set(p.category, c);
    }
    return [...m.values()].sort((a, b) => b.count - a.count);
  }, [products]);
  const maxCount = Math.max(1, ...byCategory.map((c) => c.count));
  const recent = [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);

  return (
    <div className={cx(styles, "space-y-6")}>
      <div className={cx(styles, "grid grid-cols-2 gap-3 lg:grid-cols-4")}>
        <Kpi label="Выручка" value={formatPrice(revenue)} hint={`Заказов: ${orders.length}`} accent />
        <Kpi label="Товаров" value={products.length} hint={`В наличии: ${inStock}`} />
        <Kpi label="Заказов" value={orders.length} hint={orders.length ? `Средний чек: ${formatPrice(revenue / orders.length)}` : "Пока нет заказов"} />
        <Kpi label="Заявок" value={tickets.length} hint={`Новых: ${newTickets}`} />
      </div>

      <div className={cx(styles, "grid gap-4 lg:grid-cols-5")}>
        <Panel className={cx(styles, "p-5 lg:col-span-3")}>
          <h2 className={cx(styles, "font-display text-lg font-bold text-white")}>Товары по категориям</h2>
          <ul className={cx(styles, "mt-4 space-y-3")}>
            {byCategory.map((c) => (
              <li key={c.name}>
                <div className={cx(styles, "flex justify-between text-sm")}>
                  <span className={cx(styles, "text-zinc-200")}>{c.name}</span>
                  <span className={cx(styles, "text-zinc-500")}>{c.count} шт. · средняя цена {formatPrice(c.sum / c.count)}</span>
                </div>
                <div className={cx(styles, "mt-1.5 h-2 overflow-hidden rounded-full bg-white/5")}>
                  <div className={cx(styles, "h-full rounded-full bg-gradient-to-r from-[#9c7f4f] to-[#D9A64E] transition-all duration-700")} style={{ width: `${(c.count / maxCount) * 100}%` }} />
                </div>
              </li>
            ))}
            {!byCategory.length && <li className={cx(styles, "text-sm text-zinc-500")}>Каталог пуст</li>}
          </ul>
        </Panel>

        <Panel className={cx(styles, "p-5 lg:col-span-2")}>
          <h2 className={cx(styles, "font-display text-lg font-bold text-white")}>Последние заказы</h2>
          {recent.length ? (
            <ul className={cx(styles, "mt-4 divide-y divide-white/10")}>
              {recent.map((o) => (
                <li key={o.id} className={cx(styles, "flex items-center justify-between gap-3 py-2.5 text-sm")}>
                  <div className={cx(styles, "min-w-0")}>
                    <p className={cx(styles, "truncate text-zinc-200")}>{o.id}{o.demo && <span className={cx(styles, "ml-2 rounded bg-white/10 px-1.5 text-[10px] text-zinc-400")}>демо</span>}</p>
                    <p className={cx(styles, "text-xs text-zinc-500")}>{formatDate(o.createdAt)}</p>
                  </div>
                  <span className={cx(styles, "shrink-0 font-semibold text-[#D9A64E]")}>{formatPrice(o.total)}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className={cx(styles, "mt-4 text-sm text-zinc-500")}>Заказов пока нет. Они появятся, когда оформление заказа начнёт сохранять их в <code className={cx(styles, "text-zinc-300")}>savio:orders</code>.</p>
          )}
        </Panel>
      </div>

      <div className={cx(styles, "flex flex-wrap items-center gap-3 text-sm text-zinc-500")}>
        <span>Для презентации:</span>
        <GhostButton onClick={seedDemoData}>Загрузить демо-данные</GhostButton>
        {hasDemo && <GhostButton onClick={clearDemoData}>Удалить демо-данные</GhostButton>}
      </div>
    </div>
  );
}
