import { Link, useLocation } from "react-router-dom";
import { CONFIG } from "../config.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useCompare } from "../context/CompareContext.jsx";
import Reveal from "./Reveal.jsx";

import styles from "./Footer.module.css";
import { cx } from "../utils/cx.js";

export default function Footer() {
  const { t } = useLanguage();
  const { isAdmin } = useAuth();
  const { count: compareCount } = useCompare();
  const { pathname } = useLocation();
  const compareActive = compareCount > 0 && pathname !== "/compare";

  const COLUMNS = [
    {
      title: t.footer.shop,
      links: [
        ["/", t.nav.home],
        ["/catalog", t.nav.catalog],
        ["/compare", t.actions.compare],
        ["/favorites", t.actions.favorites],
        ["/cart", t.actions.cart],
      ],
    },
    {
      title: t.footer.company,
      links: [
        ["/about", t.nav.about],
        ["/support", t.footer.supportLink],
        ["/support#faq", t.footer.faq],
      ],
    },
    {
      title: t.footer.account,
      links: [
        ["/profile", t.actions.profile],
        ["/profile#tickets", t.footer.tickets],
        ...(isAdmin ? [["/admin", t.footer.adminPanel]] : []),
      ],
    },
  ];

  return (
    <footer className={cx(styles, "mt-14 border-t border-[#D4AF37]/25 bg-[#0F1115]/90 text-sm text-zinc-500 transition-colors duration-300", compareActive && "pb-24")}>
      <Reveal y={22}>
        <div className={cx(styles, "container-page grid gap-10 py-12 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]")}>
        <div className={cx(styles, "max-w-xs")}>
          <Link to="/" className={cx(styles, "flex items-center gap-3")}>
            <img src="/assets/logo.png" alt="" className={cx(styles, "h-9 w-auto")} />
            <span className={cx(styles, "font-display text-2xl font-extrabold tracking-wide text-white")}>{CONFIG.STORE_NAME}</span>
          </Link>
          <p className={cx(styles, "mt-4 leading-relaxed")}>{t.footer.desc}</p>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className={cx(styles, "text-xs font-semibold uppercase tracking-[0.18em] text-[#D4AF37]")}>{col.title}</h3>
            <ul className={cx(styles, "mt-4 space-y-2.5")}>
              {col.links.map(([to, label]) => (
                <li key={to}>
                  <Link to={to} className={cx(styles, "transition hover:text-[#D4AF37]")}>{label}</Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        </div>
      </Reveal>
      <div className={cx(styles, "border-t border-white/5")}>
        <div className={cx(styles, "container-page flex flex-wrap items-center justify-between gap-2 py-5 text-xs text-zinc-600")} style={{ paddingRight: "6.5rem" }}>
          <span>© {new Date().getFullYear()} {CONFIG.STORE_NAME}. {t.footer.copyright}</span>
          <span className={styles.devCredit}>
            <span className={styles.devLabel}>{t.footer.devLabel}</span>
            <a
              href="https://yemshanov.dev"
              target="_blank"
              rel="noopener noreferrer"
              className={styles.devLink}
            >
              yemshanov.dev
            </a>
          </span>
          <span>{t.footer.location}</span>
        </div>
      </div>
    </footer>
  );
}
