# SAVIO

Стартовая техническая база проекта SAVIO (маркетплейс).
Здесь только техническая основа: настроенные стили, загрузка товаров и одна шаблонная карточка. Дизайна и готовой логики магазина нет: нишу, стиль, товары и функции каждая команда делает сама.

## Брендинг

- Название: **SAVIO** (`STORE_NAME` в `frontend-*/…/config.js`)
- Логотип: `assets/logo.png` в обоих фронтендах (золото на прозрачном фоне); исходник — `logo-original.png`
- Цвета в теме Tailwind: `ink` `#0a0a0c`, `gold` `#c9a876`, `gold-light` `#e7cfa0`, `gold-dark` `#9c7f4f` (классы `bg-ink`, `text-gold` и т.д.)

## Что внутри

```
savio/
├── data/                    ← ГЛАВНЫЙ файл товаров и картинки-заглушки
│   ├── products.json
│   └── images/
├── frontend-html/           ← Вариант 1: HTML + Tailwind CSS + JavaScript
├── frontend-react/          ← Вариант 2: Vite + React + Tailwind CSS
├── backend-fastapi/         ← Бэкенд (Python, FastAPI)        порт 8000
├── backend-express/         ← Бэкенд (Node.js, Express)       порт 3000
├── backend-json-server/     ← Бэкенд без кода (json-server)   порт 3001
└── scripts/sync-data.js     ← копирует data/ во фронтенды и json-server
```

Выбираете **один фронтенд**. Бэкенд **по желанию**.

## Что уже есть

- Структура папок и настроенная сборка (Tailwind CSS v4; для React — Vite)
- Тема Tailwind: шрифты, цвет бренда, базовые классы `btn-primary`, `btn-outline`, `input`, `card`
- Шрифты Inter и Manrope с кириллицей (Google Fonts)
- Загрузка товаров из `products.json` (или с бэкенда, если указан адрес)
- Одна шаблонная карточка товара, выведенная сеткой
- Функция формата цены: `1 250 000 сум`
- Готовые бэкенды с `GET /products` и `POST /order`

## Что делает команда

Это остаётся участникам — ниже примерный список, от обязательного к дополнительному:

1. Свой дизайн: цвета, шрифты, шапка, главная страница, адаптив под телефон
2. Свои товары, цены и фото в `products.json`
3. Карточка товара: старая цена и скидка в %, рейтинг, «нет в наличии»
4. Поиск по названию
5. Фильтр по категориям и сортировка (по цене, по рейтингу)
6. Страница товара (`product.html` или отдельный компонент)
7. Корзина: добавить, изменить количество, удалить, итоговая сумма, сохранение в `localStorage`
8. Оформление заказа: форма и отправка `POST /order` на бэкенд (формат — в разделе «API»)

## Что нужно установить

