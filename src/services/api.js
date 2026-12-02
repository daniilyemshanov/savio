import { isSupabaseConfigured, supabase } from "../lib/supabase.js";

function fromDbRow(row) {
  return {
    id: row.id,
    title: row.title,
    category: row.category,
    price: Number(row.price),
    oldPrice: row.old_price != null ? Number(row.old_price) : null,
    rating: row.rating != null ? Number(row.rating) : 4.5,
    reviews: row.reviews_count ?? 0,
    inStock: row.in_stock !== false,
    image: row.image || "",
    images: Array.isArray(row.images) ? row.images : [],
    description: row.description || "",
    specs: row.specs || {},
    seller: row.seller || "SAVIO Store",
    stock: row.stock ?? undefined,
  };
}

function toDbRow(p) {
  return {
    title: String(p.title || "").trim(),
    category: String(p.category || "Другое").trim(),
    price: Number(p.price) || 0,
    old_price: p.oldPrice ? Number(p.oldPrice) : null,
    rating: p.rating != null ? Number(p.rating) : 4.5,
    reviews_count: Number(p.reviews) || 0,
    in_stock: p.inStock !== false,
    image: p.image || (Array.isArray(p.images) ? p.images[0] : "") || "",
    images: Array.isArray(p.images) && p.images.length ? p.images : p.image ? [p.image] : [],
    description: p.description || "",
    specs: p.specs || {},
    seller: p.seller || "SAVIO Store",
    stock: p.stock != null ? Number(p.stock) : null,
  };
}

export async function getProducts() {
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .order("id", { ascending: true });
      if (!error && Array.isArray(data) && data.length > 0) {
        return data.map(fromDbRow);
      }
    } catch (e) {
      console.warn("[SAVIO Supabase] Fallback to local products.json:", e);
    }
  }
  const response = await fetch("/data/products.json");
  if (!response.ok) {
    throw new Error(`Не удалось загрузить каталог (${response.status})`);
  }
  return response.json();
}

export async function createProductInSupabase(product) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  const payload = toDbRow(product);
  const { data, error } = await supabase.from("products").insert(payload).select().single();
  return { data: data ? fromDbRow(data) : null, error };
}

export async function updateProductInSupabase(id, patch) {
  if (!isSupabaseConfigured || !supabase) return { data: null, error: null };
  const payload = toDbRow(patch);
  const { data, error } = await supabase.from("products").update(payload).eq("id", Number(id)).select().single();
  return { data: data ? fromDbRow(data) : null, error };
}

export async function deleteProductInSupabase(id) {
  if (!isSupabaseConfigured || !supabase) return { error: null };
  const { error } = await supabase.from("products").delete().eq("id", Number(id));
  return { error };
}
