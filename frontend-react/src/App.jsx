import { BrowserRouter, Link, Navigate, Route, Routes, useParams } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import HomePage from "./pages/HomePage.jsx";
import CartPage from "./pages/CartPage.jsx";
import { CartProvider, useCart } from "./context/CartContext.jsx";
import { CatalogProvider, CatalogPage, FavoritesPage, ProductPage, SavioAssistant } from "./features/catalog";

// Ссылки каталога работают как SPA-переходы (без перезагрузки страницы)
const RouterLink = ({ href, ...props }) => <Link to={href} {...props} />;
const ProductRoute = () => <ProductPage productId={useParams().id} />;

function Shell() {
  const cart = useCart();
  return (
    // Каталог получает общую корзину и SPA-ссылки; избранное — встроенное (localStorage)
    <CatalogProvider cart={{ addToCart: cart.add }} linkComponent={RouterLink}>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="container-page flex-1 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/product/:id" element={<ProductRoute />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="*" element={<Navigate to="/catalog" replace />} />
          </Routes>
        </main>
        <Footer />
        <SavioAssistant />
      </div>
    </CatalogProvider>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <CartProvider>
        <Shell />
      </CartProvider>
    </BrowserRouter>
  );
}
