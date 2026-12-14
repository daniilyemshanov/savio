import { Navigate, useSearchParams } from "react-router-dom";
import DashboardTab from "../components/AdminDashboardTab.jsx";
import ProductsTab from "../components/AdminProductsTab.jsx";
import SupportTab from "../components/AdminSupportTab.jsx";
import AdminTeamTab from "../components/AdminTeamTab.jsx";
import { TICKETS_KEY, normalizeStatus } from "../services/adminStorage.js";
import { useStoredList } from "../hooks/useStoredList.js";
import { useAuth } from "../context/AuthContext.jsx";

import styles from "./AdminPage.module.css";
import { cx } from "../utils/cx.js";

function AdminPanelContent({ user, isOwner }) {
  const [sp, setSp] = useSearchParams();
  const tickets = useStoredList(TICKETS_KEY);
  const fresh = tickets.filter((t) => normalizeStatus(t.status) === "Новая").length;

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

export default function AdminPage() {
  const { user, session, loading, isOwner, isAdmin } = useAuth();

  if (loading) {
    return null;
  }

  if (!session?.access_token || !user || !isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <AdminPanelContent user={user} isOwner={isOwner} />;
}
