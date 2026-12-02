# SAVIO

SAVIO — React + Vite frontend-маркетплейс.

## Стек

- React
- Vite
- React Router
- CSS Modules
- localStorage для локальных пользовательских данных и демонстрационных сценариев

## Запуск

Требуется Node.js 20.19+ или 22.12+.

```bash
npm install
npm run dev
```

Production-сборка:

```bash
npm run build
npm run preview
```

Тесты:

```bash
npm test
```

## Структура

```text
savio/
├── public/
│   ├── assets/
│   └── data/products.json
├── src/
│   ├── assets/
│   ├── components/   # JSX-компоненты и соседние CSS Modules
│   ├── pages/        # страницы и их CSS Modules
│   ├── hooks/
│   ├── context/
│   ├── services/
│   ├── utils/
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── tests/
├── index.html
├── package.json
└── vite.config.js
```

## Данные и backend

Отдельные Express, FastAPI и JSON Server backend в этом проекте не используются. Каталог для демонстрации загружается из `public/data/products.json`. Корзина, избранное, сравнение и часть пользовательских данных сохраняются локально в браузере.

Для постоянного облачного хранения, авторизации и общей базы данных планируется использовать Supabase. Supabase ещё не подключён: для интеграции понадобятся URL проекта, anon/publishable key, SQL-схема и политики RLS. Секретный `service_role` ключ нельзя помещать во frontend.

## AI и Telegram

`server-proxy.js` — не отдельный backend, а middleware Vite (dev и `npm run preview`). Он проксирует запросы к ИИ и Telegram, чтобы ключи не попадали в клиентский bundle.

Создайте `.env` (см. `.env.example`):

```env
GEMINI_API_KEY=      # бесплатный ключ: https://aistudio.google.com/apikey
GROQ_API_KEY=        # альтернатива (бесплатно): https://console.groq.com/keys
TG_BOT_TOKEN=        # токен от @BotFather
TG_CHAT_ID=          # узнать: напишите боту и выполните npm run tg:chat-id
```

Достаточно одного ИИ-ключа. Без ключа работает встроенный локальный подбор товаров. `.env` перечитывается на каждый запрос — сервер перезапускать не нужно.

Этот middleware не является production API: для production перенесите `/api/ai` и `/api/tg` в serverless-функции. Не используйте `VITE_*` для секретных ключей.
