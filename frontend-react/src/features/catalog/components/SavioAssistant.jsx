import { useCallback, useEffect, useRef, useState } from "react";
import { ASSISTANT_EXAMPLES } from "../assistant.js";
import { askSavioAI, hasAnthropicKey } from "../assistantApi.js";
import { PLACEHOLDER_IMAGE } from "../contract.js";
import { useCatalog } from "../CatalogProvider.jsx";
import { useCatalogProducts } from "../useCatalogProducts.js";
import FavoriteButton from "./FavoriteButton.jsx";
import CompareButton from "./CompareButton.jsx";
import AddToCartButton from "./AddToCartButton.jsx";

const WELCOME = {
  id: "welcome",
  role: "bot",
  text: "Привет! Я SAVIO AI. Подберу товары под бюджет, найду скидки или сравню модели — напишите запрос или выберите подсказку ниже.",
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

  return <span className="whitespace-pre-line">{shown}</span>;
}

function MiniCard({ product }) {
  const { Link, routes, formatPrice } = useCatalog();
  return (
    <div className="flex gap-3 rounded-xl border border-white/10 bg-[#121215] p-2.5 transition hover:border-[#D9A64E]/45">
      <Link href={routes.product(product.id)} className="shrink-0">
        <img
          src={product.image || PLACEHOLDER_IMAGE}
          alt={product.title}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = PLACEHOLDER_IMAGE;
          }}
          className="h-16 w-16 rounded-lg bg-[#0A0A0B] object-cover"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          href={routes.product(product.id)}
          className="line-clamp-1 text-sm font-medium text-white transition hover:text-[#D9A64E]"
        >
          {product.title}
        </Link>
        <div className="mt-0.5 flex flex-wrap items-baseline gap-2">
          <span className="text-sm font-bold text-white">{formatPrice(product.price)}</span>
          {product.oldPrice && (
            <span className="text-xs text-zinc-500 line-through">{formatPrice(product.oldPrice)}</span>
          )}
        </div>
        <div className="mt-1.5 flex items-center gap-1.5">
          <AddToCartButton product={product} className="!px-3 !py-1 !text-xs" />
          <CompareButton productId={product.id} className="!h-7 !w-7" />
          <FavoriteButton productId={product.id} className="!h-7 !w-7" />
        </div>
      </div>
    </div>
  );
}

