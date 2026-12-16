/* ============================================================
   api.ts — la puerta de entrada de los datos, y la primera aduana del proyecto.

   Punto de partida: el `api.js` publicado al cerrar la Clase 11, con sus dos hojas: el
   servidor cuando contesta, y la copia guardada cuando no. Eso funciona y no se rehace.

   HOY ESTE ARCHIVO SE VUELVE EL EJEMPLO CENTRAL DE LA CLASE, por un motivo que vale
   decir en voz alta: `mapearProducto` YA ERA la aduana desde la Clase 10. Es el único
   sitio por donde pasan los datos del servidor y ya ponía valores por defecto con `??`.
   Lo que faltaba era decirlo con tipos, para que deje de depender de que alguien se
   acuerde.

   Y la idea entera del bloque cabe en dos interfaces:

     ProductoAPI   lo que PUEDE venir. Todos los campos opcionales, porque nadie puede
                   prometer qué manda un servidor.
     Producto      lo que el resto del proyecto PUEDE DAR POR HECHO. Todos obligatorios.

   La función del medio es la que convierte lo dudoso en lo confiable. Y desde hoy el
   compilador no deja escribirla mal: si falta un `??`, avisa que un `string | undefined`
   no entra donde va un `string`.
   ============================================================ */

import { categorias } from "./datos.js";
import { describirError } from "./formato.js";
import { guardarRespaldo, leerRespaldo } from "./respaldo.js";
import type { Catalogo, Categoria, Producto } from "./tipos.js";

/* La dirección base, en una constante. */
const BASE = "https://dummyjson.com";

/* Cuánto estamos dispuestos a esperar antes de cancelar la petición. */
const ESPERA_MAXIMA = 8000;

/* ============================================================
   LO QUE LA API PUEDE MANDAR

   Todos los campos con interrogante. No es pesimismo: es la verdad. `brand` falta en
   categorías enteras de DummyJSON, y mañana puede faltar cualquier otro sin avisar.

   Fíjate en que los nombres son los de ELLOS (`title`, `price`, `thumbnail`) y no los
   nuestros. Este es el único sitio del proyecto donde aparecen.
   ============================================================ */
interface ProductoAPI {
  id?: number;
  title?: string;
  brand?: string;
  price?: number;
  category?: string;
  stock?: number;
  rating?: number;
  thumbnail?: string;
}

/* ============================================================
   LA GUARDA DE LA RESPUESTA

   `respuesta.json()` devuelve `any`, y eso no es un descuido de quien diseñó `fetch`:
   es la verdad, nadie sabe qué va a contestar un servidor. Por eso el resultado se
   recibe como `unknown` y se comprueba aquí.

   El retorno `valor is { products: ProductoAPI[] }` es lo que convierte esta función en
   una guarda: después de llamarla dentro de un `if`, el compilador sabe que `datos`
   tiene una lista de productos y deja recorrerla.

   Los tres pasos son los mismos `if` que ya estaban en la Clase 11, escritos uno por
   línea: que sea un objeto, que no sea `null` (porque `typeof null` da "object", y esa
   trampa lleva treinta años en JavaScript) y que `products` sea un arreglo.
   ============================================================ */
const esRespuestaDeCategoria = (valor: unknown): valor is { products: ProductoAPI[] } =>
  typeof valor === "object" &&
  valor !== null &&
  "products" in valor &&
  Array.isArray(valor.products);

