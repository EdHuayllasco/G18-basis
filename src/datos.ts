/* ============================================================
   datos.ts — lo que TechCart decide por su cuenta sobre su catálogo.

   Punto de partida: el `datos.js` publicado al cerrar la Clase 11. Desde la Clase 10
   aquí no hay productos: los trae `api.ts` de un servidor. Lo que vive aquí es lo que
   sigue siendo una decisión NUESTRA y no de la API.

   Hoy el archivo gana tres cosas y ninguna cambia lo que hace:

     · `categorias` pasa a ser `readonly Categoria[]`, así que el compilador no deja
       meterle una categoría inventada ni empujarle una más en caliente;
     · `etiquetaCategoria` pasa a ser `Record<Categoria, string>`, y eso obliga a que
       estén las cuatro: si mañana se agrega una categoría a la unión y nadie le pone
       etiqueta, el error sale aquí;
     · `esCategoria` es nueva. Es una GUARDA DE TIPO, y existe porque lo que llega del
       DOM es texto suelto y hay que comprobarlo antes de tratarlo como categoría.
   ============================================================ */

import type { Categoria, CuentaPorCategoria, Producto } from "./tipos.js";

/* `readonly` delante del tipo del arreglo: se puede recorrer y mapear, no se puede
   modificar. Esta lista es una decisión de la tienda, no un dato que cambie al vuelo. */
export const categorias: readonly Categoria[] = [
  "laptops",
  "smartphones",
  "tablets",
  "mobile-accessories",
];

/* El nombre que se ve, por cada valor que se usa. `Record<Categoria, string>` se lee
   "un objeto con una clave por cada categoría, y un texto en cada una". Las cuatro son
   obligatorias: quitar una deja de compilar. */
export const etiquetaCategoria: Record<Categoria, string> = {
  laptops: "Laptops",
  smartphones: "Teléfonos",
  tablets: "Tablets",
  "mobile-accessories": "Accesorios",
};

/* ============================================================
   LA GUARDA DE TIPO (Clase 12)

   Fíjate en el retorno: no dice `boolean`, dice `valor is Categoria`. Eso es lo que
   convierte una función normal en una GUARDA. Devuelve `true` o `false` como cualquier
   otra, pero además le enseña al compilador a estrechar: dentro de un
   `if (esCategoria(x))`, `x` deja de ser `string` y pasa a ser `Categoria`.

   Hace falta porque el valor llega del DOM. `boton.dataset.categoria` es texto escrito
   en un atributo del HTML, y el navegador no sabe nada de nuestras cuatro categorías.
   Esto es una aduana, igual que el adaptador de la API: lo dudoso entra, lo confiable
   sale.

   El `includes` necesita un arreglo de textos para comparar, y `categorias` es un
   arreglo de categorías. `readonly string[]` es el tipo más ancho que acepta los dos.
   ============================================================ */
export const esCategoria = (valor: unknown): valor is Categoria =>
  typeof valor === "string" && (categorias as readonly string[]).includes(valor);

/* Cuántos productos hay de cada categoría. Mismo reduce de la Clase 11, con dos cosas
   escritas: el tipo del acumulador, que va entre los `<>` de `reduce` porque el `{}`
   inicial no dice de qué va a llenarse, y el retorno.

   El resultado es `Partial<Record<…>>`: las claves son opcionales porque una categoría
   sin productos no aparece. Por eso el `?? 0` sigue haciendo falta aquí y en `main.ts`. */
export const contarPorCategoria = (items: Producto[]): CuentaPorCategoria =>
  items.reduce<CuentaPorCategoria>(
    (cuenta, { categoria }) => ({ ...cuenta, [categoria]: (cuenta[categoria] ?? 0) + 1 }),
    {},
  );
