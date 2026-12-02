import { Link } from "react-router-dom";
import Reveal from "../Reveal.jsx";
import ProductCarousel from "../ProductCarousel.jsx";
import ProductGrid from "../ProductGrid.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import styles from "../../pages/HomePage.module.css";
import { cx } from "../../utils/cx.js";

export default function PopularProductsSection({ products, loading }) {
  const { t } = useLanguage();

  return (
    <Reveal>
      <section>
        <div className={cx(styles, "mb-6 flex flex-wrap items-end justify-between gap-3")}>
          <div>
            <p className={cx(styles, "text-xs font-semibold uppercase tracking-[0.2em] text-[var(--savio-gold)]")}>{t.home.popularKicker}</p>
            <h2 className={cx(styles, "mt-1 text-2xl font-bold text-white sm:text-3xl")}>{t.home.popularTitle}</h2>
          </div>
          <Link to="/catalog" className={cx(styles, "text-sm font-medium text-[var(--savio-gold)] transition hover:opacity-80")}>
            {t.home.viewAllCatalog}
          </Link>
        </div>
        {loading ? <ProductGrid products={[]} loading /> : <ProductCarousel products={products} />}
      </section>
    </Reveal>
  );
}
