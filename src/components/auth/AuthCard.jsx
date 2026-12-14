import { useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { isSecretKeyProvided } from "../../lib/supabase.js";

const AUTH_I18N = {
  ru: {
    badge: "Аккаунт SAVIO",
    regTab: "Регистрация",
    loginTab: "Вход",
    regTitle: "Создать аккаунт",
    regDesc: "Регистрируйтесь за минуту, чтобы сохранять заказы, избранное и оставлять отзывы.",
    loginTitle: "С возвращением",
    loginDesc: "Войдите в свой аккаунт SAVIO по email или через Google.",
    nameLabel: "Имя",
    namePh: "Ваше имя",
    emailLabel: "Email",
    emailPh: "you@example.com",
    phoneLabel: "Телефон (необязательно)",
    phonePh: "+998 90 123 45 67",
    passLabel: "Пароль",
    passPh: "Минимум 6 символов",
    confirmLabel: "Повторите пароль",
    confirmPh: "Введите пароль ещё раз",
    showPass: "Показать пароль",
    hidePass: "Скрыть пароль",
    regBtn: "Зарегистрироваться",
    loginBtn: "Войти",
    or: "или",
    googleBtn: "Продолжить через Google",
    googleLoading: "Подключаем Google…",
    googleNote: "Вход через защищённый OAuth 2.0 (Supabase Auth)",
    confirmEmailNotice: "Проверьте почту: мы отправили ссылку для подтверждения аккаунта.",
    secretKeyWarning:
      "В .env указан секретный ключ Supabase (sb_secret_ / service_role). Замените VITE_SUPABASE_ANON_KEY на публичный anon / sb_publishable_ ключ (Settings → API в Supabase).",
    errName: "Введите имя (минимум 2 символа)",
    errEmail: "Введите корректный email",
    errPass: "Пароль должен содержать минимум 6 символов",
    errMatch: "Пароли не совпадают",
    errExists: "Пользователь с таким email уже зарегистрирован",
    errInvalid: "Неверный email или пароль",
  },
  uz: {
    badge: "SAVIO akkaunti",
    regTab: "Ro'yxatdan o'tish",
    loginTab: "Kirish",
    regTitle: "Akkaunt yaratish",
    regDesc: "Buyurtmalar, saralanganlar va sharhlarni saqlash uchun ro'yxatdan o'ting.",
    loginTitle: "Xush kelibsiz",
    loginDesc: "Email yoki Google orqali SAVIO akkauntingizga kiring.",
    nameLabel: "Ism",
    namePh: "Ismingiz",
    emailLabel: "Email",
    emailPh: "you@example.com",
    phoneLabel: "Telefon (ixtiyoriy)",
    phonePh: "+998 90 123 45 67",
    passLabel: "Parol",
    passPh: "Kamida 6 ta belgi",
    confirmLabel: "Parolni tasdiqlang",
    confirmPh: "Parolni qayta kiriting",
    showPass: "Parolni ko'rsatish",
    hidePass: "Parolni yashirish",
    regBtn: "Ro'yxatdan o'tish",
    loginBtn: "Kirish",
    or: "yoki",
    googleBtn: "Google orqali davom etish",
    googleLoading: "Google ulanmoqda…",
    googleNote: "Xavfsiz OAuth 2.0 orqali kirish (Supabase Auth)",
    confirmEmailNotice: "Pochtangizni tekshiring: tasdiqlash havolasi yuborildi.",
    secretKeyWarning:
      ".env da maxfiy Supabase kaliti (sb_secret_ / service_role) ko'rsatilgan. VITE_SUPABASE_ANON_KEY ni ochiq anon / sb_publishable_ kalitga almashtiring.",
    errName: "Ismingizni kiriting (kamida 2 ta belgi)",
    errEmail: "To'g'ri email kiriting",
    errPass: "Parol kamida 6 ta belgidan iborat bo'lishi kerak",
    errMatch: "Parollar mos kelmadi",
    errExists: "Bu email bilan foydalanuvchi allaqachon mavjud",
    errInvalid: "Email yoki parol noto'g'ri",
  },
  en: {
    badge: "SAVIO Account",
    regTab: "Sign Up",
    loginTab: "Sign In",
    regTitle: "Create an account",
    regDesc: "Register in seconds to save orders, favorites, and leave real reviews.",
    loginTitle: "Welcome back",
    loginDesc: "Sign in to your SAVIO account with email or Google.",
    nameLabel: "Name",
    namePh: "Your name",
    emailLabel: "Email",
    emailPh: "you@example.com",
    phoneLabel: "Phone (optional)",
    phonePh: "+998 90 123 45 67",
    passLabel: "Password",
    passPh: "At least 6 characters",
    confirmLabel: "Confirm password",
    confirmPh: "Repeat password",
    showPass: "Show password",
    hidePass: "Hide password",
    regBtn: "Create account",
    loginBtn: "Sign In",
    or: "or",
    googleBtn: "Continue with Google",
    googleLoading: "Connecting Google…",
    googleNote: "Secure OAuth 2.0 sign-in via Supabase Auth",
    confirmEmailNotice: "Check your email for the confirmation link.",
    secretKeyWarning:
      "A secret Supabase key (sb_secret_ / service_role) was detected in VITE_SUPABASE_ANON_KEY. Replace it with the public anon / sb_publishable_ key from Supabase Settings → API.",
    errName: "Enter your name (at least 2 characters)",
    errEmail: "Enter a valid email address",
    errPass: "Password must be at least 6 characters",
    errMatch: "Passwords do not match",
    errExists: "An account with this email already exists",
    errInvalid: "Invalid email or password",
  },
};

function GoogleLogo() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
  );
}

