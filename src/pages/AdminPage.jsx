import { Link, useSearchParams } from "react-router-dom";
import DashboardTab from "../components/AdminDashboardTab.jsx";
import ProductsTab from "../components/AdminProductsTab.jsx";
import SupportTab from "../components/AdminSupportTab.jsx";
import AdminTeamTab from "../components/AdminTeamTab.jsx";
import AuthCard from "../components/auth/AuthCard.jsx";
import { TICKETS_KEY, normalizeStatus } from "../services/adminStorage.js";
import { useStoredList } from "../hooks/useStoredList.js";
import { useAuth } from "../context/AuthContext.jsx";
import { OWNER_EMAIL } from "../lib/supabase.js";

import styles from "./AdminPage.module.css";
import { cx } from "../utils/cx.js";

export default function AdminPage() {
  const [sp, setSp] = useSearchParams();
  const { user, loading, isOwner, isAdmin } = useAuth();
  const tickets = useStoredList(TICKETS_KEY);
  const fresh = tickets.filter((t) => normalizeStatus(t.status) === "Новая").length;

  if (loading) {
    return (
      <section className={cx(styles, "savio-surface rounded-3xl border border-white/10 p-10 text-center text-zinc-400")}>
        Проверяем права доступа…
      </section>
    );
  }

  if (!user) {
    return (
      <section className={cx(styles, "space-y-4 py-4")}>
        <p className={cx(styles, "text-center text-sm text-zinc-400")}>
          Для входа в админ-панель авторизуйтесь под аккаунтом владельца ({OWNER_EMAIL}) или администратора.
        </p>
        <AuthCard />
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className={cx(styles, "savio-surface mx-auto max-w-lg rounded-3xl border border-red-500/30 p-8 text-center text-white")}>
        <p className={cx(styles, "text-xs font-bold uppercase tracking-[0.2em] text-red-400")}>Доступ запрещён</p>
        <h1 className={cx(styles, "mt-2 font-display text-2xl font-bold")}>Только для владельца и администраторов</h1>
        <p className={cx(styles, "mt-3 text-sm text-zinc-400")}>
          Вы вошли как <b className={cx(styles, "text-white")}>{user.email}</b>. Доступ к управлению открыт только владельцу ({OWNER_EMAIL}) и назначенным администраторам.
        </p>
        <Link to="/" className={cx(styles, "mt-6 inline-block rounded-full btn-gold savio-btn-cta-primary px-6 py-2.5 text-sm font-semibold")}>
          На главную
        </Link>
      </section>
    );
  }

  const TABS = [
    { id: "dashboard", label: "Дашборд", Comp: DashboardTab },
    { id: "products", label: "Товары", Comp: ProductsTab },
    { id: "support", label: "Заявки поддержки", Comp: SupportTab },
    ...(isOwner ? [{ id: "admins", label: "Администраторы", Comp: AdminTeamTab }] : []),
  ];

  const active = TABS.find((t) => t.id === sp.get("tab")) || TABS[0];
  const { Comp } = active;

  return (
    <section className={cx(styles, "space-y-6 animate-savio-fade-up motion-reduce:animate-none")}>
      <header className={cx(styles, "flex flex-wrap items-end justify-between gap-4")}>
        <div>
          <p className={cx(styles, "text-xs font-semibold uppercase tracking-[0.2em] text-[#D9A64E]")}>
            SAVIO · {isOwner ? "Владелец" : "Администратор"} ({user.email})
          </p>
          <h1 className={cx(styles, "mt-1 text-3xl font-extrabold text-white")}>Админ-панель</h1>
        </div>
      </header>

      <div role="tablist" aria-label="Разделы админ-панели" className={cx(styles, "flex gap-1 overflow-x-auto border-b border-white/10")}>
        {TABS.map((t) => {
          const on = t.id === active.id;
          return (
            <button key={t.id} role="tab" type="button" aria-selected={on} onClick={() => setSp({ tab: t.id }, { replace: true })}
              className={cx(styles, (`relative shrink-0 px-4 py-3 text-sm font-semibold transition ${on ? "text-[#D9A64E]" : "text-zinc-400 hover:text-white"}`))}>
              {t.label}
              {t.id === "support" && fresh > 0 && (
                <span className={cx(styles, "btn-gold ml-2 rounded-full px-1.5 py-0.5 text-[11px] font-bold text-[#0A0A0B]")}>{fresh}</span>
              )}
              {on && <span className={cx(styles, "absolute inset-x-2 -bottom-px h-0.5 rounded bg-[#D9A64E]")} />}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" key={active.id} className={cx(styles, "animate-savio-fade-up motion-reduce:animate-none")}>
        <Comp />
      </div>
    </section>
  );
}
