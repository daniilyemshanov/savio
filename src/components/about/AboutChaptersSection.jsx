import Reveal from "../Reveal.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/AboutPage.module.css";
import { cx } from "../../utils/cx.js";

export default function AboutChaptersSection() {
  const { t } = useLanguage();

  return (
    <Reveal>
      <section>
        <p className={cx(styles, "text-xs font-semibold uppercase tracking-[0.2em] text-[var(--savio-gold)]")}>{t.about.storyKicker}</p>
        <h2 className={cx(styles, "mt-1 text-2xl font-bold text-white sm:text-3xl")}>{t.about.storyTitle}</h2>
        <div className={cx(styles, "relative mt-8 space-y-4 border-l border-[#D4AF37]/30 pl-6 sm:pl-10")}>
          {t.about.chapters.map((c, i) => (
            <Reveal key={c.num} delay={i * 90}>
              <article className={cx(styles, "savio-surface relative rounded-2xl border p-6 transition hover:-translate-y-0.5")}>
                <span className={cx(styles, "absolute -left-[31px] top-7 h-3 w-3 rounded-full bg-[#D4AF37] ring-4 ring-[var(--savio-bg)] sm:-left-[47px]")} aria-hidden="true" />
                <span className={cx(styles, "font-display text-2xl font-extrabold savio-gold-accent")}>{c.num}</span>
                <h3 className={cx(styles, "mt-2 font-display text-xl font-bold text-white")}>{c.title}</h3>
                <p className={cx(styles, "mt-2 text-sm leading-relaxed text-zinc-400 sm:text-base")}>{c.text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>
    </Reveal>
  );
}
