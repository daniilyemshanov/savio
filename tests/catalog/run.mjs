// Запуск: node tests/catalog/run.mjs  (из папки frontend-react)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { normalizeProduct } from "../../src/utils/catalogContract.js";
import { askAssistant, parsePriceFromText } from "../../src/services/assistantEngine.js";
import { filterProducts, sortProducts, getCategories } from "../../src/utils/catalogFilters.js";

const real = JSON.parse(readFileSync(new URL("../../public/data/products.json", import.meta.url))).map(normalizeProduct);
// Расширенная выборка только для теста (в проект не попадает)
const extra = [
  { id: 101, title: "Смартфон Nova X", category: "Электроника", price: 3400000, rating: 4.4, description: "Смартфон 6.5 дюймов", image: "x.png", seller: "TechHub" },
  { id: 102, title: "Смартфон Pro Max", category: "Электроника", price: 9800000, rating: 4.9, description: "Флагманский телефон", image: "x.png" },
  { id: 103, title: "Телефон Lite", category: "Электроника", price: 1900000, oldPrice: 2300000, rating: 4.1, description: "Недорогой телефон", image: "x.png" },
].map(normalizeProduct);
const all = [...real, ...extra];

let n = 0;
const t = (name, fn) => { fn(); n++; console.log("✓", name); };

t("normalize: путь картинки и дефолты", () => {
  assert.equal(real[0].image, "/assets/images/headphones.webp");
  assert.equal(real[0].seller, "SAVIO Store");
  assert.equal(real[0].discount, 19);
});

t("цена: «до 300 долларов» → 3 780 000", () => {
  const p = parsePriceFromText("Найди смартфон до 300 долларов");
  assert.equal(p.max, 3780000); assert.equal(p.min, null);
});
t("цена: «300$», «$300»", () => {
  assert.equal(parsePriceFromText("телефон 300$").max, 3780000);
  assert.equal(parsePriceFromText("телефон $300").max, 3780000);
});
t("цена: «до 300 000 сум», «до 300 тыс»", () => {
  assert.equal(parsePriceFromText("рюкзак до 300 000 сум").max, 300000);
  assert.equal(parsePriceFromText("рюкзак до 300 тыс").max, 300000);
});
t("цена: диапазон «от 100 до 200 тысяч»", () => {
  const p = parsePriceFromText("одежда от 100 до 200 тысяч");
  assert.equal(p.min, 100000); assert.equal(p.max, 200000);
});
t("цена: «100-200$»", () => {
  const p = parsePriceFromText("наушники 100-200$");
  assert.equal(p.min, 1260000); assert.equal(p.max, 2520000);
});
t("цена: «iPhone 15» не считается ценой", () => {
  const p = parsePriceFromText("iphone 15");
  assert.equal(p.max, null); assert.equal(p.min, null);
});
t("цена: «до 300» без валюты → доллары + пометка", () => {
  const p = parsePriceFromText("смартфон до 300");
  assert.equal(p.max, 3780000); assert.ok(p.assumedUsd);
});

t("AI: смартфон до 300 долларов", () => {
  const r = askAssistant("Найди смартфон до 300 долларов", all);
  const ids = r.results.map((x) => x.id);
  assert.deepEqual(ids.sort(), [101, 103]);       // 3.4M < 3.78M, 9.8M не проходит
  assert.ok(r.results.every((x) => x.price <= 3780000));
  assert.match(r.reply, /Нашёл 2 товара/);
});
t("AI: синонимы («телефон» находит «смартфон»)", () => {
  const r = askAssistant("телефон", all);
  assert.equal(r.total, 3);
});
t("AI: «недорогой» сортирует по цене", () => {
  const r = askAssistant("недорогой смартфон", all);
  assert.equal(r.results[0].id, 103);
});
t("AI: «со скидкой» оставляет только скидки", () => {
  const r = askAssistant("наушники со скидкой", all);
  assert.ok(r.results.length && r.results.every((x) => x.oldPrice));
});
t("AI: ничего не найдено → подсказки, без падения", () => {
  const r = askAssistant("квадрокоптер до 100 долларов", all);
  assert.equal(r.total, 0); assert.ok(r.suggestions.length > 0);
});
t("AI: пустой запрос", () => {
  const r = askAssistant("   ", all);
  assert.equal(r.results.length, 0); assert.ok(r.reply.length > 0);
});
t("AI: только цена без слов", () => {
  const r = askAssistant("до 200 000 сум", all);
  assert.ok(r.results.length > 0 && r.results.every((x) => x.price <= 200000));
});

t("фильтры: поиск, категория, цена", () => {
  const base = { query: "", category: "all", minPrice: "", maxPrice: "", inStockOnly: false, onSale: false, sort: "popular" };
  assert.equal(filterProducts(all, { ...base, query: "смартфон" }).length, 2);
  assert.ok(filterProducts(all, { ...base, category: "Одежда" }).every((p) => p.category === "Одежда"));
  assert.ok(filterProducts(all, { ...base, maxPrice: "100000" }).every((p) => p.price <= 100000));
  assert.ok(filterProducts(all, { ...base, inStockOnly: true }).every((p) => p.inStock));
});
t("сортировка по цене", () => {
  const s = sortProducts(all, "price-asc");
  for (let i = 1; i < s.length; i++) assert.ok(s[i - 1].price <= s[i].price);
});
t("категории с количеством", () => {
  assert.ok(getCategories(all).some((c) => c.name === "Электроника" && c.count >= 4));
});

console.log(`\nВсе проверки пройдены: ${n}`);
