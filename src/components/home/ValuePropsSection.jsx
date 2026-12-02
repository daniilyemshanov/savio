import Reveal from "../Reveal.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/HomePage.module.css";
import { cx } from "../../utils/cx.js";

const VALUE_ICONS = [
  (
    <svg key="shield" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3z" />
      <path d="M9 12l2 2 4-4" />
    </svg>
  ),
  (
    <svg key="truck" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 7h11v10H3z" />
      <path d="M14 10h4l3 3v4h-7" />
      <circle cx="7.5" cy="17.5" r="1.5" />
      <circle cx="17.5" cy="17.5" r="1.5" />
    </svg>
  ),
  (
    <svg key="ai" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3l2.2 5.3L19.5 10l-5.3 2.2L12 17.5l-2.2-5.3L4.5 10l5.3-2.2z" />
      <path d="M18.5 16.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" />
    </svg>
  ),
  (
    <svg key="scale" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3v18" />
      <path d="M5 7h14" />
      <path d="M5 7l-2.5 6a3.5 3.5 0 0 0 5 0L5 7z" />
      <path d="M19 7l-2.5 6a3.5 3.5 0 0 0 5 0L19 7z" />
    </svg>
  ),
];

export default function ValuePropsSection() {
  const { t } = useLanguage();

  return (
    <Reveal>
      <section>
        <div className={cx(styles, "mb-6")}>
          <p className={cx(styles, "text-xs font-semibold uppercase tracking-[0.2em] text-[var(--savio-gold)]")}>{t.home.whyKicker}</p>
          <h2 className={cx(styles, "mt-1 text-2xl font-bold text-white sm:text-3xl")}>{t.home.whyTitle}</h2>
        </div>
        <div className={cx(styles, "grid gap-4 sm:grid-cols-2 lg:grid-cols-4")}>
          {t.home.valueProps.map((item, idx) => (
            <Reveal key={item.title} delay={idx * 80}>
              <article className={cx(styles, "savio-surface flex h-full flex-col rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1.5")}>
                <div className={cx(styles, "flex items-center justify-between gap-3")}>
                  <span className={cx(styles, "flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[var(--savio-gold)]")}>
                    {VALUE_ICONS[idx]}
                  </span>
                  <span className={cx(styles, "rounded-full border border-white/10 bg-[#1A1A1F] px-2.5 py-1 text-[11px] font-medium text-zinc-400")}>
                    {item.badge}
                  </span>
                </div>
                <h3 className={cx(styles, "mt-4 font-display text-lg font-bold text-white")}>{item.title}</h3>
                <p className={cx(styles, "mt-2 text-sm leading-relaxed text-zinc-400")}>{item.desc}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </Reveal>
  );
}
