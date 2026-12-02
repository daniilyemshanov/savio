// Резервное хранилище избранного (localStorage), пока у проекта нет общего механизма.
// Team Lead: если есть свой FavoritesContext — передайте его в <CatalogProvider favorites={...}>,
// и этот файл не будет использоваться.
const KEY = "savio:favorites";
const listeners = new Set();
let cache = null;

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function getFavoriteIds() {
  if (cache === null) cache = read();
  return cache;
}

function write(ids) {
  cache = ids;
  try {
    localStorage.setItem(KEY, JSON.stringify(ids));
  } catch {
    /* приватный режим / переполнение — работаем в памяти */
  }
  listeners.forEach((l) => l());
}

export function toggleFavoriteId(id) {
  const ids = getFavoriteIds();
  write(ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]);
}

export function subscribeFavorites(cb) {
  listeners.add(cb);
  const onStorage = (e) => {
    if (e.key === KEY) {
      cache = null;
      cb();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", onStorage);
  };
}
