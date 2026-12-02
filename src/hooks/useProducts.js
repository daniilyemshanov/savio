import { useEffect, useState } from "react";
import { getProducts } from "../services/api.js";

// Загружает товары один раз при открытии страницы.
// enabled=false — не загружать (товары уже есть из другого источника).
export function useProducts(enabled = true) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(enabled);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!enabled) return;
    getProducts()
      .then(setProducts)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [enabled]);

  return { products, loading, error };
}
