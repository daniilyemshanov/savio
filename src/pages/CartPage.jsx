import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { formatPrice } from "../utils/format.js";
import { PLACEHOLDER_IMAGE } from "../utils/catalogContract.js";
import { CheckIcon } from "../components/Icons.jsx";
import { PAYMENT_METHOD, placeOrder } from "../services/orders.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import Reveal from "../components/Reveal.jsx";

import styles from "./CartPage.module.css";
import { cx } from "../utils/cx.js";
const PAY_CASH = "cash";

const CART_I18N = {
  ru: {
    errName: "Укажите имя",
    errPhone: "Введите корректный телефон",
    errAddress: "Укажите адрес доставки (район, улица, дом)",
    errComment: "Обязательно для оплаты при получении: домофон, код подъезда, этаж или ориентир в Ташкенте",
    checkoutTitle: "Оформление заказа",
    name: "Имя",
    namePh: "Как к вам обращаться",
    phone: "Телефон",
    address: "Адрес доставки (Ташкент)",
    addressPh: "Район, улица, дом, квартира",
    payMethod: "Способ оплаты",
    payCard: "Картой онлайн",
    payCardOff: "Временно недоступно — сбой платёжного шлюза",
    payCashDesc: "Платите курьеру после осмотра товара",
    commentReq: "Комментарий для курьера *",
    commentOpt: "Комментарий для курьера",
    commentPh: "Домофон, код подъезда, этаж, ориентир (напр. рядом с метро Чилонзор)",
    sending: "Отправляем…",
    confirm: "Подтвердить заказ",
    doneTitle: "Заказ оформлен",
    doneNum: "Номер заказа:",
    doneDesc: "Оператор свяжется с вами по номеру {phone} для подтверждения. Сумма к оплате курьеру:",
    continueShopping: "Продолжить покупки",
    myOrders: "Мои заказы",
  },
  uz: {
    errName: "Ismingizni kiriting",
    errPhone: "To'g'ri telefon raqamini kiriting",
    errAddress: "Yetkazib berish manzilini kiriting (tuman, ko'cha, uy)",
    errComment: "Olganda to'lash uchun majburiy: domofon, kirish kodi, qavat yoki Toshkentdagi mo'ljal",
    checkoutTitle: "Buyurtmani rasmiylashtirish",
    name: "Ism",
    namePh: "Ismingiz",
    phone: "Telefon",
    address: "Yetkazib berish manzili (Toshkent)",
    addressPh: "Tuman, ko'cha, uy, xonadon",
    payMethod: "To'lov usuli",
    payCard: "Onlayn karta orqali",
    payCardOff: "Vaqtincha mavjud emas — to'lov shlyuzida nosozlik",
    payCashDesc: "Mahsulotni ko'rib chiqqandan so'ng kuryerga to'laysiz",
    commentReq: "Kuryer uchun izoh *",
    commentOpt: "Kuryer uchun izoh",
    commentPh: "Domofon, kirish kodi, qavat, mo'ljal (masalan, Chilonzor metrosi yaqinida)",
    sending: "Yuborilmoqda…",
    confirm: "Buyurtmani tasdiqlash",
    doneTitle: "Buyurtma rasmiylashtirildi",
    doneNum: "Buyurtma raqami:",
    doneDesc: "Operator tasdiqlash uchun {phone} raqamiga qo'ng'iroq qiladi. Kuryerga to'lanadigan summa:",
    continueShopping: "Xaridni davom ettirish",
    myOrders: "Mening buyurtmalarim",
  },
  en: {
    errName: "Please enter your name",
    errPhone: "Enter a valid phone number",
    errAddress: "Enter delivery address (district, street, building)",
    errComment: "Required for cash on delivery: intercom, entrance code, floor, or landmark in Tashkent",
    checkoutTitle: "Checkout",
    name: "Name",
    namePh: "Your name",
    phone: "Phone",
    address: "Delivery address (Tashkent)",
    addressPh: "District, street, building, apartment",
    payMethod: "Payment method",
    payCard: "Online card",
    payCardOff: "Temporarily unavailable — payment gateway issue",
    payCashDesc: "Pay the courier after inspecting your items",
    commentReq: "Courier note *",
    commentOpt: "Courier note",
    commentPh: "Intercom, entrance code, floor, landmark",
    sending: "Sending…",
    confirm: "Confirm order",
    doneTitle: "Order placed",
    doneNum: "Order ID:",
    doneDesc: "An operator will call {phone} to confirm. Amount due to courier:",
    continueShopping: "Continue shopping",
    myOrders: "My Orders",
  },
};

