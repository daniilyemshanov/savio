import { CONFIG } from "../config.js";

// 1250000 -> "1 250 000 сум"
export function formatPrice(value) {
  const n = Math.round(Number(value) || 0);
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " " + CONFIG.CURRENCY;
}
