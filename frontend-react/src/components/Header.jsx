import { Link, NavLink } from "react-router-dom";
import { CONFIG } from "../config.js";
import { useCart } from "../context/CartContext.jsx";
import { useCompare } from "../context/CompareContext.jsx";
import { useCatalog } from "../features/catalog";

function Badge({ n }) {
  if (!n) return null;
  return (
    <span className="btn-gold ml-1.5 inline-flex min-w-[1.25rem] items-center justify-center rounded-full px-1.5 py-0.5 text-[11px] font-bold leading-none text-[#0A0A0B]">
      {n}
    </span>
  );
}

export default function Header() {
  const { count } = useCart();
  const { count: compareCount } = useCompare();
  const { favorites } = useCatalog();
  const link = ({ isActive }) =>
    `inline-flex items-center text-sm font-medium transition hover:text-[#D9A64E] ${
      isActive ? "text-[#D9A64E]" : "text-zinc-300"
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#D9A64E]/25 bg-[#0A0A0B]/90 backdrop-blur-md">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex shrink-0 items-center gap-3">
          <img src="/assets/logo.png" alt="" className="h-9 w-auto" />
          <span className="font-display text-2xl font-extrabold tracking-wide text-white">{CONFIG.STORE_NAME}</span>
        </Link>
        <nav className="flex flex-wrap items-center justify-end gap-4 sm:gap-6" aria-label="Основная навигация">
          <NavLink to="/" end className={link}>Главная</NavLink>
          <NavLink to="/catalog" className={link}>Каталог</NavLink>
          <NavLink to="/compare" className={link}>Сравнение<Badge n={compareCount} /></NavLink>
          <NavLink to="/favorites" className={link}>Избранное<Badge n={favorites.count} /></NavLink>
          <NavLink to="/cart" className={link}>Корзина<Badge n={count} /></NavLink>
        </nav>
      </div>
    </header>
  );
}
