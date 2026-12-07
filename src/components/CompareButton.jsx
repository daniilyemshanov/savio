import { useCatalog } from "../context/CatalogContext.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

import styles from "./CompareButton.module.css";
import { cx } from "../utils/cx.js";

const LABELS = {
  ru: { add: "Добавить к сравнению", remove: "Убрать из сравнения", title: "Сравнить товар", shortAdd: "Сравнить", shortActive: "В сравнении" },
  uz: { add: "Taqqoslashga qo'shish", remove: "Taqqoslashdan olib tashlash", title: "Mahsulotni taqqoslash", shortAdd: "Taqqoslash", shortActive: "Taqqoslashda" },
  en: { add: "Add to compare", remove: "Remove from compare", title: "Compare product", shortAdd: "Compare", shortActive: "Compared" },
};

export default function CompareButton({ productId, className = "", withLabel = false }) {
  const { compare } = useCatalog();
  const { lang } = useLanguage();
  const l = LABELS[lang] || LABELS.ru;
  const active = compare.isCompared(productId);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? l.remove : l.add}
      title={active ? l.remove : l.title}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        compare.toggle(productId);
      }}
      className={cx(styles, (`inline-flex items-center justify-center gap-2 rounded-full border backdrop-blur-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] ${
        active
          ? "border-[#D9A64E] bg-[#0A0A0B]/85 text-[#D9A64E] shadow-[0_0_16px_rgba(217,166,78,0.22)]"
          : "border-white/25 bg-[#0A0A0B]/85 text-white hover:border-[#D9A64E] hover:text-[#D9A64E]"
      } ${withLabel ? "px-4 py-2 text-sm font-semibold" : "h-9 w-9"} ${className}`))}
    >
      <svg
        viewBox="0 0 24 24"
        className={cx(styles, "h-[18px] w-[18px]")}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M12 3v18" />
        <path d="M5 7h14" />
        <path d="M5 7l-2.5 6a3.5 3.5 0 0 0 5 0L5 7z" />
        <path d="M19 7l-2.5 6a3.5 3.5 0 0 0 5 0L19 7z" />
        <path d="M8 21h8" />
      </svg>
      {withLabel && <span>{active ? l.shortActive : l.shortAdd}</span>}
    </button>
  );
}
