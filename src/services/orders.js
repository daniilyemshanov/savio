// Заказы: localStorage (ключ savio:orders) + уведомление в Telegram. Оплата — только наличными при получении.
import { formatPrice } from "../utils/format.js";
import { sendTelegramText, telegramConfigured } from "./support.js";
import { ORDERS_KEY, readList, writeList } from "./adminStorage.js";
import { isSupabaseConfigured, supabase } from "../lib/supabase.js";

// Ключ и формат заказов общие с админ-панелью: localStorage["savio:orders"]
export const PAYMENT_METHOD = "Наличными при получении";

// Новые заказы — первыми
export const loadOrders = () => [...readList(ORDERS_KEY)].reverse();

function makeId() {
  return `S-${Date.now().toString(36).toUpperCase().slice(-6)}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;
}

function orderText(o) {
  const lines = o.items.map((i, n) => `${n + 1}. ${i.title} — ${i.qty} × ${formatPrice(i.price)} = ${formatPrice(i.price * i.qty)}`);
  return (
    `🛒 Новый заказ SAVIO #${o.id}\n\n` +
    `👤 Имя: ${o.name}\n` +
    `📞 Телефон: ${o.phone}\n` +
    `📍 Адрес: ${o.address}\n` +
    (o.comment ? `📝 Комментарий курьеру: ${o.comment}\n` : "") +
    `💵 Оплата: ${o.payment}\n` +
    `🕒 ${new Date(o.createdAt).toLocaleString("ru-RU", { timeZone: "Asia/Tashkent" })}\n\n` +
    `Состав заказа:\n${lines.join("\n")}\n\n` +
    `Итого к оплате: ${formatPrice(o.total)}`
  );
}

const ORDER_COOLDOWN_MS = 15_000;
let lastOrderAt = 0;

function cleanStr(val, maxLen) {
  return String(val ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

// Возвращает { order, telegram: "sent" | "failed" | "off", saved }
export async function placeOrder({ name, phone, address, comment, items, payment = PAYMENT_METHOD, website = "" }) {
  // Honeypot trap for automated spam bots
  if (String(website || "").trim()) {
    return {
      order: { id: makeId(), phone: cleanStr(phone, 25), total: 0, items: [], createdAt: new Date().toISOString() },
      telegram: "off",
      telegramError: "",
      saved: false,
    };
  }

  const now = Date.now();
  if (now - lastOrderAt < ORDER_COOLDOWN_MS) {
    throw new Error("Подождите несколько секунд перед повторным оформлением заказа.");
  }

  const safeItems = Array.isArray(items)
    ? items
        .slice(0, 50)
        .filter((x) => x?.product && Number(x.product.price) >= 0 && Number(x.qty) > 0)
        .map(({ product, qty }) => ({
          id: product.id,
          title: cleanStr(product.title, 140),
          price: Math.max(0, Number(product.price) || 0),
          qty: Math.min(99, Math.max(1, Math.round(Number(qty) || 1))),
        }))
    : [];

  const subtotal = safeItems.reduce((s, item) => s + item.price * item.qty, 0);
  const total = subtotal;
  const order = {
    id: makeId(),
    name: cleanStr(name, 80),
    phone: cleanStr(phone, 25),
    address: cleanStr(address, 250),
    comment: cleanStr(comment, 500),
    payment: cleanStr(payment, 60) || PAYMENT_METHOD,
    items: safeItems,
    subtotal,
    discount: 0,
    total,
    status: "Новый",
    createdAt: new Date().toISOString(),
  };

  let saved = true;
  try {
    writeList(ORDERS_KEY, [...readList(ORDERS_KEY), order]);
  } catch {
    saved = false;
  }

  if (isSupabaseConfigured && supabase) {
    try {
      const { data: sess } = await supabase.auth.getUser();
      await supabase.from("orders").insert({
        id: order.id,
        user_id: sess?.user?.id || null,
        user_email: sess?.user?.email ? sess.user.email.toLowerCase() : null,
        name: order.name,
        phone: order.phone,
        address: order.address,
        comment: order.comment,
        payment: order.payment,
        items: order.items,
        subtotal: order.subtotal,
        discount: order.discount,
        total: order.total,
        status: order.status,
      });
    } catch (e) {
      console.warn("[SAVIO Supabase] Order sync error:", e);
    }
  }

  lastOrderAt = now;

  let telegram = "off";
  let telegramError = "";
  if (await telegramConfigured()) {
    const r = await sendTelegramText(orderText(order), { type: "order", website });
    telegram = r.ok ? "sent" : "failed";
    telegramError = r.error || "";
  } else {
    console.warn("[SAVIO] TG_BOT_TOKEN / TG_CHAT_ID не заданы в .env — заказ не отправлен в Telegram");
  }
  return { order, telegram, telegramError, saved };
}
