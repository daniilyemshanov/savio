// ===== Форматы данных, которые читает админка =====
// Заявки поддержки (пишет страница /support Team Lead):
//   localStorage["savio_support_tickets"] = [{ id, name, contact, topic, message, status, createdAt }]
//   status: "Новая" | "В работе" | "Решена"
// Заказы, сохранённые оформлением заказа:
//   localStorage["savio:orders"] = [{ id, total, items: [{ id, title, price, qty }], createdAt }]
export const TICKETS_KEY = "savio_support_tickets";
export const ORDERS_KEY = "savio:orders";
export const TICKET_STATUSES = ["Новая", "В работе", "Решена"];

const LOCAL_EVENT = "savio:ls-change";

export const subscribeList = (cb) => {
  window.addEventListener("storage", cb);
  window.addEventListener(LOCAL_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(LOCAL_EVENT, cb);
  };
};

export function readListRaw(key) {
  try {
    return localStorage.getItem(key) || "[]";
  } catch {
    return "[]";
  }
}

export function readList(key) {
  try {
    const v = JSON.parse(readListRaw(key));
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
}

export function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    /* localStorage недоступен */
  }
  window.dispatchEvent(new Event(LOCAL_EVENT));
}

export function normalizeStatus(s) {
  const v = String(s ?? "").toLowerCase();
  if (["в работе", "in_progress", "in progress", "progress", "work"].includes(v)) return "В работе";
  if (["решена", "решено", "resolved", "done", "closed"].includes(v)) return "Решена";
  return "Новая";
}

export function formatDate(iso) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? "—"
    : d.toLocaleString("ru-RU", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

// ===== Демо-данные для презентации (помечены demo: true, удаляются кнопкой) =====
export function seedDemoData() {
  const now = Date.now();
  const h = 3600 * 1000;
  const orders = [
    ["Беспроводные наушники", 349000, 1, 5],
    ["Худи оверсайз", 389000, 2, 20],
    ["Умные часы SAVIO Pulse", 899000, 1, 31],
    ["Настольная лампа", 259000, 1, 50],
    ["Механическая клавиатура 75%", 689000, 1, 77],
    ["Шерстяной плед", 379000, 2, 120],
  ].map(([title, price, qty, ago], i) => ({
    id: `DEMO-${1001 + i}`,
    demo: true,
    total: price * qty,
    items: [{ id: i + 1, title, price, qty }],
    createdAt: new Date(now - ago * h).toISOString(),
  }));
  const tickets = [
    ["Азиза К.", "+998 90 123 45 67", "Доставка", "Когда привезут мой заказ? Курьер не звонил.", "Новая", 2],
    ["Бекзод Т.", "bekzod@mail.uz", "Возврат", "Хочу вернуть футболку, не подошёл размер.", "В работе", 26],
    ["Лола М.", "@lola_m", "Гарантия", "Не заряжается аккумулятор, как оформить гарантию?", "Новая", 49],
    ["Рустам Ю.", "+998 93 555 11 22", "Оплата", "Списали деньги дважды, помогите разобраться.", "Решена", 96],
  ].map(([name, contact, topic, message, status, ago], i) => ({
    id: `demo-${i + 1}`, demo: true, name, contact, topic, message, status,
    createdAt: new Date(now - ago * h).toISOString(),
  }));
  writeList(ORDERS_KEY, [...readList(ORDERS_KEY).filter((o) => !o.demo), ...orders]);
  writeList(TICKETS_KEY, [...readList(TICKETS_KEY).filter((t) => !t.demo), ...tickets]);
}

export function clearDemoData() {
  writeList(ORDERS_KEY, readList(ORDERS_KEY).filter((o) => !o.demo));
  writeList(TICKETS_KEY, readList(TICKETS_KEY).filter((t) => !t.demo));
}
