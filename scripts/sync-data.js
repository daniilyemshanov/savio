// Копирует data/products.json и data/images/ во фронтенды и json-server.
// Запуск из корня репозитория:  node scripts/sync-data.js
const fs = require("fs");
const path = require("path");

const root = path.join(__dirname, "..");
const src = path.join(root, "data");
const products = JSON.parse(fs.readFileSync(path.join(src, "products.json"), "utf8"));

const targets = [
  { json: "frontend-html/data/products.json", images: "frontend-html/assets/images" },
  { json: "frontend-react/public/data/products.json", images: "frontend-react/public/assets/images" },
];

for (const t of targets) {
  const jsonPath = path.join(root, t.json);
  if (!fs.existsSync(path.dirname(path.dirname(jsonPath)))) continue;
  fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
  fs.writeFileSync(jsonPath, JSON.stringify(products, null, 2) + "\n");
  fs.cpSync(path.join(src, "images"), path.join(root, t.images), { recursive: true });
  console.log("✓", t.json, "+", t.images);
}

// json-server хранит товары и заказы в одном файле db.json
const dbPath = path.join(root, "backend-json-server/db.json");
if (fs.existsSync(path.dirname(dbPath))) {
  let orders = [];
  if (fs.existsSync(dbPath)) orders = JSON.parse(fs.readFileSync(dbPath, "utf8")).orders || [];
  fs.writeFileSync(dbPath, JSON.stringify({ products, orders }, null, 2) + "\n");
  console.log("✓ backend-json-server/db.json");
}
