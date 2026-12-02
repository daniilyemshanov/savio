import { motion } from "framer-motion";
import ProductCard from "./CatalogProductCard.jsx";

import styles from "./ProductGrid.module.css";
import { cx } from "../utils/cx.js";

export default function ProductGrid({ products, loading = false }) {
  if (loading) {
    return (
      <div className={cx(styles, "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4")} aria-busy="true">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className={cx(styles, "h-72 animate-pulse rounded-2xl border border-white/10 bg-[#141416]")} />
        ))}
      </div>
    );
  }
  return (
    <div className={cx(styles, "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 xl:grid-cols-4")}>
      {products.map((p, idx) => (
        <motion.div
          key={p.id}
          initial={{ opacity: 0, y: 28, scale: 0.98 }}
          whileInView={{ opacity: 1, y: 0, scale: 1 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.45, delay: (idx % 4) * 0.05, ease: [0.16, 1, 0.3, 1] }}
        >
          <ProductCard product={p} />
        </motion.div>
      ))}
    </div>
  );
}
