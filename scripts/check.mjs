// Проверка подключений: npm run check
// Проверяет Telegram (токен + тестовое сообщение) и ИИ (Gemini по всем моделям, Groq).
import path from "node:path";
import { readEnv, describeEnvFile } from "../env-loader.js";
import { GEMINI_FALLBACKS, geminiOnce, askGroq, sendTelegram } from "../server-proxy.js";

const { env, found, names } = readEnv();
const ok = (m) => console.log(`  ✅ ${m}`);
const bad = (m) => console.log(`  ❌ ${m}`);
const warn = (m) => console.log(`  ⚠️  ${m}`);
let failed = 0;

console.log(`\nПапка: ${process.cwd()}`);
console.log(`Файлы настроек: ${found.length ? found.join(", ") : "не найдены"}`);
console.log(`Прочитанные переменные: ${names.length ? names.join(", ") : "нет ни одной"}`);
if (!names.length) {
  for (const f of found) {
    const d = describeEnvFile(path.join(process.cwd(), f));
    console.log(`  Файл ${f}: ${d.size} байт, начало (hex): ${d.head || "—"}`);
    d.rows.slice(0, 12).forEach((r) => console.log(r));
  }
}

// ---------- Telegram ----------
console.log("\n── Telegram ──");
const token = (env.TG_BOT_TOKEN || "").trim();
const chat = (env.TG_CHAT_ID || "").trim();
if (!token) {
  bad("TG_BOT_TOKEN не задан в .env");
  failed++;
} else {
  try {
    const me = await (await fetch(`https://api.telegram.org/bot${token}/getMe`, { signal: AbortSignal.timeout(12000) })).json();
    if (!me.ok) {
      bad(`Токен не принят Telegram: ${me.description || "неизвестная ошибка"} — скопируйте токен у @BotFather заново`);
      failed++;
    } else {
      ok(`Токен рабочий. Бот: @${me.result.username}`);
      if (!chat) {
        warn("TG_CHAT_ID не задан — напишите боту /start и выполните: npm run tg:chat-id");
        failed++;
      } else {
        const r = await sendTelegram(token, chat, "✅ SAVIO: проверка связи прошла успешно");
        if (r.code === 200) ok("Тестовое сообщение отправлено — проверьте Telegram");
        else {
          bad(`Сообщение не отправлено: ${r.body.description}`);
          failed++;
        }
      }
    }
  } catch (e) {
    bad(`Нет связи с api.telegram.org: ${e.message}`);
    warn("Если Telegram у вас блокируется — включите VPN и повторите.");
    failed++;
  }
}

// ---------- ИИ ----------
console.log("\n── ИИ ──");
const geminiKey = (env.GEMINI_API_KEY || "").trim();
const groqKey = (env.GROQ_API_KEY || "").trim();
const input = {
  system: 'Отвечай строго JSON: {"reply":"..."}',
  messages: [{ role: "user", content: 'Ответь одним словом «готово» в поле reply' }],
  maxTokens: 100,
};

if (!geminiKey && !groqKey) {
  bad("Не задан ни GEMINI_API_KEY, ни GROQ_API_KEY — ключ Gemini бесплатно: https://aistudio.google.com/apikey");
  failed++;
}

if (geminiKey) {
  console.log("  Gemini:");
  const chain = [...new Set([(env.GEMINI_MODEL || "").trim(), ...GEMINI_FALLBACKS].filter(Boolean))];
  let anyOk = false;
  for (const m of chain) {
    try {
      const r = await geminiOnce(geminiKey, m, input);
      if (r.status === 200) {
        ok(`${m} — работает`);
        anyOk = true;
      } else {
        bad(`${m} — ${r.status}: ${String(r.error).slice(0, 140)}`);
        if (r.status === 400 && /API key/i.test(r.error)) break;
        if (r.status === 401 || r.status === 403) break;
      }
    } catch (e) {
      bad(`${m} — ${e.message}`);
    }
  }
  if (!anyOk) failed++;
  else console.log("  → чат будет использовать первую рабочую модель из списка выше.");
}

if (groqKey) {
  console.log("  Groq:");
  try {
    const model = (env.GROQ_MODEL || "llama-3.3-70b-versatile").trim();
    const r = await askGroq({ key: groqKey, model }, input);
    if (r.status === 200) ok(`${model} — работает`);
    else {
      bad(`${model} — ${r.status}: ${String(r.error).slice(0, 140)}`);
      if (!geminiKey) failed++;
    }
  } catch (e) {
    bad(`Groq — ${e.message}`);
    if (!geminiKey) failed++;
  }
}

console.log(failed ? `\nИтог: есть проблемы (${failed}). Исправьте пункты с ❌ и запустите npm run check снова.\n` : "\nИтог: всё работает ✅\n");
process.exit(failed ? 1 : 0);
