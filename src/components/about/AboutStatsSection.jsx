import Reveal from "../Reveal.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/AboutPage.module.css";
import { cx } from "../../utils/cx.js";

export default function AboutStatsSection({ stats }) {
  const { t } = useLanguage();

  return (
    <Reveal>
      <section aria-label={t.about.badge} className={cx(styles, "grid grid-cols-2 gap-3 lg:grid-cols-4")}>
        {stats.map((s, i) => (
          <Reveal key={s.label} delay={i * 70} className={cx(styles, "h-full")}>
            <div className={cx(styles, "savio-surface h-full rounded-2xl border p-5 text-center transition hover:-translate-y-1")}>
              <p className={cx(styles, "font-display text-3xl font-extrabold savio-gold-accent")}>{s.value}</p>
              <p className={cx(styles, "mt-1 text-xs uppercase tracking-wider text-zinc-500")}>{s.label}</p>
            </div>
          </Reveal>
        ))}
      </section>
    </Reveal>
  );
}
