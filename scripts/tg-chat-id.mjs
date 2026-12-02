// Помощник: находит TG_CHAT_ID. Сначала напишите вашему боту любое сообщение (или добавьте его в группу).
// Запуск: npm run tg:chat-id
import fs from "node:fs";
import path from "node:path";
import { readEnv, describeEnvFile, ENV_FILES } from "../env-loader.js";

const { env, found, names } = readEnv();
const token = (env.TG_BOT_TOKEN || "").trim();
if (!token) {
  console.error("✖ TG_BOT_TOKEN не найден.");
  console.error(`  Папка: ${process.cwd()}`);
  console.error(`  Найдены файлы: ${found.length ? found.join(", ") : "НИ ОДНОГО (.env нет в этой папке; проверьте, что он не называется .env.txt)"}`);
  console.error(`  Переменные, которые удалось прочитать: ${names.length ? names.join(", ") : "нет ни одной"}`);
  for (const f of found) {
    const d = describeEnvFile(path.join(process.cwd(), f));
    console.error(`\n  Файл ${f}: ${d.size} байт, начало (hex): ${d.head || "—"}`);
    if (d.size === 0) console.error("    ⚠ Файл ПУСТОЙ — вы, скорее всего, не сохранили его в редакторе (Ctrl+S).");
    else d.rows.forEach((r) => console.error(r));
  }
  const others = fs.readdirSync(process.cwd()).filter((n) => /^\.env/i.test(n) && !ENV_FILES.includes(n));
  if (others.length) console.error(`\n  Похожие файлы, которые НЕ читаются: ${others.join(", ")}`);
  console.error("\n  В .env нужна строка вида: TG_BOT_TOKEN=123456:ABC... (без пробелов и кавычек)");
  console.error("  Токен выдаёт @BotFather. Сохраните файл (Ctrl+S) и запустите команду снова.");
  process.exit(1);
}

const r = await fetch(`https://api.telegram.org/bot${token}/getUpdates`).catch((e) => {
  console.error("✖ Нет связи с Telegram:", e.message);
  process.exit(1);
});
const data = await r.json().catch(() => ({}));
if (!data.ok) {
  console.error("✖ Telegram ответил:", data.description || r.status, "— проверьте токен.");
  process.exit(1);
}

const chats = new Map();
for (const u of data.result) {
  const c = (u.message || u.channel_post || u.my_chat_member || u.edited_message)?.chat;
  if (c) chats.set(c.id, c);
}
if (!chats.size) {
  console.log("Чатов пока нет. Напишите боту любое сообщение (нажмите Start) и запустите команду снова.");
  process.exit(0);
}
console.log("Найденные чаты — впишите нужный id в TG_CHAT_ID:\n");
for (const [id, c] of chats) {
  console.log(`  TG_CHAT_ID=${id}    (${c.type}: ${c.title || [c.first_name, c.last_name].filter(Boolean).join(" ") || c.username || "—"})`);
}
