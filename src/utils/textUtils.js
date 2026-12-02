// Мелкие текстовые утилиты для поиска и AI-помощника (без зависимостей)

export function normalizeText(s) {
  return String(s ?? "")
    .toLowerCase()
    .replace(/ё/g, "е")
    .replace(/[’`´]/g, "'");
}

export function tokenize(s) {
  return normalizeText(s).match(/[\p{L}\p{N}']+/gu) || [];
}

// Грубый «стем» для русского/английского: первые 5 букв.
// «смартфон» и «смартфоны» → «смарт», «наушники» и «наушник» → «наушн».
export function stem(word) {
  const w = normalizeText(word);
  return w.length > 5 ? w.slice(0, 5) : w;
}