function EyeIcon({ visible }) {
  return visible ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94" />
      <path d="M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.8 21.8 0 0 1-2.16 3.19" />
      <path d="M14.12 14.12a3 3 0 1 1-4.24-4.24" />
      <path d="M1 1l22 22" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export default function AuthCard({ onSuccess }) {
  const { register, login, loginWithGoogle } = useAuth();
  const { lang } = useLanguage();
  const t = AUTH_I18N[lang] || AUTH_I18N.ru;

  const [mode, setMode] = useState("register");
  const [form, setForm] = useState({ name: "", email: "", phone: "+998 ", password: "", confirm: "" });
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setFormError("");
    setNotice("");
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  function validateForm() {
    const e = {};
    if (mode === "register" && form.name.trim().length < 2) e.name = t.errName;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) e.email = t.errEmail;
    if (form.password.length < 6) e.password = t.errPass;
    if (mode === "register" && form.confirm !== form.password) e.confirm = t.errMatch;
    return e;
  }

  async function handleSubmit(ev) {
    ev.preventDefault();
    if (busy) return;
    const errs = validateForm();
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setBusy(true);
    try {
      const res =
        mode === "register"
          ? await register({ name: form.name, email: form.email, phone: form.phone, password: form.password })
          : await login({ email: form.email, password: form.password });

      if (!res.ok) {
        setFormError(res.errorCode === "EMAIL_EXISTS" ? t.errExists : res.message || t.errInvalid);
        return;
      }
      if (res.needsEmailConfirm) {
        setNotice(t.confirmEmailNotice);
        return;
      }
      if (onSuccess) onSuccess(res.user);
    } finally {
      setBusy(false);
    }
  }

  async function handleGoogle() {
    if (googleBusy) return;
    setGoogleBusy(true);
    setFormError("");
    try {
      const res = await loginWithGoogle();
      if (!res.ok) {
        setFormError(res.message || t.errInvalid);
        return;
      }
      if (!res.redirecting && onSuccess) onSuccess(res.user);
    } finally {
      setGoogleBusy(false);
    }
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="savio-auth-card"
    >
      <div className="savio-auth-top">
        <span className="savio-auth-badge">{t.badge}</span>
        <div className="savio-lang-switcher" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "register"}
            data-active={mode === "register" ? "true" : "false"}
            onClick={() => { setMode("register"); setErrors({}); setFormError(""); setNotice(""); }}
            className="savio-lang-btn"
          >
            {t.regTab}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            data-active={mode === "login" ? "true" : "false"}
            onClick={() => { setMode("login"); setErrors({}); setFormError(""); setNotice(""); }}
            className="savio-lang-btn"
          >
            {t.loginTab}
          </button>
        </div>
      </div>

      <h1 className="savio-auth-title">{mode === "register" ? t.regTitle : t.loginTitle}</h1>
      <p className="savio-auth-desc">{mode === "register" ? t.regDesc : t.loginDesc}</p>

      {isSecretKeyProvided && (
        <p role="alert" className="savio-auth-alert" style={{ marginTop: "1rem" }}>
          {t.secretKeyWarning}
        </p>
      )}

      <button type="button" onClick={handleGoogle} disabled={googleBusy} className="savio-auth-google">
        <GoogleLogo />
        <span>{googleBusy ? t.googleLoading : t.googleBtn}</span>
      </button>
      <p className="savio-auth-note">{t.googleNote}</p>

      <div className="savio-auth-divider">{t.or}</div>

      <form onSubmit={handleSubmit} noValidate className="savio-auth-form">
        {mode === "register" && (
          <div>
            <label htmlFor="auth-name" className="savio-auth-label">{t.nameLabel}</label>
            <input id="auth-name" value={form.name} onChange={set("name")} placeholder={t.namePh} autoComplete="name" aria-invalid={Boolean(errors.name)} className="savio-auth-input" />
            {errors.name && <p role="alert" className="savio-auth-error">{errors.name}</p>}
          </div>
        )}

        <div>
          <label htmlFor="auth-email" className="savio-auth-label">{t.emailLabel}</label>
          <input id="auth-email" type="email" value={form.email} onChange={set("email")} placeholder={t.emailPh} autoComplete="email" aria-invalid={Boolean(errors.email)} className="savio-auth-input" />
          {errors.email && <p role="alert" className="savio-auth-error">{errors.email}</p>}
        </div>

        {mode === "register" && (
          <div>
            <label htmlFor="auth-phone" className="savio-auth-label">{t.phoneLabel}</label>
            <input id="auth-phone" type="tel" value={form.phone} onChange={set("phone")} placeholder={t.phonePh} autoComplete="tel" className="savio-auth-input" />
          </div>
        )}

        <div>
          <label htmlFor="auth-pass" className="savio-auth-label">{t.passLabel}</label>
          <div className="savio-auth-pass-wrap">
            <input
              id="auth-pass"
              type={showPass ? "text" : "password"}
              value={form.password}
              onChange={set("password")}
              placeholder={t.passPh}
              autoComplete={mode === "register" ? "new-password" : "current-password"}
              aria-invalid={Boolean(errors.password)}
              className="savio-auth-input"
            />
            <button
              type="button"
              onClick={() => setShowPass((v) => !v)}
              aria-label={showPass ? t.hidePass : t.showPass}
              className="savio-auth-eye"
            >
              <EyeIcon visible={showPass} />
            </button>
          </div>
          {errors.password && <p role="alert" className="savio-auth-error">{errors.password}</p>}
        </div>

        {mode === "register" && (
          <div>
            <label htmlFor="auth-confirm" className="savio-auth-label">{t.confirmLabel}</label>
            <div className="savio-auth-pass-wrap">
              <input
                id="auth-confirm"
                type={showConfirm ? "text" : "password"}
                value={form.confirm}
                onChange={set("confirm")}
                placeholder={t.confirmPh}
                autoComplete="new-password"
                aria-invalid={Boolean(errors.confirm)}
                className="savio-auth-input"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                aria-label={showConfirm ? t.hidePass : t.showPass}
                className="savio-auth-eye"
              >
                <EyeIcon visible={showConfirm} />
              </button>
            </div>
            {errors.confirm && <p role="alert" className="savio-auth-error">{errors.confirm}</p>}
          </div>
        )}

        {formError && <p role="alert" className="savio-auth-alert">{formError}</p>}
        {notice && <p role="status" className="savio-auth-alert" style={{ borderColor: "rgba(212,175,55,0.5)", color: "var(--savio-gold)", background: "rgba(212,175,55,0.1)" }}>{notice}</p>}

        <button type="submit" disabled={busy} className="savio-auth-submit">
          {mode === "register" ? t.regBtn : t.loginBtn}
        </button>
      </form>
    </motion.div>
  );
}
