import { CONFIG } from "../config.js";

// Загружает все товары: из бэкенда (если указан VITE_API_URL) или из public/data/products.json
export async function getProducts() {
  const url = CONFIG.API_URL ? `${CONFIG.API_URL}/products` : "/data/products.json";
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Не удалось загрузить товары (${res.status})`);
  return res.json();
}

// TODO: отправка заказа на бэкенд — POST `${CONFIG.API_URL}${CONFIG.ORDER_PATH}`
// Формат запроса и ответа описан в README (раздел «API»).
