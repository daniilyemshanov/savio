import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

const KEY = "savio:compare";
export const MAX_COMPARE = 4;

const CompareContext = createContext(null);

function loadIds() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(raw) ? raw.slice(0, MAX_COMPARE).map(String) : [];
  } catch {
    return [];
  }
}

export function CompareProvider({ children }) {
  const [ids, setIds] = useState(loadIds);
  const [notice, setNotice] = useState("");
  const timerRef = useRef(null);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(ids));
    } catch {
      /* ignore storage quota errors */
    }
  }, [ids]);

  const showNotice = useCallback((msg) => {
    setNotice(msg);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setNotice(""), 2600);
  }, []);

  const isCompared = useCallback(
    (id) => ids.some((x) => String(x) === String(id)),
    [ids]
  );

  const toggle = useCallback(
    (id) => {
      const key = String(id);
      setIds((prev) => {
        if (prev.includes(key)) return prev.filter((x) => x !== key);
        if (prev.length >= MAX_COMPARE) {
          showNotice(`Максимум ${MAX_COMPARE} товара для сравнения`);
          return prev;
        }
        return [...prev, key];
      });
    },
    [showNotice]
  );

  const add = useCallback(
    (id) => {
      const key = String(id);
      setIds((prev) => {
        if (prev.includes(key)) return prev;
        if (prev.length >= MAX_COMPARE) {
          showNotice(`Максимум ${MAX_COMPARE} товара для сравнения`);
          return prev;
        }
        return [...prev, key];
      });
    },
    [showNotice]
  );

  const addMany = useCallback((newIds) => {
    const normalized = newIds.map(String).filter(Boolean);
    if (!normalized.length) return;
    setIds((prev) => {
      const merged = [...normalized];
      for (const existing of prev) {
        if (!merged.includes(existing) && merged.length < MAX_COMPARE) {
          merged.push(existing);
        }
      }
      return merged.slice(0, MAX_COMPARE);
    });
  }, []);

  const remove = useCallback((id) => {
    const key = String(id);
    setIds((prev) => prev.filter((x) => x !== key));
  }, []);

  const clear = useCallback(() => setIds([]), []);

  const value = useMemo(
    () => ({
      ids,
      count: ids.length,
      max: MAX_COMPARE,
      notice,
      isCompared,
      toggle,
      add,
      addMany,
      remove,
      clear,
    }),
    [ids, notice, isCompared, toggle, add, addMany, remove, clear]
  );

  return <CompareContext.Provider value={value}>{children}</CompareContext.Provider>;
}

export function useCompare() {
  const ctx = useContext(CompareContext);
  if (!ctx) throw new Error("useCompare нужно вызывать внутри <CompareProvider>");
  return ctx;
}
