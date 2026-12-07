import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { askSavioAI, hasAiKey, aiProviderLabel } from "../services/assistantApi.js";
import { PLACEHOLDER_IMAGE } from "../utils/catalogContract.js";
import { useCatalog } from "../context/CatalogContext.jsx";
import { useCatalogProducts } from "../hooks/useCatalogProducts.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import FavoriteButton from "./FavoriteButton.jsx";
import CompareButton from "./CompareButton.jsx";
import AddToCartButton from "./AddToCartButton.jsx";

import styles from "./SavioAssistant.module.css";
import { cx } from "../utils/cx.js";

const AI_UI = {
  ru: {
    welcome: "Привет! Я SAVIO AI. Подберу товары под бюджет, обсудим плюсы и минусы, найдём скидки или сравним модели.",
    examples: ["Подарок до 300 000 сум", "Топ по рейтингу", "Сравни 2 модели", "Расскажи подробнее"],
    statusLocal: "Умный консультант SAVIO",
    statusConnected: "Подключён",
    close: "Закрыть помощника",
    openCompare: "Открыть сравнение",
    thinking: "SAVIO AI думает…",
    placeholder: "Спросите про товар или бюджет...",
    sendLabel: "Отправить сообщение",
    toggleOpen: "Открыть помощника SAVIO AI",
    toggleClose: "Скрыть помощника",
    outOfStock: "Нет в наличии",
  },
  uz: {
    welcome: "Salom! Men SAVIO AI. Byudjetingizga mos mahsulot tanlayman, afzalliklarini muhokama qilamiz va modellarni solishtiramiz.",
    examples: ["300 000 so'mgacha sovg'a", "Reyting bo'yicha top", "2 modelni taqqosla", "Batafsil aytib ber"],
    statusLocal: "Aqlli maslahatchi SAVIO",
    statusConnected: "Ulangan",
    close: "Yordamchini yopish",
    openCompare: "Taqqoslashni ochish",
    thinking: "SAVIO AI o'ylamoqda…",
    placeholder: "Savol yoki mahsulot yozing...",
    sendLabel: "Xabar yuborish",
    toggleOpen: "SAVIO AI yordamchisini ochish",
    toggleClose: "Yordamchini yashirish",
    outOfStock: "Sotuvda yo'q",
  },
  en: {
    welcome: "Hi! I'm SAVIO AI. I can match products to your budget, discuss pros and cons, and compare models with you.",
    examples: ["Gift under 300,000 UZS", "Top rated", "Compare 2 models", "Tell me more"],
    statusLocal: "SAVIO Smart Consultant",
    statusConnected: "Connected",
    close: "Close assistant",
    openCompare: "Open comparison",
    thinking: "SAVIO AI is thinking…",
    placeholder: "Ask or discuss any product...",
    sendLabel: "Send message",
    toggleOpen: "Open SAVIO AI assistant",
    toggleClose: "Hide assistant",
    outOfStock: "Out of stock",
  },
};

function TypewriterText({ text, animate }) {
  const [shown, setShown] = useState(animate ? "" : text);

  useEffect(() => {
    if (!animate) {
      setShown(text);
      return;
    }
    let idx = 0;
    const step = Math.max(2, Math.ceil(text.length / 28));
    const timer = setInterval(() => {
      idx += step;
      if (idx >= text.length) {
        setShown(text);
        clearInterval(timer);
      } else {
        setShown(text.slice(0, idx));
      }
    }, 18);
    return () => clearInterval(timer);
  }, [text, animate]);

  return <span className={cx(styles, "whitespace-pre-line")}>{shown}</span>;
}

