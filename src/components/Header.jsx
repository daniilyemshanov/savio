import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { CONFIG } from "../config.js";
import { useCart } from "../context/CartContext.jsx";
import { useCompare } from "../context/CompareContext.jsx";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";
import { LANGUAGES, useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { CartIcon, CloseIcon, HeartIcon, MenuIcon, ScaleIcon, ShieldIcon, UserIcon } from "./Icons.jsx";

import styles from "./Header.module.css";
import { cx } from "../utils/cx.js";

function SunIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" />
    </svg>
  );
}

function MoonIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  );
}

function Badge({ n }) {
  if (!n) return null;
  return (
    <span className={cx(styles, "btn-gold absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-bold leading-none shadow-[0_0_0_2px_#0A0A0B]")}>
      {n > 99 ? "99+" : n}
    </span>
  );
}

// Иконка с бейджем и подсказкой при наведении/фокусе
function IconLink({ to, label, count, children }) {
  return (
    <NavLink
      to={to}
      aria-label={count ? `${label}: ${count}` : label}
      className={({ isActive }) => cx(styles, (
        `hdr-icon group relative flex h-10 w-10 items-center justify-center rounded-full border transition duration-200 hover:-translate-y-0.5 hover:border-[#D9A64E]/70 hover:text-[#D9A64E] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] ${
          isActive ? "border-[#D9A64E]/70 bg-[#D9A64E]/10 text-[#D9A64E]" : "border-white/10 text-zinc-300"
        }`
      ))}
    >
      {children}
      <Badge n={count} />
      <span
        role="tooltip"
        className={cx(styles, "pointer-events-none absolute left-1/2 top-full z-50 mt-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-md border border-white/10 bg-[#1A1A1F] px-2 py-1 text-[11px] font-medium text-zinc-100 opacity-0 shadow-lg transition duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100")}
      >
        {label}
      </span>
    </NavLink>
  );
}

