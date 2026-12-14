import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckIcon, ChevronIcon, SendIcon } from "../components/Icons.jsx";
import { submitTicket } from "../services/support.js";
import { useLanguage } from "../context/LanguageContext.jsx";
import Reveal from "../components/Reveal.jsx";

import styles from "./SupportPage.module.css";
import { cx } from "../utils/cx.js";

const SUPPORT_I18N = {
  ru: {
    kicker: "Поддержка и связь",
    title: "Мы на связи",
    subtitle: "Ответы на частые вопросы о доставке, оплате, возврате и гарантии — ниже. Не нашли нужное? Напишите нам.",
    faqTitle: "Частые вопросы",
    formTitle: "Написать нам",
    topics: ["Доставка", "Оплата", "Возврат", "Гарантия", "Статус заказа", "Другое"],
    faq: [
      {
        q: "Как быстро вы доставляете по Ташкенту?",
        a: "Заказы, оформленные до 16:00, курьер привозит в день заказа или на следующий день — в зависимости от района. Доставка по городу занимает до 24 часов, по области — 2–3 дня.",
      },
      {
        q: "Какие способы оплаты доступны?",
        a: "Наличными или картой Uzcard / Humo курьеру при получении, а также онлайн-оплата через Payme и Click.",
      },
      {
        q: "Как вернуть товар?",
        a: "Товар надлежащего качества можно вернуть в течение 14 дней, если сохранены упаковка, товарный вид и чек.",
      },
      {
        q: "Какая гарантия на товары?",
        a: "На электронику действует гарантия производителя от 12 месяцев, на остальные товары — не менее 30 дней.",
      },
      {
        q: "Как связаться с поддержкой и сколько ждать ответа?",
        a: "Оставьте заявку в форме на этой странице — оператор ответит в Telegram или по телефону ежедневно с 9:00 до 21:00 обычно в течение 30 минут.",
      },
    ],
    nameLabel: "Имя",
    namePh: "Как к вам обращаться",
    contactLabel: "Telegram или телефон",
    topicLabel: "Тема обращения",
    msgLabel: "Сообщение",
    msgPh: "Опишите ваш вопрос или проблему",
    sendBtn: "Отправить заявку",
    sendingBtn: "Отправляем…",
    note: "Обычно отвечаем в течение 30 минут · ежедневно 9:00–21:00",
    sentTitle: "Заявка отправлена",
    ticketNum: "Номер обращения:",
    sentTg: "Мы получили её в Telegram и свяжемся с вами в ближайшее время.",
    sentSaved: "Заявка сохранена, оператор свяжется с вами в ближайшее время.",
    myTickets: "Мои обращения",
    newTicket: "Новая заявка",
    errName: "Укажите имя",
    errContact: "Введите Telegram @username или телефон",
    errMsg: "Опишите вопрос подробнее (минимум 10 символов)",
  },
  uz: {
    kicker: "Yordam va aloqa",
    title: "Biz aloqadamiz",
    subtitle: "Yetkazib berish, to'lov, qaytarish va kafolat haqidagi ko'p beriladigan savollarga javoblar quyida. Kerakli javobni topmadingizmi? Bizga yozing.",
    faqTitle: "Ko'p beriladigan savollar",
    formTitle: "Bizga yozish",
    topics: ["Yetkazib berish", "To'lov", "Qaytarish", "Kafolat", "Buyurtma holati", "Boshqa"],
    faq: [
      {
        q: "Toshkent bo'ylab qanchalik tez yetkazib berasiz?",
        a: "Soat 16:00 gacha rasmiylashtirilgan buyurtmalar tumaniga qarab o'sha kuni yoki ertasi kuni yetkaziladi. Shahar bo'ylab 24 soatgacha, viloyatlarga 2–3 kun.",
      },
      {
        q: "Qanday to'lov usullari mavjud?",
        a: "Buyurtmani olganda kuryerga naqd pul yoki Uzcard / Humo kartasi orqali, shuningdek Payme va Click orqali onlayn to'lash mumkin.",
      },
      {
        q: "Mahsulotni qanday qaytarish mumkin?",
        a: "Sifatli mahsulotni qadog'i, ko'rinishi va cheki saqlangan bo'lsa, 14 kun ichida qaytarish mumkin.",
      },
      {
        q: "Mahsulotlarga qancha kafolat beriladi?",
        a: "Elektronikaga 12 oydan boshlab ishlab chiqaruvchi kafolati, boshqa mahsulotlarga kamida 30 kun kafolat amal qiladi.",
      },
      {
        q: "Yordam xizmati bilan qanday bog'lanish mumkin?",
        a: "Ushbu sahifadagi forma orqali murojaat qoldiring — operator har kuni 9:00 dan 21:00 gacha odatda 30 daqiqa ichida javob beradi.",
      },
    ],
    nameLabel: "Ism",
    namePh: "Ismingiz",
    contactLabel: "Telegram yoki telefon",
    topicLabel: "Murojaat mavzusi",
    msgLabel: "Xabar",
    msgPh: "Savolingiz yoki muammoyingizni yozing",
    sendBtn: "Murojaat yuborish",
    sendingBtn: "Yuborilmoqda…",
    note: "Odatda 30 daqiqa ichida javob beramiz · har kuni 9:00–21:00",
    sentTitle: "Murojaat yuborildi",
    ticketNum: "Murojaat raqami:",
    sentTg: "Biz uni Telegramda oldik va tez orada siz bilan bog'lanamiz.",
    sentSaved: "Murojaat saqlandi, operator tez orada siz bilan bog'lanadi.",
    myTickets: "Mening murojaatlarim",
    newTicket: "Yangi murojaat",
    errName: "Ismingizni kiriting",
    errContact: "Telegram @username yoki telefon raqamini kiriting",
    errMsg: "Savolni batafsilroq yozing (kamida 10 ta belgi)",
  },
  en: {
    kicker: "Support & Contact",
    title: "We're here to help",
    subtitle: "Answers to common questions about delivery, payment, returns, and warranty below. Didn't find what you need? Write to us.",
    faqTitle: "Frequently Asked Questions",
    formTitle: "Write to us",
    topics: ["Delivery", "Payment", "Returns", "Warranty", "Order status", "Other"],
    faq: [
      {
        q: "How fast do you deliver in Tashkent?",
        a: "Orders placed before 16:00 are delivered the same day or next day depending on the district. City delivery takes up to 24 hours; regions take 2–3 days.",
      },
      {
        q: "What payment methods are available?",
        a: "Cash or Uzcard / Humo card to the courier upon delivery, as well as online payment via Payme and Click.",
      },
      {
        q: "How can I return an item?",
        a: "Unused items in original packaging with receipt can be returned within 14 days.",
      },
      {
        q: "What warranty do products have?",
        a: "Electronics carry a manufacturer warranty starting from 12 months; other items have at least 30 days.",
      },
      {
        q: "How do I contact support and how long is the wait?",
        a: "Submit the form on this page — an operator responds via Telegram or phone daily from 9:00 to 21:00, usually within 30 minutes.",
      },
    ],
    nameLabel: "Name",
    namePh: "Your name",
    contactLabel: "Telegram or phone",
    topicLabel: "Subject",
    msgLabel: "Message",
    msgPh: "Describe your question or issue",
    sendBtn: "Send request",
    sendingBtn: "Sending…",
    note: "Typical response within 30 minutes · daily 9:00–21:00",
    sentTitle: "Request sent",
    ticketNum: "Ticket ID:",
    sentTg: "We received it in Telegram and will contact you shortly.",
    sentSaved: "Request saved; an operator will contact you shortly.",
    myTickets: "My Tickets",
    newTicket: "New Request",
    errName: "Please enter your name",
    errContact: "Enter a Telegram @username or phone number",
    errMsg: "Please provide more details (at least 10 characters)",
  },
};

