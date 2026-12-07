import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PROMO_CODE, PROMO_PERCENT } from "../utils/promo.js";

import styles from "./CrisisBanner.module.css";
import { cx } from "../utils/cx.js";
// Обратный отсчёт до конца текущих суток
function useCountdown() {
  const calc = () => {
    const end = new Date();
    end.setHours(23, 59, 59, 999);
    return Math.max(0, Math.floor((end - Date.now()) / 1000));
  };
  const [left, setLeft] = useState(calc);
  useEffect(() => {
    const t = setInterval(() => setLeft(calc()), 1000);
    return () => clearInterval(t);
  }, []);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(Math.floor(left / 3600))}:${pad(Math.floor((left % 3600) / 60))}:${pad(left % 60)}`;
}

export default function CrisisBanner() {
  const time = useCountdown();
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(PROMO_CODE);
    } catch {
      const t = document.createElement("textarea");
      t.value = PROMO_CODE;
      document.body.appendChild(t);
      t.select();
      document.execCommand("copy");
      t.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <section
      aria-label="Антикризисная акция"
      className={cx(styles, "relative overflow-hidden rounded-3xl border border-[#D9A64E]/70 bg-gradient-to-r from-[#1c1406] via-[#0A0A0B] to-[#1c1406] px-5 py-5 shadow-[0_0_40px_-12px_rgba(217,166,78,0.55)] sm:px-8")}
    >
      <div aria-hidden="true" className={cx(styles, "pointer-events-none absolute -left-10 top-0 h-full w-40 -skew-x-12 animate-pulse bg-[#D9A64E]/10")} />
      <div className={cx(styles, "relative flex flex-wrap items-center justify-between gap-5")}>
        <div className={cx(styles, "min-w-0")}>
          <p className={cx(styles, "inline-flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.2em] text-[#D9A64E]")}>
            <span className={cx(styles, "relative flex h-2 w-2")}>
              <span className={cx(styles, "absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-75")} />
              <span className={cx(styles, "relative inline-flex h-2 w-2 rounded-full bg-red-500")} />
            </span>
            Срочная антикризисная ликвидация
          </p>
          <h2 className={cx(styles, "mt-1 font-display text-2xl font-extrabold text-white sm:text-3xl")}>
            Внеплановая Чёрная пятница: <span className={cx(styles, "text-gold-gradient")}>пик трафика!</span>
          </h2>
          <p className={cx(styles, "mt-1 text-sm text-zinc-400")}>
            Скидка <b className={cx(styles, "text-white")}>{PROMO_PERCENT}%</b> на весь заказ по промокоду. До конца акции:{" "}
            <span className={cx(styles, "font-mono font-bold tabular-nums text-[#D9A64E]")}>{time}</span>
          </p>
        </div>

        <div className={cx(styles, "flex flex-wrap items-center gap-3")}>
          <button
            type="button"
            onClick={copy}
            aria-label={`Скопировать промокод ${PROMO_CODE}`}
            className={cx(styles, "group flex items-center gap-3 rounded-2xl border-2 border-dashed border-[#D9A64E] bg-[#D9A64E]/10 px-4 py-2.5 transition hover:bg-[#D9A64E]/20")}
          >
            <span className={cx(styles, "font-mono text-xl font-extrabold tracking-[0.2em] text-[#D9A64E]")}>{PROMO_CODE}</span>
            <span className={cx(styles, "text-xs font-semibold text-zinc-300 group-hover:text-white")}>{copied ? "Скопировано ✓" : "Копировать"}</span>
          </button>
          <Link to={`/cart?promo=${PROMO_CODE}`} className={cx(styles, "btn-primary !px-5 !py-3")}>В корзину со скидкой</Link>
          <Link to="/catalog" className={cx(styles, "btn-outline !px-5 !py-3")}>В каталог</Link>
        </div>
      </div>
    </section>
  );
}
