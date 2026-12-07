import { useCatalog } from "../CatalogProvider.jsx";

// Кнопка «Сравнить» с иконкой весов и золотым активным состоянием
export default function CompareButton({ productId, className = "", withLabel = false }) {
  const { compare } = useCatalog();
  const active = compare.isCompared(productId);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? "Убрать из сравнения" : "Добавить к сравнению"}
      title={active ? "Убрать из сравнения" : "Сравнить товар"}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        compare.toggle(productId);
      }}
      className={`inline-flex items-center justify-center gap-2 rounded-full border transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] ${
        active
          ? "border-[#D9A64E] bg-[#D9A64E]/15 text-[#D9A64E] shadow-[0_0_16px_rgba(217,166,78,0.22)]"
          : "border-white/15 bg-black/60 text-white hover:border-[#D9A64E] hover:text-[#D9A64E]"
      } ${withLabel ? "px-4 py-2 text-sm font-semibold" : "h-9 w-9"} ${className}`}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-[18px] w-[18px]"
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
      {withLabel && <span>{active ? "В сравнении" : "Сравнить"}</span>}
    </button>
  );
}
