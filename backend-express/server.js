// Мини-бэкенд SAVIO на Express.
// Запуск:  npm install  →  npm run dev   (сервер: http://localhost:3000)
import express from "express";
import cors from "cors";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 3000;
// Общий файл товаров в корне репозитория
const PRODUCTS_FILE = process.env.PRODUCTS_FILE || path.join(__dirname, "..", "data", "products.json");
const ORDERS_FILE = path.join(__dirname, "orders.json");
const LOG_FILE = path.join(__dirname, "orders.log");

const app = express();
app.use(cors()); // разрешаем запросы с любого адреса
app.use(express.json());

// Читаем файл при каждом запросе — правки products.json видны без перезапуска
const loadProducts = () => JSON.parse(fs.readFileSync(PRODUCTS_FILE, "utf8"));
const loadOrders = () => (fs.existsSync(ORDERS_FILE) ? JSON.parse(fs.readFileSync(ORDERS_FILE, "utf8")) : []);

app.get("/", (req, res) => {
  res.json({ status: "ok", endpoints: ["/products", "/products/:id", "POST /order", "/orders"] });
});

app.get("/products", (req, res) => {
  res.json(loadProducts());
});

app.get("/products/:id", (req, res) => {
  const product = loadProducts().find((p) => String(p.id) === req.params.id);
  if (!product) return res.status(404).json({ error: "Товар не найден" });
  res.json(product);
});

// Приём заказа из корзины
// Тело: { customer: { name, phone, address }, items: [{ id, qty }], comment }
app.post("/order", (req, res) => {
  const { customer, items, comment = "" } = req.body || {};

  if (!customer?.name?.trim() || !customer?.phone?.trim()) {
    return res.status(400).json({ error: "Укажите имя и телефон" });
  }
  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: "Корзина пуста" });
  }

  // Цены считаем на сервере, а не берём из браузера
  const products = loadProducts();
  const lines = [];
  for (const item of items) {
    const p = products.find((x) => x.id === Number(item.id));
    const qty = Number(item.qty);
    if (!p) return res.status(400).json({ error: `Товар с id=${item.id} не найден` });
    if (p.inStock === false) return res.status(400).json({ error: `«${p.title}» нет в наличии` });
    if (!Number.isInteger(qty) || qty < 1 || qty > 99) return res.status(400).json({ error: "Неверное количество" });
    lines.push({ id: p.id, title: p.title, price: p.price, qty, sum: p.price * qty });
  }

  const orders = loadOrders();
  const saved = {
    orderId: `ORD-${String(orders.length + 1).padStart(4, "0")}`,
    createdAt: new Date().toISOString(),
    customer: { name: customer.name, phone: customer.phone, address: customer.address || "" },
    items: lines,
    total: lines.reduce((s, l) => s + l.sum, 0),
    comment,
  };
  orders.push(saved);
  fs.writeFileSync(ORDERS_FILE, JSON.stringify(orders, null, 2));
  fs.appendFileSync(LOG_FILE, JSON.stringify(saved) + "\n");
  console.log(`Новый заказ ${saved.orderId}: ${saved.total} сум, ${customer.name}`);

  res.status(201).json({ ok: true, orderId: saved.orderId, total: saved.total, createdAt: saved.createdAt });
});

// Список заказов — удобно для проверки и для «админки»
app.get("/orders", (req, res) => {
  res.json(loadOrders());
});

app.listen(PORT, () => {
  console.log(`API запущен: http://localhost:${PORT}`);
});
