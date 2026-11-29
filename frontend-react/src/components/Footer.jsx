import { Link } from "react-router-dom";
import { CONFIG } from "../config.js";

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-gold/25 py-8 text-sm text-zinc-500">
      <div className="container-page flex flex-wrap items-center justify-between gap-3">
        <span className="font-display font-bold tracking-wide text-zinc-300">{CONFIG.STORE_NAME}</span>
        <nav className="flex gap-5">
          <Link to="/catalog" className="hover:text-gold">Каталог</Link>
          <Link to="/favorites" className="hover:text-gold">Избранное</Link>
          <Link to="/cart" className="hover:text-gold">Корзина</Link>
        </nav>
        <span>© 2026 {CONFIG.STORE_NAME}</span>
      </div>
    </footer>
  );
}
