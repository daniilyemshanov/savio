import { useMemo } from "react";
import { Link } from "react-router-dom";
import Reveal from "../components/Reveal.jsx";
import { ProductGrid, useCatalogProducts } from "../features/catalog";

function openSavioAi(prompt = "") {
  window.dispatchEvent(new CustomEvent("savio:assistant:open", { detail: { prompt } }));
}

// Геометрические золотые линии в духе премиальной эстетики SAVIO
function Lines() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 600 400"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-60"
      fill="none"
      stroke="#D9A64E"
      strokeWidth="1"
      preserveAspectRatio="xMaxYMid slice"
    >
      <path d="M330 20 L560 110 L590 280 L420 380 L250 300 Z" strokeOpacity=".35" />
      <path d="M380 60 L540 130 L560 260 L430 340 L300 280 Z" strokeOpacity=".22" />
      <path d="M0 330 L120 270 L240 330" strokeOpacity=".22" />
    </svg>
  );
}

const VALUE_PROPS = [
  {
    title: "Гарантия подлинности",
    desc: "Каждый товар проходит многоступенчатую проверку оригинальности, серийных номеров и комплектации до отправки покупателю.",
    badge: "100% оригинал",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l7 3v5c0 5-3.2 8.7-7 10-3.8-1.3-7-5-7-10V6l7-3z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
  },
  {
    title: "Экспресс-доставка по Ташкенту",
    desc: "Курьерская доставка в день заказа за 2–4 часа по Ташкенту и бережная отправка в регионы Узбекистана за 1–3 дня.",
    badge: "2–4 часа",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 7h11v10H3z" />
        <path d="M14 10h4l3 3v4h-7" />
        <circle cx="7.5" cy="17.5" r="1.5" />
        <circle cx="17.5" cy="17.5" r="1.5" />
      </svg>
    ),
  },
  {
    title: "Персональный SAVIO AI-подбор",
    desc: "Умный ассистент понимает бюджет в сумах и долларах, сценарий покупки и сразу показывает подходящие карточки.",
    badge: "Haiku 5.5",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3l2.2 5.3L19.5 10l-5.3 2.2L12 17.5l-2.2-5.3L4.5 10l5.3-2.2z" />
        <path d="M18.5 16.5l1 2.2 2.2 1-2.2 1-1 2.2-1-2.2-2.2-1 2.2-1z" />
      </svg>
    ),
  },
  {
    title: "Умное сравнение товаров",
    desc: "Сравнивайте до 4 позиций в одной таблице, фильтруйте только различия и мгновенно находите лучшую цену и рейтинг.",
    badge: "До 4 позиций",
    icon: (
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 3v18" />
        <path d="M5 7h14" />
        <path d="M5 7l-2.5 6a3.5 3.5 0 0 0 5 0L5 7z" />
        <path d="M19 7l-2.5 6a3.5 3.5 0 0 0 5 0L19 7z" />
      </svg>
    ),
  },
];

const AI_PROMPTS = [
  "Подарок до 300 000 сум",
  "Топ по рейтингу",
  "Что взять со скидкой?",
  "Сравни наушники и аккумулятор",
];

const STEPS = [
  {
    num: "01",
    title: "Подбор и поиск без лишнего шума",
    text: "Используйте точные фильтры каталога или опишите задачу своими словами в SAVIO AI — ассистент предложит релевантные модели под ваш бюджет.",
  },
  {
    num: "02",
    title: "Прозрачное сравнение параметров",
    text: "Добавляйте товары в сравнение в один клик: система выделит минимальную цену и лучший рейтинг золотым акцентом и скроет одинаковые строки.",
  },
  {
    num: "03",
    title: "Сервис, гарантия и поддержка 24/7",
    text: "Оформляйте заказ с быстрой доставкой по Ташкенту, официальной гарантией до 12 месяцев и правом возврата или обмена в течение 14 дней.",
  },
];

