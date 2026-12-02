import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/HomePage.module.css";
import { cx } from "../../utils/cx.js";

function openSavioAi(prompt = "") {
  window.dispatchEvent(new CustomEvent("savio:assistant:open", { detail: { prompt } }));
}

function Lines() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 400"
      className={cx(styles, "pointer-events-none absolute inset-0 h-full w-full opacity-50")}
      fill="none"
      stroke="var(--savio-gold)"
      strokeWidth="1"
      preserveAspectRatio="xMaxYMid slice"
    >
      <path d="M330 20 L560 110 L590 280 L420 380 L250 300 Z" strokeOpacity=".35" />
      <path d="M380 60 L540 130 L560 260 L430 340 L300 280 Z" strokeOpacity=".22" />
      <path d="M0 330 L120 270 L240 330" strokeOpacity=".22" />
    </svg>
  );
}

export default function HeroSection() {
  const { t } = useLanguage();

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={cx(styles, "savio-surface relative overflow-hidden rounded-3xl border px-6 py-14 sm:px-12 sm:py-20")}
    >
      <div
        aria-hidden="true"
        className={cx(styles, "pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#D4AF37]/15 blur-3xl")}
      />
      <div
        aria-hidden="true"
        className={cx(styles, "pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#D4AF37]/10 blur-3xl")}
      />
      <Lines />

      <div className={cx(styles, "relative grid items-center gap-10 lg:grid-cols-12")}>
        <motion.div
          initial={{ opacity: 0, x: -24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className={cx(styles, "lg:col-span-7")}
        >
          <span className={cx(styles, "inline-flex items-center gap-2 rounded-full border border-[#C8A863]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--savio-gold)]")}>
            <span className={cx(styles, "h-1.5 w-1.5 rounded-full bg-[var(--savio-gold-vibrant)]")} />
            {t.home.badge}
          </span>
          <h1 className={cx(styles, "mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl")}>
            {t.home.heroTitle1}
            <br />
            <span className={cx(styles, "savio-gold-accent")}>{t.home.heroTitle2}</span>
          </h1>
          <p className={cx(styles, "mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg")}>
            {t.home.heroSubtitle}
          </p>
          <div className={cx(styles, "mt-8 flex flex-wrap gap-3.5")}>
            <Link to="/catalog" className={cx(styles, "btn btn-gold savio-btn-cta-primary px-8 hover:brightness-110")}>
              {t.home.openCatalog}
            </Link>
            <button
              type="button"
              onClick={() => openSavioAi()}
              className={cx(styles, "btn savio-btn-ai-outline px-7 transition hover:-translate-y-0.5")}
            >
              <span aria-hidden="true">✦</span> {t.home.pickWithAi}
            </button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className={cx(styles, "grid grid-cols-2 gap-3 lg:col-span-5")}
        >
          <div className={cx(styles, "savio-surface rounded-2xl border p-5 transition-transform duration-300 hover:-translate-y-1")}>
            <p className={cx(styles, "text-xs uppercase tracking-wider text-zinc-500")}>{t.home.deliveryTitle}</p>
            <p className={cx(styles, "mt-2 font-display text-2xl font-extrabold savio-gold-accent")}>{t.home.deliveryVal}</p>
            <p className={cx(styles, "mt-1 text-xs text-zinc-400")}>{t.home.deliveryDesc}</p>
          </div>
          <div className={cx(styles, "savio-surface rounded-2xl border p-5 transition-transform duration-300 hover:-translate-y-1")}>
            <p className={cx(styles, "text-xs uppercase tracking-wider text-zinc-500")}>{t.home.standardsTitle}</p>
            <p className={cx(styles, "mt-2 font-display text-2xl font-extrabold text-white")}>{t.home.standardsVal}</p>
            <p className={cx(styles, "mt-1 text-xs text-zinc-400")}>{t.home.standardsDesc}</p>
          </div>
          <div className={cx(styles, "savio-surface col-span-2 rounded-2xl border p-5 transition-transform duration-300 hover:-translate-y-1")}>
            <div className={cx(styles, "flex items-center justify-between gap-3")}>
              <div>
                <p className={cx(styles, "text-xs font-semibold uppercase tracking-wider text-[var(--savio-gold)]")}>
                  SAVIO AI
                </p>
                <p className={cx(styles, "mt-1 text-sm text-zinc-200")}>
                  {t.home.aiCardQuote}
                </p>
              </div>
              <button
                type="button"
                onClick={() => openSavioAi(t.home.aiCardPrompt)}
                className={cx(styles, "shrink-0 rounded-full savio-btn-gold-3d px-4 py-2 text-xs font-bold hover:brightness-110")}
              >
                {t.home.ask}
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.section>
  );
}
