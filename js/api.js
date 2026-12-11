import { categorias } from "./datos";


const BASE = "https://dummyjson.com";
const ESPERA_MAXIMA = 8000;

const mapearProducto = (p) => ({
    id: p.id, 
    nombre : p.title,
    marca: p.brand ?? "Sin marca",
    precio: p.price ?? 0,
    categoria : p.category,
    stock : p.stock ?? 0,
    destacado : (p.rating ?? 0) >= 4.9,
    imagen: p.thumbnail,
    alt : p.title
});

const pedirPorCategoria = async (categoria) => {
    console.log(`${BASE}/products/category/${categoria}`);
    const respuesta = await fetch(`${BASE}/products/category/${categoria}`, {
        headers  : { Accept : "application/json"},
        signal : AbortSignal.timeout(ESPERA_MAXIMA)
    });

    if(!respuesta.ok) {
        throw new Error(`El servidor respondio ${respuesta.status} al pedir ${categoria}`);
    }

    const datos = await respuesta.json();
    
    if(!Array.isArray(datos.products)){
        throw new Error(`La respuesta de ${categoria} no trae la lista de productos.`);
    }

    return datos.products.map(mapearProducto);
}

export const obtenerProductos = () => {
    const listas = Promise.all(categorias.map(pedirPorCategoria));
// [producto 1, producto 1, producto 1 de categoria 2, producto 2 de cateogria], [produucto1 de categoria 3, ..], [producto 1 de categoria 4]];
    return listas.flat();
}