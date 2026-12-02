import { useMemo } from "react";
import { useCatalogProducts } from "../hooks/useCatalogProducts.js";
import HeroSection from "../components/home/HeroSection.jsx";
import CategoriesSection from "../components/home/CategoriesSection.jsx";
import PopularProductsSection from "../components/home/PopularProductsSection.jsx";
import ValuePropsSection from "../components/home/ValuePropsSection.jsx";
import AiBannerSection from "../components/home/AiBannerSection.jsx";
import EcosystemSection from "../components/home/EcosystemSection.jsx";
import styles from "./HomePage.module.css";
import { cx } from "../utils/cx.js";

export default function HomePage() {
  const { products, loading } = useCatalogProducts();
  const top = useMemo(
    () => [...products].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 10),
    [products]
  );
  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);

  return (
    <div className={cx(styles, "space-y-16 pb-8")}>
      <HeroSection />
      <CategoriesSection categories={categories} />
      <PopularProductsSection products={top} loading={loading} />
      <ValuePropsSection />
      <AiBannerSection />
      <EcosystemSection />
    </div>
  );
}
