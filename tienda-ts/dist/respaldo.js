/* ============================================================
   respaldo.ts — la copia del catálogo que vive en el navegador.

   Punto de partida: el `respaldo.js` publicado al cerrar la Clase 11, donde nació. Lo
   que hace no cambia: cada vez que la carga sale bien, lo que llegó se guarda tal cual,
   ya traducido por el adaptador, y con FECHA. El día que la red falle, eso es lo que la
   tienda sirve.

   Lo que cambia hoy es la lectura. `leerRespaldo` devolvía `{ fecha, productos }` o
   `null`, y quien la llamaba lo sabía porque estaba escrito en un comentario. Hoy está
   escrito en la firma: `Respaldo | null`. Esa barra es lo que obliga a `api.ts` a
   preguntar antes de usarlo.

   Y las tres comprobaciones del medio dejan de ser prolijidad para volverse obligación:
   con `unknown`, el compilador no deja leer `.fecha` de algo que todavía no demostró ser
   un objeto.
   ============================================================ */
import { describirError } from "./formato.js";
/* Clave propia, distinta de la del carrito: el carrito es de la persona y el catálogo
   es de la tienda. Juntarlas haría que vaciar una borrara la otra. */
export const CLAVE_RESPALDO = "techcart_catalogo";
/* Guardar la instantánea. Se llama solo cuando la carga salió bien, así que lo que entra
   aquí ya pasó por el adaptador y tiene la forma que la tienda espera. */
export const guardarRespaldo = (productos) => {
    try {
        const copia = { fecha: new Date().toISOString(), productos };
        localStorage.setItem(CLAVE_RESPALDO, JSON.stringify(copia));
    }
    catch (error) {
        console.warn("No se pudo guardar la copia del catálogo:", describirError(error));
    }
};
/* ============================================================
   LEER LA INSTANTÁNEA, PASO A PASO

   Esta función es el ejemplo más claro del día de estrechamiento de tipos. Mira cómo va
   cambiando lo que el compilador sabe de `copia`:

     al salir de JSON.parse   `unknown`. No se puede tocar nada.
     tras el typeof y el !==  `object`. Ya es un objeto, pero sin campos conocidos.
     tras el `in`             se sabe que existe la propiedad, con valor `unknown`.
     tras el typeof string    `string`. Recién aquí se puede devolver como fecha.

   Ninguno de esos cuatro pasos es una ceremonia nueva: son los mismos `if` que se
   escribirían igual en JavaScript. La diferencia es que aquí el compilador los lee y
   lleva la cuenta.

   Devolver `null` en vez de un objeto a medias es lo que permite que `api.ts` decida
   con un solo `if`.
   ============================================================ */
export const leerRespaldo = () => {
    try {
        const crudo = localStorage.getItem(CLAVE_RESPALDO);
        if (!crudo)
            return null;
        const copia = JSON.parse(crudo);
        if (typeof copia !== "object" || copia === null)
            return null;
        if (!("fecha" in copia) || typeof copia.fecha !== "string")
            return null;
        if (!("productos" in copia) || !Array.isArray(copia.productos))
            return null;
        if (copia.productos.length === 0)
            return null;
        return { fecha: copia.fecha, productos: copia.productos };
    }
    catch (error) {
        console.warn("La copia guardada del catálogo no se pudo leer:", describirError(error));
        return null;
    }
};
//# sourceMappingURL=respaldo.js.map