import { isSupabaseConfigured, supabase } from "../lib/supabase.js";

const REVIEWS_KEY = "savio:reviews";

function readLocalReviews() {
  try {
    const raw = localStorage.getItem(REVIEWS_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function writeLocalReviews(list) {
  try {
    localStorage.setItem(REVIEWS_KEY, JSON.stringify(list));
  } catch {
    // ignore
  }
}

export async function loadProductReviews(productId) {
  const pid = Number(productId);
  if (isSupabaseConfigured && supabase) {
    try {
      const { data, error } = await supabase
        .from("reviews")
        .select("*")
        .eq("product_id", pid)
        .order("created_at", { ascending: false });
      if (!error && Array.isArray(data)) {
        return data.map((r) => ({
          id: r.id,
          productId: r.product_id,
          userId: r.user_id,
          userEmail: r.user_email,
          author: r.author,
          rating: Number(r.rating),
          text: r.comment,
          createdAt: r.created_at,
        }));
      }
    } catch (e) {
      console.warn("[SAVIO Reviews] Fallback to localStorage:", e);
    }
  }
  return readLocalReviews()
    .filter((r) => Number(r.productId) === pid)
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export async function submitProductReview({ productId, author, rating, comment, user }) {
  const pid = Number(productId);
  const cleanAuthor = (author || user?.name || "").trim();
  const cleanComment = (comment || "").trim();
  const cleanRating = Math.min(5, Math.max(1, Number(rating) || 5));

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from("reviews")
      .insert({
        product_id: pid,
        user_id: user?.id || null,
        user_email: user?.email || null,
        author: cleanAuthor,
        rating: cleanRating,
        comment: cleanComment,
      })
      .select()
      .single();
    if (error) {
      return { ok: false, error: error.message };
    }
    return {
      ok: true,
      review: {
        id: data.id,
        productId: data.product_id,
        userId: data.user_id,
        userEmail: data.user_email,
        author: data.author,
        rating: Number(data.rating),
        text: data.comment,
        createdAt: data.created_at,
      },
    };
  }

  const item = {
    id: `rev-${Date.now().toString(36)}`,
    productId: pid,
    userId: user?.id || null,
    userEmail: user?.email || null,
    author: cleanAuthor,
    rating: cleanRating,
    text: cleanComment,
    createdAt: new Date().toISOString(),
  };
  const all = readLocalReviews();
  writeLocalReviews([item, ...all]);
  return { ok: true, review: item };
}

export async function deleteProductReview(reviewId) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
    if (error) return { ok: false, error: error.message };
    return { ok: true };
  }
  const next = readLocalReviews().filter((r) => r.id !== reviewId);
  writeLocalReviews(next);
  return { ok: true };
}
