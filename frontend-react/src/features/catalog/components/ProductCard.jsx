import { PLACEHOLDER_IMAGE } from "../contract.js";
import { useCatalog } from "../CatalogProvider.jsx";
import StarRating from "./StarRating.jsx";
import FavoriteButton from "./FavoriteButton.jsx";
import AddToCartButton from "./AddToCartButton.jsx";

// Карточка товара. Принимает НОРМАЛИЗОВАННЫЙ товар (см. contract.js → normalizeProduct).
export default function ProductCard({ product }) {
  const { Link, routes, formatPrice } = useCatalog();
  const href = routes.product(product.id);
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#141416] transition hover:border-[#D9A64E]/50">
      <div className="relative">
        <Link href={href} aria-label={product.title}>
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = PLACEHOLDER_IMAGE;
            }}
            className={`aspect-square w-full bg-[#1b1b1e] object-cover transition duration-300 group-hover:scale-[1.03] ${product.inStock ? "" : "opacity-50"}`}
          />
        </Link>
        <FavoriteButton productId={product.id} className="absolute right-3 top-3" />
        {product.discount > 0 && (
          <span className="absolute left-3 top-3 rounded-full bg-[#D9A64E] px-2.5 py-1 text-xs font-bold text-black">−{product.discount}%</span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs uppercase tracking-wider text-zinc-500">{product.category}</span>
          <StarRating rating={product.rating} />
        </div>
        <Link href={href} className="line-clamp-2 font-medium leading-snug text-white hover:text-[#D9A64E]">
          {product.title}
        </Link>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 pt-1">
          <span className="whitespace-nowrap text-lg font-bold text-white">{formatPrice(product.price)}</span>
          {product.oldPrice && <span className="whitespace-nowrap text-sm text-zinc-500 line-through">{formatPrice(product.oldPrice)}</span>}
        </div>
        <AddToCartButton product={product} className="w-full" />
      </div>
    </article>
  );
}
