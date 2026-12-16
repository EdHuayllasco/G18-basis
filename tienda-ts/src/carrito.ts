/* ============================================================
   carrito.ts — las reglas del carrito, y el único archivo que sabe guardarlo.

   Punto de partida: el `carrito.js` publicado al cerrar la Clase 11, donde una línea
   dejó de ser un producto y pasó a ser un producto con una cantidad. Ese cambio ya está
   hecho y funcionando; hoy se escribe como tipo.

   Y aquí está LA ADUANA DEL NAVEGADOR, que es el sitio donde la Clase 11 casi pinta
   `$NaN`. Lo que cambia hoy no es el reduce: es que `JSON.parse` deja de entrar como
   `any` y entra como `unknown`, y el compilador no deja tocarlo hasta comprobar qué es.
   ============================================================ */

import { IGV, ENVIO_GRATIS_DESDE, costoDeEnvio } from "./tienda.js";
import { describirError } from "./formato.js";
import type { LineaCarrito, Producto, ResumenCarrito } from "./tipos.js";

export const CLAVE_CARRITO = "techcart_carrito";

/* ============================================================
   LA PIEZA DE LA QUE CUELGA TODO

   Mete `cuantas` unidades de un producto en una lista de líneas y devuelve una lista
   NUEVA. Lee la firma sola, sin el cuerpo: recibe líneas y un producto, devuelve
   líneas. Eso es documentación que no se puede desactualizar.
   ============================================================ */
const sumarLinea = (
  lineas: LineaCarrito[],
  producto: Producto,
  cuantas: number,
): LineaCarrito[] => {
  const existente = lineas.find(({ id }) => id === producto.id);

  if (!existente) {
    return [...lineas, { ...producto, cantidad: cuantas }];
  }

  return lineas.map((linea) =>
    linea.id === producto.id ? { ...linea, cantidad: linea.cantidad + cuantas } : linea,
  );
};

/* Agregar desde el catálogo: siempre una unidad. */
export const agregarAlCarrito = (carrito: LineaCarrito[], producto: Producto): LineaCarrito[] =>
  sumarLinea(carrito, producto, 1);

/* Subir o bajar la cantidad de UNA línea. Si llega a cero, la línea sale sola. */
export const cambiarCantidad = (
  carrito: LineaCarrito[],
  id: number,
  paso: number,
): LineaCarrito[] =>
  carrito
    .map((linea) => (linea.id === id ? { ...linea, cantidad: linea.cantidad + paso } : linea))
    .filter(({ cantidad }) => cantidad > 0);

/* Quitar una línea entera, por id. */
export const quitarDelCarrito = (carrito: LineaCarrito[], id: number): LineaCarrito[] =>
  carrito.filter((linea) => linea.id !== id);

/* Las cuentas del carrito: unidades, subtotal, IGV, envío y total.
   El retorno anotado es lo que impide el cuarto error de la lámina de la Clase 11,
   calcular lo mismo en dos sitios: hay un tipo con las cinco cuentas y una sola función
   que lo arma. */
export const resumenCarrito = (carrito: LineaCarrito[]): ResumenCarrito => {
  const unidades = carrito.reduce((suma, { cantidad }) => suma + cantidad, 0);
  const subtotal = carrito.reduce((suma, { precio, cantidad }) => suma + precio * cantidad, 0);
  const igv = subtotal * IGV;
  // Un carrito vacío no paga envío: sin pedido no hay despacho que cobrar.
  const envio = unidades === 0 ? 0 : costoDeEnvio(subtotal);
  return { unidades, subtotal, igv, envio, total: subtotal + igv + envio };
};

/* Cuánto falta para que el envío salga gratis. Nunca menos de cero. */
export const faltaParaEnvioGratis = (subtotal: number): number =>
  Math.max(ENVIO_GRATIS_DESDE - subtotal, 0);

/* ============================================================
   EL CARRITO GUARDADO EN EL NAVEGADOR

   localStorage guarda solo CADENAS, así que se convierte a texto al guardar y de vuelta
   a objetos al leer. Las tres funciones van envueltas en try/catch porque `setItem`
   lanza con el almacenamiento lleno y `JSON.parse` lanza con una copia a medias.

   `void` en el retorno dice "no devuelve nada útil": estas funciones existen para HACER
   algo, no para calcular algo.
   ============================================================ */

export const guardarCarrito = (carrito: LineaCarrito[]): void => {
  try {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
  } catch (error) {
    console.warn("No se pudo guardar el carrito:", describirError(error));
  }
};

/* ============================================================
   LA ADUANA DEL CARRITO GUARDADO

   Lo que hay en el navegador de quien viene usando la tienda lo escribió una versión
   ANTERIOR de este mismo archivo: líneas sueltas por clic, con el mismo id repetido y
   SIN `cantidad`. Por eso lo guardado no se usa directo: se agrupa al entrar, y cada
   línea aporta su cantidad o 1 si no la trae.

   `LineaGuardada` es el tipo de lo que PUEDE haber ahí: un producto cuya `cantidad` es
   opcional. El interrogante es lo que obliga a escribir el `?? 1` y lo que explica por
   qué la Clase 11 estuvo a un paso de mostrar `$NaN`.
   ============================================================ */
type LineaGuardada = Producto & { cantidad?: number };

const agruparLineas = (guardado: LineaGuardada[]): LineaCarrito[] =>
  guardado.reduce<LineaCarrito[]>(
    (lineas, linea) => sumarLinea(lineas, linea, linea.cantidad ?? 1),
    [],
  );

export const leerCarrito = (): LineaCarrito[] => {
  try {
    const crudo = localStorage.getItem(CLAVE_CARRITO);
    if (!crudo) return [];

    // `unknown` y no `any`: con `any` el compilador habría dejado pasar `.reduce`
    // directo, sin preguntar nada. Con `unknown` frena hasta comprobar qué llegó.
    const guardado: unknown = JSON.parse(crudo);

    // La comprobación que en la Clase 11 no existía. Si lo guardado no es siquiera una
    // lista, se empieza vacío en vez de reventar en la línea siguiente.
    if (!Array.isArray(guardado)) return [];

    return agruparLineas(guardado);
  } catch (error) {
    console.warn("El carrito guardado no se pudo leer, empiezo vacío:", describirError(error));
    return [];
  }
};

export const olvidarCarrito = (): void => {
  try {
    localStorage.removeItem(CLAVE_CARRITO);
  } catch (error) {
    console.warn("No se pudo borrar el carrito guardado:", describirError(error));
  }
};
