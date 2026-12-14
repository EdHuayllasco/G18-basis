/* ============================================================
   formato.ts — cómo se MUESTRA un valor. Nada más.

   Punto de partida: el `formato.js` publicado al cerrar la Clase 11. El cuerpo de las
   dos funciones no cambia ni una coma; lo que cambia es que ahora dicen qué reciben y
   qué devuelven.

   El archivo sigue estrenando desde la Clase 8 las dos formas de exportar: `export
   default` para la pieza principal y `export` con nombre para las que acompañan.

   HOY GANA UNA PIEZA: `describirError`. Desde que el proyecto compila en modo estricto,
   lo que entra a un `catch` ya no es "un error", es `unknown`: cualquiera puede lanzar
   cualquier cosa. Convertir ese valor en un texto que se pueda leer es dar formato a un
   valor, y dar formato a un valor es el trabajo de este archivo.
   ============================================================ */

export const MONEDA = "$";

/* La función de la Clase 7, con template literal desde la Clase 8, y desde hoy con sus
   dos anotaciones. El parámetro se anota porque TypeScript no tiene forma de adivinar
   qué le van a pasar; el retorno es opcional y se pone igual, porque documenta y porque
   si algún día se rompe la función el aviso sale aquí y no en los cinco sitios que la
   llaman. */
const formatearPrecio = (precio: number): string => `${MONEDA}${precio.toFixed(2)}`;

/* Una fecha guardada (texto ISO) convertida a algo que se lee en voz alta. */
export const formatearFecha = (iso: string): string =>
  new Date(iso).toLocaleString("es-PE", { dateStyle: "long", timeStyle: "short" });

/* ============================================================
   CÓMO SE MUESTRA UN ERROR (Clase 12)

   Un `catch` recibe `unknown` y no `Error`, y no es una manía del compilador: en
   JavaScript se puede lanzar cualquier cosa, incluido un texto o un número. Así que
   antes de leer `.name` o `.message` hay que comprobar que de verdad sea un `Error`.

   `instanceof` es la tercera forma de estrechar un tipo, junto con `typeof` y
   `Array.isArray`. Dentro del `?` del ternario, `error` ya es un `Error` y el editor
   abre sus propiedades.

   El `String(error)` del otro lado cubre lo raro: si alguien lanzó un texto, se muestra
   ese texto en vez de dejar la consola muda.
   ============================================================ */
export const describirError = (error: unknown): string =>
  error instanceof Error ? `${error.name} · ${error.message}` : String(error);

export default formatearPrecio;