/* ============================================================
   EL ADAPTADOR

   A la izquierda, nuestros nombres; a la derecha, los de la API. Cada línea es una
   decisión, y ahora el compilador las exige todas:

     id          la API lo trae siempre, pero `ProductoAPI` dice que podría no venir, así
                 que hay que decidir qué pasa si falta. El 0 es el valor que grita "esto
                 no existe": si aparece en pantalla se ve enseguida. En la Clase 11 el
                 mismo caso pintaba `undefined` en el `data-id` y el botón de agregar no
                 hacía nada, sin un solo aviso.
     nombre      se calcula una vez y se usa dos, para el nombre y para el texto
                 alternativo de la imagen.
     categoria   NO se copia de la respuesta. Se usa LA QUE PEDIMOS, que es una
                 `Categoria` de verdad porque sale de nuestra propia lista. Lo que
                 contesta el servidor es texto suelto; lo que nosotros pedimos, no.
     destacado   la API no tiene este campo, porque "destacado" es una decisión de la
                 tienda y no un dato del producto. Se decide aquí: de 4.9 para arriba.

   Y lo que no se traduce también es una decisión: `envio` no existe desde la Clase 10,
   porque el envío lo calcula `costoDeEnvio` con la zona.
   ============================================================ */
const mapearProducto = (p: ProductoAPI, categoria: Categoria): Producto => {
  const nombre = p.title ?? "Sin nombre";

  return {
    id: p.id ?? 0,
    nombre,
    marca: p.brand ?? "Sin marca",
    precio: p.price ?? 0,
    categoria,
    stock: p.stock ?? 0,
    destacado: (p.rating ?? 0) >= 4.9,
    imagen: p.thumbnail ?? "",
    alt: nombre,
  };
};

/* ============================================================
   UNA PETICIÓN, CON SUS TRES FALLOS CUBIERTOS

     1) No se pudo hablar con el servidor. Es el ÚNICO caso en que `fetch` rechaza solo.
     2) Se habló, pero la respuesta no es correcta (404, 500). `fetch` lo da por bueno,
        así que el `if` y el `throw` son nuestros.
     3) Se habló, la respuesta es correcta… y adentro no viene lo que esperábamos. Desde
        hoy esa comprobación la EXIGE el compilador: con `unknown`, no hay forma de
        llegar al `.map` sin pasar por la guarda.

   El retorno `Promise<Producto[]>` se lee "una promesa de un arreglo de productos". Y lo
   bueno es lo que pasa del otro lado: el `await` desenvuelve el genérico solo, así que
   quien la llama recibe `Producto[]` sin anotar nada.
   ============================================================ */
const pedirCategoria = async (categoria: Categoria): Promise<Producto[]> => {
  const respuesta = await fetch(`${BASE}/products/category/${categoria}`, {
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(ESPERA_MAXIMA),
  });

  if (!respuesta.ok) {
    throw new Error(`El servidor respondió ${respuesta.status} al pedir ${categoria}.`);
  }

  const datos: unknown = await respuesta.json();

  if (!esRespuestaDeCategoria(datos)) {
    throw new Error(`La respuesta de ${categoria} no trae la lista de productos.`);
  }

  return datos.products.map((p) => mapearProducto(p, categoria));
};

/* ============================================================
   LAS CUATRO CATEGORÍAS A LA VEZ, Y QUÉ HACER SI NO LLEGAN

   Sin cambios respecto de la Clase 11: `Promise.all` las espera juntas, `.flat()` aplana
   el arreglo de arreglos, y si algo falla se busca la copia. Lo único nuevo es la firma,
   que ahora dice que devuelve un `Catalogo`: los productos, de dónde salieron y de
   cuándo son.
   ============================================================ */
export const obtenerProductos = async (): Promise<Catalogo> => {
  try {
    const listas = await Promise.all(categorias.map(pedirCategoria));
    const productos = listas.flat();

    guardarRespaldo(productos);
    return { productos, origen: "api", fecha: null };
  } catch (error) {
    const copia = leerRespaldo();
    if (!copia) throw error;

    // console.warn y no console.error: no se cayó nada. La tienda está de pie y
    // mostrando datos buenos, solo que no son de este minuto.
    console.warn("La tienda no respondió, muestro el catálogo guardado:", describirError(error));
    return { productos: copia.productos, origen: "respaldo", fecha: copia.fecha };
  }
};
