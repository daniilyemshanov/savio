import { BrowserRouter, Link, Navigate, Route, Routes, useNavigate, useParams } from "react-router-dom";
import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import CompareBar from "./components/CompareBar.jsx";
import HomePage from "./pages/HomePage.jsx";
import CartPage from "./pages/CartPage.jsx";
import ComparePage from "./pages/ComparePage.jsx";
import { CartProvider, useCart } from "./context/CartContext.jsx";
import { CompareProvider, useCompare } from "./context/CompareContext.jsx";
import { CatalogProvider, CatalogPage, FavoritesPage, ProductPage, SavioAssistant } from "./features/catalog";

// Ссылки каталога работают как SPA-переходы (без перезагрузки страницы)
const RouterLink = ({ href, ...props }) => <Link to={href} {...props} />;
const ProductRoute = () => <ProductPage productId={useParams().id} />;

function Shell() {
  const cart = useCart();
  const compare = useCompare();
  const navigate = useNavigate();

  return (
    // Каталог получает единую корзину, сравнение и SPA-ссылки; избранное — встроенное (localStorage)
    <CatalogProvider cart={{ addToCart: cart.add }} compare={compare} linkComponent={RouterLink}>
      <div className="flex min-h-screen flex-col">
        <Header />
        <main className="container-page flex-1 py-8">
          <Routes>
            <Route path="/" element={<HomePage />} />
            <Route path="/catalog" element={<CatalogPage />} />
            <Route path="/product/:id" element={<ProductRoute />} />
            <Route path="/compare" element={<ComparePage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/cart" element={<CartPage />} />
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
    <BrowserRouter>
      <CartProvider>
        <CompareProvider>
          <Shell />
        </CompareProvider>
      </CartProvider>
    </BrowserRouter>
  );
}
