import { formatPrice } from "../lib/format.js";

// Шаблонная карточка товара — меняйте разметку и классы как угодно
export default function ProductCard({ product }) {
  return (
    <article className="card flex flex-col overflow-hidden">
      <img src={`/${product.image}`} alt={product.title} className="aspect-square w-full bg-zinc-100 object-cover" loading="lazy" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs text-zinc-500">{product.category}</p>
        <h2 className="font-medium">{product.title}</h2>
        <p className="mt-auto text-lg font-bold">{formatPrice(product.price)}</p>
        <button className="btn-primary w-full">В корзину</button>
      </div>
    </article>
  );
}
