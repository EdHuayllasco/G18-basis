/* ============================================================
   tipos.ts — el contrato de TechCart. Archivo nuevo de la Clase 12, y el noveno
   del proyecto.

   Aquí está escrito QUÉ ES cada cosa en esta tienda: qué es un producto, qué es una
   línea del carrito, qué es un pedido. Hasta ayer esa respuesta vivía repartida en
   cuatro sitios (el adaptador de `api.js`, la desestructuración de `tarjetaProducto`,
   los campos que usa el buscador y lo que `sumarLinea` esperaba encontrar) y en la
   cabeza de quien escribió el código. Desde hoy vive en un archivo y todos los demás
   lo miran a él.

   Lo más raro de este archivo, y conviene decirlo de entrada: AL COMPILAR DESAPARECE
   ENTERO. No genera ni una línea de JavaScript. Pesa cero en el navegador. Y aun así
   es el que sostiene a los otros ocho.
   ============================================================ */

/* ============================================================
   LAS CUATRO CATEGORÍAS, COMO TIPO

   `Categoria` no es `string`: es exactamente uno de esos cuatro textos. La barra se
   lee "o". Eso se llama una unión de literales, y es lo que convierte un error de
   dedo en un subrayado rojo: `"laptop"` en singular deja de compilar.

   Los textos son los que usa DummyJSON, porque con ellos se arma la dirección.
   ============================================================ */
export type Categoria = "laptops" | "smartphones" | "tablets" | "mobile-accessories";

/* Lo que puede estar seleccionado en la barra de filtros: una categoría, o ninguna.
   "todas" no es una categoría, es la ausencia de filtro, y por eso va aparte. */
export type Filtro = Categoria | "todas";

/* Las tres zonas de la tabla de tarifas que está en la página desde la Clase 1. */
export type Zona = "Lima" | "Resto del Perú" | "Internacional";

/* ============================================================
   UN PRODUCTO DE TECHCART

   Esta es la respuesta a la pregunta con la que cerró la clase pasada. Nueve campos,
   todos obligatorios: si algo tiene esta forma, el resto del proyecto puede darlo por
   hecho sin preguntar.

   `readonly id` dice que el identificador no se cambia después de crearlo. Un producto
   puede bajar de precio o quedarse sin stock; cambiar de id significaría que pasó a ser
   otro producto. Escribirlo `readonly` hace que el compilador no deje asignarle nada.
   ============================================================ */
export interface Producto {
  readonly id: number;
  nombre: string;
  marca: string;
  precio: number;
  categoria: Categoria;
  stock: number;
  destacado: boolean;
  imagen: string;
  alt: string;
}

/* ============================================================
   UNA LÍNEA DEL CARRITO

   La frase que se dijo en la Clase 11 era: "un ítem del carrito ya no es un producto,
   es un producto con una cantidad". Esa frase, escrita como tipo, es esta línea. El
   `&` se lee "y": tiene TODO lo de `Producto` y además una `cantidad`.

   Aquella vez fue una frase dicha en voz alta. Hoy es una línea que el compilador hace
   cumplir.
   ============================================================ */
export type LineaCarrito = Producto & { cantidad: number };

/* De dónde salió el catálogo que se está mostrando. Es la misma decisión de la Clase 11
   (un texto y no un `true/false`), ahora con los dos únicos valores escritos. */
export type Origen = "api" | "respaldo";

/* Lo que devuelve `obtenerProductos`: los productos y de dónde salieron. `fecha` es
   `string | null` porque cuando los datos vienen de la API no hay fecha que mostrar.
   La unión con `null` obliga a quien lo recibe a tener en cuenta ese caso. */
export interface Catalogo {
  productos: Producto[];
  origen: Origen;
  fecha: string | null;
}

/* La copia del catálogo guardada en el navegador. Siempre con fecha: un respaldo sin
   fecha serviría datos de hace meses con cara de datos frescos. */
export interface Respaldo {
  fecha: string;
  productos: Producto[];
}

/* Las cuentas del carrito. Escribirlas como tipo evita el error de la Clase 11 que
   quedó en la lámina: calcular lo mismo en dos sitios. Hay un objeto con las cinco
   cuentas y todo el mundo lee de ahí. */
export interface ResumenCarrito {
  unidades: number;
  subtotal: number;
  igv: number;
  envio: number;
  total: number;
}

/* El resumen del catálogo completo, el de `resumenTienda`. */
export interface ResumenTienda {
  productos: number;
  disponibles: number;
  agotados: number;
  valorCatalogo: number;
  valorInventario: number;
  masCaro: string;
}

/* Cuántos productos hay de cada categoría.
   `Record<Categoria, number>` es "un objeto con una clave por cada categoría y un
   número en cada una". `Partial<…>` lo envuelve y deja todas esas claves OPCIONALES,
   que es la verdad: si no llegó ninguna tablet, esa clave no existe. Por eso quien lo
   lee tiene que poner su `?? 0`. */
export type CuentaPorCategoria = Partial<Record<Categoria, number>>;

/* ============================================================
   EL PEDIDO

   Los dos tipos del checkout. `Cliente` es lo que escribe la persona en el formulario:
   TODO texto, porque un formulario no tiene números, tiene campos de texto. Hasta el
   teléfono y la fecha llegan como cadena.

   `pago` es el único que no es `string` suelto: son los tres `value` que tienen los
   radios del HTML desde la Clase 1. Ahora eso está escrito en algún sitio en vez de
   vivir en la memoria de quien hizo el formulario.
   ============================================================ */
export type MetodoPago = "tarjeta" | "paypal" | "contraentrega";

export interface Cliente {
  nombre: string;
  email: string;
  direccion: string;
  ciudad: string;
  pais: string;
  telefono: string;
  fecha: string;
  notas: string;
  pago: MetodoPago;
}

/* El pedido: quién compra, qué compra y cuánto sale. El número tampoco se cambia una
   vez puesto, así que también va `readonly`. */
export interface Pedido {
  readonly numero: string;
  fecha: string;
  cliente: Cliente;
  lineas: LineaCarrito[];
  unidades: number;
  subtotal: number;
  igv: number;
  envio: number;
  total: number;
}
