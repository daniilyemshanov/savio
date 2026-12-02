import { useMemo } from "react";
import { TICKETS_KEY } from "../services/adminStorage.js";
import { useStoredList } from "../hooks/useStoredList.js";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useCompare } from "../context/CompareContext.jsx";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { UserIcon } from "../components/Icons.jsx";
import AuthCard from "../components/auth/AuthCard.jsx";
import Reveal from "../components/Reveal.jsx";
import { deleteTicket } from "../services/support.js";
import { loadOrders } from "../services/orders.js";
import { formatPrice } from "../utils/format.js";

import styles from "./ProfilePage.module.css";
import { cx } from "../utils/cx.js";

const PROFILE_I18N = {
  ru: {
    logout: "Выйти",
    googleBadge: "Google аккаунт",
    emailBadge: "Аккаунт SAVIO",
    ordersTitle: "Мои заказы",
    noOrders: "Заказов пока нет.",
    ticketsTitle: "Мои обращения",
    newTicket: "Новая заявка →",
    noTickets: "Обращений пока нет.",
    confirmDelete: "Удалить это обращение?",
    deleteBtn: "Удалить",
  },
  uz: {
    logout: "Chiqish",
    googleBadge: "Google akkaunt",
    emailBadge: "SAVIO akkaunti",
    ordersTitle: "Mening buyurtmalarim",
    noOrders: "Hozircha buyurtmalar yo'q.",
    ticketsTitle: "Mening murojaatlarim",
    newTicket: "Yangi murojaat →",
    noTickets: "Hozircha murojaatlar yo'q.",
    confirmDelete: "Ushbu murojaatni o'chirmoqchimisiz?",
    deleteBtn: "O'chirish",
  },
  en: {
    logout: "Sign Out",
    googleBadge: "Google Account",
    emailBadge: "SAVIO Account",
    ordersTitle: "My Orders",
    noOrders: "No orders yet.",
    ticketsTitle: "My Tickets",
    newTicket: "New request →",
    noTickets: "No support tickets yet.",
    confirmDelete: "Delete this ticket?",
    deleteBtn: "Delete",
  },
};

