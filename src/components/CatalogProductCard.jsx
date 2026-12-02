import { PLACEHOLDER_IMAGE } from "../utils/catalogContract.js";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import StarRating from "./StarRating.jsx";
import FavoriteButton from "./FavoriteButton.jsx";
import CompareButton from "./CompareButton.jsx";
import AddToCartButton from "./AddToCartButton.jsx";

import styles from "./CatalogProductCard.module.css";
import { cx } from "../utils/cx.js";
// Карточка товара. Принимает НОРМАЛИЗОВАННЫЙ товар (см. contract.js → normalizeProduct).
export default function ProductCard({ product }) {
  const { Link, routes, formatPrice } = useCatalog();
  const { t } = useLanguage();
  const href = routes.product(product.id);
  const imgSrc = product.image || PLACEHOLDER_IMAGE;

  return (
    <article className={cx(styles, "group flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#121215] transition-all duration-300 hover:-translate-y-1 hover:border-[#D9A64E]/60 hover:shadow-[0_14px_34px_-12px_rgba(217,166,78,0.22)]")}>
      <div className={cx(styles, "relative overflow-hidden bg-[#0A0A0B]")}>
        <Link href={href} aria-label={product.title} className={cx(styles, "block")}>
          <img
            src={imgSrc}
            alt={product.title}
            loading="lazy"
            style={{ padding: "14px" }}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = PLACEHOLDER_IMAGE;
            }}
            className={cx(styles, (`aspect-square w-full bg-[#121215] object-contain transition duration-500 group-hover:scale-[1.04] ${product.inStock ? "" : "opacity-55"}`))}
          />
        </Link>
        <div className={cx(styles, "absolute right-3 top-3 flex items-center gap-1.5")}>
          <CompareButton productId={product.id} />
          <FavoriteButton productId={product.id} />
        </div>
        {product.discount > 0 && (
          <span className={cx(styles, "absolute left-3 top-3 rounded-full bg-[#D9A64E] px-2.5 py-1 text-xs font-bold text-[#0A0A0B] shadow-md")}>
            −{product.discount}%
          </span>
        )}
        {!product.inStock && (
          <span className={cx(styles, "absolute bottom-3 left-3 rounded-full border border-red-400/60 bg-red-950/85 px-2.5 py-1 text-[11px] font-semibold text-red-200 backdrop-blur")}>
            {t.common.outOfStock}
          </span>
        )}
      </div>

      <div className={cx(styles, "flex flex-1 flex-col gap-2 p-4")}>
        <div className={cx(styles, "flex items-center justify-between gap-2")}>
          <span className={cx(styles, "text-[11px] font-medium uppercase tracking-wider text-zinc-500")}>{product.category}</span>
          <StarRating rating={product.rating} />
        </div>
        <Link href={href} className={cx(styles, "line-clamp-2 font-medium leading-snug text-white transition-colors hover:text-[#D9A64E]")}>
          {product.title}
        </Link>
        <div className={cx(styles, "mt-auto flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5 pt-2")}>
          <span className={cx(styles, "whitespace-nowrap text-lg font-bold tracking-tight text-white")}>
            {formatPrice(product.price)}
          </span>
          {product.oldPrice && (
            <span className={cx(styles, "whitespace-nowrap text-sm text-zinc-500 line-through")}>
              {formatPrice(product.oldPrice)}
            </span>
          )}
        </div>
        <AddToCartButton product={product} className={cx(styles, "mt-1 w-full")} />
      </div>
    </article>
  );
}