- [Node.js](https://nodejs.org) версии 20.19+ или 22.12+ (LTS) — для Tailwind, React, Express, json-server
- [Python](https://python.org) 3.10+ — только если берёте FastAPI
- VS Code + расширение **Live Server** — для HTML-варианта

---

## Быстрый старт

### Вариант 1. HTML + Tailwind + JS

```bash
cd frontend-html
npm install        # один раз
npm run dev        # следит за классами Tailwind и пересобирает css/style.css
```

Откройте `index.html` через **Live Server**: правый клик → *Open with Live Server*.

> Не открывайте HTML двойным кликом (`file://`): браузер не даст загрузить `products.json`, и каталог будет пустым.

Готовый `css/style.css` уже лежит в проекте, поэтому сайт откроется и без `npm install`. Но новые классы Tailwind появятся только после `npm run dev` или `npm run build`.

### Вариант 2. Vite + React

```bash
cd frontend-react
npm install
npm run dev        # http://localhost:5173
npm run build      # готовая сборка в папке dist/
```

### Бэкенд (по желанию)

**FastAPI (Python)**
```bash
cd backend-fastapi
python -m venv .venv
.venv\Scripts\activate          # Windows   (macOS/Linux: source .venv/bin/activate)
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Документация и проверка запросов прямо в браузере: http://localhost:8000/docs

**Express (Node.js)**
```bash
cd backend-express
npm install
npm run dev                      # http://localhost:3000
```

**json-server (без кода)**
```bash
cd backend-json-server
npm install
npm start                        # http://localhost:3001
```

### Подключить фронтенд к бэкенду

| Фронтенд | Где указать адрес |
|---|---|
| HTML | `frontend-html/js/config.js` → `API_URL: "http://localhost:8000"` |
| React | скопируйте `.env.example` в `.env` → `VITE_API_URL=http://localhost:8000`, затем перезапустите `npm run dev` |

Для json-server ещё поменяйте путь заказа на `/orders` (`ORDER_PATH` или `VITE_ORDER_PATH`).

---

## Свои товары

1. Откройте **`data/products.json`** и замените тестовые товары на свои. Цены пишите в сумах, целым числом без пробелов.
2. Положите фото в `data/images/` и укажите путь в поле `image`, например `"assets/images/sneakers.jpg"`.
3. Из корня репозитория выполните:
   ```bash
   node scripts/sync-data.js
   ```
   Скрипт скопирует товары и картинки во оба фронтенда и в json-server. FastAPI и Express читают `data/products.json` напрямую.

### Поля товара

| Поле | Тип | Пример | Описание |
|---|---|---|---|
| `id` | число | `1` | Уникальный номер |
| `title` | строка | `"Беспроводные наушники"` | Название |
| `category` | строка | `"Электроника"` | Категория (для фильтра) |
| `price` | число | `349000` | Цена в сумах |
| `oldPrice` | число или `null` | `429000` | Старая цена (для скидки), `null` — скидки нет |
| `rating` | число | `4.7` | Рейтинг от 0 до 5 |
| `inStock` | `true` / `false` | `true` | Есть ли в наличии |
| `image` | строка | `"assets/images/product-1.svg"` | Путь к фото |
| `description` | строка | `"..."` | Описание для страницы товара |

Новые поля (`brand`, `sizes`, `colors`…) можно добавлять: бэкенды их не проверяют и отдают как есть.

---

## API

Все три бэкенда отдают одинаковые данные. CORS открыт для любых адресов.

| Метод | Путь | Что делает |
|---|---|---|
| GET | `/products` | Список товаров |
| GET | `/products/:id` | Один товар |
| POST | `/order` | Принять заказ (у json-server — `/orders`) |
| GET | `/orders` | Список принятых заказов (для проверки и «админки») |

**Запрос `POST /order`:**
```json
{
  "customer": { "name": "Азиз", "phone": "+998901234567", "address": "Ташкент" },
  "items": [{ "id": 1, "qty": 2 }, { "id": 7, "qty": 1 }],
  "comment": "Позвонить перед доставкой"
}
```

**Ответ `201`:**
```json
{ "ok": true, "orderId": "ORD-0001", "total": 763000, "createdAt": "2026-11-15T13:00:03" }
```

Сумму сервер считает сам по `products.json`, цены из браузера не принимаются. Заказы сохраняются в `orders.json` и пишутся строкой в `orders.log`. При ошибке возвращается `400` с текстом: товар не найден, нет в наличии, пустая корзина и т.п.

json-server сохраняет заказ как есть в `db.json`, без проверок и подсчёта суммы.

---

## Как менять дизайн

- **Цвета и шрифты:** блок `@theme` в `frontend-html/src/input.css` или `frontend-react/src/index.css`. Например, `--color-brand` и `--color-sale`.
- **Кнопки, поля, карточки:** утилиты `btn-primary`, `btn-outline`, `input`, `card` в том же файле. Измените их, и стиль поменяется на всём сайте.
- **Другие шрифты:** замените ссылку Google Fonts в `<head>` и названия в `--font-sans` / `--font-display`.
- **Название магазина и валюта:** `js/config.js` (HTML) или `src/config.js` (React).

## Структура фронтендов

**HTML**
```
frontend-html/
├── index.html           каталог: сетка карточек
├── product.html  cart.html   пустые страницы-заготовки
├── src/input.css        исходник Tailwind (тема, компоненты)
├── css/style.css        собранный CSS, подключается в HTML
├── js/
│   ├── config.js        настройки: API_URL, валюта, название
│   ├── api.js           getProducts() — загрузка товаров
│   ├── format.js        formatPrice() — формат цены
│   └── main.js          вывод карточек на index.html
├── data/products.json
└── assets/images/
```

**React**
```
frontend-react/src/
├── main.jsx  App.jsx  index.css  config.js
├── components/   Header, Footer, ProductCard (шаблонная карточка)
├── pages/        пусто — для ваших страниц
├── context/      пусто — например, для корзины
├── hooks/        useProducts — загрузка товаров
└── lib/          api.js (getProducts), format.js (formatPrice)
```

## Частые проблемы

- **Каталог пустой.** Сайт открыт как файл (`file://`). Запустите через Live Server или `npm run dev`.
- **Новый класс Tailwind не работает (HTML).** Не запущен `npm run dev`.
- **Ошибка CORS или `Failed to fetch`.** Бэкенд не запущен, или в `API_URL` неверный порт.
- **React не видит `.env`.** После правки `.env` перезапустите `npm run dev`.
