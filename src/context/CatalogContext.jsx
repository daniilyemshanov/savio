import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { DEFAULT_ROUTES } from "../utils/catalogContract.js";
import { formatPrice as defaultFormatPrice } from "../utils/format.js";
import { useLanguage } from "./LanguageContext.jsx";
import { getFavoriteIds, subscribeFavorites, toggleFavoriteId } from "../services/favoritesStore.js";
import { useProducts } from "../hooks/useProducts.js";
import {
  CATALOG_KEY,
  loadCatalogOverrides,
  nextProductId,
  sanitizeRawProduct,
  saveCatalogOverrides,
} from "../services/catalogStorage.js";
import {
  createProductInSupabase,
  deleteProductInSupabase,
  updateProductInSupabase,
} from "../services/api.js";
import { isSupabaseConfigured } from "../lib/supabase.js";
import { useAuth } from "./AuthContext.jsx";

// ===== Точка интеграции с кодом Team Lead =====
// Оборачивать приложение в <CatalogProvider> НЕ обязательно: без него всё работает
// на значениях по умолчанию (избранное — localStorage, корзина — событие `savio:cart:add`).
// Чтобы подключить общую корзину / избранное / роутер — передайте их пропсами:
//   <CatalogProvider
//      cart={{ addToCart: (product, qty) => ... }}
//      favorites={{ isFavorite: (id) => bool, toggle: (id) => void, ids: [..] }}
//      linkComponent={RouterLinkWrapper}   // компонент с пропом href
//      routes={{ catalog: "/catalog", product: (id) => `/p/${id}` }}
//      products={productsFromContext}      // необязательно: исходный список вместо products.json
//      formatPrice={fn} />
//
// CRUD каталога (виден во всём приложении, хранится в localStorage["savio:catalog"]):
//   const { addProduct, updateProduct, deleteProduct, resetCatalog } = useCatalog();
//   addProduct({ title, price, category, ... }) -> созданный товар (id назначается автоматически)
//   updateProduct(id, { price: 99000 })         -> обновлённый товар | null
//   deleteProduct(id)                           -> true | false
//   resetCatalog()                              -> вернуть товары из products.json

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
function noCrud() {
  console.warn("[catalog] CRUD доступен только внутри <CatalogProvider>");
  return null;
}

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
  const { lang } = useLanguage();
  const { isAdmin } = useAuth();
  const localizedFormatPrice = useCallback((v) => defaultFormatPrice(v, lang), [lang]);

  // ----- Источник и CRUD товаров -----
  const fetched = useProducts(!products); // products.json грузим, только если список не передан пропсом
  const seed = products ?? fetched.products;
  const [overrides, setOverrides] = useState(loadCatalogOverrides); // null = без правок
  const rawProducts = overrides ?? seed;
  const rawRef = useRef(rawProducts);
  rawRef.current = rawProducts;

  const commit = useCallback((next) => {
    rawRef.current = next;
    setOverrides(next);
    saveCatalogOverrides(next);
  }, []);

  const addProduct = useCallback(
    async (data) => {
      if (!isAdmin) return { error: "Forbidden: admin session required" };
      const list = rawRef.current;
      const item = sanitizeRawProduct(data, nextProductId(list));
      if (isSupabaseConfigured) {
        const { data: created, error } = await createProductInSupabase(item);
        if (error) {
          console.error("[SAVIO Supabase] Failed to add product:", error);
          return { error: error.message };
        }
        if (created) {
          commit([...list, created]);
          return created;
        }
      }
      return { error: "Supabase is not configured" };
    },
    [commit, isAdmin]
  );
  const updateProduct = useCallback(
    async (id, patch) => {
      if (!isAdmin) return { error: "Forbidden: admin session required" };
      const list = rawRef.current;
      const current = list.find((p) => String(p.id) === String(id));
      if (!current) return null;
      const item = sanitizeRawProduct({ ...current, ...patch }, current.id);
      if (isSupabaseConfigured) {
        const { data: updated, error } = await updateProductInSupabase(current.id, item);
        if (error) {
          console.error("[SAVIO Supabase] Failed to update product:", error);
          return { error: error.message };
        }
        if (updated) {
          commit(list.map((p) => (p === current ? updated : p)));
          return updated;
        }
      }
      return { error: "Supabase is not configured" };
    },
    [commit, isAdmin]
  );
  const deleteProduct = useCallback(
    async (id) => {
      if (!isAdmin) return false;
      const list = rawRef.current;
      if (isSupabaseConfigured) {
        const { error } = await deleteProductInSupabase(id);
        if (error) {
          console.error("[SAVIO Supabase] Failed to delete product:", error);
          return false;
        }
        const next = list.filter((p) => String(p.id) !== String(id));
        if (next.length === list.length) return false;
        commit(next);
        return true;
      }
      return false;
    },
    [commit, isAdmin]
  );
  const resetCatalog = useCallback(() => {
    if (!isAdmin) return;
    rawRef.current = seed;
    setOverrides(null);
    saveCatalogOverrides(null);
  }, [seed, isAdmin]);

  // Синхронизация между вкладками браузера
  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === CATALOG_KEY || e.key === null) setOverrides(loadCatalogOverrides());
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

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
      hasProvider: true,
      products: rawProducts,
      loading: !products && !overrides && fetched.loading,
      error: !products && !overrides ? fetched.error : null,
      isCustomized: overrides !== null,
      addProduct,
      updateProduct,
      deleteProduct,
      resetCatalog,
      favorites: fav,
      compare: cmp,
      addToCart: cart?.addToCart ?? defaultAddToCart,
      Link: linkComponent ?? DefaultLink,
      routes: { ...DEFAULT_ROUTES, ...(routes || {}) },
      formatPrice: formatPrice ?? localizedFormatPrice,
    };
  }, [
    cart, favorites, compare, fallbackFavorites, linkComponent, routes, formatPrice, localizedFormatPrice,
    rawProducts, products, overrides, fetched.loading, fetched.error,
    addProduct, updateProduct, deleteProduct, resetCatalog,
  ]);

  return <CatalogContext.Provider value={value}>{children}</CatalogContext.Provider>;
}

// Хук работает и без провайдера (значения по умолчанию)
export function useCatalog() {
  const ctx = useContext(CatalogContext);
  const fav = useDefaultFavorites();
  if (ctx) return ctx;
  return {
    hasProvider: false,
    products: null,
    loading: false,
    error: null,
    isCustomized: false,
    addProduct: noCrud,
    updateProduct: noCrud,
    deleteProduct: noCrud,
    resetCatalog: noCrud,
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
