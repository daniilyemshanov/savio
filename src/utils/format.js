import { CONFIG } from "../config.js";

const CURRENCY_BY_LANG = {
  ru: CONFIG.CURRENCY,
  uz: "so'm",
  en: "UZS",
};

function currentLang() {
  try {
    if (typeof localStorage !== "undefined") {
      return localStorage.getItem("savio:lang") || "ru";
    }
  } catch {
    // ignore in non-browser/SSR
  }
  return "ru";
}

// 1250000 -> "1 250 000 сум" / "1 250 000 so'm" / "1 250 000 UZS"
export function formatPrice(value, lang) {
  const n = Math.round(Number(value) || 0);
  const code = lang || currentLang();
  const unit = CURRENCY_BY_LANG[code] || CONFIG.CURRENCY;
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, " ") + " " + unit;
}