// Плавающий помощник. Подключается одной строкой: <SavioAssistant />
export default function SavioAssistant({ onNavigate }) {
  const { products } = useCatalogProducts();
  const { formatPrice, compare, routes, Link } = useCatalog();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const [lastSource, setLastSource] = useState(hasAnthropicKey() ? "haiku" : "local");
  const endRef = useRef(null);
  const messagesRef = useRef(messages);
  const productsRef = useRef(products);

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

      // Небольшая пауза при локальном режиме для естественного отклика
      const minDelay = hasAnthropicKey() ? 150 : 420;
      const start = Date.now();

      try {
        const res = await askSavioAI({
          query: q,
          history: historySnapshot,
          products: productsRef.current,
          formatPrice,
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
    [thinking, formatPrice]
  );

  // Позволяет открывать ассистента из Hero / баннера на главной странице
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
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div
          role="dialog"
          aria-label="Помощник SAVIO"
          className="animate-savio-pop flex h-[min(36rem,calc(100vh-7rem))] w-[min(25rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#D9A64E]/35 bg-[#0A0A0B] text-white shadow-[0_24px_60px_rgba(0,0,0,0.85)]"
        >
          <div className="flex items-center justify-between border-b border-white/10 bg-[#121215] px-4 py-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-[#D9A64E] shadow-[0_0_8px_#D9A64E]" />
                <p className="font-display text-sm font-bold tracking-wide text-[#D9A64E]">
                  SAVIO AI · Haiku 5.5
                </p>
              </div>
              <p className="text-[11px] text-zinc-400">
                {lastSource === "haiku"
                  ? "Подключён Claude Haiku 5.5"
                  : "Интеллектуальный подбор по каталогу"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Закрыть помощника"
              className="flex h-8 w-8 items-center justify-center rounded-full text-zinc-400 transition hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((m) => (
              <div
                key={m.id || m.text}
                className={m.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-2"}
              >
                <div
                  className={`max-w-[90%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.role === "user"
                      ? "btn-gold font-medium text-[#0A0A0B]"
                      : "border border-white/10 bg-[#1A1A1F] text-zinc-100"
                  }`}
                >
                  {m.role === "bot" ? <TypewriterText text={m.text} animate={Boolean(m.animate)} /> : m.text}
                </div>

                {m.results?.length > 0 && (
                  <div className="w-full space-y-2">
                    {m.results.map((p) => (
                      <MiniCard key={p.id} product={p} />
                    ))}
                  </div>
                )}

                {m.compareProducts?.length >= 2 && (
                  onNavigate ? (
                    <button
                      type="button"
                      onClick={() => openComparison(m.compareProducts)}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9A64E]/60 bg-[#D9A64E]/15 px-3.5 py-2 text-xs font-semibold text-[#D9A64E] transition hover:bg-[#D9A64E] hover:text-[#0A0A0B]"
                    >
                      ⚖ Открыть в таблице сравнения ({m.compareProducts.length})
                    </button>
                  ) : (
                    <Link
                      href={routes.compare}
                      onClick={() => compare.addMany(m.compareProducts.map((p) => p.id))}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-[#D9A64E]/60 bg-[#D9A64E]/15 px-3.5 py-2 text-xs font-semibold text-[#D9A64E] transition hover:bg-[#D9A64E] hover:text-[#0A0A0B]"
                    >
                      ⚖ Открыть в таблице сравнения ({m.compareProducts.length})
                    </Link>
                  )
                )}

                {m.suggestions?.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {m.suggestions.map((s) => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => send(s)}
                        className="rounded-full border border-white/15 bg-[#121215] px-3 py-1 text-xs text-zinc-300 transition hover:border-[#D9A64E] hover:text-[#D9A64E]"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {thinking && (
              <div className="flex w-fit items-center gap-1.5 rounded-2xl border border-white/10 bg-[#1A1A1F] px-3.5 py-2.5 text-sm text-zinc-400">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9A64E] savio-typing-dot" />
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9A64E] savio-typing-dot" style={{ animationDelay: "0.2s" }} />
                <span className="h-1.5 w-1.5 rounded-full bg-[#D9A64E] savio-typing-dot" style={{ animationDelay: "0.4s" }} />
                <span className="ml-1 text-xs">SAVIO AI подбирает…</span>
              </div>
            )}

            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {ASSISTANT_EXAMPLES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-full border border-white/15 bg-[#121215] px-3 py-1.5 text-xs text-zinc-300 transition hover:border-[#D9A64E] hover:text-[#D9A64E]"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="border-t border-white/10 bg-[#121215] p-3">
            {messages.length > 1 && (
              <div className="mb-2 flex gap-1.5 overflow-x-auto pb-1">
                {ASSISTANT_EXAMPLES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    disabled={thinking}
                    className="shrink-0 rounded-full border border-white/10 bg-[#1A1A1F] px-2.5 py-1 text-[11px] text-zinc-400 transition hover:border-[#D9A64E]/60 hover:text-[#D9A64E] disabled:opacity-50"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && send(input)}
                placeholder="Спросите про бюджет, скидки или сравнение..."
                aria-label="Сообщение помощнику"
                className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#0A0A0B] px-3 py-2 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#D9A64E]"
              />
              <button
                type="button"
                onClick={() => send(input)}
                disabled={!input.trim() || thinking}
                className="rounded-full btn-gold px-4 text-sm font-semibold text-[#0A0A0B] transition hover:brightness-110 disabled:opacity-40"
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
        aria-label={open ? "Скрыть помощника" : "Открыть помощника SAVIO AI"}
        className="flex h-14 items-center gap-2 rounded-full border border-[#D9A64E]/70 bg-[#0A0A0B] px-5 font-semibold text-[#D9A64E] shadow-[0_10px_30px_rgba(0,0,0,0.7)] transition duration-200 hover:scale-105 hover:bg-[#D9A64E] hover:text-[#0A0A0B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        <span aria-hidden="true">✦</span> AI
      </button>
    </div>
  );
}
