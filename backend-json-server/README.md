# Backend: json-server (без кода)

```bash
npm install
npm start         # http://localhost:3001
```
Товары и заказы хранятся в `db.json`. Заказ отправляется на `POST /orders` (во фронтенде поменяйте `ORDER_PATH` на `/orders`).
После правки `data/products.json` выполните из корня: `node scripts/sync-data.js`.
