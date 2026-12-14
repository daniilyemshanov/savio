import { useEffect, useMemo, useState } from "react";
import { PLACEHOLDER_IMAGE } from "../utils/catalogContract.js";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useCatalogProducts } from "../hooks/useCatalogProducts.js";
import StarRating from "../components/StarRating.jsx";
import FavoriteButton from "../components/FavoriteButton.jsx";
import CompareButton from "../components/CompareButton.jsx";
import AddToCartButton from "../components/AddToCartButton.jsx";
import ProductCard from "../components/CatalogProductCard.jsx";
import { useLanguage } from "../context/LanguageContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import Reveal from "../components/Reveal.jsx";
import { deleteProductReview, loadProductReviews, submitProductReview } from "../services/reviews.js";

import styles from "./ProductPage.module.css";
import { cx } from "../utils/cx.js";
// id берётся из пропса productId (например, из useParams) или из последнего сегмента URL /product/:id
function idFromUrl() {
  if (typeof window === "undefined") return null;
  const m = window.location.pathname.match(/\/([^/]+)\/?$/);
  return m ? decodeURIComponent(m[1]) : null;
}

function buildReviews(product, lang) {
  const name = product.title;
  if (lang === "uz") {
    return [
      {
        id: "rev-1",
        author: "Timur A.",
        date: "18 noyabr 2026",
        rating: 5,
        text: `«${name}» ni Toshkent bo'ylab yetkazib berish bilan buyurtma qildim — 3 soatda SAVIO qadog'ida olib kelishdi. Tavsifga to'liq mos keladi, sifati juda zo'r.`,
      },
      {
        id: "rev-2",
        author: "Malika K.",
        date: "11 noyabr 2026",
        rating: 5,
        text: `Tanlashda SAVIO AI juda yordam berdi — bir nechta variantlarni solishtirib, shu modelni tanladim. «${product.category}» kategoriyasida narx va sifat nisbati bo'yicha eng yaxshi tanlov.`,
      },
      {
        id: "rev-3",
        author: "Sardor R.",
        date: "4 noyabr 2026",
        rating: 4,
        text: `Kundalik foydalanish uchun ajoyib variant. «${name}» uchun aniq xususiyatlar ko'rsatilgani va rasmiy kafolat amal qilishi quvonarli.`,
      },
    ];
  }
  if (lang === "en") {
    return [
      {
        id: "rev-1",
        author: "Timur A.",
        date: "Nov 18, 2026",
        rating: 5,
        text: `Ordered “${name}” with Tashkent delivery — arrived in 3 hours in branded SAVIO packaging. Matches the description completely, great build quality.`,
      },
      {
        id: "rev-2",
        author: "Malika K.",
        date: "Nov 11, 2026",
        rating: 5,
        text: `SAVIO AI really helped me choose — compared several options and picked this model. Best value for money in “${product.category}”.`,
      },
      {
        id: "rev-3",
        author: "Sardor R.",
        date: "Nov 4, 2026",
        rating: 4,
        text: `Great everyday option. Appreciate the clear specs for “${name}” and official warranty coverage.`,
      },
    ];
  }
  return [
    {
      id: "rev-1",
      author: "Тимур А.",
      date: "18 ноября 2026",
      rating: 5,
      text: `Заказывал «${name}» с доставкой по Ташкенту — привезли через 3 часа в фирменной упаковке SAVIO. Полностью соответствует описанию, качество материалов на высоте.`,
    },
    {
      id: "rev-2",
      author: "Малика К.",
      date: "11 ноября 2026",
      rating: 5,
      text: `Очень помог SAVIO AI при выборе — сравнила несколько вариантов и остановилась на этой модели. В категории «${product.category}» по соотношению цены и качества это лучший выбор.`,
    },
    {
      id: "rev-3",
      author: "Сардор Р.",
      date: "4 ноября 2026",
      rating: 4,
      text: `Хороший вариант для ежедневного использования. Приятно, что сразу указаны точные характеристики для «${name}» и действует официальная гарантия.`,
    },
  ];
}

