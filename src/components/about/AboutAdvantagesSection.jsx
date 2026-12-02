import Reveal from "../Reveal.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/AboutPage.module.css";
import { cx } from "../../utils/cx.js";

const ADV_ICONS = [
  "M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3zM9 12l2 2 4-4",
  "M3 7h11v10H3zM14 10h4l3 3v4h-7M7.500 17.500m-1.500 0a1.500 1.500 0 1 0 3 0a1.500 1.500 0 1 0-3 0M17.500 17.500m-1.500 0a1.500 1.500 0 1 0 3 0a1.500 1.500 0 1 0-3 0",
  "M12 3v18M16.500 7.500c0-1.700-2-3-4.500-3s-4.500 1.300-4.500 3 1.800 2.500 4.500 3 4.500 1.300 4.500 3-2 3-4.500 3-4.500-1.300-4.500-3",
  "M12 3v18M5 7h14M5 7l-2.500 6a3.500 3.500 0 0 0 5 0L5 7zM19 7l-2.500 6a3.500 3.500 0 0 0 5 0L19 7z",
  "M12 3l2.200 5.300L19.500 10l-5.300 2.200L12 17.500l-2.200-5.300L4.500 10l5.300-2.200z",
  "M4 12a8 8 0 1 0 3-6.200M4 4v4h4",
];

function Icon({ d }) {
  return (
    <svg viewBox="0 0 24 24" className={cx(styles, "h-6 w-6")} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export default function AboutAdvantagesSection() {
  const { t } = useLanguage();

  return (
    <Reveal>
      <section>
        <p className={cx(styles, "text-xs font-semibold uppercase tracking-[0.2em] text-[var(--savio-gold)]")}>{t.about.advKicker}</p>
        <h2 className={cx(styles, "mt-1 text-2xl font-bold text-white sm:text-3xl")}>{t.about.advTitle}</h2>
        <div className={cx(styles, "mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3")}>
          {t.about.advantages.map((a, i) => (
            <Reveal key={a.title} delay={(i % 3) * 80} className={cx(styles, "h-full")}>
              <article className={cx(styles, "savio-surface h-full rounded-2xl border p-5 transition-all duration-300 hover:-translate-y-1")}>
                <span className={cx(styles, "flex h-11 w-11 items-center justify-center rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 text-[var(--savio-gold)]")}>
                  <Icon d={ADV_ICONS[i]} />
                </span>
                <h3 className={cx(styles, "mt-4 font-display text-lg font-bold text-white")}>{a.title}</h3>
                <p className={cx(styles, "mt-2 text-sm leading-relaxed text-zinc-400")}>{a.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </Reveal>
  );
}
