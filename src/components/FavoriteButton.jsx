import { useCatalog } from "../context/CatalogContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

import styles from "./FavoriteButton.module.css";
import { cx } from "../utils/cx.js";

const LABELS = {
  ru: { add: "Добавить в избранное", remove: "Убрать из избранного", shortAdd: "В избранное", shortActive: "В избранном" },
  uz: { add: "Saralanganlarga qo'shish", remove: "Saralanganlardan olib tashlash", shortAdd: "Saralanganlarga", shortActive: "Saralangan" },
  en: { add: "Add to favorites", remove: "Remove from favorites", shortAdd: "Favorite", shortActive: "Favorited" },
};

export default function FavoriteButton({ productId, className = "", withLabel = false }) {
  const { favorites } = useCatalog();
  const { lang } = useLanguage();
  const l = LABELS[lang] || LABELS.ru;
  const active = favorites.isFavorite(productId);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? l.remove : l.add}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        favorites.toggle(productId);
      }}
      className={cx(styles, (`inline-flex items-center justify-center gap-2 rounded-full border backdrop-blur-sm transition focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] ${
        active
          ? "border-[#D9A64E] bg-[#0A0A0B]/85 text-[#D9A64E]"
          : "border-white/25 bg-[#0A0A0B]/85 text-white hover:border-[#D9A64E] hover:text-[#D9A64E]"
      } ${withLabel ? "px-4 py-2 text-sm font-semibold" : "h-9 w-9"} ${className}`))}
    >
      <svg viewBox="0 0 24 24" className={cx(styles, "h-5 w-5")} fill={active ? "currentColor" : "none"} stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.7 3.7 4.5 7 4.5c2 0 3.4 1 5 3 1.6-2 3-3 5-3 3.3 0 5.4 3.2 4.2 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" />
      </svg>
      {withLabel && <span>{active ? l.shortActive : l.shortAdd}</span>}
    </button>
  );
}