export default function HomePage() {
  const { products, loading } = useCatalogProducts();
  const top = useMemo(
    () => [...products].sort((a, b) => b.popularityScore - a.popularityScore).slice(0, 4),
    [products]
  );
  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);

  return (
    <div className="space-y-16 pb-8">
      {/* 1. Hero-секция */}
      <section className="frame-gold relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#121215] via-[#0A0A0B] to-[#1A1A1F] px-6 py-14 sm:px-12 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#D9A64E]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#D9A64E]/10 blur-3xl"
        />
        <Lines />

        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#D9A64E]/35 bg-[#D9A64E]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#D9A64E]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#D9A64E]" />
              Премиальный маркетплейс SAVIO
            </span>
            <h1 className="mt-5 text-4xl font-extrabold leading-[1.1] tracking-tight text-white sm:text-6xl">
              Кураторский выбор.
              <br />
              <span className="text-gold-gradient">Умный подбор с AI</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-zinc-400 sm:text-lg">
              Электроника, городские аксессуары, одежда и дизайн для дома в единой эстетике.
              Сравнивайте характеристики за секунды или доверьте поиск ассистенту SAVIO AI.
            </p>
            <div className="mt-8 flex flex-wrap gap-3.5">
              <Link to="/catalog" className="btn btn-gold px-8 hover:brightness-110">
                Открыть каталог
              </Link>
              <button
                type="button"
                onClick={() => openSavioAi()}
                className="btn btn-outline px-7"
              >
                <span aria-hidden="true">✦</span> Подобрать с SAVIO AI
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-[#121215]/90 p-5 backdrop-blur">
              <p className="text-xs uppercase tracking-wider text-zinc-500">Доставка</p>
              <p className="mt-2 font-display text-2xl font-extrabold text-[#D9A64E]">2–4 часа</p>
              <p className="mt-1 text-xs text-zinc-400">Экспресс-курьер по Ташкенту</p>
            </div>
            <div className="rounded-2xl border border-white/10 bg-[#121215]/90 p-5 backdrop-blur">
              <p className="text-xs uppercase tracking-wider text-zinc-500">Стандарты</p>
              <p className="mt-2 font-display text-2xl font-extrabold text-white">12 мес.</p>
              <p className="mt-1 text-xs text-zinc-400">Официальная гарантия качества</p>
            </div>
            <div className="col-span-2 rounded-2xl border border-[#D9A64E]/30 bg-[#1A1A1F]/80 p-5 backdrop-blur">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#D9A64E]">
                    SAVIO AI · Haiku 5.5
                  </p>
                  <p className="mt-1 text-sm text-zinc-200">
                    «Подбери подарок до 300 000 сум с высоким рейтингом»
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openSavioAi("Подарок до 300 000 сум")}
                  className="shrink-0 rounded-full btn-gold px-4 py-2 text-xs font-bold text-[#0A0A0B] hover:brightness-110"
                >
                  Спросить
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Быстрые категории */}
      {categories.length > 0 && (
        <Reveal>
          <section aria-label="Категории" className="flex flex-wrap items-center gap-3">
            <span className="mr-1 text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Категории:
            </span>
            {categories.map((c) => (
              <Link
                key={c}
                to={`/catalog?category=${encodeURIComponent(c)}`}
                className="rounded-full border border-white/15 bg-[#121215] px-5 py-2 text-sm text-zinc-200 transition hover:border-[#D9A64E] hover:bg-[#D9A64E]/10 hover:text-[#D9A64E]"
              >
                {c}
              </Link>
            ))}
          </section>
        </Reveal>
      )}

      {/* 2. Блок «Популярные товары» */}
      <Reveal>
        <section>
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9A64E]">Выбор покупателей</p>
              <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Популярные товары</h2>
            </div>
            <Link to="/catalog" className="text-sm font-medium text-[#D9A64E] transition hover:text-[#F1DFAE]">
              Смотреть весь каталог →
            </Link>
          </div>
          <ProductGrid products={top} loading={loading} />
        </section>
      </Reveal>

      {/* 3. Блок преимуществ (Editorial Value Props) */}
      <Reveal>
        <section>
          <div className="mb-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9A64E]">Почему SAVIO</p>
            <h2 className="mt-1 text-2xl font-bold text-white sm:text-3xl">Продуманный шопинг без компромиссов</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {VALUE_PROPS.map((item, idx) => (
              <Reveal key={item.title} delay={idx * 70}>
                <article className="flex h-full flex-col rounded-2xl border border-white/10 bg-[#121215] p-5 transition-all duration-300 hover:-translate-y-1 hover:border-[#D9A64E]/50">
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#D9A64E]/35 bg-[#D9A64E]/10 text-[#D9A64E]">
                      {item.icon}
                    </span>
                    <span className="rounded-full border border-white/10 bg-[#1A1A1F] px-2.5 py-1 text-[11px] font-medium text-zinc-400">
                      {item.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-bold text-white">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{item.desc}</p>
                </article>
              </Reveal>
            ))}
          </div>
        </section>
      </Reveal>

      {/* 4. Баннер SAVIO AI */}
      <Reveal>
        <section className="relative overflow-hidden rounded-3xl border border-[#D9A64E]/35 bg-gradient-to-r from-[#121215] via-[#1A1A1F] to-[#121215] p-6 sm:p-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-64 w-64 rounded-full bg-[#D9A64E]/12 blur-3xl"
          />
          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#D9A64E]">
                ✦ Интеллектуальный консультант
              </span>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-white sm:text-3xl">
                Попробуйте SAVIO AI прямо сейчас
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-300 sm:text-base">
                Задайте запрос в свободной форме — ассистент подберёт товары под ваш бюджет, покажет скидки
                и даже составит сравнение двух моделей с готовым переходом в таблицу.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                {AI_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => openSavioAi(prompt)}
                    className="rounded-full border border-white/15 bg-[#0A0A0B]/70 px-3.5 py-1.5 text-xs font-medium text-zinc-200 transition hover:border-[#D9A64E] hover:text-[#D9A64E]"
                  >
                    «{prompt}»
                  </button>
                ))}
              </div>
            </div>

            <div className="flex shrink-0 flex-col items-start gap-3 sm:flex-row lg:flex-col lg:items-end">
              <button
                type="button"
                onClick={() => openSavioAi()}
                className="btn btn-gold px-8 shadow-[0_10px_30px_-8px_rgba(217,166,78,0.45)] hover:brightness-110"
              >
                <span aria-hidden="true">✦</span> Запустить SAVIO AI
              </button>
              <span className="text-xs text-zinc-500">Отвечает мгновенно · Поддерживает сравнение</span>
            </div>
          </div>
        </section>
      </Reveal>

      {/* 5. Блок «Как это работает / О платформе SAVIO» */}
      <Reveal>
        <section className="rounded-3xl border border-white/10 bg-[#121215] p-6 sm:p-10">
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#D9A64E]">О платформе</p>
              <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">
                Как работает экосистема SAVIO
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-zinc-400">
                SAVIO объединяет проверенных продавцов и единый стандарт сервиса: от умного подбора и честных
                характеристик до быстрой курьерской доставки и постпродажной поддержки без бюрократии.
              </p>
              <div className="mt-6 flex flex-wrap gap-3 text-xs text-zinc-300">
                <span className="rounded-full border border-white/10 bg-[#1A1A1F] px-3.5 py-1.5">Поддержка 24/7</span>
                <span className="rounded-full border border-white/10 bg-[#1A1A1F] px-3.5 py-1.5">Возврат 14 дней</span>
                <span className="rounded-full border border-white/10 bg-[#1A1A1F] px-3.5 py-1.5">Проверенные бренды</span>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              {STEPS.map((step) => (
                <div
                  key={step.num}
                  className="rounded-2xl border border-white/10 bg-[#1A1A1F]/75 p-5 transition hover:border-[#D9A64E]/40"
                >
                  <span className="font-display text-2xl font-extrabold text-[#D9A64E]">{step.num}</span>
                  <h3 className="mt-3 font-display text-base font-bold text-white">{step.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-400">{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