export default function Header() {
  const { count } = useCart();
  const { count: compareCount } = useCompare();
  const { favorites } = useCatalog();
  const { theme, toggleTheme } = useTheme();
  const { lang, setLang, t } = useLanguage();
  const { user, isAdmin } = useAuth();
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();

  const NAV = [
    { to: "/", label: t.nav.home, end: true },
    { to: "/catalog", label: t.nav.catalog },
    { to: "/about", label: t.nav.about },
    { to: "/support", label: t.nav.support },
  ];

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const link = ({ isActive }) =>
    `hdr-nav-link relative py-1 text-sm font-medium transition hover:text-[#D9A64E] after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:bg-[#D9A64E] after:transition-transform ${
      isActive ? "text-[#D9A64E] after:scale-x-100" : "text-zinc-300 after:scale-x-0 hover:after:scale-x-100"
    }`;

  const icons = (
    <>
      <IconLink to="/compare" label={t.actions.compare} count={compareCount}><ScaleIcon className={cx(styles, "h-5 w-5")} /></IconLink>
      <IconLink to="/favorites" label={t.actions.favorites} count={favorites.count}><HeartIcon className={cx(styles, "h-5 w-5")} /></IconLink>
      <IconLink to="/cart" label={t.actions.cart} count={count}><CartIcon className={cx(styles, "h-5 w-5")} /></IconLink>
      <IconLink to="/profile" label={user ? user.name : t.actions.profile}><UserIcon className={cx(styles, "h-5 w-5")} /></IconLink>
    </>
  );

  const themeLabel = theme === "dark" ? t.actions.themeToLight : t.actions.themeToDark;

  return (
    <>
      <header className={cx(styles, "sticky top-0 z-40 border-b border-[#D9A64E]/25 bg-[#0A0A0B]/90 backdrop-blur-md")}>
        <div className={cx(styles, "container-page flex h-16 items-center justify-between gap-4")}>
          <div className={cx(styles, "flex items-center gap-8")}>
            <Link to="/" className={cx(styles, "hdr-logo flex shrink-0 items-center gap-3")} aria-label={`${CONFIG.STORE_NAME}`}>
              <img src="/assets/logo.png" alt="" className={cx(styles, "h-9 w-auto")} />
              <span className={cx(styles, "font-display text-2xl font-extrabold tracking-wide text-white")}>{CONFIG.STORE_NAME}</span>
            </Link>
            <nav className={cx(styles, "hidden items-center gap-6 md:flex")} aria-label="Main navigation">
              {NAV.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.end} className={(state) => cx(styles, link(state))}>{n.label}</NavLink>
              ))}
            </nav>
          </div>

          <div className={cx(styles, "flex items-center gap-2")}>
            {/* Language switcher (desktop only; on mobile lives inside drawer) */}
            <div className={cx(styles, "hidden md:flex")}>
              <div role="group" aria-label="Language" className="savio-lang-switcher">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLang(l.code)}
                    title={l.name}
                    data-active={lang === l.code ? "true" : "false"}
                    className="savio-lang-btn"
                  >
                    {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Theme toggle button (always visible) */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={themeLabel}
              title={themeLabel}
              className="savio-theme-btn"
            >
              {theme === "dark" ? <SunIcon className="h-5 w-5" /> : <MoonIcon className="h-5 w-5" />}
            </button>

            <div className={cx(styles, "hidden items-center gap-2 md:flex")}>
              {icons}
              {isAdmin && (
                <Link
                  to="/admin"
                  aria-label={t.actions.adminLabel}
                  className={cx(styles, "hdr-admin group relative ml-1 inline-flex h-10 items-center gap-1.5 rounded-full border border-[#D9A64E]/60 bg-[#D9A64E]/10 px-3.5 text-xs font-bold uppercase tracking-wider text-[#D9A64E] transition duration-200 hover:bg-[#D9A64E] hover:text-[#0A0A0B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E]")}
                >
                  <ShieldIcon className={cx(styles, "h-4 w-4")} /> {t.actions.admin}
                </Link>
              )}
            </div>

            {/* Мобильная версия: корзина всегда под рукой + бургер */}
            <div className={cx(styles, "flex items-center gap-2 md:hidden")}>
              <IconLink to="/cart" label={t.actions.cart} count={count}><CartIcon className={cx(styles, "h-5 w-5")} /></IconLink>
              <button
                type="button"
                onClick={() => setOpen((o) => !o)}
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? t.actions.menuClose : t.actions.menuOpen}
                className={cx(styles, "hdr-icon flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-zinc-200 transition hover:border-[#D9A64E] hover:text-[#D9A64E]")}
              >
                {open ? <CloseIcon className={cx(styles, "h-5 w-5")} /> : <MenuIcon className={cx(styles, "h-5 w-5")} />}
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        aria-hidden={!open}
        className={cx(styles, (`md:hidden ${open ? "pointer-events-auto" : "pointer-events-none"}`))}
      >
        <div
          onClick={() => setOpen(false)}
          className={cx(styles, (`fixed inset-0 top-16 z-30 bg-black/60 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`))}
        />
        <nav
          aria-label="Mobile navigation"
          className={cx(styles, (`fixed inset-x-0 top-16 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto border-b border-[#D9A64E]/25 bg-[#0A0A0B] px-4 pb-6 pt-3 shadow-2xl transition duration-300 ease-out ${
            open ? "translate-y-0 opacity-100" : "-translate-y-4 opacity-0"
          }`))}
        >
          <div className={cx(styles, "mb-3 flex items-center justify-between rounded-xl border border-white/10 bg-[#121215] px-3 py-2.5")}>
            <span className={cx(styles, "text-xs font-medium uppercase tracking-wider text-zinc-400")}>Язык / Language</span>
            <div role="group" aria-label="Language" className="savio-lang-switcher">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  tabIndex={open ? 0 : -1}
                  onClick={() => setLang(l.code)}
                  title={l.name}
                  data-active={lang === l.code ? "true" : "false"}
                  className="savio-lang-btn"
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          <div className={cx(styles, "grid gap-1")}>
            {NAV.map((n) => (
              <NavLink
                key={n.to}
                to={n.to}
                end={n.end}
                tabIndex={open ? 0 : -1}
                className={({ isActive }) => cx(styles, (
                  `hdr-mobile-item rounded-xl px-3 py-3 text-base font-medium transition ${
                    isActive ? "bg-[#D9A64E]/10 text-[#D9A64E]" : "text-zinc-200 hover:bg-white/5"
                  }`
                ))}
              >
                {n.label}
              </NavLink>
            ))}
          </div>
          <div className={cx(styles, "my-3 h-px bg-white/10")} />
          <div className={cx(styles, "grid grid-cols-2 gap-2")}>
            {[
              ["/compare", t.actions.compare, compareCount, ScaleIcon],
              ["/favorites", t.actions.favorites, favorites.count, HeartIcon],
              ["/cart", t.actions.cart, count, CartIcon],
              ["/profile", t.actions.profile, 0, UserIcon],
            ].map(([to, label, n, Icon]) => (
              <NavLink
                key={to}
                to={to}
                tabIndex={open ? 0 : -1}
                className={cx(styles, "hdr-mobile-item flex items-center gap-3 rounded-xl border border-white/10 bg-[#121215] px-3 py-3 text-sm text-zinc-200 transition hover:border-[#D9A64E]/60")}
              >
                <Icon className={cx(styles, "h-5 w-5 text-[#D9A64E]")} />
                <span className={cx(styles, "flex-1")}>{label}</span>
                {n > 0 && <span className={cx(styles, "btn-gold rounded-full px-1.5 text-[11px] font-bold")}>{n}</span>}
              </NavLink>
            ))}
          </div>
          {isAdmin && (
            <Link
              to="/admin"
              tabIndex={open ? 0 : -1}
              className={cx(styles, "mt-3 flex items-center justify-center gap-2 rounded-xl border border-[#D9A64E]/60 bg-[#D9A64E]/10 px-3 py-3 text-sm font-bold uppercase tracking-wider text-[#D9A64E]")}
            >
              <ShieldIcon className={cx(styles, "h-4 w-4")} /> {t.actions.admin}
            </Link>
          )}
        </nav>
      </div>
    </>
  );
}
