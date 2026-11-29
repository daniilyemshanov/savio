import { Link, NavLink } from "react-router-dom";
import { CONFIG } from "../config.js";
import { useCart } from "../context/CartContext.jsx";
import { useCatalog } from "../features/catalog";

function Badge({ n }) {
  if (!n) return null;
  return <span className="btn-gold ml-1.5 rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none">{n}</span>;
}

export default function Header() {
  const { count } = useCart();
  const { favorites } = useCatalog();
  const link = ({ isActive }) =>
    `text-sm font-medium transition hover:text-gold-light ${isActive ? "text-gold" : "text-zinc-300"}`;

  return (
    <header className="sticky top-0 z-40 border-b border-gold/25 bg-ink/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-3">
          <img src="/assets/logo.png" alt="" className="h-9 w-auto" />
          <span className="font-display text-2xl font-extrabold tracking-wide text-white">{CONFIG.STORE_NAME}</span>
        </Link>
        <nav className="flex items-center gap-6" aria-label="Основная навигация">
          <NavLink to="/catalog" className={link}>Каталог</NavLink>
          <NavLink to="/favorites" className={link}>Избранное<Badge n={favorites.count} /></NavLink>
          <NavLink to="/cart" className={link}>Корзина<Badge n={count} /></NavLink>
        </nav>
      </div>
    </header>
  );
}
