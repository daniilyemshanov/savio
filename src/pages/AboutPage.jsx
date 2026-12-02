import { useMemo } from "react";
import { useCatalogProducts } from "../hooks/useCatalogProducts.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import AboutHeroSection from "../components/about/AboutHeroSection.jsx";
import AboutStatsSection from "../components/about/AboutStatsSection.jsx";
import AboutChaptersSection from "../components/about/AboutChaptersSection.jsx";
import AboutAdvantagesSection from "../components/about/AboutAdvantagesSection.jsx";
import AboutCtaSection from "../components/about/AboutCtaSection.jsx";
import styles from "./AboutPage.module.css";
import { cx } from "../utils/cx.js";

export default function AboutPage() {
  const { products } = useCatalogProducts();
  const { t } = useLanguage();

  const stats = useMemo(
    () => [
      { value: products.length || "—", label: t.about.statProducts },
      { value: new Set(products.map((p) => p.category)).size || "—", label: t.about.statCategories },
      { value: t.about.statDeliveryVal, label: t.about.statDelivery },
      { value: t.about.statWarrantyVal, label: t.about.statWarranty },
    ],
    [products, t]
  );

  return (
    <div className={cx(styles, "space-y-16 pb-8")}>
      <AboutHeroSection />
      <AboutStatsSection stats={stats} />
      <AboutChaptersSection />
      <AboutAdvantagesSection />
      <AboutCtaSection />
    </div>
  );
}
