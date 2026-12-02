// Антикризисный промокод: скидка 20% на всю корзину
export const PROMO_CODE = "IT2026";
export const PROMO_PERCENT = 20;

export const isValidPromo = (code) => String(code || "").trim().toUpperCase() === PROMO_CODE;

// subtotal — сумма корзины без скидки; applied — применён ли промокод
export function priceWithPromo(subtotal, applied) {
  const discount = applied ? Math.round((subtotal * PROMO_PERCENT) / 100) : 0;
  return { subtotal, discount, total: subtotal - discount };
}
