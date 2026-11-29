import { useCatalog } from "../CatalogProvider.jsx";

// Кнопка-сердечко. Используйте где угодно: <FavoriteButton productId={p.id} />
export default function FavoriteButton({ productId, className = "", withLabel = false }) {
  const { favorites } = useCatalog();
  const active = favorites.isFavorite(productId);
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Убрать из избранного" : "Добавить в избранное"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        favorites.toggle(productId);
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full border transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c9a876] ${
        active
          ? "border-[#c9a876] bg-[#c9a876]/15 text-[#c9a876]"
          : "border-white/15 bg-black/50 text-white hover:border-[#c9a876] hover:text-[#c9a876]"
      } ${withLabel ? "px-4 py-2 text-sm font-semibold" : "h-9 w-9"} ${className}`}
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.7 3.7 4.5 7 4.5c2 0 3.4 1 5 3 1.6-2 3-3 5-3 3.3 0 5.4 3.2 4.2 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
      </svg>
      {withLabel && <span>{active ? "В избранном" : "В избранное"}</span>}
    </button>
  );
}
