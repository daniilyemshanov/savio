import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/HomePage.module.css";
import { cx } from "../../utils/cx.js";

export default function CategoriesSection({ categories }) {
  const { t } = useLanguage();
  if (!categories.length) return null;

  return (
    <Reveal>
      <section aria-label={t.home.categoriesLabel} className={cx(styles, "flex flex-wrap items-center gap-3")}>
        <span className={cx(styles, "mr-1 text-xs font-semibold uppercase tracking-wider text-zinc-500")}>
          {t.home.categoriesLabel}
        </span>
        {categories.map((c) => (
          <Link
            key={c}
            to={`/catalog?category=${encodeURIComponent(c)}`}
            className={cx(styles, "savio-surface rounded-full border px-5 py-2 text-sm text-zinc-200 transition hover:border-[#D4AF37] hover:text-[#D4AF37]")}
          >
            {c}
          </Link>
        ))}
      </section>
    </Reveal>
  );
}
