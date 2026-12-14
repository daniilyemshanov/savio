// Надёжное чтение .env / .env.local: убирает BOM (Блокнот Windows), кавычки, `export`,
// понимает старые имена переменных (VITE_TG_BOT_TOKEN и т.п.).
import fs from "node:fs";
import path from "node:path";

export const ENV_FILES = [".env", ".env.local", ".env.development", ".env.development.local"];

// Кодировка может быть любой: UTF-8, UTF-16 LE/BE (с BOM и без), с BOM и т.д.
function decode(buf) {
  if (buf[0] === 0xff && buf[1] === 0xfe) return buf.subarray(2).toString("utf16le");
  if (buf[0] === 0xfe && buf[1] === 0xff) {
    const sw = Buffer.from(buf.subarray(2));
    sw.swap16();
    return sw.toString("utf16le");
  }
  if (buf.includes(0)) {
    // UTF-16 без BOM: нулевой байт стоит перед символом (BE) или после него (LE)
    if (buf[0] === 0) {
      const sw = Buffer.from(buf);
      sw.swap16();
      return sw.toString("utf16le");
    }
    return buf.toString("utf16le");
  }
  return buf.toString("utf8");
}

// Русские буквы, похожие на латинские (частая ошибка при вводе имён в русской раскладке)
const HOMOGLYPHS = { "А": "A", "В": "B", "Е": "E", "Ё": "E", "К": "K", "М": "M", "Н": "H", "О": "O", "Р": "P", "С": "C", "Т": "T", "Х": "X", "І": "I" };
const normKey = (k) =>
  k
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, "")
    .toUpperCase()
    .replace(/[АВЕЁКМНОРСТХІ]/g, (c) => HOMOGLYPHS[c] || c)
    .replace(/[-\s.]/g, "_");

function readText(file) {
  const buf = fs.readFileSync(file);
  const text = decode(buf).replace(/^\uFEFF/, "").replace(/\0/g, "");
  return { buf, text };
}

function parseText(text) {
  const out = {};
  // \r\n, \n и одиночный \r (старые редакторы); NBSP и невидимые символы считаем обычными
  const lines = text.replace(/[\u00A0\u200B-\u200D\u2060]/g, (c) => (c === "\u00A0" ? " " : "")).split(/\r\n|\n|\r/);
  for (const line of lines) {
    if (line.trim().startsWith("#")) continue;
    const m = line.match(/^\s*(?:export\s+)?([^=\s#]+)\s*[=:]\s*(.*?)\s*$/);
    if (!m) continue;
    let v = m[2];
    if (/^(['"«“]).*(['"»”])$/.test(v)) v = v.slice(1, -1);
    else v = v.replace(/\s+#.*$/, "");
    out[normKey(m[1])] = v.trim();
  }
  return out;
}

// Подробный отчёт по файлу (значения НЕ показываются) — для диагностики
export function describeEnvFile(file) {
  const { buf, text } = readText(file);
  const head = [...buf.subarray(0, 4)].map((b) => b.toString(16).padStart(2, "0")).join(" ");
  const lines = text.split(/\r\n|\n|\r/);
  const rows = lines
    .map((l, i) => ({ l, i: i + 1 }))
    .filter(({ l }) => l.trim())
    .map(({ l, i }) => {
      const eq = l.search(/[=:]/);
      const key = eq === -1 ? l.slice(0, 40) : l.slice(0, eq);
      const odd = /[^\x20-\x7E]/.test(key) ? "  ⚠ в имени есть не-латинские/невидимые символы" : "";
      return `    строка ${i}: «${key.trim()}»${eq === -1 ? "  ⚠ нет знака «=»" : ` = (значение: ${l.length - eq - 1} симв.)`}${odd}`;
    });
  return { size: buf.length, head, rows };
}

// Никогда не принимаем секреты с префиксом VITE_ (они попадают в клиентский бандл!)
const ALIASES = {
  TG_BOT_TOKEN: ["TG_BOT_TOKEN", "TELEGRAM_BOT_TOKEN", "TG_TOKEN", "BOT_TOKEN"],
  TG_CHAT_ID: ["TG_CHAT_ID", "TELEGRAM_CHAT_ID", "CHAT_ID"],
  GEMINI_API_KEY: ["GEMINI_API_KEY", "GOOGLE_API_KEY"],
  GROQ_API_KEY: ["GROQ_API_KEY"],
};

// Возвращает { env, found: [файлы] } — env уже с каноническими именами
export function readEnv(cwd = process.cwd()) {
  const merged = {};
  const found = [];
  const names = [];
  for (const f of ENV_FILES) {
    const p = path.join(cwd, f);
    if (fs.existsSync(p)) {
      found.push(f);
      const { buf, text } = readText(p);
      let parsed = parseText(text);
      if (!Object.keys(parsed).length && buf.length) {
        // Запасной разбор: оставляем только печатные ASCII-символы и переводы строк (убирает любые «лишние» байты)
        const ascii = buf.toString("latin1").replace(/[^\x20-\x7E\r\n]/g, "");
        parsed = parseText(ascii);
      }
      names.push(...Object.keys(parsed));
      Object.assign(merged, parsed);
    }
  }
  const all = { ...merged };
  for (const [k, v] of Object.entries(process.env)) if (v !== undefined && String(v).trim() !== "") all[k] = v;
  for (const [canon, names] of Object.entries(ALIASES)) {
    if (!(all[canon] || "").trim()) {
      const hit = names.find((n) => (all[n] || "").trim());
      if (hit) all[canon] = all[hit];
    }
  }
  return { env: all, found, names };
}
