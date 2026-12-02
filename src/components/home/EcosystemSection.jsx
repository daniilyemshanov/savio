import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/HomePage.module.css";
import { cx } from "../../utils/cx.js";

export default function EcosystemSection() {
  const { t } = useLanguage();

  return (
    <Reveal>
      <section className={cx(styles, "savio-surface rounded-3xl border p-6 sm:p-10")}>
        <div className={cx(styles, "grid gap-8 lg:grid-cols-12")}>
          <div className={cx(styles, "lg:col-span-5")}>
            <p className={cx(styles, "text-xs font-semibold uppercase tracking-[0.2em] text-[var(--savio-gold)]")}>{t.home.platformKicker}</p>
            <h2 className={cx(styles, "mt-2 font-display text-2xl font-bold text-white sm:text-3xl")}>
              {t.home.platformTitle}
            </h2>
            <p className={cx(styles, "mt-3 text-sm leading-relaxed text-zinc-400")}>
              {t.home.platformDesc}
            </p>
            <div className={cx(styles, "mt-6 flex flex-wrap gap-3 text-xs text-zinc-300")}>
              <span className={cx(styles, "rounded-full border border-white/10 bg-[#1A1A1F] px-3.5 py-1.5")}>{t.home.pillSupport}</span>
              <span className={cx(styles, "rounded-full border border-white/10 bg-[#1A1A1F] px-3.5 py-1.5")}>{t.home.pillReturn}</span>
              <span className={cx(styles, "rounded-full border border-white/10 bg-[#1A1A1F] px-3.5 py-1.5")}>{t.home.pillBrands}</span>
            </div>
            <Link to="/about" className={cx(styles, "mt-6 inline-block text-sm font-medium text-[var(--savio-gold)] transition hover:opacity-80")}>
              {t.home.moreAbout}
            </Link>
          </div>

          <div className={cx(styles, "grid gap-4 sm:grid-cols-3 lg:col-span-7")}>
            {t.home.steps.map((step, idx) => (
              <Reveal key={step.num} delay={idx * 90} className={cx(styles, "h-full")}>
                <div className={cx(styles, "savio-surface h-full rounded-2xl border p-5 transition hover:-translate-y-1")}>
                  <span className={cx(styles, "font-display text-2xl font-extrabold savio-gold-accent")}>{step.num}</span>
                  <h3 className={cx(styles, "mt-3 font-display text-base font-bold text-white")}>{step.title}</h3>
                  <p className={cx(styles, "mt-2 text-xs leading-relaxed text-zinc-400")}>{step.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </Reveal>
  );
}
