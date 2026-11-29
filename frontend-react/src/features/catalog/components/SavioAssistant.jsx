import { useEffect, useRef, useState } from "react";
import { askAssistant, ASSISTANT_EXAMPLES } from "../assistant.js";
import { useCatalog } from "../CatalogProvider.jsx";
import { useCatalogProducts } from "../useCatalogProducts.js";
import FavoriteButton from "./FavoriteButton.jsx";
import AddToCartButton from "./AddToCartButton.jsx";

const WELCOME = {
  role: "bot",
  text: "Привет! Я помощник SAVIO. Напишите, что ищете и в какой цене — например, «смартфон до 300 долларов».",
};

function MiniCard({ product }) {
  const { Link, routes, formatPrice } = useCatalog();
  return (
    <div className="flex gap-3 rounded-xl border border-white/10 bg-[#141416] p-2.5">
      <Link href={routes.product(product.id)} className="shrink-0">
        <img src={product.image} alt="" className="h-16 w-16 rounded-lg bg-[#1b1b1e] object-cover" />
      </Link>
      <div className="min-w-0 flex-1">
        <Link href={routes.product(product.id)} className="line-clamp-1 text-sm font-medium text-white hover:text-[#D9A64E]">{product.title}</Link>
        <p className="text-sm font-bold text-[#D9A64E]">{formatPrice(product.price)}</p>
        <div className="mt-1 flex items-center gap-2">
          <AddToCartButton product={product} className="!px-3 !py-1 !text-xs" />
          <FavoriteButton productId={product.id} className="!h-7 !w-7" />
        </div>
      </div>
    </div>
  );
}

// Плавающий помощник. Подключается одной строкой: <SavioAssistant />
export default function SavioAssistant() {
  const { products } = useCatalogProducts();
  const { formatPrice } = useCatalog();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState([WELCOME]);
  const endRef = useRef(null);
  const timer = useRef();

  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [messages, thinking, open]);

  function send(text) {
    const q = text.trim();
    if (!q || thinking) return;
    setMessages((m) => [...m, { role: "user", text: q }]);
    setInput("");
    setThinking(true);
    // Небольшая пауза — чтобы ответ ощущался как диалог
    timer.current = setTimeout(() => {
      const r = askAssistant(q, products, { formatPrice });
      setMessages((m) => [...m, { role: "bot", text: r.reply, results: r.results, suggestions: r.suggestions }]);
      setThinking(false);
    }, 450);
  }

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {open && (
        <div role="dialog" aria-label="Помощник SAVIO" className="flex h-[min(34rem,calc(100vh-7rem))] w-[min(24rem,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#D9A64E]/30 bg-[#0b0b0c] text-white shadow-2xl shadow-black/60">
          <div className="flex items-center justify-between border-b border-white/10 bg-[#141416] px-4 py-3">
            <div>
              <p className="font-display font-bold tracking-wide text-[#D9A64E]">SAVIO AI</p>
              <p className="text-xs text-zinc-500">Подбор товаров по вашему запросу</p>
            </div>
            <button type="button" onClick={() => setOpen(false)} aria-label="Закрыть помощника" className="h-8 w-8 rounded-full text-zinc-400 hover:bg-white/10 hover:text-white">✕</button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4" aria-live="polite">
            {messages.map((m, i) => (
              <div key={i} className={m.role === "user" ? "flex justify-end" : "flex flex-col items-start gap-2"}>
                <div className={`max-w-[88%] rounded-2xl px-3.5 py-2 text-sm leading-relaxed ${m.role === "user" ? "bg-[#D9A64E] text-black" : "bg-[#1b1b1e] text-zinc-100"}`}>{m.text}</div>
                {m.results?.length > 0 && (
                  <div className="w-full space-y-2">{m.results.map((p) => <MiniCard key={p.id} product={p} />)}</div>
                )}
                {m.suggestions?.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {m.suggestions.map((s) => (
                      <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-300 hover:border-[#D9A64E] hover:text-[#D9A64E]">{s}</button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {thinking && <div className="w-fit rounded-2xl bg-[#1b1b1e] px-3.5 py-2 text-sm text-zinc-400">Подбираю…</div>}
            {messages.length === 1 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {ASSISTANT_EXAMPLES.map((s) => (
                  <button key={s} type="button" onClick={() => send(s)} className="rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-300 hover:border-[#D9A64E] hover:text-[#D9A64E]">{s}</button>
                ))}
              </div>
            )}
            <div ref={endRef} />
          </div>

          <div className="flex gap-2 border-t border-white/10 p-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(input)}
              placeholder="Что вы ищете?"
              aria-label="Сообщение помощнику"
              className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#141416] px-3 py-2 text-sm text-white placeholder:text-zinc-500 outline-none focus:border-[#D9A64E]"
            />
            <button type="button" onClick={() => send(input)} disabled={!input.trim() || thinking} className="rounded-lg bg-[#D9A64E] px-4 text-sm font-semibold text-black hover:bg-[#e6b865] disabled:opacity-40">→</button>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={open ? "Скрыть помощника" : "Открыть помощника SAVIO AI"}
        className="flex h-14 items-center gap-2 rounded-full border border-[#D9A64E]/60 bg-[#0b0b0c] px-5 font-semibold text-[#D9A64E] shadow-lg shadow-black/50 transition hover:bg-[#D9A64E] hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A64E] focus-visible:ring-offset-2 focus-visible:ring-offset-black"
      >
        <span aria-hidden="true">✦</span> AI
      </button>
    </div>
  );
}