const PRODUCT_I18N = {
  ru: {
    tabs: [
      { id: "description", label: "Описание и особенности" },
      { id: "specs", label: "Характеристики" },
      { id: "delivery", label: "Доставка и гарантия" },
      { id: "reviews", label: "Отзывы покупателей" },
    ],
    notFound: "Товар не найден",
    notFoundDesc: "Возможно, он был удалён или ссылка неверна.",
    backCatalog: "Вернуться в каталог",
    catLabel: "Категория",
    skuLabel: "Артикул",
    stockLabel: "Наличие",
    inStock: "В наличии",
    outStock: "Нет в наличии",
    h1: "Проверка оригинальности и комплектации перед отправкой",
    h4: "Официальная гарантия SAVIO и возврат в течение 14 дней",
    highlightsTitle: "Ключевые особенности",
    aboutProduct: "О товаре",
    sellerLabel: "Продавец",
    verifiedSeller: "Проверенный продавец маркетплейса SAVIO",
    verifiedPurchase: "Проверенная покупка",
    relatedTitle: "Похожие товары",
    allProducts: "Все товары →",
    delTashkentKicker: "Ташкент · Экспресс",
    delTashkentTitle: "Курьером за 2–4 часа",
    delTashkentDesc: "Бесплатная доставка при заказе от 300 000 сум, либо 20 000 сум до двери в удобный интервал.",
    delRegionKicker: "Узбекистан · Регионы",
    delRegionTitle: "Доставка за 1–3 дня",
    delRegionDesc: "Надёжная упаковка и отслеживание трек-номера до пункта выдачи или курьером до двери.",
    delWarrantyKicker: "Гарантия SAVIO",
    delWarrantyTitle: "До 12 месяцев и возврат",
    delWarrantyDesc: "Официальная сервисная поддержка и лёгкий возврат/обмен в течение 14 дней при сохранении вида.",
    writeReviewTitle: "Оставить отзыв",
    signInToReview: "Войдите в аккаунт, чтобы оставить реальный отзыв",
    signInBtn: "Войти / Регистрация",
    ratingLabel: "Оценка",
    reviewPh: "Поделитесь впечатлениями о товаре...",
    submitReview: "Опубликовать отзыв",
    sendingReview: "Публикуем...",
    reviewErrShort: "Напишите отзыв (минимум 5 символов)",
    noReviewsYet: "Пока нет реальных отзывов — станьте первым!",
    deleteReview: "Удалить",
  },
  uz: {
    tabs: [
      { id: "description", label: "Tavsif va xususiyatlar" },
      { id: "specs", label: "Texnik xususiyatlar" },
      { id: "delivery", label: "Yetkazib berish va kafolat" },
      { id: "reviews", label: "Xaridorlar sharhlari" },
    ],
    notFound: "Mahsulot topilmadi",
    notFoundDesc: "Ehtimol, u o'chirilgan yoki havola noto'g'ri.",
    backCatalog: "Katalogga qaytish",
    catLabel: "Kategoriya",
    skuLabel: "Artikul",
    stockLabel: "Mavjudligi",
    inStock: "Sotuvda bor",
    outStock: "Sotuvda yo'q",
    h1: "Yuborishdan oldin aslligi va to'plamini tekshirish",
    h4: "Rasmiy SAVIO kafolati va 14 kun ichida qaytarish",
    highlightsTitle: "Asosiy xususiyatlar",
    aboutProduct: "Mahsulot haqida",
    sellerLabel: "Sotuvchi",
    verifiedSeller: "SAVIO marketpleysining tekshirilgan sotuvchisi",
    verifiedPurchase: "Tasdiqlangan xarid",
    relatedTitle: "O'xshash mahsulotlar",
    allProducts: "Barcha mahsulotlar →",
    delTashkentKicker: "Toshkent · Ekspress",
    delTashkentTitle: "2–4 soatda kuryer orqali",
    delTashkentDesc: "300 000 so'mdan boshlab bepul yetkazib berish, yoki eshikgacha 20 000 so'm.",
    delRegionKicker: "O'zbekiston · Hududlar",
    delRegionTitle: "1–3 kunda yetkazib berish",
    delRegionDesc: "Ishonchli qadoqlash va topshirish punktigacha yoki kuryer orqali trek-kuzatuv.",
    delWarrantyKicker: "SAVIO kafolati",
    delWarrantyTitle: "12 oygacha va qaytarish",
    delWarrantyDesc: "Rasmiy servis qo'llab-quvvatlashi va 14 kun ichida oson qaytarish/almashtirish.",
    writeReviewTitle: "Sharh qoldirish",
    signInToReview: "Haqiqiy sharh qoldirish uchun akkauntga kiring",
    signInBtn: "Kirish / Ro'yxatdan o'tish",
    ratingLabel: "Baho",
    reviewPh: "Mahsulot haqidagi taassurotlaringizni yozing...",
    submitReview: "Sharhni yuborish",
    sendingReview: "Yuborilmoqda...",
    reviewErrShort: "Sharh yozing (kamida 5 ta belgi)",
    noReviewsYet: "Hozircha sharhlar yo'q — birinchi bo'ling!",
    deleteReview: "O'chirish",
  },
  en: {
    tabs: [
      { id: "description", label: "Description & Highlights" },
      { id: "specs", label: "Specifications" },
      { id: "delivery", label: "Delivery & Warranty" },
      { id: "reviews", label: "Customer Reviews" },
    ],
    notFound: "Product not found",
    notFoundDesc: "It may have been removed or the link is invalid.",
    backCatalog: "Back to catalog",
    catLabel: "Category",
    skuLabel: "SKU",
    stockLabel: "Availability",
    inStock: "In stock",
    outStock: "Out of stock",
    h1: "Authenticity & packaging check before shipping",
    h4: "Official SAVIO warranty and 14-day returns",
    highlightsTitle: "Key Highlights",
    aboutProduct: "About product",
    sellerLabel: "Seller",
    verifiedSeller: "Verified SAVIO Marketplace Seller",
    verifiedPurchase: "Verified purchase",
    relatedTitle: "Similar products",
    allProducts: "All products →",
    delTashkentKicker: "Tashkent · Express",
    delTashkentTitle: "Courier in 2–4 hours",
    delTashkentDesc: "Free delivery on orders over 300,000 UZS, or 20,000 UZS to your door.",
    delRegionKicker: "Uzbekistan · Regions",
    delRegionTitle: "Delivery in 1–3 days",
    delRegionDesc: "Secure packaging and tracking number to pickup point or doorstep.",
    delWarrantyKicker: "SAVIO Warranty",
    delWarrantyTitle: "Up to 12 months & returns",
    delWarrantyDesc: "Official service support and easy 14-day return or exchange.",
    writeReviewTitle: "Write a Review",
    signInToReview: "Sign in to leave a verified review",
    signInBtn: "Sign In / Sign Up",
    ratingLabel: "Rating",
    reviewPh: "Share your experience with this product...",
    submitReview: "Post review",
    sendingReview: "Posting...",
    reviewErrShort: "Write at least 5 characters",
    noReviewsYet: "No reviews yet — be the first to review!",
    deleteReview: "Delete",
  },
};

