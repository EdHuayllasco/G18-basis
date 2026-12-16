import { productos } from './datos';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Footer from './components/Footer';

export default function App() {
  return (
    <main className="mx-auto max-w-5xl p-6">
      <Header nombre="Tienda Tec" eslogan="Ofertas de agosto" />
      <section className="flex flex-wrap gap-4">
        {productos.map((p) => (
          <ProductCard key={p.id} producto={p} />
        ))}
      </section>
      <Footer />
    </main>
  );
}
