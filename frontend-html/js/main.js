import { getProducts } from "./api.js";
import { formatPrice } from "./format.js";

const grid = document.getElementById("grid");

// Шаблонная карточка товара — меняйте разметку и классы как угодно
function productCard(p) {
  return `
    <article class="card flex flex-col overflow-hidden">
      <img src="${p.image}" alt="${p.title}" class="aspect-square w-full bg-zinc-100 object-cover" loading="lazy" />
      <div class="flex flex-1 flex-col gap-2 p-4">
        <p class="text-xs text-zinc-500">${p.category}</p>
        <h2 class="font-medium">${p.title}</h2>
        <p class="mt-auto text-lg font-bold">${formatPrice(p.price)}</p>
        <button class="btn-primary w-full">В корзину</button>
      </div>
    </article>`;
}

try {
  const products = await getProducts();
  console.log("Товары загружены:", products);
  grid.innerHTML = products.map(productCard).join("");
} catch (err) {
  grid.innerHTML = `<p class="col-span-full text-red-600">${err.message}. Откройте сайт через Live Server — см. README.</p>`;
}
