import { useEffect } from "react";
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation, useNavigate, useParams } from "react-router-dom";
import { motion, useScroll, useSpring } from "framer-motion";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import CompareBar from "./components/CompareBar.jsx";
import HomePage from "./pages/HomePage.jsx";
import CartPage from "./pages/CartPage.jsx";
import ComparePage from "./pages/ComparePage.jsx";
import SupportPage from "./pages/SupportPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import { CartProvider, useCart } from "./context/CartContext.jsx";
import { CompareProvider, useCompare } from "./context/CompareContext.jsx";
import { CatalogProvider } from "./context/CatalogContext.jsx";
import { ThemeProvider } from "./context/ThemeContext.jsx";
import { LanguageProvider, useLanguage } from "./context/LanguageContext.jsx";
import { AuthProvider, useAuth } from "./context/AuthContext.jsx";
import CatalogPage from "./pages/CatalogPage.jsx";
import FavoritesPage from "./pages/FavoritesPage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import SavioAssistant from "./components/SavioAssistant.jsx";

import styles from "./App.module.css";
import { cx } from "./utils/cx.js";
// Ссылки каталога работают как SPA-переходы (без перезагрузки страницы)
const RouterLink = ({ href, ...props }) => <Link to={href} {...props} />;

// Прокрутка вверх при переходе и к якорю (#faq и т.п.)
function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const el = document.getElementById(hash.slice(1));
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
        return;
      }
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

// Заголовки вкладок браузера: «Каталог — SAVIO» (с заглавной буквы)
const PAGE_TITLES = {
  "/": "Главная",
  "/catalog": "Каталог",
  "/compare": "Сравнение",
  "/favorites": "Избранное",
  "/cart": "Корзина",
  "/support": "Поддержка",
  "/profile": "Профиль",
  "/about": "О нас",
  "/admin": "Админ-панель",
};

function TitleManager() {
  const { pathname } = useLocation();
  const { t } = useLanguage();
  const { isAdmin } = useAuth();
  useEffect(() => {
    if (pathname.startsWith("/product/")) return; // название товара ставит ProductPage
    const key = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
    const base = key.startsWith("/admin") ? (isAdmin ? "/admin" : "/") : key;
    const name = t.pages[base] || PAGE_TITLES[base];
    document.title = name ? `${name} — SAVIO` : "SAVIO";
  }, [pathname, t, isAdmin]);
  return null;
}

const ProductRoute = () => <ProductPage productId={useParams().id} />;

function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 24, restDelta: 0.001 });
  return <motion.div className="savio-scroll-progress" style={{ scaleX }} aria-hidden="true" />;
}

function Shell() {
  const cart = useCart();
  const compare = useCompare();
  const navigate = useNavigate();

  return (
    // Каталог получает единую корзину, сравнение и SPA-ссылки; избранное — встроенное (localStorage)
    <CatalogProvider cart={{ addToCart: cart.add }} compare={compare} linkComponent={RouterLink}>
      <div className={cx(styles, "flex min-h-screen flex-col")}>
        <ScrollProgressBar />
        <ScrollManager />
        <TitleManager />
        <Header />
        <main className={cx(styles, "container-page flex-1 py-8")}>
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/product/:id" element={<ProductRoute />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/support" element={<SupportPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/admin/*" element={<AdminPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        <Footer />
        <CompareBar />
        <SavioAssistant onNavigate={navigate} />
      </div>
    </CatalogProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AuthProvider>
          <BrowserRouter>
            <CartProvider>
              <CompareProvider>
                <Shell />
              </CompareProvider>
            </CartProvider>
          </BrowserRouter>
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
