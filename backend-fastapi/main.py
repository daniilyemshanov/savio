"""
Мини-бэкенд SAVIO на FastAPI.

Запуск:
    pip install -r requirements.txt
    uvicorn main:app --reload --port 8000

Документация API (Swagger) откроется на http://localhost:8000/docs
"""
import json
import os
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

BASE_DIR = Path(__file__).parent
# Общий файл товаров в корне репозитория (можно переопределить переменной окружения)
PRODUCTS_FILE = Path(os.getenv("PRODUCTS_FILE", BASE_DIR.parent / "data" / "products.json"))
ORDERS_FILE = BASE_DIR / "orders.json"
LOG_FILE = BASE_DIR / "orders.log"

app = FastAPI(title="SAVIO API", version="1.0.0")

# CORS: разрешаем запросы с любого адреса (Live Server, Vite и т.д.)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_products() -> list[dict]:
    # Читаем файл при каждом запросе — правки products.json видны без перезапуска
    with open(PRODUCTS_FILE, encoding="utf-8") as f:
        return json.load(f)


def load_orders() -> list[dict]:
    if not ORDERS_FILE.exists():
        return []
    with open(ORDERS_FILE, encoding="utf-8") as f:
        return json.load(f)


# ----- Модели запроса -----
class Customer(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    phone: str = Field(min_length=5, max_length=30)
    address: str = ""


class OrderItem(BaseModel):
    id: int
    qty: int = Field(ge=1, le=99)


class OrderIn(BaseModel):
    customer: Customer
    items: list[OrderItem] = Field(min_length=1)
    comment: str = ""


# ----- Роуты -----
@app.get("/")
def root():
    return {"status": "ok", "endpoints": ["/products", "/products/{id}", "POST /order", "/orders"]}


@app.get("/products")
def get_products():
    return load_products()


@app.get("/products/{product_id}")
def get_product(product_id: int):
    for p in load_products():
        if p["id"] == product_id:
            return p
    raise HTTPException(status_code=404, detail="Товар не найден")


@app.post("/order", status_code=201)
def create_order(order: OrderIn):
    products = {p["id"]: p for p in load_products()}

    # Цены считаем на сервере, а не берём из браузера
    lines = []
    for item in order.items:
        p = products.get(item.id)
        if p is None:
            raise HTTPException(status_code=400, detail=f"Товар с id={item.id} не найден")
        if not p.get("inStock", True):
            raise HTTPException(status_code=400, detail=f"«{p['title']}» нет в наличии")
        lines.append({"id": p["id"], "title": p["title"], "price": p["price"], "qty": item.qty, "sum": p["price"] * item.qty})

    orders = load_orders()
    saved = {
        "orderId": f"ORD-{len(orders) + 1:04d}",
        "createdAt": datetime.now().isoformat(timespec="seconds"),
        "customer": order.customer.model_dump(),
        "items": lines,
        "total": sum(line["sum"] for line in lines),
        "comment": order.comment,
    }
    orders.append(saved)
    with open(ORDERS_FILE, "w", encoding="utf-8") as f:
        json.dump(orders, f, ensure_ascii=False, indent=2)
    with open(LOG_FILE, "a", encoding="utf-8") as f:
        f.write(json.dumps(saved, ensure_ascii=False) + "\n")
    print(f"Новый заказ {saved['orderId']}: {saved['total']} сум, {order.customer.name}")

    return {"ok": True, "orderId": saved["orderId"], "total": saved["total"], "createdAt": saved["createdAt"]}


@app.get("/orders")
def get_orders():
    # Список заказов — удобно для проверки и для «админки»
    return load_orders()