function Faq({ s }) {
  const [open, setOpen] = useState(0);
  return (
    <div className={cx(styles, "space-y-3")}>
      {s.faq.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={item.q}
            className={cx(styles, (`savio-surface overflow-hidden rounded-2xl border bg-[#121215] transition-colors duration-300 ${
              isOpen ? "border-[#D9A64E]/50" : "border-white/10 hover:border-white/25"
            }`))}
          >
            <h3>
              <button
                type="button"
                onClick={() => setOpen(isOpen ? -1 : i)}
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                className={cx(styles, "flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-display text-base font-semibold text-white")}
              >
                <span className={cx(styles, (isOpen ? "text-[#D9A64E]" : ""))}>{item.q}</span>
                <ChevronIcon
                  className={cx(styles, (`h-5 w-5 shrink-0 text-[#D9A64E] transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`))}
                />
              </button>
            </h3>
            <div
              id={`faq-${i}`}
              role="region"
              className={`${styles.faqAnswer} ${isOpen ? styles.faqAnswerOpen : styles.faqAnswerClosed}`}
            >
              <div className={cx(styles, "overflow-hidden")}>
                <p className={cx(styles, "px-5 pb-5 text-sm leading-relaxed text-zinc-400")}>{item.a}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Field({ label, error, children, htmlFor }) {
  return (
    <div>
      <label htmlFor={htmlFor} className={cx(styles, "mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-400")}>
        {label}
      </label>
      {children}
      {error && <p className={cx(styles, "mt-1 text-xs text-red-400")} role="alert">{error}</p>}
    </div>
  );
}

function ContactForm({ s }) {
  const [form, setForm] = useState({ name: "", contact: "", topic: s.topics[0], message: "", website: "" });
  const [errors, setErrors] = useState({});
  const [submitErr, setSubmitErr] = useState("");
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    if (errors[k]) setErrors((x) => ({ ...x, [k]: undefined }));
  };

  function validate(f) {
    const errs = {};
    if (f.name.trim().length < 2) errs.name = s.errName;
    const c = f.contact.trim();
    const isTg = /^@[A-Za-z0-9_]{4,32}$/.test(c);
    const digits = c.replace(/\D/g, "");
    const isPhone = /^\+?[\d\s()-]+$/.test(c) && digits.length >= 9 && digits.length <= 15;
    if (!isTg && !isPhone) errs.contact = s.errContact;
    if (f.message.trim().length < 10) errs.message = s.errMsg;
    return errs;
  }

  async function onSubmit(e) {
    e.preventDefault();
    if (sending) return;
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setSending(true);
    setSubmitErr("");
    try {
      setResult(await submitTicket(form));
      setForm({ name: "", contact: "", topic: s.topics[0], message: "", website: "" });
    } catch (err) {
      setSubmitErr(err?.message || "Не удалось отправить заявку.");
    } finally {
      setSending(false);
    }
  }

  if (result) {
    const { ticket, telegram } = result;
    return (
      <div className={cx(styles, "savio-surface animate-savio-pop flex h-full flex-col items-center justify-center rounded-3xl border border-[#D9A64E]/40 bg-[#121215] px-6 py-12 text-center shadow-[0_0_50px_-20px_rgba(217,166,78,0.5)]")}>
        <div className={cx(styles, "flex h-16 w-16 items-center justify-center rounded-full btn-gold")}>
          <CheckIcon className={cx(styles, "h-8 w-8")} strokeWidth={2.4} />
        </div>
        <h2 className={cx(styles, "mt-5 font-display text-2xl font-bold text-white")}>{s.sentTitle}</h2>
        <p className={cx(styles, "mt-2 text-sm text-zinc-400")}>
          {s.ticketNum} <span className={cx(styles, "font-mono font-semibold text-[#D9A64E]")}>{ticket.id}</span>
        </p>
        <p className={cx(styles, "mx-auto mt-3 max-w-sm text-sm leading-relaxed text-zinc-400")}>
          {telegram === "sent" ? s.sentTg : s.sentSaved}
        </p>
        <div className={cx(styles, "mt-6 flex flex-wrap justify-center gap-3")}>
          <Link to="/profile#tickets" className={cx(styles, "rounded-full border border-[#D9A64E]/50 px-5 py-2.5 text-sm font-semibold text-[#D9A64E] transition hover:bg-[#D9A64E]/10")}>
            {s.myTickets}
          </Link>
          <button type="button" onClick={() => setResult(null)} className={cx(styles, "rounded-full btn-gold savio-btn-cta-primary px-5 py-2.5 text-sm font-semibold transition hover:brightness-110")}>
            {s.newTicket}
          </button>
        </div>
      </div>
    );
  }

  const cls = (k) => `input !rounded-xl !bg-[#0A0A0B] !py-2.5 ${errors[k] ? "!border-red-500/70" : ""}`;

  return (
    <form onSubmit={onSubmit} noValidate className={cx(styles, "savio-surface space-y-4 rounded-3xl border border-white/10 bg-[#121215] p-5 sm:p-7")}>
      <div className={cx(styles, "grid gap-4 sm:grid-cols-2")}>
        <Field label={s.nameLabel} error={errors.name} htmlFor="sup-name">
          <input id="sup-name" maxLength={80} value={form.name} onChange={set("name")} autoComplete="name" placeholder={s.namePh} className={cx(styles, (cls("name")))} />
        </Field>
        <Field label={s.contactLabel} error={errors.contact} htmlFor="sup-contact">
          <input id="sup-contact" maxLength={80} value={form.contact} onChange={set("contact")} placeholder="@username / +998 90 123 45 67" className={cx(styles, (cls("contact")))} />
        </Field>
      </div>
      <Field label={s.topicLabel} htmlFor="sup-topic">
        <select id="sup-topic" value={form.topic} onChange={set("topic")} className={cx(styles, (cls("topic")))}>
          {s.topics.map((topic) => <option key={topic} value={topic}>{topic}</option>)}
        </select>
      </Field>
      <Field label={s.msgLabel} error={errors.message} htmlFor="sup-message">
        <textarea id="sup-message" rows={5} maxLength={1500} value={form.message} onChange={set("message")} placeholder={s.msgPh} className={cx(styles, (`${cls("message")} resize-y`))} />
      </Field>
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        value={form.website}
        onChange={set("website")}
        aria-hidden="true"
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />
      {submitErr && <p role="alert" className={cx(styles, "text-xs text-red-400")}>{submitErr}</p>}
      <button type="submit" disabled={sending} className={cx(styles, "btn-primary savio-btn-cta-primary w-full")}>
        <SendIcon className={cx(styles, "h-4 w-4")} />
        {sending ? s.sendingBtn : s.sendBtn}
      </button>
      <p className={cx(styles, "text-center text-xs text-zinc-500")}>{s.note}</p>
    </form>
  );
}

export default function SupportPage() {
  const { lang } = useLanguage();
  const s = SUPPORT_I18N[lang] || SUPPORT_I18N.ru;

  return (
    <div className={cx(styles, "space-y-12 text-white")}>
      <Reveal y={24}>
        <header className={cx(styles, "max-w-2xl")}>
          <p className={cx(styles, "text-xs font-semibold uppercase tracking-[0.2em] text-[#D9A64E]")}>{s.kicker}</p>
          <h1 className={cx(styles, "mt-2 font-display text-4xl font-bold")}>{s.title}</h1>
          <p className={cx(styles, "mt-3 text-zinc-400")}>{s.subtitle}</p>
        </header>
      </Reveal>

      <div className={cx(styles, "grid gap-10 lg:grid-cols-2")}>
        <Reveal>
          <section id="faq" className={cx(styles, "scroll-mt-24")}>
            <h2 className={cx(styles, "mb-4 font-display text-2xl font-bold")}>{s.faqTitle}</h2>
            <Faq s={s} />
          </section>
        </Reveal>
        <Reveal delay={90}>
          <section id="contact" className={cx(styles, "scroll-mt-24")}>
            <h2 className={cx(styles, "mb-4 font-display text-2xl font-bold")}>{s.formTitle}</h2>
            <ContactForm s={s} />
          </section>
        </Reveal>
      </div>
    </div>
  );
}
