import { useEffect, useRef, useState } from "react";
import { useCatalog } from "../CatalogProvider.jsx";

// Кнопка «В корзину». Корзину не хранит — вызывает addToCart(product, qty) из CatalogProvider.
export default function AddToCartButton({ product, qty = 1, className = "", size = "md" }) {
  const { addToCart } = useCatalog();
  const [done, setDone] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const disabled = !product.inStock;
  const pad = size === "lg" ? "px-6 py-3 text-base" : "px-4 py-2 text-sm";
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
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] focus-visible:ring-offset-2 focus-visible:ring-offset-black disabled:cursor-not-allowed disabled:bg-zinc-800 disabled:text-zinc-500 ${pad} ${
        done ? "bg-emerald-500 text-black" : "bg-[#D9A64E] text-black hover:bg-[#e6b865]"
      } ${className}`}
    >
      {disabled ? "Нет в наличии" : done ? "Добавлено ✓" : "В корзину"}
    </button>
  );
}
