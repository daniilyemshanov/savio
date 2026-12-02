import { useEffect, useRef, useState } from "react";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

import styles from "./AddToCartButton.module.css";
export default function AddToCartButton({ product, qty = 1, className = "", size = "md" }) {
  const { addToCart } = useCatalog();
  const { t } = useLanguage();
  const [done, setDone] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const disabled = !product.inStock;
  const sizeClass = size === "lg" ? styles.large : styles.medium;
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        addToCart(product, qty);
        setDone(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setDone(false), 1600);
      }}
      className={[
        styles.button,
        sizeClass,
        disabled ? styles.disabled : done ? styles.done : styles.ready,
        className,
      ].filter(Boolean).join(" ")}
    >
      {disabled ? t.common.outOfStock : done ? `${t.common.added} ✓` : t.common.addToCart}
    </button>
  );
}