function MiniCard({ product, outOfStockLabel }) {
  const { Link, routes, formatPrice } = useCatalog();
  return (
    <div className={cx(styles, "savio-surface flex gap-3 rounded-xl border border-white/10 bg-[#121215] p-2.5 transition hover:border-[#D9A64E]/45")}>
      <Link href={routes.product(product.id)} className={cx(styles, "shrink-0")}>
        <img
          src={product.image || PLACEHOLDER_IMAGE}
          alt={product.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
          className={cx(styles, "h-16 w-16 rounded-lg bg-[#0A0A0B] object-cover")}
        />
      </Link>
      <div className={cx(styles, "min-w-0 flex-1")}>
        <Link
          href={routes.product(product.id)}
          className={cx(styles, "line-clamp-1 text-sm font-medium text-white transition hover:text-[#D9A64E]")}
        >
          {product.title}
        </Link>
        <div className={cx(styles, "mt-0.5 flex flex-wrap items-baseline gap-2")}>
          <span className={cx(styles, "text-sm font-bold text-white")}>{formatPrice(product.price)}</span>
          {!product.inStock && (
            <span className={cx(styles, "rounded-full border border-red-400/60 bg-red-950/80 px-2 py-0.5 text-[10px] font-semibold text-red-200")}>
              {outOfStockLabel}
            </span>
          )}
          {product.oldPrice && (
            <span className={cx(styles, "text-xs text-zinc-500 line-through")}>{formatPrice(product.oldPrice)}</span>
          )}
        </div>
        <div className={cx(styles, "mt-1.5 flex items-center gap-1.5")}>
          <AddToCartButton product={product} className={cx(styles, "!px-3 !py-1 !text-xs")} />
          <CompareButton productId={product.id} className={cx(styles, "!h-7 !w-7")} />
          <FavoriteButton productId={product.id} className={cx(styles, "!h-7 !w-7")} />
        </div>
      </div>
    </div>
  );
}

export default function SavioAssistant({ onNavigate }) {
  const { products } = useCatalogProducts();
  const { formatPrice, compare, routes, Link } = useCatalog();
  const { lang } = useLanguage();
  const { pathname } = useLocation();
  const compareBarVisible = compare.count > 0 && pathname !== "/compare";
  const ui = AI_UI[lang] || AI_UI.ru;

  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState([{ id: "welcome", role: "bot", text: ui.welcome }]);
  const [lastSource, setLastSource] = useState(hasAiKey() ? "ai" : "local");
  const endRef = useRef(null);
  const messagesRef = useRef(messages);
  const productsRef = useRef(products);

  // Update welcome text when language changes
  useEffect(() => {
    setMessages((prev) =>
      prev.map((m) => (m.id === "welcome" ? { ...m, text: ui.welcome } : m))
    );
  }, [ui.welcome]);

  useEffect(() => {
    messagesRef.current = messages;
  }, [messages]);
  useEffect(() => {
    productsRef.current = products;
  }, [products]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end", behavior: "smooth" });
  }, [messages, thinking, open]);

  const send = useCallback(
    async (text) => {
      const q = text.trim();
      if (!q || thinking) return;

      const userMsg = { id: `u-${Date.now()}`, role: "user", text: q };
      const historySnapshot = [...messagesRef.current, userMsg];
      setMessages(historySnapshot);
      setInput("");
      setThinking(true);

      const minDelay = hasAiKey() ? 150 : 350;
      const start = Date.now();

      try {
        const res = await askSavioAI({
          query: q,
          history: historySnapshot,
          products: productsRef.current,
          formatPrice,
          lang,
        });

        const elapsed = Date.now() - start;
        if (elapsed < minDelay) {
          await new Promise((r) => setTimeout(r, minDelay - elapsed));
        }

        setLastSource(res.source);
        setMessages((m) => [
          ...m,
          {
            id: `b-${Date.now()}`,
            role: "bot",
            text: res.reply,
            results: res.results,
            compareProducts: res.compareProducts,
            suggestions: res.suggestions,
            animate: true,
          },
        ]);
      } finally {
        setThinking(false);
      }
    },
    [thinking, formatPrice, lang]
  );

  useEffect(() => {
    const onOpen = (e) => {
      setOpen(true);
      const prompt = e?.detail?.prompt;
      if (prompt) {
        setTimeout(() => send(prompt), 120);
      }
    };
    window.addEventListener("savio:assistant:open", onOpen);
    return () => window.removeEventListener("savio:assistant:open", onOpen);
  }, [send]);

  function openComparison(compareProducts) {
    compare.addMany(compareProducts.map((p) => p.id));
    setOpen(false);
    if (onNavigate) onNavigate(routes.compare);
  }

  return (
    <div className={cx(styles, `fixed right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6 ${compareBarVisible ? "bottom-24" : "bottom-4"}`)}>
      {open && (
        <div
          role="dialog"
          aria-label="SAVIO AI"
          className={cx(styles, `savio-surface animate-savio-pop fixed inset-x-4 w-auto sm:static sm:inset-x-auto sm:bottom-auto sm:w-[25rem] flex h-[min(36rem,calc(100vh-7rem))] flex-col overflow-hidden rounded-2xl border border-[#D9A64E]/35 bg-[#0A0A0B] text-white shadow-[0_24px_60px_rgba(0,0,0,0.85)] ${compareBarVisible ? "bottom-40 max-h-[calc(100vh-11rem)] sm:max-h-none" : "bottom-20"}`)}
        >
          <div className={cx(styles, "flex items-center justify-between border-b border-white/10 bg-[#121215] px-4 py-3")}>
            <div>
              <div className={cx(styles, "flex items-center gap-2")}>
                <span className={cx(styles, "h-2 w-2 rounded-full bg-[#D9A64E] shadow-[0_0_8px_#D9A64E]")} />
                <p className={cx(styles, "font-display text-sm font-bold tracking-wide text-[#D9A64E]")}>
                  SAVIO AI
                </p>
              </div>
              <p className={cx(styles, "text-[11px] text-zinc-400")}>
                {lastSource === "ai" ? `${ui.statusConnected} ${aiProviderLabel()}` : ui.statusLocal}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={ui.close}
              className={cx(styles, "flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-white")}
            >
              ✕
            </button>
          </div>

          <div className={cx(styles, "flex-1 space-y-3 overflow-y-auto p-4")} aria-live="polite">
            {messages.map((m) => (
              <div
                key={m.id || m.text}
                className={cx(styles, (m.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-2"))}
              >
                <div
                  className={cx(styles, (`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "border border-[#D9A64E]/35 bg-[#D9A64E]/15 font-medium text-zinc-100"
                      : "border border-white/10 bg-[#1A1A1F] text-zinc-100"
                  }`))}
                >
                  {m.role === "bot" ? <TypewriterText text={m.text} animate={Boolean(m.animate)} /> : m.text}
                </div>

                {m.results?.length > 0 && (
                  <div className={cx(styles, "w-full space-y-2")}>
                    {m.results.map((p) => (
                      <MiniCard key={p.id} product={p} outOfStockLabel={ui.outOfStock} />
                    ))}
                  </div>
                )}

                {m.compareProducts?.length >= 2 && (
                  onNavigate ? (
                    <button
                      type="button"
                      onClick={() => openComparison(m.compareProducts)}
                      className={cx(styles, "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9A64E]/60 bg-[#D9A64E]/15 px-3.5 py-2 text-xs font-semibold text-[#D9A64E] transition hover:bg-[#D9A64E] hover:text-[#0A0A0B]")}
                    >
                      ⚖ {ui.openCompare} ({m.compareProducts.length})
                    </button>
                  ) : (
                    <Link
                      href={routes.compare}
                      onClick={() => compare.addMany(m.compareProducts.map((p) => p.id))}
                      className={cx(styles, "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9A64E]/60 bg-[#D9A64E]/15 px-3.5 py-2 text-xs font-semibold text-[#D9A64E] transition hover:bg-[#D9A64E] hover:text-[#0A0A0B]")}
                    >
                      ⚖ {ui.openCompare} ({m.compareProducts.length})
                    </Link>
                  )
                )}
              </div>
            ))}

            {thinking && (
              <div className={cx(styles, "flex w-fit items-center gap-1.5 rounded-2xl border border-white/10 bg-[#1A1A1F] px-3.5 py-2.5 text-sm text-zinc-400")}>
                <span className={cx(styles, "h-1.5 w-1.5 rounded-full bg-[#D9A64E] savio-typing-dot")} />
                <span className={cx(styles, "h-1.5 w-1.5 rounded-full bg-[#D9A64E] savio-typing-dot")} style={{ animationDelay: "0.2s" }} />
                <span className={cx(styles, "h-1.5 w-1.5 rounded-full bg-[#D9A64E] savio-typing-dot")} style={{ animationDelay: "0.4s" }} />
                <span className={cx(styles, "ml-1 text-xs")}>{ui.thinking}</span>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <div className={cx(styles, "border-t border-white/10 bg-[#121215] p-3")}>
            <div className={cx(styles, "scrollbar-none mb-2 flex gap-1.5 overflow-x-auto pb-1")}>
              {ui.examples.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => send(s)}
                  disabled={thinking}
                  className={cx(styles, "shrink-0 rounded-full border border-white/10 bg-[#1A1A1F] px-2.5 py-1 text-[11px] text-zinc-400 transition hover:border-[#D9A64E]/60 hover:text-[#D9A64E] disabled:opacity-50")}
                >
                  {s}
                </button>
              ))}
            </div>

            <div className={cx(styles, "flex gap-2")}>
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(input)}
                placeholder={ui.placeholder}
                aria-label={ui.sendLabel}
                className={cx(styles, "min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0A0A0B] px-3 py-2 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#D9A64E]")}
              />
              <button
                type="button"
                onClick={() => send(input)}
                disabled={!input.trim() || thinking}
                className={cx(styles, "rounded-full btn-gold savio-btn-cta-primary px-4 text-sm font-semibold text-[#0A0A0B] transition hover:brightness-110 disabled:opacity-40")}
              >
                →
              </button>
            </div>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? ui.toggleClose : ui.toggleOpen}
        className={cx(styles, "flex h-14 items-center gap-2 rounded-full border border-[#D9A64E]/70 bg-[#0A0A0B] px-5 font-semibold text-[#D9A64E] shadow-[0_10px_30px_rgba(0,0,0,0.7)] transition duration-200 hover:scale-105 hover:bg-[#D9A64E] hover:text-[#0A0A0B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] focus-visible:ring-offset-2 focus-visible:ring-offset-black")}
      >
        <span aria-hidden="true">✦</span> AI
      </button>
    </div>
  );
}
