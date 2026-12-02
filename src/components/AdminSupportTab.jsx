import { useState } from "react";
import { TICKETS_KEY, TICKET_STATUSES, formatDate, normalizeStatus, readList, seedDemoData, writeList } from "../services/adminStorage.js";
import { useStoredList } from "../hooks/useStoredList.js";
import { GhostButton, GoldButton, Panel } from "./AdminUI.jsx";

import styles from "./AdminSupportTab.module.css";
import { cx } from "../utils/cx.js";
const tone = {
  "Новая": "border-[#D9A64E]/50 bg-[#D9A64E]/10 text-[#D9A64E]",
  "В работе": "border-sky-400/40 bg-sky-400/10 text-sky-300",
  "Решена": "border-emerald-400/40 bg-emerald-400/10 text-emerald-300",
};

export default function SupportTab() {
  const tickets = useStoredList(TICKETS_KEY);
  const [filter, setFilter] = useState("all");

  const list = [...tickets]
    .map((t) => ({ ...t, status: normalizeStatus(t.status) }))
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .filter((t) => filter === "all" || t.status === filter);

  const setStatus = (id, status) =>
    writeList(TICKETS_KEY, readList(TICKETS_KEY).map((t) => (t.id === id ? { ...t, status } : t)));

  const count = (s) => tickets.filter((t) => normalizeStatus(t.status) === s).length;
  const chip = (active) =>
    `rounded-full border px-4 py-1.5 text-sm transition ${active ? "border-[#D9A64E] bg-[#D9A64E]/10 text-[#D9A64E]" : "border-white/15 text-zinc-300 hover:border-[#D9A64E]/60"}`;

  return (
    <div className={cx(styles, "space-y-4")}>
      <div className={cx(styles, "flex flex-wrap gap-2")} role="group" aria-label="Фильтр по статусу">
        <button type="button" className={cx(styles, (chip(filter === "all")))} onClick={() => setFilter("all")}>Все · {tickets.length}</button>
        {TICKET_STATUSES.map((s) => (
          <button key={s} type="button" className={cx(styles, (chip(filter === s)))} onClick={() => setFilter(s)}>{s} · {count(s)}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <Panel className={cx(styles, "p-10 text-center")}>
          <p className={cx(styles, "font-display text-lg font-bold text-white")}>{tickets.length ? "Нет заявок с таким статусом" : "Заявок пока нет"}</p>
          <p className={cx(styles, "mx-auto mt-2 max-w-md text-sm text-zinc-500")}>
            Заявки со страницы поддержки сохраняются в <code className={cx(styles, "text-zinc-300")}>localStorage["savio_support_tickets"]</code> и появятся здесь автоматически.
          </p>
          {!tickets.length && <GoldButton className={cx(styles, "mt-5")} onClick={seedDemoData}>Загрузить демо-данные</GoldButton>}
        </Panel>
      ) : (
        <ul className={cx(styles, "space-y-3")}>
          {list.map((t) => (
            <li key={t.id}>
              <Panel className={cx(styles, "p-4 sm:p-5")}>
                <div className={cx(styles, "flex flex-wrap items-start justify-between gap-3")}>
                  <div>
                    <p className={cx(styles, "font-semibold text-white")}>{t.name || "Без имени"} <span className={cx(styles, "font-normal text-zinc-500")}>· {t.contact || "контакт не указан"}</span></p>
                    <p className={cx(styles, "mt-0.5 text-xs text-zinc-500")}>{formatDate(t.createdAt)} · №{String(t.id)}</p>
                  </div>
                  <div className={cx(styles, "flex items-center gap-2")}>
                    {t.topic && <span className={cx(styles, "rounded-full border border-white/10 bg-[#1A1A1F] px-3 py-1 text-xs text-zinc-300")}>{t.topic}</span>}
                    <span className={cx(styles, (`rounded-full border px-3 py-1 text-xs font-semibold ${tone[t.status]}`))} data-testid="ticket-status">{t.status}</span>
                  </div>
                </div>
                <p className={cx(styles, "mt-3 whitespace-pre-line text-sm leading-relaxed text-zinc-300")}>{t.message}</p>
                <div className={cx(styles, "mt-4 flex flex-wrap gap-2")} role="group" aria-label="Статус заявки">
                  {TICKET_STATUSES.map((s) => (
                    <GhostButton key={s} aria-pressed={t.status === s} disabled={t.status === s} onClick={() => setStatus(t.id, s)}
                      className={cx(styles, (`!px-3.5 !py-1.5 text-xs ${t.status === s ? "!border-[#D9A64E] !text-[#D9A64E]" : ""}`))}>
                      {s}
                    </GhostButton>
                  ))}
                </div>
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
