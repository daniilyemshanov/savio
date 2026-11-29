// ===== Настройки проекта =====
export const CONFIG = {
  // Название магазина
  STORE_NAME: "SAVIO",

  // Подпись валюты
  CURRENCY: "сум",

  // Адрес бэкенда.
  //   ""                        — без бэкенда: товары из data/products.json
  //   "http://localhost:8000"   — FastAPI   (backend-fastapi)
  //   "http://localhost:3000"   — Express   (backend-express)
  //   "http://localhost:3001"   — json-server (backend-json-server)
  API_URL: "",

  // Путь для отправки заказа на бэкенд (для json-server — "/orders")
  ORDER_PATH: "/order",
};
