# Модуль каталога SAVIO (Developer 2) — инструкция для Team Lead

Всё лежит в `frontend-react/src/features/catalog/`. Файлы Team Lead (`App.jsx`, `main.jsx`, Header/Footer, `index.css`) **не тронуты**.
Импортировать нужно только из `./features/catalog` (файл `index.js`).

## 1. Подключение (минимум, 3 строки)

```jsx
import { CatalogPage, ProductPage, FavoritesPage, SavioAssistant } from "./features/catalog";

// маршруты (React Router или ваш переключатель страниц)
<Route path="/catalog"      element={<CatalogPage />} />
<Route path="/product/:id"  element={<ProductPageRoute />} />   // см. ниже
<Route path="/favorites"    element={<FavoritesPage />} />

// один раз, например в App.jsx рядом с Footer:
<SavioAssistant />
```

Обёртка для React Router (id из URL):
```jsx
import { useParams } from "react-router-dom";
const ProductPageRoute = () => <ProductPage productId={useParams().id} />;
```
Без роутера `ProductPage` сам читает id из последнего сегмента URL (`/product/3`).
Каталог понимает `?q=рюкзак&category=Одежда` — удобно для поиска из шапки.

## 2. Общая корзина и избранное (контракт)

Своей корзины в модуле **нет**. Кнопка «В корзину» вызывает `addToCart(product, qty)`.
Пока корзина не подключена, отправляется событие `window` → `savio:cart:add` (`detail: { product, qty }`).

Подключение вашей корзины / избранного / роутера:
```jsx
import { CatalogProvider } from "./features/catalog";

<CatalogProvider
  cart={{ addToCart: (product, qty) => cart.add(product, qty) }}
  favorites={{ ids: fav.ids, isFavorite: fav.has, toggle: fav.toggle }}   // необязательно
  linkComponent={({ href, ...p }) => <Link to={href} {...p} />}            // для SPA-переходов без перезагрузки
  routes={{ product: (id) => `/product/${id}` }}                           // если маршруты другие
>
  ...приложение...
</CatalogProvider>
```
Все пропсы необязательны. Если `favorites` не передан, используется резервное хранилище
`localStorage["savio:favorites"]` (массив id) — **это и есть «общий механизм», пока вашего нет**;
замените, передав `favorites`. `product` в `addToCart` — нормализованный объект (см. ниже).

## 3. Формат товара

На входе — объект из `products.json`/API (поля `title, price, oldPrice, category, image, description, rating, inStock`; необязательно `seller`, `specs`, `reviews`).
`normalizeProduct()` в `contract.js` приводит его к виду:
`{ id, title, price, oldPrice|null, discount, category, image, description, rating|null, reviews|null, popularityScore, seller, sellerInfo{name,rating,city,since}, specs[{label,value}], inStock }`.

Отличия от предложенного контракта: `image` берётся как есть из данных (`assets/images/…` → `/assets/images/…`),
`seller` — строка (по умолчанию «SAVIO Store»), подробности — в `sellerInfo`; цены — в валюте каталога (сум), не в USD.
Если формат поменяется — правьте только `normalizeProduct()`.
Товары читаются через общий `useProducts()` проекта (или `products` из `CatalogProvider`). Своей базы нет.

## 4. Настройки AI-помощника
`contract.js → CATALOG_SETTINGS`: `currency` ("UZS"/"USD") и `usdRate` (демо-курс 12 600). Запрос «до 300 долларов» пересчитывается в сумы по этому курсу.

## 5. Проверка
```bash
cd frontend-react
node src/features/catalog/__tests__/run.mjs   # 18 проверок логики (цены, синонимы, фильтры)
npm run build
```
