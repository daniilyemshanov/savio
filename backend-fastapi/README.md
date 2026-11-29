# Backend: FastAPI

```bash
python -m venv .venv
.venv\Scripts\activate            # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
Swagger: http://localhost:8000/docs · Товары читаются из `../data/products.json` · Заказы: `orders.json`, `orders.log`.
