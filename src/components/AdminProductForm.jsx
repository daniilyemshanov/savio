import { useMemo, useState } from "react";
import { PLACEHOLDER_IMAGE } from "../utils/catalogContract.js";
import { Field, GhostButton, GoldButton, Panel, fieldCls } from "./AdminUI.jsx";

import styles from "./AdminProductForm.module.css";
import { cx } from "../utils/cx.js";
const specsToText = (specs) => Object.entries(specs || {}).map(([k, v]) => `${k}: ${v}`).join("\n");
const textToSpecs = (text) =>
  Object.fromEntries(
    text.split("\n").map((l) => l.split(/:(.*)/s)).filter(([k, v]) => k?.trim() && v?.trim()).map(([k, v]) => [k.trim(), v.trim()])
  );

// Уменьшаем загруженное фото, чтобы оно поместилось в localStorage
function fileToDataUrl(file, max = 640) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => reject(new Error("Не удалось прочитать изображение"));
    img.src = url;
  });
}

// product = null → добавление; объект → редактирование
export default function ProductForm({ product, categories, onSave, onCancel }) {
  const [f, setF] = useState(() => ({
    title: product?.title ?? "",
    category: product?.category ?? categories[0] ?? "",
    price: product?.price ?? "",
    oldPrice: product?.oldPrice ?? "",
    rating: product?.rating ?? "",
    reviews: product?.reviews ?? "",
    seller: product?.seller && typeof product.seller === "string" ? product.seller : "SAVIO Store",
    image: product?.image ?? "",
    inStock: product?.inStock !== false,
    description: product?.description ?? "",
    specs: specsToText(product?.specs),
  }));
  const [errors, setErrors] = useState({});
  const [imgError, setImgError] = useState("");
  const set = (k) => (e) => setF((s) => ({ ...s, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const preview = useMemo(() => {
    const s = f.image.trim();
    return !s ? PLACEHOLDER_IMAGE : /^(https?:|data:|\/)/.test(s) ? s : `/${s}`;
  }, [f.image]);

  const submit = (e) => {
    e.preventDefault();
    const err = {};
    if (!f.title.trim()) err.title = "Укажите название";
    if (!f.category.trim()) err.category = "Укажите категорию";
    if (f.price === "" || Number(f.price) <= 0) err.price = "Цена должна быть больше 0";
    if (f.rating !== "" && (Number(f.rating) < 0 || Number(f.rating) > 5)) err.rating = "Рейтинг от 0 до 5";
    setErrors(err);
    if (Object.keys(err).length) return;
    onSave({ ...f, specs: textToSpecs(f.specs) });
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await fileToDataUrl(file);
      setF((s) => ({ ...s, image: data }));
      setImgError("");
    } catch (er) {
      setImgError(er.message);
    }
  };

  const err = (k) => errors[k] && <span className={cx(styles, "mt-1 block text-xs text-red-400")} role="alert">{errors[k]}</span>;

  return (
    <Panel className={cx(styles, "animate-savio-fade-up motion-reduce:animate-none border-[#D9A64E]/30 p-5 sm:p-6")}>
      <form onSubmit={submit} noValidate aria-label={product ? "Редактирование товара" : "Новый товар"}>
        <div className={cx(styles, "flex items-center justify-between gap-3")}>
          <h2 className={cx(styles, "font-display text-xl font-bold text-white")}>{product ? `Редактирование: ${product.title}` : "Новый товар"}</h2>
          <button type="button" onClick={onCancel} aria-label="Закрыть форму" className={cx(styles, "text-zinc-500 hover:text-white")}>✕</button>
        </div>

        <div className={cx(styles, "mt-5 grid gap-4 md:grid-cols-6")}>
          <Field label="Название *" className={cx(styles, "md:col-span-4")}>
            <input name="title" className={cx(styles, (fieldCls))} value={f.title} onChange={set("title")} placeholder="Например, Беспроводные наушники" />
            {err("title")}
          </Field>
          <Field label="Категория *" className={cx(styles, "md:col-span-2")}>
            <input name="category" list="admin-categories" className={cx(styles, (fieldCls))} value={f.category} onChange={set("category")} />
            <datalist id="admin-categories">{categories.map((c) => <option key={c} value={c} />)}</datalist>
            {err("category")}
          </Field>

          <Field label="Цена, сум *" className={cx(styles, "md:col-span-2")}>
            <input name="price" type="number" min="0" className={cx(styles, (fieldCls))} value={f.price} onChange={set("price")} />
            {err("price")}
          </Field>
          <Field label="Старая цена" hint="Больше цены — покажется скидка" className={cx(styles, "md:col-span-2")}>
            <input name="oldPrice" type="number" min="0" className={cx(styles, (fieldCls))} value={f.oldPrice} onChange={set("oldPrice")} />
          </Field>
          <Field label="Рейтинг (0–5)" className={cx(styles, "md:col-span-1")}>
            <input name="rating" type="number" min="0" max="5" step="0.1" className={cx(styles, (fieldCls))} value={f.rating} onChange={set("rating")} />
            {err("rating")}
          </Field>
          <Field label="Отзывов" className={cx(styles, "md:col-span-1")}>
            <input name="reviews" type="number" min="0" className={cx(styles, (fieldCls))} value={f.reviews} onChange={set("reviews")} />
          </Field>

          <Field label="Продавец" className={cx(styles, "md:col-span-3")}>
            <input name="seller" className={cx(styles, (fieldCls))} value={f.seller} onChange={set("seller")} />
          </Field>
          <label className={cx(styles, "flex items-end gap-2 pb-2 text-sm text-zinc-200 md:col-span-3")}>
            <input name="inStock" type="checkbox" checked={f.inStock} onChange={set("inStock")} className={cx(styles, "h-4 w-4 accent-[#D9A64E]")} />
            В наличии
          </label>

          <div className={cx(styles, "md:col-span-6")}>
            <div className={cx(styles, "flex flex-wrap items-start gap-4")}>
              <img src={preview} alt="Предпросмотр" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = PLACEHOLDER_IMAGE; }}
                className={cx(styles, "h-24 w-24 shrink-0 rounded-xl border border-white/10 bg-[#0A0A0B] object-cover")} />
              <div className={cx(styles, "min-w-[220px] flex-1 space-y-2")}>
                <Field label="Изображение" hint="Путь (products/…), ссылка https://… или загрузите файл">
                  <input name="image" className={cx(styles, (fieldCls))} value={f.image.startsWith("data:") ? "(загруженный файл)" : f.image}
                    readOnly={f.image.startsWith("data:")} onChange={set("image")} placeholder="products/earbuds/1.webp" />
                </Field>
                <div className={cx(styles, "flex items-center gap-3")}>
                  <label className={cx(styles, "btn btn-outline cursor-pointer px-4 py-1.5 text-xs")}>
                    Загрузить фото
                    <input type="file" accept="image/*" className={cx(styles, "sr-only")} onChange={onFile} />
                  </label>
                  {f.image && <button type="button" className={cx(styles, "text-xs text-zinc-500 hover:text-white")} onClick={() => setF((s) => ({ ...s, image: "" }))}>Очистить</button>}
                </div>
                {imgError && <p className={cx(styles, "text-xs text-red-400")}>{imgError}</p>}
              </div>
            </div>
          </div>

          <Field label="Описание" className={cx(styles, "md:col-span-6")}>
            <textarea name="description" rows={3} className={cx(styles, (fieldCls))} value={f.description} onChange={set("description")} />
          </Field>
          <Field label="Характеристики" hint="По одной на строку в формате «Название: значение»" className={cx(styles, "md:col-span-6")}>
            <textarea name="specs" rows={5} className={cx(styles, (`${fieldCls} font-mono`))} value={f.specs} onChange={set("specs")} placeholder={"Цвет: Чёрный\nВес: 240 г"} />
          </Field>
        </div>

        <div className={cx(styles, "mt-6 flex flex-wrap justify-end gap-3")}>
          <GhostButton onClick={onCancel}>Отмена</GhostButton>
          <GoldButton type="submit">{product ? "Сохранить изменения" : "Добавить товар"}</GoldButton>
        </div>
      </form>
    </Panel>
  );
}
