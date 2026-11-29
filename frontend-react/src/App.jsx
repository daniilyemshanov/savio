import Header from "./components/Header.jsx";
import Footer from "./components/Footer.jsx";
import ProductCard from "./components/ProductCard.jsx";
import { useProducts } from "./hooks/useProducts.js";

export default function App() {
  const { products, loading, error } = useProducts();

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="container-page flex-1 py-8">
        <h1 className="text-3xl font-bold">Каталог</h1>
        {loading && <p className="mt-6 text-zinc-500">Загрузка…</p>}
        {error && <p className="mt-6 text-red-600">{error}</p>}
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </main>
      <Footer />
    </div>
  );
}
