import { formatPrice } from "../lib/format.js";
import { PLACEHOLDER_IMAGE } from "../features/catalog/contract.js";

// Шаблонная карточка товара — единый тёмный стиль SAVIO
export default function ProductCard({ product }) {
  const src = product.image ? (product.image.startsWith("/") || product.image.startsWith("http") || product.image.startsWith("data:") ? product.image : `/${product.image}`) : PLACEHOLDER_IMAGE;
  return (
    <article className="card flex flex-col overflow-hidden">
      <img
        src={src}
        alt={product.title}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = PLACEHOLDER_IMAGE;
        }}
        className="aspect-square w-full bg-[#121215] object-cover"
        loading="lazy"
      />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs text-zinc-500">{product.category}</p>
        <h2 className="font-medium text-white">{product.title}</h2>
        <p className="mt-auto text-lg font-bold text-white">{formatPrice(product.price)}</p>
        <button className="btn-primary w-full">В корзину</button>
      </div>
    </article>
  );
}
