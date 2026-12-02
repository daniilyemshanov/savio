import { useMemo, useState } from "react";
import { PLACEHOLDER_IMAGE } from "../utils/catalogContract.js";
import { useCatalog } from "../context/CatalogContext.jsx";
import ProductForm from "./AdminProductForm.jsx";
import { GhostButton, GoldButton, Panel, fieldCls } from "./AdminUI.jsx";

import styles from "./AdminProductsTab.module.css";
import { cx } from "../utils/cx.js";
export default function ProductsTab() {
  const { products, formatPrice, addProduct, updateProduct, deleteProduct, resetCatalog, isCustomized } = useCatalog();
  const [editing, setEditing] = useState(null); // null | "new" | id
  const [confirmId, setConfirmId] = useState(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const [q, setQ] = useState("");
  const [notice, setNotice] = useState("");

  const categories = useMemo(() => [...new Set(products.map((p) => p.category))], [products]);
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? products.filter((p) => `${p.title} ${p.category} ${p.id}`.toLowerCase().includes(s)) : products;
  }, [products, q]);
  const editingProduct = editing && editing !== "new" ? products.find((p) => p.id === editing) : null;

  const flash = (m) => {
    setNotice(m);
    setTimeout(() => setNotice(""), 2500);
  };

  const save = async (data) => {
    if (editingProduct) {
      const res = await updateProduct(editingProduct.id, data);
      if (res?.error) { flash(`Ошибка Supabase: ${res.error}`); return; }
      flash(`Товар «${data.title}» обновлён`);
    } else {
      const res = await addProduct(data);
      if (res?.error) { flash(`Ошибка Supabase: ${res.error}`); return; }
      flash(`Товар «${data.title}» добавлен`);
    }
    setEditing(null);
  };

  return (
    <div className={cx(styles, "space-y-4")}>
      <div className={cx(styles, "flex flex-wrap items-center gap-3")}>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Поиск по названию, категории, id…" aria-label="Поиск товаров" className={cx(styles, (`${fieldCls} max-w-xs`))} />
        <span className={cx(styles, "text-sm text-zinc-500")}>{shown.length} из {products.length}</span>
        <div className={cx(styles, "ml-auto flex flex-wrap items-center gap-2")}>
          {isCustomized && (confirmReset ? (
            <span className={cx(styles, "flex items-center gap-2 text-sm text-zinc-300")}>
              Вернуть исходный каталог?
              <GhostButton className={cx(styles, "!px-3 !py-1.5 text-xs")} onClick={() => { resetCatalog(); setConfirmReset(false); setEditing(null); flash("Каталог сброшен"); }}>Да, сбросить</GhostButton>
              <GhostButton className={cx(styles, "!px-3 !py-1.5 text-xs")} onClick={() => setConfirmReset(false)}>Нет</GhostButton>
            </span>
          ) : (
            <GhostButton onClick={() => setConfirmReset(true)}>Сбросить каталог</GhostButton>
          ))}
          <GoldButton onClick={() => setEditing("new")}>+ Добавить товар</GoldButton>
        </div>
      </div>

      {notice && <p role="status" className={cx(styles, "animate-savio-fade-up motion-reduce:animate-none rounded-lg border border-[#D9A64E]/40 bg-[#D9A64E]/10 px-4 py-2 text-sm text-[#D9A64E]")}>{notice}</p>}

      {editing && (
        <ProductForm key={editing} product={editingProduct} categories={categories} onSave={save} onCancel={() => setEditing(null)} />
      )}

      <Panel className={cx(styles, "overflow-x-auto")}>
        <table className={cx(styles, "w-full min-w-[720px] text-left text-sm")} data-testid="products-table">
          <thead className={cx(styles, "border-b border-white/10 text-xs uppercase tracking-wider text-zinc-500")}>
            <tr>
              <th className={cx(styles, "px-4 py-3 font-medium")}>Товар</th>
              <th className={cx(styles, "px-3 py-3 font-medium")}>Категория</th>
              <th className={cx(styles, "px-3 py-3 text-right font-medium")}>Цена</th>
              <th className={cx(styles, "px-3 py-3 font-medium")}>Рейтинг</th>
              <th className={cx(styles, "px-3 py-3 font-medium")}>Наличие</th>
              <th className={cx(styles, "px-4 py-3 text-right font-medium")}>Действия</th>
            </tr>
          </thead>
          <tbody className={cx(styles, "divide-y divide-white/5")}>
            {shown.map((p) => (
              <tr key={p.id} className={cx(styles, "transition hover:bg-white/[0.03]")} data-testid="product-row">
                <td className={cx(styles, "px-4 py-3")}>
                  <div className={cx(styles, "flex items-center gap-3")}>
                    <img src={p.image?.startsWith("data:") || /^(https?:|\/)/.test(p.image || "") ? p.image : p.image ? `/${p.image}` : PLACEHOLDER_IMAGE} alt=""
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_IMAGE; }}
                      className={cx(styles, "h-11 w-11 shrink-0 rounded-lg bg-[#0A0A0B] object-cover")} />
                    <div className={cx(styles, "min-w-0")}>
                      <p className={cx(styles, "max-w-[240px] truncate font-medium text-white")}>{p.title}</p>
                      <p className={cx(styles, "text-xs text-zinc-500")}>ID {p.id}</p>
                    </div>
                  </div>
                </td>
                <td className={cx(styles, "px-3 py-3 text-zinc-300")}>{p.category}</td>
                <td className={cx(styles, "whitespace-nowrap px-3 py-3 text-right")}>
                  <span className={cx(styles, "font-semibold text-white")}>{formatPrice(p.price)}</span>
                  {p.oldPrice > p.price && <span className={cx(styles, "block text-xs text-zinc-500 line-through")}>{formatPrice(p.oldPrice)}</span>}
                </td>
                <td className={cx(styles, "px-3 py-3 text-zinc-300")}>{p.rating != null ? `★ ${Number(p.rating).toFixed(1)}` : "—"}</td>
                <td className={cx(styles, "px-3 py-3")}>
                  <span className={cx(styles, (`rounded-full px-2.5 py-0.5 text-xs ${p.inStock !== false ? "bg-emerald-400/10 text-emerald-300" : "bg-red-400/10 text-red-300"}`))}>
                    {p.inStock !== false ? "В наличии" : "Нет"}
                  </span>
                </td>
                <td className={cx(styles, "px-4 py-3")}>
                  <div className={cx(styles, "flex justify-end gap-2")}>
                    {confirmId === p.id ? (
                      <>
                        <span className={cx(styles, "self-center text-xs text-zinc-400")}>Удалить?</span>
                        <GhostButton className={cx(styles, "!px-3 !py-1 text-xs !text-red-300 hover:!border-red-400")} onClick={() => { deleteProduct(p.id); setConfirmId(null); flash(`Товар «${p.title}» удалён`); }}>Да</GhostButton>
                        <GhostButton className={cx(styles, "!px-3 !py-1 text-xs")} onClick={() => setConfirmId(null)}>Нет</GhostButton>
                      </>
                    ) : (
                      <>
                        <GhostButton className={cx(styles, "!px-3 !py-1 text-xs")} aria-label={`Редактировать ${p.title}`} onClick={() => { setEditing(p.id); window.scrollTo({ top: 0, behavior: "smooth" }); }}>Изменить</GhostButton>
                        <GhostButton className={cx(styles, "!px-3 !py-1 text-xs hover:!border-red-400 hover:!text-red-300")} aria-label={`Удалить ${p.title}`} onClick={() => setConfirmId(p.id)}>Удалить</GhostButton>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
            {!shown.length && (
              <tr><td colSpan={6} className={cx(styles, "px-4 py-10 text-center text-zinc-500")}>{products.length ? "Ничего не найдено" : "Каталог пуст — добавьте первый товар"}</td></tr>
            )}
          </tbody>
        </table>
      </Panel>
    </div>
  );
}
