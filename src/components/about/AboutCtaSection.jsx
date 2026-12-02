import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/AboutPage.module.css";
import { cx } from "../../utils/cx.js";

export default function AboutCtaSection() {
  const { t } = useLanguage();

  return (
    <Reveal>
      <section className={cx(styles, "savio-surface relative overflow-hidden rounded-3xl border p-8 text-center sm:p-12")}>
        <div aria-hidden="true" className={cx(styles, "pointer-events-none absolute left-1/2 top-0 h-56 w-56 -translate-x-1/2 rounded-full bg-[#D4AF37]/12 blur-3xl")} />
        <h2 className={cx(styles, "relative font-display text-2xl font-extrabold text-white sm:text-3xl")}>{t.about.ctaTitle}</h2>
        <p className={cx(styles, "relative mx-auto mt-3 max-w-lg text-sm text-zinc-300")}>{t.about.ctaSubtitle}</p>
        <div className={cx(styles, "relative mt-6 flex flex-wrap justify-center gap-3")}>
          <Link to="/catalog" className={cx(styles, "btn btn-gold savio-btn-cta-primary px-8 hover:brightness-110")}>{t.common.toCatalog}</Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("savio:assistant:open", { detail: { prompt: "" } }))}
            className={cx(styles, "btn savio-btn-ai-outline px-7")}
          >
            <span aria-hidden="true">✦</span> {t.about.ctaAskAi}
          </button>
        </div>
      </section>
    </Reveal>
  );
}
