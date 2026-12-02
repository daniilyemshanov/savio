import Reveal from "../Reveal.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/HomePage.module.css";
import { cx } from "../../utils/cx.js";

function openSavioAi(prompt = "") {
  window.dispatchEvent(new CustomEvent("savio:assistant:open", { detail: { prompt } }));
}

export default function AiBannerSection() {
  const { t } = useLanguage();

  return (
    <Reveal>
      <section className={cx(styles, "savio-surface relative overflow-hidden rounded-3xl border p-6 sm:p-10")}>
        <div
          aria-hidden="true"
          className={cx(styles, "pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-[#D4AF37]/12 blur-3xl")}
        />
        <div className={cx(styles, "relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center")}>
          <div className={cx(styles, "max-w-xl")}>
            <span className={cx(styles, "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--savio-gold)]")}>
              {t.home.aiBannerKicker}
            </span>
            <h2 className={cx(styles, "mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl")}>
              {t.home.aiBannerTitle}
            </h2>
            <p className={cx(styles, "mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base")}>
              {t.home.aiBannerDesc}
            </p>
            <div className={cx(styles, "mt-5 flex flex-wrap gap-2")}>
              {t.home.aiPrompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => openSavioAi(prompt)}
                  className={cx(styles, "rounded-full border border-white/15 bg-[#0A0A0B]/70 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#D4AF37] hover:text-[#D4AF37]")}
                >
                  «{prompt}»
                </button>
              ))}
            </div>
          </div>

          <div className={cx(styles, "flex shrink-0 flex-col items-start gap-3 sm:flex-row lg:flex-col lg:items-end")}>
            <button
              type="button"
              onClick={() => openSavioAi()}
              className={cx(styles, "btn savio-btn-gold-3d px-8 hover:brightness-110")}
            >
              <span aria-hidden="true">✦</span> {t.home.aiBannerBtn}
            </button>
            <span className={cx(styles, "text-xs text-zinc-500")}>{t.home.aiBannerNote}</span>
          </div>
        </div>
      </section>
    </Reveal>
  );
}
