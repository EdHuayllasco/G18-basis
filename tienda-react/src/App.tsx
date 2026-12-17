import { productos } from './datos';
import Header from './components/Header';
import ProductCard from './components/ProductCard';
import Footer from './components/Footer';
import type { EstadoCarga, ItemCarrito, Producto } from './tipos';
import { useState } from 'react';
import { agregarItem, quitarItem } from './carrito';
import formatearPrecio from './formato';

const estado = 'listo' as EstadoCarga;
const categorias = ['todas', 'laptops', 'audio', 'relojes'];

export default function App() {
  const [carrito, setCarrito] = useState<ItemCarrito[]>([]);
  const [carritoAbierto , setCarritoAbierto] = useState(false);
  const [categoriaActiva, setCategoriaActiva] = useState('todas');
  const [termino, setTermino] = useState('');

  const busqueda = termino.trim().toLowerCase();
  const visibles = productos.filter(
    (producto) => 
      (categoriaActiva === 'todas' || producto.categoria === categoriaActiva) 
    && 
      (busqueda === '' || producto.nombre.toLowerCase().includes(busqueda) || producto.marca.toLowerCase().includes(busqueda)))

  function agregarAlCarrito (producto : Producto) {
    setCarrito(agregarItem(carrito,producto));
  }
  
  const unidades = carrito.reduce((suma, item) => suma + item.cantidad, 0);
  const total = carrito.reduce((suma, item) => suma + item.cantidad * item.precio, 0);
  return (
    <main className="mx-auto max-w-5xl p-6">
      <Header nombre="Tienda Tec" resumen ={`🛒 ${unidades} productos - ${formatearPrecio(total)}`} />
      <button className='mb-4 text-sm' onClick={() => setCarritoAbierto(!carritoAbierto)}>
        {
          carritoAbierto ? 'Ocultar carrito' : 'Ver carrito'
        }
      </button>
      {
        carritoAbierto && (
          <section className='mb-6 rounded-xl border p-4'>
            <h2 className='font-semibold'>Tu carrito</h2>
            {
              carrito.length === 0 && <p className='text-sm text-gray-500'>Tu carrito esta vacio.</p>
            }
            <ul>
              {
                carrito.map((item) => (
                  <li key={item.id} className='flex items-center justify-between py-1 text-sm'>
                    <span>{item.nombre} x {item.cantidad}</span>
                    <button onClick={() => setCarrito(quitarItem(carrito, item.id))}>X</button>
                  </li>
                ))
              }
            </ul>
            {
              carrito.length > 0 && (
                <button className='mt-2 text-sm underline' onClick={() => setCarrito([])}>Vaciar carrito</button>
              )
            }
          </section>
        )
      }
      <nav className='mb-4 flex gap-2'>
        {
          categorias.map((categoria) => (
            <button key={categoria} className={`rounded-full border px-3 py-1 text-sm ${ categoria === categoriaActiva ? 'bg-black text-white' : ''}`} onClick={() => setCategoriaActiva(categoria)}>
              {categoria}
            </button>
          ))
        }
      </nav>

      <input type="search" placeholder='Buscar por nombre o marca...' className='mb-4 w-64 rounded-lg border px-3 py-2 text-sm' onChange={(evento) => setTermino(evento.target.value)} value={termino}/>

      <p className='mb-4 text-sm text-gray-500'>{productos.length} productos</p>

      {estado === 'cargando' && <p className='text-gray-500'>Cargando...</p>}
      {estado === 'error' && <p className='text-red-600'>No pudimos cargar los productos</p>}
      {estado === 'listo' && (
        <section className="flex flex-wrap gap-4">
        {visibles.map((p) => (
          <ProductCard key={p.id} producto={p} onAgregar={agregarAlCarrito} />
        ))}
        </section>
      )} 
      {
        visibles.length === 0 && (
          <p className='text-gray-500'>{
            busqueda !== ''  ? `No encontramos productos para ${termino.trim()}` : 'No hay productos en esta categoria'
          }</p>
        )
      }
      <Footer />
    </main>
  );
}
