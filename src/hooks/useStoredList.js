import { useMemo, useSyncExternalStore } from "react";
import { readListRaw, subscribeList } from "../services/adminStorage.js";

export function useStoredList(key) {
  const raw = useSyncExternalStore(subscribeList, () => readListRaw(key), () => "[]");
  return useMemo(() => {
    try {
      const value = JSON.parse(raw);
      return Array.isArray(value) ? value : [];
    } catch {
      return [];
    }
  }, [raw]);
}
