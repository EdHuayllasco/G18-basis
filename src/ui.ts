/* ============================================================
   ui.ts — cómo se VE una cosa.

   Punto de partida: el `ui.js` publicado al cerrar la Clase 11. Ninguna plantilla
   cambia. Lo que cambia es que cada función dice qué recibe, y eso convierte el error
   más tonto del proyecto en un subrayado rojo: escribir `valoracion` donde el producto
   tiene `precio`, o `titel` donde tiene `nombre`, deja de compilar.

   El aviso de siempre sigue en pie: aquí se arma HTML a partir de datos NUESTROS o de
   datos que ya pasaron por el adaptador. Todo lo que escriba una persona NO entra en una
   plantilla, porque `innerHTML` interpreta etiquetas. Para esos dos casos el archivo
   devuelve un ELEMENTO armado con `createElement` y `textContent`. Y ahora el tipo de
   retorno lo dice en voz alta: las que arman HTML devuelven `string`, las dos del final
   devuelven un elemento del DOM.
   ============================================================ */

import formatearPrecio from "./formato.js";
import type { Filtro, LineaCarrito, Pedido, Producto } from "./tipos.js";

/* Las clases que comparten TODAS las tarjetas. */
const CLASES_TARJETA =
  "tarjeta group flex flex-col text-center " +
  "transition-[transform,box-shadow] duration-200 " +
  "hover:-translate-y-1 hover:shadow-lg dark:hover:ring-1 dark:hover:ring-marca " +
  "animate-aparecer motion-reduce:transition-none motion-reduce:animate-none";

/* Lo que la tarjeta destacada tiene de más. */
const CLASES_DESTACADA =
  "justify-center bg-resalte border-marca border-2 md:col-span-2 md:row-span-2 " +
  "before:content-['Destacado'] before:inline-block before:self-center " +
  "before:text-marca before:text-xs before:font-bold before:uppercase before:tracking-wider " +
  "before:border before:border-marca before:rounded-full before:px-2.5 before:py-0.5 before:mb-2 " +
  "before:animate-latido motion-reduce:before:animate-none";

/* La tarjeta de un producto. Recibe el producto DESESTRUCTURADO en el propio paréntesis
   (Clase 8), y el `: Producto` de después de las llaves es lo que le dice al compilador
   qué se está desarmando. Escribir ahí un nombre de campo que no existe deja de
   compilar, con el nombre del campo en el mensaje. */
export const tarjetaProducto = ({
  id,
  nombre,
  marca,
  precio,
  stock,
  destacado,
  imagen,
  alt,
}: Producto): string => `
  <article class="${CLASES_TARJETA} ${destacado ? CLASES_DESTACADA : ""}" data-id="${id}">
    <figure class="mb-3">
      ${imagen
        ? `<img class="${destacado ? "w-full max-w-75 " : ""}aspect-square object-contain dark:brightness-90"
                src="${imagen}" alt="${alt}" width="200" />`
        : `<div class="w-full aspect-square grid place-items-center text-5xl bg-fondo rounded-lg"
                aria-hidden="true">📦</div>`}
      <figcaption class="text-xs font-semibold text-texto-suave uppercase tracking-wide">${marca}</figcaption>
    </figure>
    <h3 class="text-lg leading-tight my-1 group-hover:text-marca">${nombre}</h3>
    <p class="mb-3"><strong class="text-exito">${formatearPrecio(precio)}</strong></p>
    <button class="boton self-center ${destacado ? "mt-4" : "mt-auto"}" type="button"
            data-accion="agregar" data-id="${id}"
            aria-label="Agregar ${nombre} al carrito" ${stock === 0 ? "disabled" : ""}>
      ${stock > 0 ? "Agregar al carrito" : "Agotado"}
    </button>
  </article>
`;

/* ============================================================
   EL FILTRO POR CATEGORÍA
   ============================================================ */

/* Un botón del filtro. El primer parámetro es un `Filtro` y no un `string`: por ahí solo
   pueden pasar las cuatro categorías o "todas", y eso impide dibujar un botón que
   después ningún filtro va a reconocer.

   `aria-pressed` es lo que convierte la negrita en información, y sale del MISMO dato
   que el color, así que no pueden contradecirse. */
export const botonCategoria = (
  valor: Filtro,
  etiqueta: string,
  cuantos: number,
  activa: boolean,
): string => `
  <button class="boton text-sm ${activa ? "" : "bg-tarjeta text-texto border border-borde"}"
          type="button" data-categoria="${valor}" aria-pressed="${activa}">
    ${etiqueta} <span class="opacity-70">${cuantos}</span>
  </button>
`;

/* ============================================================
   EL CARRITO
   ============================================================ */

/* Una fila del carrito. Recibe la línea entera: el producto MÁS su cantidad. El tipo
   `LineaCarrito` es lo que garantiza que `cantidad` esté: la multiplicación de abajo no
   puede dar `NaN` porque el compilador no deja llamar a esta función con algo que no la
   traiga. */
