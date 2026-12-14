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

const REVIEW_COOLDOWN_MS = 15_000;
let lastReviewAt = 0;

function sanitizeText(val, maxLen) {
  return String(val ?? "")
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .trim()
    .slice(0, maxLen);
}

export async function submitProductReview({ productId, author, rating, comment }) {
  const now = Date.now();
  if (now - lastReviewAt < REVIEW_COOLDOWN_MS) {
    return { ok: false, error: "Подождите немного перед отправкой следующего отзыва." };
  }

  const pid = Number(productId);
  if (!Number.isInteger(pid) || pid <= 0) {
    return { ok: false, error: "Некорректный товар." };
  }

  const cleanComment = sanitizeText(comment, 1000);
  if (cleanComment.length < 5) {
    return { ok: false, error: "Отзыв должен содержать минимум 5 символов." };
  }
  const cleanRating = Math.min(5, Math.max(1, Math.round(Number(rating) || 5)));

  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Для публикации отзыва требуется подключение к серверу." };
  }

  const { data: userData, error: userErr } = await supabase.auth.getUser();
  const authUser = userData?.user;
  if (userErr || !authUser?.id) {
    return { ok: false, error: "Войдите в аккаунт, чтобы оставить отзыв." };
  }

  const cleanAuthor = sanitizeText(
    author || authUser.user_metadata?.full_name || authUser.user_metadata?.name || authUser.email?.split("@")[0] || "SAVIO User",
    80
  );

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      product_id: pid,
      user_id: authUser.id,
      user_email: (authUser.email || "").toLowerCase(),
      author: cleanAuthor,
      rating: cleanRating,
      comment: cleanComment,
    })
    .select()
    .single();
  if (error) {
    return { ok: false, error: error.message };
  }
  lastReviewAt = now;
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

export async function deleteProductReview(reviewId) {
  if (!isSupabaseConfigured || !supabase) {
    return { ok: false, error: "Supabase is not configured" };
  }
  const { error } = await supabase.from("reviews").delete().eq("id", reviewId);
  if (error) return { ok: false, error: error.message };
  return { ok: true };
}