export default function ProfilePage() {
  const { count: cartCount } = useCart();
  const { count: compareCount } = useCompare();
  const { favorites } = useCatalog();
  const { user, logout } = useAuth();
  const { lang, t } = useLanguage();
  const pt = PROFILE_I18N[lang] || PROFILE_I18N.ru;

  const storedTickets = useStoredList(TICKETS_KEY);
  const tickets = useMemo(() => [...storedTickets].reverse(), [storedTickets]);

  const onDeleteTicket = (id) => {
    if (window.confirm(pt.confirmDelete)) deleteTicket(id);
  };
  const orders = useMemo(loadOrders, []);

  if (!user) {
    return (
      <div className={cx(styles, "py-4 text-white")}>
        <AuthCard />
      </div>
    );
  }

  const stats = [
    [t.actions.cart, cartCount, "/cart"],
    [t.actions.favorites, favorites.count, "/favorites"],
    [t.actions.compare, compareCount, "/compare"],
  ];

  return (
    <div className={cx(styles, "space-y-8 text-white")}>
      <Reveal y={24}>
        <section className={cx(styles, "savio-surface flex flex-wrap items-center justify-between gap-5 rounded-3xl border border-white/10 bg-[#121215] p-6")}>
        <div className={cx(styles, "flex items-center gap-5")}>
          <div className={cx(styles, "flex h-16 w-16 items-center justify-center rounded-full border border-[#D9A64E]/50 bg-[#D9A64E]/10 font-display text-2xl font-bold text-[#D9A64E]")}>
            {user.name ? user.name.slice(0, 1).toUpperCase() : <UserIcon className={cx(styles, "h-8 w-8")} />}
          </div>
          <div>
            <div className={cx(styles, "flex flex-wrap items-center gap-2")}>
              <h1 className={cx(styles, "font-display text-2xl font-bold")}>{user.name}</h1>
              <span className={cx(styles, "rounded-full border border-[#D9A64E]/40 bg-[#D9A64E]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#D9A64E]")}>
                {user.provider === "google" ? pt.googleBadge : pt.emailBadge}
              </span>
            </div>
            <p className={cx(styles, "mt-0.5 text-sm text-zinc-400")}>
              {user.email}{user.phone ? ` · ${user.phone}` : ""}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={logout}
          className={cx(styles, "rounded-full border border-white/15 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-zinc-300 transition hover:border-red-400/60 hover:text-red-400")}
        >
          {pt.logout}
        </button>
        </section>
      </Reveal>

      <Reveal delay={60}>
        <section className={cx(styles, "grid gap-4 sm:grid-cols-3")}>
        {stats.map(([label, n, to]) => (
          <Link key={to} to={to} className={cx(styles, "savio-surface rounded-2xl border border-white/10 bg-[#121215] p-5 transition hover:border-[#D9A64E]/50")}>
            <p className={cx(styles, "text-xs uppercase tracking-wider text-zinc-500")}>{label}</p>
            <p className={cx(styles, "mt-2 font-display text-3xl font-bold text-[#D9A64E]")}>{n}</p>
          </Link>
        ))}
        </section>
      </Reveal>

      <Reveal delay={90}>
        <section id="orders" className={cx(styles, "scroll-mt-24")}>
        <h2 className={cx(styles, "mb-4 font-display text-xl font-bold")}>{pt.ordersTitle}</h2>
        {orders.length === 0 ? (
          <p className={cx(styles, "savio-surface rounded-2xl border border-white/10 bg-[#121215] p-6 text-sm text-zinc-400")}>{pt.noOrders}</p>
        ) : (
          <ul className={cx(styles, "space-y-3")}>
            {orders.map((o) => (
              <li key={o.id} className={cx(styles, "savio-surface rounded-2xl border border-white/10 bg-[#121215] p-4")}>
                <div className={cx(styles, "flex flex-wrap items-center justify-between gap-2")}>
                  <span className={cx(styles, "font-mono text-sm text-[#D9A64E]")}>{o.id}</span>
                  <span className={cx(styles, "rounded-full bg-[#D9A64E]/15 px-2.5 py-0.5 text-xs font-semibold text-[#D9A64E]")}>{o.status}</span>
                </div>
                <p className={cx(styles, "mt-2 text-sm text-zinc-300")}>{o.items.map((i) => `${i.title} ×${i.qty}`).join(", ")}</p>
                <p className={cx(styles, "mt-1 text-sm font-bold")}>{formatPrice(o.total)} <span className={cx(styles, "font-normal text-zinc-500")}>· {o.payment}</span></p>
                <p className={cx(styles, "mt-1 text-xs text-zinc-600")}>{new Date(o.createdAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
        </section>
      </Reveal>

      <Reveal delay={120}>
        <section id="tickets" className={cx(styles, "scroll-mt-24")}>
        <div className={cx(styles, "mb-4 flex items-center justify-between")}>
          <h2 className={cx(styles, "font-display text-xl font-bold")}>{pt.ticketsTitle}</h2>
          <Link to="/support#contact" className={cx(styles, "text-sm font-semibold text-[#D9A64E] hover:underline")}>{pt.newTicket}</Link>
        </div>
        {tickets.length === 0 ? (
          <p className={cx(styles, "savio-surface rounded-2xl border border-white/10 bg-[#121215] p-6 text-sm text-zinc-400")}>{pt.noTickets}</p>
        ) : (
          <ul className={cx(styles, "space-y-3")}>
            {tickets.map((tk) => (
              <li key={tk.id} className={cx(styles, "savio-surface rounded-2xl border border-white/10 bg-[#121215] p-4")}>
                <div className={cx(styles, "flex flex-wrap items-center justify-between gap-2")}>
                  <span className={cx(styles, "font-mono text-sm text-[#D9A64E]")}>{tk.id}</span>
                  <div className={cx(styles, "flex items-center gap-2")}>
                    <span className={cx(styles, "rounded-full bg-[#D9A64E]/15 px-2.5 py-0.5 text-xs font-semibold text-[#D9A64E]")}>{tk.status}</span>
                    <button
                      type="button"
                      onClick={() => onDeleteTicket(tk.id)}
                      aria-label={`${pt.deleteBtn} ${tk.id}`}
                      className={cx(styles, "rounded-full border border-red-500/40 px-2.5 py-0.5 text-xs font-semibold text-red-400 transition hover:bg-red-500/10")}
                    >
                      {pt.deleteBtn}
                    </button>
                  </div>
                </div>
                <p className={cx(styles, "mt-2 text-sm font-medium")}>{tk.topic}</p>
                <p className={cx(styles, "mt-1 line-clamp-2 text-sm text-zinc-400")}>{tk.message}</p>
                <p className={cx(styles, "mt-2 text-xs text-zinc-600")}>{new Date(tk.createdAt).toLocaleString()}</p>
              </li>
            ))}
          </ul>
        )}
        </section>
      </Reveal>
    </div>
  );
}
