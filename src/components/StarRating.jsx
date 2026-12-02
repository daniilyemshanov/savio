import styles from "./StarRating.module.css";
import { cx } from "../utils/cx.js";
export default function StarRating({ rating, reviews, className = "" }) {
  if (rating == null) return null;
  return (
    <span className={cx(styles, (`inline-flex items-center gap-1 text-sm text-zinc-300 ${className}`))} title={`Рейтинг ${rating} из 5`}>
      <svg viewBox="0 0 20 20" className={cx(styles, "h-4 w-4 fill-[#c9a876]")} aria-hidden="true">
        <path d="M10 1.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L10 14.9l-5.2 2.8 1-5.9L1.5 7.7l5.9-.8z" />
      </svg>
      <span className={cx(styles, "font-medium text-white")}>{Number(rating).toFixed(1)}</span>
      {reviews != null && <span className={cx(styles, "text-zinc-500")}>({reviews})</span>}
    </span>
  );
}