export const filaCarrito = ({ id, nombre, precio, cantidad }: LineaCarrito): string => `
  <li class="flex flex-wrap items-center justify-between gap-2 border-b border-borde py-2">
    <span>${nombre}</span>
    <span class="flex items-center gap-2">
      <button class="boton text-sm px-3 py-1" type="button"
              data-accion="menos" data-id="${id}"
              aria-label="Quitar una unidad de ${nombre}"><span aria-hidden="true">−</span></button>
      <strong class="min-w-8 text-center">${cantidad}</strong>
      <button class="boton text-sm px-3 py-1" type="button"
              data-accion="mas" data-id="${id}"
              aria-label="Agregar una unidad de ${nombre}"><span aria-hidden="true">+</span></button>
      <strong class="text-exito min-w-24 text-right">${formatearPrecio(precio * cantidad)}</strong>
      <button class="boton text-sm" type="button"
              data-accion="quitar" data-id="${id}"
              aria-label="Quitar ${nombre} del carrito">Quitar</button>
    </span>
  </li>
`;

/* ============================================================
   LO QUE SE VE MIENTRAS LOS DATOS NO ESTÁN
   ============================================================ */

/* El esqueleto de una tarjeta. No recibe nada y devuelve texto: la firma entera cabe en
   `(): string`. */
export const esqueletoTarjeta = (): string => `
  <article class="tarjeta flex flex-col animate-pulse motion-reduce:animate-none" aria-hidden="true">
    <div class="w-full aspect-square bg-fondo-suave rounded-lg mb-3"></div>
    <div class="h-3 w-1/2 self-center bg-fondo-suave rounded-full mb-2"></div>
    <div class="h-4 w-3/4 self-center bg-fondo-suave rounded-full mb-2"></div>
    <div class="h-3 w-1/3 self-center bg-fondo-suave rounded-full mb-4"></div>
    <div class="h-9 w-2/3 self-center bg-fondo-suave rounded-full mt-auto"></div>
  </article>
`;

/* La línea de aviso del catálogo. El texto lo escribimos SIEMPRE nosotros. */
export const avisoCatalogo = (texto: string): string => `
  <p class="text-sm text-texto-suave my-3">${texto}</p>
`;

/* Algo falló y no hay copia guardada: el mensaje y el botón de reintentar. */
export const avisoError = (mensaje: string): string => `
  <p class="font-semibold text-error mb-3">${mensaje}</p>
  <button class="boton" type="button" data-accion="reintentar">Reintentar</button>
`;

/* ============================================================
   LAS DOS QUE DEVUELVEN UN ELEMENTO, NO TEXTO

   Estas dos muestran texto que escribió una persona: lo que tecleó en el buscador y los
   datos que puso en el formulario. Ese texto no puede entrar en una plantilla, porque
   `innerHTML` interpreta lo que recibe.

   Y mira los tipos de retorno, porque son la mejor demostración del día de para qué
   sirve el DOM tipado: no dicen `Element`, dicen `HTMLParagraphElement` y
   `HTMLDivElement`. `createElement("p")` ya devuelve el tipo exacto sin que nadie lo
   anote, porque el nombre de la etiqueta es un literal y TypeScript lo lee.
   ============================================================ */

/* Los filtros no dejaron ningún producto. Dos mensajes distintos para dos situaciones
   distintas: no hay nada en esta categoría, o no hay nada con lo que se escribió. */
export const mensajeSinResultados = (termino: string): HTMLParagraphElement => {
  const caja = document.createElement("p");
  caja.className = "col-span-full text-center text-texto-suave py-10";
  caja.textContent =
    termino.trim() === ""
      ? "No hay productos en esta categoría."
      : `No encontramos nada para “${termino.trim()}”. Prueba con otra palabra o quita el filtro de categoría.`;
  return caja;
};

/* El comprobante del pedido. Recibe el pedido ya armado y devuelve la caja entera.
   El nombre, la dirección y el correo los escribió la persona, así que todo va por
   `textContent`.

   La desestructuración del parámetro saca seis de los diez campos de `Pedido`, y eso es
   legal: un tipo dice lo que TIENE que haber, no obliga a usarlo todo. */
export const resumenPedido = ({
  numero,
  fecha,
  cliente,
  lineas,
  unidades,
  total,
}: Pedido): HTMLDivElement => {
  const caja = document.createElement("div");
  caja.className = "border-2 border-exito rounded-tarjeta p-4";

  const titulo = document.createElement("p");
  titulo.className = "font-semibold text-exito";
  titulo.textContent = `Pedido ${numero} confirmado. Gracias, ${cliente.nombre}.`;
  caja.append(titulo);

  const detalle = document.createElement("ul");
  detalle.className = "list-none p-0 m-0 mt-3 text-sm";
  lineas.forEach(({ nombre, precio, cantidad }) => {
    const fila = document.createElement("li");
    fila.className = "flex justify-between gap-4 border-b border-borde py-1";
    const que = document.createElement("span");
    que.textContent = `${cantidad} × ${nombre}`;
    const cuanto = document.createElement("span");
    cuanto.textContent = formatearPrecio(precio * cantidad);
    fila.append(que, cuanto); // append acepta varios nodos de una vez; appendChild, uno
    detalle.append(fila);
  });
  caja.append(detalle);

  const cuentas = document.createElement("p");
  cuentas.className = "font-semibold mt-3";
  cuentas.textContent = `${unidades} unidad(es) · Total ${formatearPrecio(total)}`;
  caja.append(cuentas);

  const envio = document.createElement("p");
  envio.className = "text-sm text-texto-suave mt-1";
  envio.textContent =
    `Confirmado el ${fecha}, con envío a ${cliente.direccion}, ${cliente.ciudad}. ` +
    `Te escribimos a ${cliente.email}.`;
  caja.append(envio);

  return caja;
};