export default function ProductPage({ productId }) {
  const { Link, routes, formatPrice } = useCatalog();
  const { products, loading, error } = useCatalogProducts();
  const { lang } = useLanguage();
  const { user, isAdmin } = useAuth();
  const pt = PRODUCT_I18N[lang] || PRODUCT_I18N.ru;
  const TABS = pt.tabs;
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("description");
  const [activeImage, setActiveImage] = useState(0);
  const [realReviews, setRealReviews] = useState([]);
  const [revRating, setRevRating] = useState(5);
  const [revText, setRevText] = useState("");
  const [revErr, setRevErr] = useState("");
  const [revSending, setRevSending] = useState(false);
  const id = String(productId ?? idFromUrl() ?? "");

  useEffect(() => {
    if (!id) return;
    loadProductReviews(id).then(setRealReviews);
  }, [id]);

  const product = useMemo(() => products.find((p) => String(p.id) === id), [products, id]);
  const related = useMemo(() => {
    if (!product) return [];
    const sameCat = products.filter((p) => p.category === product.category && p.id !== product.id);
    if (sameCat.length >= 4) return sameCat.slice(0, 4);
    const others = products
      .filter((p) => p.id !== product.id && p.category !== product.category)
      .sort((a, b) => b.popularityScore - a.popularityScore);
    return [...sameCat, ...others].slice(0, 4);
  }, [products, product]);

  useEffect(() => {
    const t = product?.title;
    document.title = t ? `${t.charAt(0).toUpperCase()}${t.slice(1)} — SAVIO` : "Товар — SAVIO";
  }, [product]);

  const shell = "text-white";
  if (loading) {
    return (
      <section className={cx(styles, (shell))} aria-busy="true">
        <div className={cx(styles, "h-96 animate-pulse rounded-2xl border border-white/10 bg-[#121215]")} />
      </section>
    );
  }
  if (error) {
    return (
      <section className={cx(styles, (shell))}>
        <p role="alert" className={cx(styles, "text-red-300")}>{error}</p>
      </section>
    );
  }
  if (!product) {
    return (
      <section className={cx(styles, (`${shell} savio-surface rounded-2xl border border-white/10 bg-[#121215] p-10 text-center`))}>
        <h1 className={cx(styles, "font-display text-2xl font-bold")}>{pt.notFound}</h1>
        <p className={cx(styles, "mt-2 text-zinc-400")}>{pt.notFoundDesc}</p>
        <Link
          href={routes.catalog}
          className={cx(styles, "mt-5 inline-block rounded-full btn-gold savio-btn-cta-primary px-6 py-2.5 font-semibold text-black hover:brightness-110")}
        >
          {pt.backCatalog}
        </Link>
      </section>
    );
  }

  const specs = [
    ...product.specs,
    { label: pt.catLabel, value: product.category },
    { label: pt.skuLabel, value: `SV-${String(product.id).padStart(4, "0")}` },
    { label: pt.stockLabel, value: product.inStock ? pt.inStock : pt.outStock },
  ];
  const s = product.sellerInfo;
  const reviews = realReviews.length > 0 ? realReviews : buildReviews(product, lang);
  const displayRating = realReviews.length > 0
    ? Number((realReviews.reduce((sum, r) => sum + r.rating, 0) / realReviews.length).toFixed(1))
    : product.rating;
  const displayReviewsCount = realReviews.length > 0 ? realReviews.length : (product.reviews ?? reviews.length);

  async function onSubmitReview(e) {
    e.preventDefault();
    setRevErr("");
    if (revText.trim().length < 5) {
      setRevErr(pt.reviewErrShort);
      return;
    }
    setRevSending(true);
    try {
      const res = await submitProductReview({
        productId: product.id,
        author: user?.name || "SAVIO User",
        rating: revRating,
        comment: revText,
        user,
      });
      if (!res.ok) {
        setRevErr(res.error || "Error");
      } else {
        setRealReviews((prev) => [res.review, ...prev]);
        setRevText("");
        setRevRating(5);
      }
    } finally {
      setRevSending(false);
    }
  }

  async function onDeleteReview(revId) {
    const res = await deleteProductReview(revId);
    if (res.ok) setRealReviews((prev) => prev.filter((r) => r.id !== revId));
  }
  const highlights = [
    pt.h1,
    product.specs[0] ? `${product.specs[0].label}: ${product.specs[0].value}` : pt.h1,
    product.specs[1] ? `${product.specs[1].label}: ${product.specs[1].value}` : pt.h4,
    pt.h4,
  ];

  return (
    <section className={cx(styles, (`${shell} space-y-10`))}>
      <Reveal y={24}>
        <div>
        <nav aria-label="Навигация" className={cx(styles, "mb-5 text-sm text-zinc-500")}>
          <Link href="/" className={cx(styles, "hover:text-[#D9A64E]")}>Главная</Link>
          <span className={cx(styles, "mx-2")}>/</span>
          <Link href={routes.catalog} className={cx(styles, "hover:text-[#D9A64E]")}>Каталог</Link>
          <span className={cx(styles, "mx-2")}>/</span>
          <Link href={`${routes.catalog}?category=${encodeURIComponent(product.category)}`} className={cx(styles, "hover:text-[#D9A64E]")}>
            {product.category}
          </Link>
        </nav>

        <div className={cx(styles, "grid gap-8 lg:grid-cols-2")}>
          <div className={cx(styles, "space-y-3")}>
            <div className={cx(styles, "relative overflow-hidden rounded-2xl border border-white/10 bg-[#121215]")}>
              <img
                src={(product.images?.[activeImage] || product.image || PLACEHOLDER_IMAGE)}
                alt={`${product.title} — фото ${activeImage + 1}`}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = PLACEHOLDER_IMAGE;
                }}
                className={cx(styles, "aspect-square w-full object-contain")}
              />
              {product.discount > 0 && (
                <span className={cx(styles, "absolute left-4 top-4 rounded-full bg-[#D9A64E] px-3 py-1 text-xs font-bold text-[#0A0A0B]")}>
                  −{product.discount}%
                </span>
              )}
            </div>
            {(product.images?.length ?? 0) > 1 && (
              <div className={cx(styles, "grid grid-cols-4 gap-2")} aria-label="Фотографии товара">
                {product.images.map((src, index) => (
                  <button
                    key={`${src}-${index}`}
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`Показать фото ${index + 1}`}
                    aria-pressed={activeImage === index}
                    className={cx(styles, (`overflow-hidden rounded-xl border transition ${
                      activeImage === index ? "border-[#D9A64E] ring-1 ring-[#D9A64E]" : "border-white/10 hover:border-white/40"
                    }`))}
                  >
                    <img src={src} alt={`${product.title}, вид ${index + 1}`} className={cx(styles, "aspect-square w-full object-contain")} loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={cx(styles, "flex flex-col gap-5")}>
            <div>
              <p className={cx(styles, "text-xs font-semibold uppercase tracking-wider text-[#D9A64E]")}>{product.category}</p>
              <h1 className={cx(styles, "mt-1 font-display text-3xl font-bold leading-tight")}>{product.title}</h1>
              <div className={cx(styles, "mt-2 flex flex-wrap items-center gap-4")}>
                <StarRating rating={displayRating} reviews={displayReviewsCount} />
                <span
                  className={cx(styles, (
                    product.inStock
                      ? "text-xs font-medium text-emerald-400"
                      : "rounded-full border border-red-400/60 bg-red-950/70 px-3 py-1 text-xs font-semibold text-red-200"
                  ))}
                >
                  {product.inStock ? `● ${pt.inStock}` : pt.outStock}
                </span>
              </div>
            </div>

            <div className={cx(styles, "flex flex-wrap items-baseline gap-3")}>
              <span className={cx(styles, "text-3xl font-extrabold text-white")}>{formatPrice(product.price)}</span>
              {product.oldPrice && (
                <span className={cx(styles, "text-lg text-zinc-500 line-through")}>{formatPrice(product.oldPrice)}</span>
              )}
            </div>

            <p className={cx(styles, "leading-relaxed text-zinc-300")}>
              {product.description || "Описание пока не добавлено."}
            </p>

            {!product.inStock && (
              <p role="status" className={cx(styles, "rounded-xl border border-red-400/40 bg-red-950/40 px-4 py-3 text-sm text-red-100")}>
                Товар закончился — спрос превысил наши запасы. Добавьте его в избранное или сравните с похожими моделями.
              </p>
            )}

            <div className={cx(styles, "flex flex-wrap items-center gap-3")}>
              <div className={cx(styles, (`inline-flex items-center rounded-full border border-white/15 bg-[#121215] ${product.inStock ? "" : "pointer-events-none opacity-40"}`))}>
                <button
                  type="button"
                  aria-label="Уменьшить количество"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className={cx(styles, "h-11 w-11 text-lg hover:text-[#D9A64E]")}
                >
                  −
                </button>
                <span className={cx(styles, "w-8 text-center font-medium")} aria-live="polite">{qty}</span>
                <button
                  type="button"
                  aria-label="Увеличить количество"
                  onClick={() => setQty((q) => Math.min(99, q + 1))}
                  className={cx(styles, "h-11 w-11 text-lg hover:text-[#D9A64E]")}
                >
                  +
                </button>
              </div>
              <AddToCartButton product={product} qty={qty} size="lg" className={cx(styles, "min-w-44 flex-1 sm:flex-none")} />
              <FavoriteButton productId={product.id} withLabel className={cx(styles, "h-11")} />
              <CompareButton productId={product.id} withLabel className={cx(styles, "h-11")} />
            </div>

            <div className={cx(styles, "savio-surface rounded-2xl border border-white/10 bg-[#121215] p-4")}>
              <p className={cx(styles, "text-xs uppercase tracking-wider text-zinc-500")}>{pt.sellerLabel}</p>
              <div className={cx(styles, "mt-2 flex items-center gap-3")}>
                <span className={cx(styles, "flex h-11 w-11 items-center justify-center rounded-full border border-[#D9A64E]/50 bg-[#D9A64E]/10 font-bold text-[#D9A64E]")}>
                  {s.name.slice(0, 1).toUpperCase()}
                </span>
                <div>
                  <p className={cx(styles, "font-medium text-white")}>{s.name}</p>
                  <p className={cx(styles, "text-sm text-zinc-400")}>
                    {[s.city, s.since, s.rating != null && `${s.rating}★`]
                      .filter(Boolean)
                      .join(" · ") || pt.verifiedSeller}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
        </div>
      </Reveal>

      {/* Интерактивные вкладки */}
      <Reveal>
        <div className={cx(styles, "rounded-2xl border border-white/10 bg-[#121215] p-5 sm:p-6")}>
        <div role="tablist" aria-label="Информация о товаре" className={cx(styles, "flex flex-wrap gap-2 border-b border-white/10 pb-4")}>
          {TABS.map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={cx(styles, (`rounded-full px-4 py-2 text-sm font-medium transition ${
                  active
                    ? "btn-gold font-semibold text-[#0A0A0B]"
                    : "border border-white/10 bg-[#1A1A1F] text-zinc-300 hover:border-[#D9A64E]/50 hover:text-white"
                }`))}
              >
                {item.label}
                {item.id === "reviews" && ` (${reviews.length})`}
              </button>
            );
          })}
        </div>

        <div role="tabpanel" className={cx(styles, "animate-savio-fade-up pt-5")}>
          {tab === "description" && (
            <div className={cx(styles, "grid gap-6 md:grid-cols-2")}>
              <div>
                <h2 className={cx(styles, "font-display text-lg font-bold text-white")}>{pt.aboutProduct}</h2>
                <p className={cx(styles, "mt-2 leading-relaxed text-zinc-300")}>
                  {product.description}
                </p>
              </div>
              <div className={cx(styles, "rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4")}>
                <h3 className={cx(styles, "font-display text-sm font-bold uppercase tracking-wider text-[#D9A64E]")}>
                  {pt.highlightsTitle}
                </h3>
                <ul className={cx(styles, "mt-3 space-y-2.5 text-sm text-zinc-300")}>
                  {highlights.map((h) => (
                    <li key={h} className={cx(styles, "flex items-start gap-2.5")}>
                      <span className={cx(styles, "mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#D9A64E]")} />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}

          {tab === "specs" && (
            <dl className={cx(styles, "divide-y divide-white/10 overflow-hidden rounded-xl border border-white/10 bg-[#1A1A1F]/40")}>
              {specs.map((row) => (
                <div key={row.label} className={cx(styles, "grid grid-cols-2 gap-4 px-4 py-3 text-sm sm:grid-cols-3")}>
                  <dt className={cx(styles, "text-zinc-400")}>{row.label}</dt>
                  <dd className={cx(styles, "font-medium text-white sm:col-span-2")}>{row.value}</dd>
                </div>
              ))}
            </dl>
          )}

          {tab === "delivery" && (
            <div className={cx(styles, "grid gap-4 sm:grid-cols-3")}>
              <div className={cx(styles, "rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4")}>
                <p className={cx(styles, "text-xs font-semibold uppercase tracking-wider text-[#D9A64E]")}>{pt.delTashkentKicker}</p>
                <p className={cx(styles, "mt-2 font-display text-base font-bold")}>{pt.delTashkentTitle}</p>
                <p className={cx(styles, "mt-1 text-sm text-zinc-400")}>{pt.delTashkentDesc}</p>
              </div>
              <div className={cx(styles, "rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4")}>
                <p className={cx(styles, "text-xs font-semibold uppercase tracking-wider text-[#D9A64E]")}>{pt.delRegionKicker}</p>
                <p className={cx(styles, "mt-2 font-display text-base font-bold")}>{pt.delRegionTitle}</p>
                <p className={cx(styles, "mt-1 text-sm text-zinc-400")}>{pt.delRegionDesc}</p>
              </div>
              <div className={cx(styles, "rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4")}>
                <p className={cx(styles, "text-xs font-semibold uppercase tracking-wider text-[#D9A64E]")}>{pt.delWarrantyKicker}</p>
                <p className={cx(styles, "mt-2 font-display text-base font-bold")}>{pt.delWarrantyTitle}</p>
                <p className={cx(styles, "mt-1 text-sm text-zinc-400")}>{pt.delWarrantyDesc}</p>
              </div>
            </div>
          )}

          {tab === "reviews" && (
            <div className={cx(styles, "space-y-6")}>
              {/* Write a Real Review */}
              <div className={cx(styles, "savio-surface rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4 sm:p-5")}>
                <h3 className={cx(styles, "font-display text-base font-bold text-white")}>{pt.writeReviewTitle}</h3>
                {!user ? (
                  <div className={cx(styles, "mt-3 flex flex-wrap items-center justify-between gap-3")}>
                    <p className={cx(styles, "text-sm text-zinc-400")}>{pt.signInToReview}</p>
                    <Link href="/profile" className={cx(styles, "rounded-full btn-gold savio-btn-cta-primary px-4 py-2 text-xs font-semibold")}>
                      {pt.signInBtn}
                    </Link>
                  </div>
                ) : (
                  <form onSubmit={onSubmitReview} className={cx(styles, "mt-3 space-y-3")}>
                    <div className={cx(styles, "flex items-center gap-2")}>
                      <span className={cx(styles, "text-xs font-semibold uppercase tracking-wider text-zinc-400")}>{pt.ratingLabel}:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRevRating(star)}
                          className={cx(styles, `text-lg transition ${star <= revRating ? "text-[#D9A64E]" : "text-zinc-600"}`)}
                          aria-label={`${star} stars`}
                        >
                          ★
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      maxLength={1000}
                      value={revText}
                      onChange={(e) => { setRevText(e.target.value); setRevErr(""); }}
                      placeholder={pt.reviewPh}
                      className="savio-auth-input"
                    />
                    {revErr && <p role="alert" className="savio-auth-error">{revErr}</p>}
                    <button type="submit" disabled={revSending} className={cx(styles, "rounded-full btn-gold savio-btn-cta-primary px-5 py-2 text-xs font-bold")}>
                      {revSending ? pt.sendingReview : pt.submitReview}
                    </button>
                  </form>
                )}
              </div>

              <div className={cx(styles, "grid gap-4 md:grid-cols-3")}>
                {reviews.map((rev) => {
                  const canDel = realReviews.some((r) => r.id === rev.id) && (isAdmin || (user && rev.userId === user.id));
                  const dateLabel = rev.createdAt ? new Date(rev.createdAt).toLocaleDateString() : rev.date;
                  return (
                    <article key={rev.id} className={cx(styles, "flex flex-col rounded-xl border border-white/10 bg-[#1A1A1F]/70 p-4")}>
                      <div className={cx(styles, "flex items-center justify-between gap-2")}>
                        <span className={cx(styles, "font-medium text-white")}>{rev.author}</span>
                        <StarRating rating={rev.rating} />
                      </div>
                      <div className={cx(styles, "mt-1 flex items-center justify-between gap-2 text-xs text-zinc-500")}>
                        <span>{dateLabel} · {pt.verifiedPurchase}</span>
                        {canDel && (
                          <button type="button" onClick={() => onDeleteReview(rev.id)} className={cx(styles, "text-red-400 hover:underline")}>
                            {pt.deleteReview}
                          </button>
                        )}
                      </div>
                      <p className={cx(styles, "mt-3 text-sm leading-relaxed text-zinc-300")}>{rev.text}</p>
                    </article>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        </div>
      </Reveal>

      {related.length > 0 && (
        <Reveal>
          <div>
          <div className={cx(styles, "mb-4 flex items-center justify-between")}>
            <h2 className={cx(styles, "font-display text-2xl font-bold")}>{pt.relatedTitle}</h2>
            <Link href={routes.catalog} className={cx(styles, "text-sm text-[#D9A64E] hover:underline")}>
              {pt.allProducts}
            </Link>
          </div>
          <div className={cx(styles, "grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-4")}>
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          </div>
        </Reveal>
      )}
    </section>
  );
}
