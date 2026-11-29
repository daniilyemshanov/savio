import { CONFIG } from "../config.js";

export default function Header() {
  return (
    <header className="bg-ink">
      <div className="container-page flex h-16 items-center justify-between">
        <a href="/" className="flex items-center gap-3">
          <img src="/assets/logo.png" alt={CONFIG.STORE_NAME} className="h-9 w-auto" />
          <span className="font-display text-xl font-extrabold tracking-[0.25em] text-gold">{CONFIG.STORE_NAME}</span>
        </a>
        {/* TODO: навигация, корзина */}
      </div>
    </header>
  );
}
