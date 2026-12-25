import { Link } from "react-router-dom";
import { CONFIG } from "../config.js";

export default function Footer() {
  return (
    <footer className="mt-14 border-t border-[#D9A64E]/25 bg-[#0A0A0B]/70 py-8 text-sm text-zinc-500">
      <div className="container-page flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="font-display font-bold tracking-wide text-zinc-200">{CONFIG.STORE_NAME}</span>
          <span className="text-xs text-zinc-600">· Премиальный маркетплейс с AI-подбором</span>
        </div>
        <nav className="flex flex-wrap gap-5">
          <Link to="/" className="transition hover:text-[#D9A64E]">Главная</Link>
          <Link to="/catalog" className="transition hover:text-[#D9A64E]">Каталог</Link>
          <Link to="/compare" className="transition hover:text-[#D9A64E]">Сравнение</Link>
          <Link to="/favorites" className="transition hover:text-[#D9A64E]">Избранное</Link>
          <Link to="/cart" className="transition hover:text-[#D9A64E]">Корзина</Link>
        </nav>
        <span>© {new Date().getFullYear()} {CONFIG.STORE_NAME}</span>
      </div>
    </footer>
  );
}
