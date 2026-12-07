import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../lib/format.js";
import { PLACEHOLDER_IMAGE } from "../features/catalog/contract.js";

export default function CartPage() {
  const { items, setQty, remove, clear, total } = useCart();

  if (items.length === 0) {
    return (
      <section className="rounded-2xl border border-white/10 bg-[#121215] p-10 text-center text-white">
        <h1 className="font-display text-3xl font-bold">Корзина пуста</h1>
        <p className="mt-2 text-zinc-400">Добавьте товары из каталога.</p>
        <Link to="/catalog" className="mt-5 inline-block rounded-full btn-gold px-6 py-2.5 font-semibold text-black hover:brightness-110">
          Перейти в каталог
        </Link>
      </section>
    );
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#121215] p-4 text-white sm:p-6">
      <h1 className="font-display text-3xl font-bold">Корзина</h1>
      <ul className="mt-6 space-y-3">
        {items.map(({ product, qty }) => (
          <li key={product.id} className="flex items-center gap-4 rounded-xl border border-white/10 bg-[#1A1A1F] p-3 transition hover:border-[#D9A64E]/40">
            <img
              src={product.image || PLACEHOLDER_IMAGE}
              alt={product.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = PLACEHOLDER_IMAGE;
              }}
              className="h-20 w-20 rounded-lg bg-[#0A0A0B] object-cover"
            />
            <div className="min-w-0 flex-1">
              <Link to={`/product/${product.id}`} className="line-clamp-1 font-medium hover:text-[#D9A64E]">{product.title}</Link>
              <p className="text-sm text-zinc-400">{formatPrice(product.price)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" aria-label="Меньше" onClick={() => setQty(product.id, qty - 1)} className="h-8 w-8 rounded-full border border-white/15 hover:border-[#D9A64E]">−</button>
              <span className="w-6 text-center">{qty}</span>
              <button type="button" aria-label="Больше" onClick={() => setQty(product.id, qty + 1)} className="h-8 w-8 rounded-full border border-white/15 hover:border-[#D9A64E]">+</button>
            </div>
            <p className="hidden w-32 text-right font-bold sm:block">{formatPrice(product.price * qty)}</p>
            <button type="button" aria-label="Удалить" onClick={() => remove(product.id)} className="text-zinc-500 hover:text-red-400">✕</button>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-4">
        <button type="button" onClick={clear} className="text-sm text-zinc-400 hover:text-white">Очистить корзину</button>
        <p className="text-xl font-bold">Итого: <span className="text-[#D9A64E]">{formatPrice(total)}</span></p>
      </div>
      {/* TODO: оформление заказа — POST на бэкенд (см. README, раздел «API») */}
    </section>
  );
}
