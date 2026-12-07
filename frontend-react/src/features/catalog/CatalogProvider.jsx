import { createContext, useContext, useMemo, useSyncExternalStore } from "react";
import { DEFAULT_ROUTES } from "./contract.js";
import { formatPrice as defaultFormatPrice } from "../../lib/format.js";
import { getFavoriteIds, subscribeFavorites, toggleFavoriteId } from "./favoritesStore.js";

// ===== Точка интеграции с кодом Team Lead =====
// Оборачивать приложение в <CatalogProvider> НЕ обязательно: без него всё работает
// на значениях по умолчанию (избранное — localStorage, корзина — событие `savio:cart:add`).
// Чтобы подключить общую корзину / избранное / роутер — передайте их пропсами:
//   <CatalogProvider
//      cart={{ addToCart: (product, qty) => ... }}
//      favorites={{ isFavorite: (id) => bool, toggle: (id) => void, ids: [..] }}
//      linkComponent={RouterLinkWrapper}   // компонент с пропом href
//      routes={{ catalog: "/catalog", product: (id) => `/p/${id}` }}
//      products={productsFromContext}      // необязательно: общий источник товаров
//      formatPrice={fn} />

function DefaultLink({ href, children, ...rest }) {
  return (
    <a href={href} {...rest}>
      {children}
    </a>
  );
}

let warned = false;
function defaultAddToCart(product, qty = 1) {
  window.dispatchEvent(new CustomEvent("savio:cart:add", { detail: { product, qty } }));
  if (!warned && import.meta.env?.DEV) {
    warned = true;
    console.info("[catalog] Корзина Team Lead не подключена: событие `savio:cart:add` отправлено. См. INTEGRATION.md");
  }
}

const CatalogContext = createContext(null);

function useDefaultFavorites() {
  const ids = useSyncExternalStore(subscribeFavorites, getFavoriteIds, () => []);
  const set = useMemo(() => new Set(ids), [ids]);
  return useMemo(
    () => ({ ids, isFavorite: (id) => set.has(id), toggle: toggleFavoriteId, count: ids.length }),
    [ids, set]
  );
}

export function CatalogProvider({
  children,
  cart,
  favorites,
  compare,
  linkComponent,
  routes,
  products,
  formatPrice,
}) {
  const fallbackFavorites = useDefaultFavorites();
  const value = useMemo(() => {
    const fav = favorites
      ? {
          ids: favorites.ids ?? [],
          isFavorite: favorites.isFavorite ?? ((id) => (favorites.ids ?? []).includes(id)),
          toggle: favorites.toggle,
          count: favorites.count ?? (favorites.ids ?? []).length,
        }
      : fallbackFavorites;
    const cmp = compare
      ? {
          ids: compare.ids ?? [],
          count: compare.count ?? (compare.ids ?? []).length,
          isCompared: compare.isCompared ?? ((id) => (compare.ids ?? []).some((x) => String(x) === String(id))),
          toggle: compare.toggle,
          add: compare.add ?? compare.toggle,
          addMany: compare.addMany ?? (() => {}),
          remove: compare.remove ?? (() => {}),
          clear: compare.clear ?? (() => {}),
        }
      : {
          ids: [],
          count: 0,
          isCompared: () => false,
          toggle: () => {},
          add: () => {},
          addMany: () => {},
          remove: () => {},
          clear: () => {},
        };
    return {
      products: products ?? null,
      favorites: fav,
      compare: cmp,
      addToCart: cart?.addToCart ?? defaultAddToCart,
      Link: linkComponent ?? DefaultLink,
      routes: { ...DEFAULT_ROUTES, ...(routes || {}) },
      formatPrice: formatPrice ?? defaultFormatPrice,
    };
  }, [cart, favorites, compare, fallbackFavorites, linkComponent, routes, products, formatPrice]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

// Хук работает и без провайдера (значения по умолчанию)
export function useCatalog() {
  const ctx = useContext(CatalogContext);
  const fav = useDefaultFavorites();
  if (ctx) return ctx;
  return {
    products: null,
    favorites: fav,
    compare: {
      ids: [],
      count: 0,
      isCompared: () => false,
      toggle: () => {},
      add: () => {},
      addMany: () => {},
      remove: () => {},
      clear: () => {},
    },
    addToCart: defaultAddToCart,
    Link: DefaultLink,
    routes: DEFAULT_ROUTES,
    formatPrice: defaultFormatPrice,
  };
}
