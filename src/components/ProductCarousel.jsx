import { useCallback, useEffect, useRef, useState } from "react";
import ProductCard from "./CatalogProductCard.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";

import styles from "./ProductCarousel.module.css";
import { cx } from "../utils/cx.js";

const CAROUSEL_I18N = {
  ru: { label: "Популярные товары", role: "карусель", prev: "Назад", next: "Вперёд", slides: "Слайды", goTo: "Перейти к товару" },
  uz: { label: "Ommabop mahsulotlar", role: "karusel", prev: "Orqaga", next: "Oldinga", slides: "Slaydlar", goTo: "Mahsulotga o'tish" },
  en: { label: "Popular products", role: "carousel", prev: "Previous", next: "Next", slides: "Slides", goTo: "Go to product" },
};

export default function ProductCarousel({ products, label }) {
  const { lang } = useLanguage();
  const cl = CAROUSEL_I18N[lang] || CAROUSEL_I18N.ru;
  const track = useRef(null);
  const drag = useRef({ active: false, startX: 0, startLeft: 0, moved: false });
  const [index, setIndex] = useState(0);
  const [edges, setEdges] = useState({ start: true, end: false });
  const [dragging, setDragging] = useState(false);

  const itemStep = () => {
    const el = track.current;
    const first = el?.children[0];
    if (!first) return 1;
    const second = el.children[1];
    return second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
  };

  const update = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const step = itemStep();
    const atEnd = el.scrollLeft >= max - 2;
    setEdges({ start: el.scrollLeft <= 2, end: atEnd });
    const last = Math.max(0, el.children.length - 1);
    setIndex(atEnd ? last : Math.min(last, Math.round(el.scrollLeft / step)));
  }, []);

  useEffect(() => {
    update();
    const el = track.current;
    if (!el) return;
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", update);
    // пересчёт, если размеры карточек изменились (загрузка шрифтов/картинок, смена ширины)
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(onScroll) : null;
    if (ro) {
      ro.observe(el);
      [...el.children].forEach((c) => ro.observe(c));
    }
    return () => {
      ro?.disconnect();
      cancelAnimationFrame(raf);
      el.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", update);
    };
  }, [update, products.length]);

  const goTo = (i) => {
    const el = track.current;
    const child = el?.children[Math.max(0, Math.min(el.children.length - 1, i))];
    if (child) el.scrollTo({ left: child.offsetLeft - el.offsetLeft, behavior: "smooth" });
  };
  const page = (dir) => {
    const el = track.current;
    const perView = Math.max(1, Math.round(el.clientWidth / itemStep()));
    goTo(index + dir * perView);
  };

  // Перетаскивание мышью (touch/pen — нативный скролл)
  const onPointerDown = (e) => {
    if (e.pointerType !== "mouse" || e.button !== 0) return;
    drag.current = { active: true, startX: e.clientX, startLeft: track.current.scrollLeft, moved: false };
  };
  const onPointerMove = (e) => {
    const d = drag.current;
    if (!d.active) return;
    const dx = e.clientX - d.startX;
    if (!d.moved && Math.abs(dx) > 5) {
      d.moved = true;
      setDragging(true);
      track.current.setPointerCapture?.(e.pointerId);
    }
    if (d.moved) track.current.scrollLeft = d.startLeft - dx;
  };
  const endDrag = () => {
    if (!drag.current.active) return;
    drag.current.active = false;
    setDragging(false);
    if (drag.current.moved) {
      // «довод» до ближайшей карточки
      const step = itemStep();
      goTo(Math.round(track.current.scrollLeft / step));
    }
  };
  // клик после перетаскивания не должен открывать товар
  const onClickCapture = (e) => {
    if (drag.current.moved) {
      e.preventDefault();
      e.stopPropagation();
      drag.current.moved = false;
    }
  };
  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") { e.preventDefault(); page(1); }
    if (e.key === "ArrowLeft") { e.preventDefault(); page(-1); }
  };

  const arrow = "absolute top-[38%] z-10 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-[#D9A64E]/50 bg-[#0A0A0B]/85 text-[#D9A64E] shadow-lg backdrop-blur transition hover:bg-[#D9A64E] hover:text-[#0A0A0B] disabled:pointer-events-none disabled:opacity-0 sm:flex";

  return (
    <div role="region" aria-roledescription={cl.role} aria-label={label || cl.label} className={cx(styles, "relative")}>
      <button type="button" aria-label={cl.prev} disabled={edges.start} onClick={() => page(-1)} className={cx(styles, (`${arrow} -left-3 lg:-left-5`))}>‹</button>
      <button type="button" aria-label={cl.next} disabled={edges.end} onClick={() => page(1)} className={cx(styles, (`${arrow} -right-3 lg:-right-5`))}>›</button>

      <ul
        ref={track}
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        onClickCapture={onClickCapture}
        onDragStart={(e) => e.preventDefault()} // нативный drag картинок/ссылок мешает перетаскиванию
        data-testid="carousel-track"
        className={cx(styles, (`-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 outline-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden ${
          dragging ? "cursor-grabbing select-none snap-none" : "cursor-grab snap-x snap-mandatory scroll-smooth"
        }`))}
      >
        {products.map((p, i) => (
          <li
            key={p.id}
            style={{ animationDelay: `${Math.min(i, 6) * 70}ms` }}
            className={cx(styles, "w-[72%] shrink-0 snap-start animate-savio-fade-up motion-reduce:animate-none sm:w-[calc(50%-8px)] md:w-[calc(33.333%-11px)] lg:w-[calc(25%-12px)]")}
          >
            <ProductCard product={p} />
          </li>
        ))}
      </ul>

      <div className={cx(styles, "mt-4 flex items-center justify-center gap-2")} role="group" aria-label={cl.slides}>
        {products.map((p, i) => (
          <button
            key={p.id}
            type="button"
            aria-label={`${cl.goTo} ${i + 1}`}
            aria-current={i === index}
            onClick={() => goTo(i)}
            className={cx(styles, (`h-2 rounded-full transition-all duration-300 ${i === index ? "w-7 bg-[#D9A64E]" : "w-2 bg-white/20 hover:bg-white/40"}`))}
          />
        ))}
      </div>
    </div>
  );
}
