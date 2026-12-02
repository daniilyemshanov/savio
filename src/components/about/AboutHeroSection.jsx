import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/AboutPage.module.css";
import { cx } from "../../utils/cx.js";

export default function AboutHeroSection() {
  const { t } = useLanguage();

  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
      className={cx(styles, "savio-surface relative overflow-hidden rounded-3xl border px-6 py-16 sm:px-12 sm:py-24")}
    >
      <div aria-hidden="true" className={cx(styles, "pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#D4AF37]/15 blur-3xl")} />
      <svg aria-hidden="true" viewBox="0 0 600 400" className={cx(styles, "pointer-events-none absolute inset-0 h-full w-full opacity-50")} fill="none" stroke="var(--savio-gold)" strokeWidth="1" preserveAspectRatio="xMaxYMid slice">
        <path d="M330 20 L560 110 L590 280 L420 380 L250 300 Z" strokeOpacity=".35" />
        <path d="M380 60 L540 130 L560 260 L430 340 L300 280 Z" strokeOpacity=".22" />
      </svg>
      <div className={cx(styles, "relative max-w-3xl")}>
        <span className={cx(styles, "inline-flex items-center gap-2 rounded-full border border-[#C8A863]/40 bg-[#D4AF37]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--savio-gold)]")}>
          <span className={cx(styles, "h-1.5 w-1.5 rounded-full bg-[var(--savio-gold-vibrant)]")} /> {t.about.badge}
        </span>
        <h1 className={cx(styles, "mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl")}>
          {t.about.heroTitle1}<span className={cx(styles, "savio-gold-accent")}>{t.about.heroTitle2}</span>
        </h1>
        <p className={cx(styles, "mt-6 max-w-2xl text-base leading-relaxed text-zinc-400 sm:text-lg")}>
          {t.about.heroSubtitle}
        </p>
        <div className={cx(styles, "mt-8 flex flex-wrap gap-3.5")}>
          <Link to="/catalog" className={cx(styles, "btn btn-gold savio-btn-cta-primary px-8 hover:brightness-110")}>{t.common.openCatalog}</Link>
          <Link to="/" className={cx(styles, "btn savio-btn-ai-outline px-7")}>{t.common.toHome}</Link>
        </div>
      </div>
    </motion.section>
  );
}
