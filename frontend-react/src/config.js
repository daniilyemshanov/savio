// ===== Настройки проекта =====
export const CONFIG = {
  STORE_NAME: "SAVIO",
  CURRENCY: "сум",
  // Адрес бэкенда берётся из файла .env (см. .env.example)
  API_URL: import.meta.env.VITE_API_URL || "",
  ORDER_PATH: import.meta.env.VITE_ORDER_PATH || "/order",
};