function validate(f, pay, ci) {
  const e = {};
  if (f.name.trim().length < 2) e.name = ci.errName;
  const d = f.phone.replace(/\D/g, "");
  if (!/^\+?[\d\s()-]+$/.test(f.phone.trim()) || d.length < 9 || d.length > 15) e.phone = ci.errPhone;
  if (f.address.trim().length < 8) e.address = ci.errAddress;
  if (pay === PAY_CASH && f.comment.trim().length < 5) e.comment = ci.errComment;
  return e;
}

function Checkout({ items, pricing, onDone }) {
  const { lang } = useLanguage();
  const ci = CART_I18N[lang] || CART_I18N.ru;
  const [f, setF] = useState({ name: "", phone: "+998 ", address: "", comment: "", website: "" });
  const [pay, setPay] = useState(PAY_CASH);
  const [errors, setErrors] = useState({});
  const [submitErr, setSubmitErr] = useState("");
  const [sending, setSending] = useState(false);
  const set = (k) => (e) => {
    setF((x) => ({ ...x, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };
  const cls = (k) => `input !rounded-xl !bg-[#0A0A0B] !py-2.5 ${errors[k] ? "!border-red-500/70" : ""}`;

  async function submit(e) {
    e.preventDefault();
    if (sending) return;
    const errs = validate(f, pay, ci);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`co-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    setSending(true);
    setSubmitErr("");
    try {
      onDone(await placeOrder({ ...f, items, payment: PAYMENT_METHOD }));
    } catch (err) {
      setSubmitErr(err?.message || "Не удалось оформить заказ.");
    } finally {
      setSending(false);
    }
  }

  const field = (k, label, props = {}) => (
    <div className={cx(styles, (props.wide ? "sm:col-span-2" : ""))}>
      <label htmlFor={`co-${k}`} className={cx(styles, "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400")}>{label}</label>
      {props.area ? (
        <textarea id={`co-${k}`} rows={2} maxLength={props.maxLen || 500} value={f[k]} onChange={set(k)} placeholder={props.ph} aria-invalid={Boolean(errors[k])} className={cx(styles, (`${cls(k)} resize-y`))} />
      ) : (
        <input id={`co-${k}`} maxLength={props.maxLen || 250} value={f[k]} onChange={set(k)} placeholder={props.ph} autoComplete={props.ac} inputMode={props.mode} aria-invalid={Boolean(errors[k])} className={cx(styles, (cls(k)))} />
      )}
      {errors[k] && <p className={cx(styles, "mt-1 text-xs text-red-400")} role="alert">{errors[k]}</p>}
    </div>
  );

  return (
    <form onSubmit={submit} noValidate className={cx(styles, "savio-surface mt-6 rounded-2xl border border-[#D9A64E]/30 bg-[#0A0A0B] p-4 sm:p-6")}>
      <h2 className={cx(styles, "font-display text-xl font-bold")}>{ci.checkoutTitle}</h2>
      <div className={cx(styles, "mt-4 grid gap-4 sm:grid-cols-2")}>
        {field("name", ci.name, { ph: ci.namePh, ac: "name" })}
        {field("phone", ci.phone, { ph: "+998 90 123 45 67", ac: "tel", mode: "tel" })}
        {field("address", ci.address, { ph: ci.addressPh, ac: "street-address", wide: true })}
      </div>

      <fieldset className={cx(styles, "mt-5")}>
        <legend className={cx(styles, "mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-400")}>{ci.payMethod}</legend>
        <div className={cx(styles, "grid gap-3 sm:grid-cols-2")}>
          <label className={cx(styles, "flex cursor-not-allowed items-start gap-3 rounded-xl border border-white/10 bg-[#121215] p-3 opacity-60")}>
            <input type="radio" name="pay" disabled className={cx(styles, "mt-1")} />
            <span className={cx(styles, "text-sm")}>
              <span className={cx(styles, "block font-semibold")}>{ci.payCard}</span>
              <span className={cx(styles, "text-xs text-red-300")}>{ci.payCardOff}</span>
            </span>
          </label>
          <label className={cx(styles, (`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${pay === PAY_CASH ? "border-[#D9A64E] bg-[#D9A64E]/10" : "border-white/10 bg-[#121215]"}`))}>
            <input type="radio" name="pay" checked={pay === PAY_CASH} onChange={() => setPay(PAY_CASH)} className={cx(styles, "mt-1 accent-[#D9A64E]")} />
            <span className={cx(styles, "text-sm")}>
              <span className={cx(styles, "block font-semibold text-[#D9A64E]")}>{PAYMENT_METHOD}</span>
              <span className={cx(styles, "text-xs text-zinc-400")}>{ci.payCashDesc}</span>
            </span>
          </label>
        </div>
      </fieldset>

      <div className={cx(styles, "mt-4")}>
        {field("comment", pay === PAY_CASH ? ci.commentReq : ci.commentOpt, {
          ph: ci.commentPh,
          area: true,
          wide: true,
        })}
      </div>

      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={f.website}
        onChange={set("website")}
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />
      {submitErr && <p role="alert" className={cx(styles, "mt-3 text-xs text-red-400")}>{submitErr}</p>}
      <button type="submit" disabled={sending} className={cx(styles, "btn-primary savio-btn-cta-primary mt-5 w-full sm:w-auto sm:px-10")}>
        {sending ? ci.sending : `${ci.confirm} · ${formatPrice(pricing.total)}`}
      </button>
    </form>
  );
}

function OrderDone({ result }) {
  const { order } = result;
  const { lang } = useLanguage();
  const ci = CART_I18N[lang] || CART_I18N.ru;
  return (
    <section className={cx(styles, "savio-surface animate-savio-pop rounded-3xl border border-[#D9A64E]/40 bg-[#121215] px-6 py-12 text-center text-white shadow-[0_0_50px_-20px_rgba(217,166,78,0.5)]")}>
      <div className={cx(styles, "mx-auto flex h-16 w-16 items-center justify-center rounded-full btn-gold")}><CheckIcon className={cx(styles, "h-8 w-8")} strokeWidth={2.4} /></div>
      <h1 className={cx(styles, "mt-5 font-display text-3xl font-bold")}>{ci.doneTitle}</h1>
      <p className={cx(styles, "mt-2 text-sm text-zinc-400")}>{ci.doneNum} <span className={cx(styles, "font-mono font-semibold text-[#D9A64E]")}>{order.id}</span></p>
      <p className={cx(styles, "mx-auto mt-3 max-w-md text-sm leading-relaxed text-zinc-400")}>
        {ci.doneDesc.replace("{phone}", order.phone)} <b className={cx(styles, "text-white")}>{formatPrice(order.total)}</b>
      </p>
      <div className={cx(styles, "mt-6 flex flex-wrap justify-center gap-3")}>
        <Link to="/catalog" className={cx(styles, "rounded-full btn-gold savio-btn-cta-primary px-6 py-2.5 text-sm font-semibold hover:brightness-110")}>{ci.continueShopping}</Link>
        <Link to="/profile#orders" className={cx(styles, "rounded-full border border-[#D9A64E]/50 px-6 py-2.5 text-sm font-semibold text-[#D9A64E] hover:bg-[#D9A64E]/10")}>{ci.myOrders}</Link>
      </div>
    </section>
  );
}

export default function CartPage() {
  const { items, setQty, remove, clear, total } = useCart();
  const { t } = useLanguage();
  const [done, setDone] = useState(null);
  const pricing = { subtotal: total, discount: 0, total };

  if (done) return <OrderDone result={done} />;

  if (items.length === 0) {
    return (
      <section className={cx(styles, "savio-surface rounded-2xl border border-white/10 bg-[#121215] p-10 text-center text-white")}>
        <h1 className={cx(styles, "font-display text-3xl font-bold")}>{t.cart.emptyTitle}</h1>
        <p className={cx(styles, "mt-2 text-zinc-400")}>{t.cart.emptyDesc}</p>
        <Link to="/catalog" className={cx(styles, "mt-5 inline-block rounded-full btn-gold savio-btn-cta-primary px-6 py-2.5 font-semibold text-black hover:brightness-110")}>
          {t.common.toCatalog}
        </Link>
      </section>
    );
  }

  return (
    <Reveal y={24}>
      <section className={cx(styles, "savio-surface rounded-2xl border border-white/10 bg-[#121215] p-4 text-white sm:p-6")}>
      <h1 className={cx(styles, "font-display text-3xl font-bold")}>{t.cart.title}</h1>
      <ul className={cx(styles, "mt-6 space-y-3")}>
        {items.map(({ product, qty }) => (
          <li key={product.id} className={cx(styles, "flex items-center gap-4 rounded-xl border border-white/10 bg-[#1A1A1F] p-3 transition hover:border-[#D9A64E]/40")}>
            <img
              src={product.image || PLACEHOLDER_IMAGE}
              alt={product.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = PLACEHOLDER_IMAGE;
              }}
              className={cx(styles, "h-20 w-20 rounded-lg bg-[#0A0A0B] object-cover")}
            />
            <div className={cx(styles, "min-w-0 flex-1")}>
              <Link to={`/product/${product.id}`} className={cx(styles, "line-clamp-1 font-medium hover:text-[#D9A64E]")}>{product.title}</Link>
              <p className={cx(styles, "text-sm text-zinc-400")}>{formatPrice(product.price)}</p>
            </div>
            <div className={cx(styles, "flex items-center gap-2")}>
              <button type="button" aria-label="Меньше" onClick={() => setQty(product.id, qty - 1)} className={cx(styles, "h-8 w-8 rounded-full border border-white/15 hover:border-[#D9A64E]")}>−</button>
              <span className={cx(styles, "w-6 text-center")}>{qty}</span>
              <button type="button" aria-label="Больше" onClick={() => setQty(product.id, qty + 1)} className={cx(styles, "h-8 w-8 rounded-full border border-white/15 hover:border-[#D9A64E]")}>+</button>
            </div>
            <p className={cx(styles, "hidden w-32 text-right font-bold sm:block")}>{formatPrice(product.price * qty)}</p>
            <button type="button" aria-label="Удалить" onClick={() => remove(product.id)} className={cx(styles, "text-zinc-500 hover:text-red-400")}>✕</button>
          </li>
        ))}
      </ul>
      <div className={cx(styles, "mt-6 grid gap-6 border-t border-white/10 pt-4 md:grid-cols-2")}>
        <div>
          <button type="button" onClick={clear} className={cx(styles, "mb-4 text-sm text-zinc-400 hover:text-white")}>{t.cart.clearCart}</button>
        </div>

        <dl className={cx(styles, "space-y-2 rounded-xl border border-white/10 bg-[#0A0A0B] p-4 text-sm")}>
          <div className={cx(styles, "flex items-baseline justify-between text-xl font-bold")}>
            <dt>{t.cart.totalToPay}</dt>
            <dd className={cx(styles, "text-[#D9A64E]")}>{formatPrice(pricing.total)}</dd>
          </div>
        </dl>
      </div>
      <Checkout
        items={items}
        pricing={pricing}
        onDone={(r) => {
          setDone(r);
          clear();
        }}
      />
      </section>
    </Reveal>
  );
}
