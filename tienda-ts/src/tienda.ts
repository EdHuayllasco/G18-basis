/* ============================================================
   tienda.ts — las reglas de la tienda: impuestos, envío, búsqueda, descuentos y el
   resumen del catálogo. Todo lo que es una CUENTA o una DECISIÓN sobre una lista.

   Punto de partida: el `tienda.js` publicado al cerrar la Clase 11. Ningún cuerpo
   cambia. Lo que cambia es que cada función dice qué recibe y qué devuelve, y eso
   convierte las firmas en documentación que no se puede desactualizar.

   Aquí viven, aplicados a la tienda, casi todos los temas del día: parámetros tipados,
   retornos, un parámetro opcional, un parámetro con valor por defecto, un parámetro
   rest y una unión de literales.
   ============================================================ */

import { etiquetaCategoria } from "./datos.js";
import type { Filtro, Producto, ResumenTienda, Zona } from "./tipos.js";

export const IGV = 0.18;
export const ENVIO_GRATIS_DESDE = 50;

/* El valor que significa "no hay filtro puesto". Declarado con `const`, su tipo no es
   `string`: es el literal `"todas"`. Por eso encaja dentro de `Filtro` sin anotar nada. */
export const TODAS = "todas";

/* El precio con IGV. */
export const precioConIgv = (precio: number): number => precio * (1 + IGV);

/* ============================================================
   UN PARÁMETRO OPCIONAL, DE VERDAD

   El interrogante de `zona?: Zona` dice que el argumento puede no llegar. Y al decirlo,
   el tipo de `zona` dentro de la función pasa a ser `Zona | undefined`, así que el
   `default` del switch deja de ser un adorno: es el caso que cubre ese `undefined`.

   El switch de la Clase 7 se queda tal cual. Para comparar una variable contra varios
   valores fijos sigue siendo lo más claro que hay, y ahora además la unión `Zona`
   garantiza que no falte ningún caso escrito con otra ortografía.
   ============================================================ */
export function tarifaPorZona(zona?: Zona): number {
  switch (zona) {
    case "Lima":
      return 0;
    case "Resto del Perú":
      return 9.9;
    case "Internacional":
      return 29.9;
    default:
      return 9.9;
  }
}

/* El filtro por categoría. `Filtro` acepta una categoría o `"todas"`, así que la
   comparación de la primera línea es legítima y la del `filter`, también. */
export const filtrarPorCategoria = (items: Producto[], categoria: Filtro): Producto[] =>
  categoria === TODAS ? items : items.filter((producto) => producto.categoria === categoria);

/* El texto, dejado comparable: sin tildes y en minúsculas. */
export const normalizar = (texto: string): string =>
  texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase();

/* El buscador. Busca en el nombre, la marca y la etiqueta de la categoría, y compara
   normalizado de los dos lados.

   Una línea se acortó hoy y vale la pena mirarla. En la Clase 11 decía
   `etiquetaCategoria[categoria] ?? categoria`, con ese `??` puesto por si la etiqueta
   faltaba. Desde que `categoria` es una `Categoria` y `etiquetaCategoria` es un
   `Record<Categoria, string>`, faltar es imposible: están las cuatro o el archivo de
   datos no compila. El compilador no obliga a quitar el `??` (con él puesto compila
   igual), pero el tipo ya demuestra que esa rama no se puede alcanzar, y el código que
   no puede ejecutarse nunca es código que confunde a quien lo lee. Por eso se fue. */
export const buscar = (items: Producto[], texto: string): Producto[] => {
  const buscado = normalizar(texto.trim());
  if (buscado === "") return items;

  return items.filter(({ nombre, marca, categoria }) =>
    normalizar(`${nombre} ${marca} ${etiquetaCategoria[categoria]}`).includes(buscado),
  );
};

/* El más caro: un reduce cuyo acumulador no es un número, es un producto. */
export const masCaroDe = (items: Producto[]): Producto =>
  items.reduce((mayor, p) => (p.precio > mayor.precio ? p : mayor), items[0]);

/* Agregar un producto SIN tocar el arreglo original. */
export const agregarProducto = (items: Producto[], nuevo: Producto): Producto[] => [...items, nuevo];

/* Actualizar un objeto sin tocar el original. Devuelve un `Producto` nuevo: el `id` es
   `readonly`, y copiarlo con spread está permitido porque se crea un objeto, no se
   asigna a uno existente. */
export const actualizarPrecio = (producto: Producto, precio: number): Producto => ({
  ...producto,
  precio,
});

/* Parámetro rest, tipado: los tres puntos en la declaración y el tipo del arreglo que
   junta los argumentos sueltos. */
export const sumar = (...precios: number[]): number => precios.reduce((suma, n) => suma + n, 0);

/* Parámetro con valor por defecto. No lleva interrogante y no hace falta anotarlo: del
   `= 10` TypeScript deduce que es un número y que el argumento se puede omitir. */
export const conDescuento = (precio: number, porcentaje = 10): number =>
  precio - precio * (porcentaje / 100);

/* El envío: gratis desde $50; si no llega, paga la tarifa de su zona. Un valor por
   defecto tipado como `Zona`, que es lo que hace que escribir "Lmia" no compile. */
export const costoDeEnvio = (total: number, zona: Zona = "Resto del Perú"): number =>
  total >= ENVIO_GRATIS_DESDE ? 0 : tarifaPorZona(zona);

/* El resumen del catálogo, con propiedades abreviadas. El retorno anotado es el que
   obliga a que estén los seis campos: quitar uno deja de compilar aquí mismo. */
export const resumenTienda = (items: Producto[]): ResumenTienda => {
  const disponibles = items.filter(({ stock }) => stock > 0);
  const agotados = items.length - disponibles.length;
  const valorCatalogo = sumar(...items.map(({ precio }) => precio));
  const valorInventario = items.reduce((suma, { precio, stock }) => suma + precio * stock, 0);
  const { nombre: masCaro } = masCaroDe(items);
  return {
    productos: items.length,
    disponibles: disponibles.length,
    agotados,
    valorCatalogo,
    valorInventario,
    masCaro,
  };
};
