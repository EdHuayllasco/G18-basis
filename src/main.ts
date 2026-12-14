/* ============================================================
   main.ts — el archivo de ENTRADA de TechCart (estado FINAL de la Clase 12).

   Punto de partida: el estado publicado al cerrar la Clase 11, que se dictó completa.
   Allá la tienda ya pedía sus treinta y ocho productos a un servidor, los esperaba
   mostrando esqueletos, servía una copia guardada cuando la red fallaba, filtraba por
   categoría, buscaba, agrupaba el carrito por cantidades y convertía ese carrito en un
   pedido. Todo eso funciona y hoy NO se rehace: se tipa.

   El proyecto queda en NUEVE archivos: los ocho de la Clase 11, todos con extensión
   `.ts`, más `tipos.ts`, que es el único que no hace nada y el único que sostiene a
   todos los demás.

   Y hay una diferencia nueva que conviene tener presente al abrir la carpeta: este
   archivo NO es el que carga el navegador. Lo que corre es `dist/main.js`, que lo
   escribe el compilador. El navegador sigue ejecutando JavaScript; lo que cambió es
   quién lo escribe.

   Las tres aduanas del proyecto, por si se buscan después:
     · la API, en `api.ts`;
     · el almacenamiento del navegador, en `carrito.ts` y `respaldo.ts`;
     · el DOM, aquí: `pedirElemento` arriba, y los `instanceof` de los eventos abajo.
   ============================================================ */

import { categorias, contarPorCategoria, esCategoria, etiquetaCategoria } from "./datos.js";
import formatearPrecio, { formatearFecha, describirError } from "./formato.js";
import { ENVIO_GRATIS_DESDE, TODAS, filtrarPorCategoria, buscar } from "./tienda.js";
import {
  agregarAlCarrito,
  cambiarCantidad,
  quitarDelCarrito,
  resumenCarrito,
  faltaParaEnvioGratis,
  guardarCarrito,
  leerCarrito,
  olvidarCarrito,
} from "./carrito.js";
import {
  tarjetaProducto,
  filaCarrito,
  esqueletoTarjeta,
  avisoCatalogo,
  avisoError,
  botonCategoria,
  mensajeSinResultados,
  resumenPedido,
} from "./ui.js";
import { obtenerProductos } from "./api.js";
import type { Cliente, Filtro, LineaCarrito, MetodoPago, Pedido, Producto } from "./tipos.js";

/* ============================================================
   1. LA ADUANA DEL DOM

   `document.querySelector` devuelve `Element | null`: el elemento O nada, porque puede
   no encontrarlo. Esa barra es la que obliga a decidir qué pasa cuando no está, y la
   decisión se puede tomar de tres maneras:

     1) con un `!` detrás, que le promete al compilador que existe. No comprueba nada: si
        uno se equivoca, la página revienta igual que antes, pero ahora con el compilador
        diciendo que todo estaba bien;
     2) con un `if` por elemento, que es honesto y son trece `if` casi iguales;
     3) con una función que lo comprueba UNA vez y se usa trece.

   Elegimos la tres, y de paso resuelve un segundo problema que ni sabíamos que
   teníamos: `querySelector` devuelve un `Element` genérico, y un `Element` cualquiera no
   tiene `.value` ni `.disabled` ni `.style`. Los tienen los inputs, los botones y los
   elementos HTML.

   El `<T extends Element>` es un GENÉRICO escrito por nosotros, y tiene tres partes:
   `<T>` declara "esta función trabaja con algún tipo, que voy a llamar T";
   `extends Element` le pone un límite, para que nadie escriba `pedirElemento<number>`;
   y el `: T` del retorno devuelve exactamente lo que le pidieron. Sin el genérico
   siempre devolvería un `Element` pelado y perderíamos todo lo de cada etiqueta.

   El `throw` del medio no es pesimismo: si falta un elemento en el HTML, es mejor que la
   tienda lo diga con el selector en el mensaje que pintar media pantalla en silencio.
   ============================================================ */
const pedirElemento = <T extends Element>(selector: string): T => {
  const elemento = document.querySelector<T>(selector);
  if (!elemento) throw new Error(`No encontré "${selector}" en el HTML.`);
  return elemento;
};

const grillaCatalogo = pedirElemento<HTMLDivElement>("#catalogo-grid");
const estadoCatalogo = pedirElemento<HTMLDivElement>("#estado-catalogo");
const avisoRespaldo = pedirElemento<HTMLParagraphElement>("#aviso-respaldo");
const filtrosCategoria = pedirElemento<HTMLDivElement>("#filtros-categoria");
const campoBuscar = pedirElemento<HTMLInputElement>("#buscador");
const resumenCabecera = pedirElemento<HTMLParagraphElement>("#resumen-carrito");
const listaCarrito = pedirElemento<HTMLUListElement>("#lista-carrito");
const totalCarrito = pedirElemento<HTMLParagraphElement>("#total-carrito");
const barraEnvio = pedirElemento<HTMLDivElement>("#barra-envio");
const mensajeEnvio = pedirElemento<HTMLParagraphElement>("#mensaje-envio");
const botonVaciar = pedirElemento<HTMLButtonElement>("#vaciar");
const formularioCompra = pedirElemento<HTMLFormElement>("#form-compra");
const estadoPedido = pedirElemento<HTMLDivElement>("#estado-pedido");

/* ============================================================
   2. LOS DATOS DEL CATÁLOGO, Y LO QUE SE CALCULA CON ELLOS

   Tres datos y una función que los combina. Es la idea de la Clase 11 y no cambia: lo
   que se ve no se guarda, se CALCULA, y por eso no puede quedar desactualizado.

   Lo que agrega hoy la anotación de `categoriaActiva` es que `Filtro` solo acepta una de
   las cuatro categorías o "todas". Un filtro con un valor que no existe deja de ser algo
   que se descubre mirando una grilla vacía.
   ============================================================ */
let catalogo: Producto[] = [];
let categoriaActiva: Filtro = TODAS;
let termino = "";

const productosVisibles = (): Producto[] =>
  buscar(filtrarPorCategoria(catalogo, categoriaActiva), termino);

/* ============================================================
   3. PINTAR EL CATÁLOGO
   ============================================================ */

/* La línea de estado cuando los productos ya están. */
const mostrarRecuento = (visibles: number): void => {
  const cuenta = contarPorCategoria(catalogo);
  const detalle = categorias
    .map((categoria) => `${etiquetaCategoria[categoria]} ${cuenta[categoria] ?? 0}`)
    .join(" · ");

  estadoCatalogo.innerHTML = avisoCatalogo(
    visibles === catalogo.length
      ? `${catalogo.length} productos · ${detalle}`
      : `${visibles} de ${catalogo.length} productos`,
  );
};

const pintarCatalogo = (): void => {
  const visibles = productosVisibles();
  grillaCatalogo.innerHTML = "";

  if (visibles.length === 0) {
    // Un elemento, no una plantilla: adentro va lo que tecleó la persona.
    grillaCatalogo.append(mensajeSinResultados(termino));
  } else {
    grillaCatalogo.insertAdjacentHTML("beforeend", visibles.map(tarjetaProducto).join(""));
  }

  grillaCatalogo.setAttribute("aria-label", `Catálogo con ${visibles.length} productos`);
  mostrarRecuento(visibles.length);
};

/* Los botones del filtro salen de `categorias`, que es el mismo dato con el que `api.ts`
   arma las direcciones. "Todas" va primero y es el único que no sale de la lista. */
const pintarFiltros = (): void => {
  const cuenta = contarPorCategoria(catalogo);

  const botones = [
    botonCategoria(TODAS, "Todas", catalogo.length, categoriaActiva === TODAS),
    ...categorias.map((categoria) =>
      botonCategoria(
        categoria,
        etiquetaCategoria[categoria],
        cuenta[categoria] ?? 0,
        categoria === categoriaActiva,
      ),
    ),
  ];

  filtrosCategoria.innerHTML = botones.join("");
};

/* ============================================================
   4. LOS ESTADOS DE LA CARGA
   ============================================================ */

/* CARGANDO. */
const mostrarCargando = (): void => {
  avisoRespaldo.hidden = true;
  grillaCatalogo.innerHTML = esqueletoTarjeta().repeat(8);
  estadoCatalogo.innerHTML = avisoCatalogo("Cargando productos…");
};

/* DE DÓNDE SALIÓ LO QUE SE VE. Una línea cubre los dos casos.

   Fíjate en los dos parámetros: `origen` es `Origen`, así que la comparación de la
   primera línea no puede escribirse mal; y `fecha` es `string | null`, que es la verdad
   (cuando los datos vienen de la API no hay fecha). Ese `null` es justamente lo que
   obliga al `if`: dentro del `if (esRespaldo && fecha)` el tipo ya es `string` y
   `formatearFecha` lo acepta. */
const mostrarOrigen = (origen: string, fecha: string | null): void => {
  const esRespaldo = origen === "respaldo";
  avisoRespaldo.hidden = !esRespaldo;

  if (esRespaldo && fecha) {
    avisoRespaldo.textContent =
      `No pudimos conectarnos con la tienda. Estás viendo el catálogo guardado ` +
      `el ${formatearFecha(fecha)}, así que los precios y el stock pueden haber cambiado.`;
  }
};

/* VACÍO. El servidor contestó bien y adentro no vino nada. */
const mostrarVacio = (): void => {
  grillaCatalogo.innerHTML = "";
  filtrosCategoria.innerHTML = "";
  estadoCatalogo.innerHTML = avisoCatalogo("No hay productos para mostrar.");
};

/* ERROR. Se llega aquí solo cuando la red falló Y no había copia guardada.

   El parámetro es `unknown` y no `Error`, porque eso es lo que entrega un `catch`: en
   JavaScript se puede lanzar cualquier cosa. El `instanceof` de la primera línea es el
   que estrecha; a partir de ahí `error.name` y `error.message` están disponibles. */
const mensajeDeError = (error: unknown): string => {
  if (!(error instanceof Error)) {
    return "Algo falló al cargar el catálogo. Vuelve a intentarlo en un momento.";
  }
  if (error.name === "TypeError") {
    return "No pudimos conectarnos con la tienda y todavía no tenemos un catálogo guardado. Revisa tu conexión y vuelve a intentarlo.";
  }
  if (error.name === "TimeoutError") {
    return "El servidor tardó demasiado en responder. Vuelve a intentarlo en un momento.";
  }
  return error.message;
};

const mostrarError = (error: unknown): void => {
  grillaCatalogo.innerHTML = "";
  filtrosCategoria.innerHTML = "";
  estadoCatalogo.innerHTML = avisoError(mensajeDeError(error));
};

/* ============================================================
   5. LA CARGA
   ============================================================ */
const cargarCatalogo = async (): Promise<void> => {
  mostrarCargando();

  try {
    const { productos, origen, fecha } = await obtenerProductos();
    catalogo = productos;

    if (catalogo.length === 0) {
      mostrarVacio();
      return;
    }

    mostrarOrigen(origen, fecha);
    pintarFiltros();
    pintarCatalogo();
  } catch (error) {
    console.warn("No se pudo cargar el catálogo:", describirError(error));
    mostrarError(error);
  } finally {
    console.log("La carga terminó, bien o mal. Esta línea corre siempre.");
  }
};

/* ============================================================
   6. EL CARRITO: UN DATO Y UNA FUNCIÓN QUE PINTA
   ============================================================ */
let carrito: LineaCarrito[] = leerCarrito();

const pintarCarrito = (): void => {
  const { unidades, subtotal, igv, envio, total } = resumenCarrito(carrito);

  resumenCabecera.textContent =
    unidades === 0 ? "Carrito vacío" : `${unidades} unidad(es) · ${formatearPrecio(total)}`;

  listaCarrito.innerHTML = carrito.map(filaCarrito).join("");

  totalCarrito.textContent =
    unidades === 0
      ? "Todavía no agregaste nada."
      : `Subtotal ${formatearPrecio(subtotal)} · IGV ${formatearPrecio(igv)} · ` +
        `Envío ${formatearPrecio(envio)} · Total ${formatearPrecio(total)}`;

  botonVaciar.classList.toggle("hidden", unidades === 0);

  // El único sitio donde JavaScript toca `style`: un ancho calculado. Y ahora `.style`
  // existe porque el elemento se pidió como `HTMLDivElement` y no como `Element`.
  const avance = Math.min((subtotal / ENVIO_GRATIS_DESDE) * 100, 100);
  barraEnvio.style.width = `${avance}%`;

  const falta = faltaParaEnvioGratis(subtotal);
  mensajeEnvio.textContent =
    falta === 0
      ? "Tu pedido ya tiene envío gratis."
      : `Te faltan ${formatearPrecio(falta)} para el envío gratis.`;
};

/* ============================================================
   7. LOS EVENTOS

   Los seis de la Clase 11, con la misma forma: averiguar qué pasó, cambiar un dato,
   mandar a pintar. Lo que agrega hoy TypeScript es la primera línea de cada uno.

   `evento.target` es `EventTarget | null`: puede ser cualquier cosa que reciba eventos,
   incluida la propia ventana. `closest` solo existe en los elementos, así que antes de
   usarlo hay que comprobar que de verdad sea uno. Eso es `instanceof`, la tercera forma
   de estrechar, y es la misma que se usa para leer el `.value` de un input desde un
   evento.

   Y `closest<HTMLButtonElement>(…)` es otra vez un genérico que se USA: se le dice qué
   se espera encontrar, y a cambio `dataset` queda disponible, porque `dataset` lo tienen
   los elementos HTML y no los `Element` a secas.
   ============================================================ */

/* Agregar al carrito. */
grillaCatalogo.addEventListener("click", (evento) => {
  if (!(evento.target instanceof Element)) return;

  const boton = evento.target.closest<HTMLButtonElement>("button[data-accion='agregar']");
  if (!boton) return; // el clic cayó en otro lado: no hay nada que hacer

  // dataset lee los atributos data-*, y SIEMPRE devuelve cadena: data-id="4" da "4".
  // Por eso el Number(): sin él, "4" === 4 es falso y el find no encontraría nada. Hoy
  // además el compilador lo dice solo, porque `dataset.id` es `string | undefined`.
  const id = Number(boton.dataset.id);
  const producto = catalogo.find((p) => p.id === id);
  if (!producto) return;

  carrito = agregarAlCarrito(carrito, producto);
  guardarCarrito(carrito);
  pintarCarrito();
});

/* Los tres botones de cada fila del carrito, con UN solo listener. */
listaCarrito.addEventListener("click", (evento) => {
  if (!(evento.target instanceof Element)) return;

  const boton = evento.target.closest<HTMLButtonElement>("button[data-accion]");
  if (!boton) return;

  const id = Number(boton.dataset.id);
  const accion = boton.dataset.accion;

  if (accion === "mas") carrito = cambiarCantidad(carrito, id, 1);
  if (accion === "menos") carrito = cambiarCantidad(carrito, id, -1);
  if (accion === "quitar") carrito = quitarDelCarrito(carrito, id);

  guardarCarrito(carrito);
  pintarCarrito();
});

botonVaciar.addEventListener("click", () => {
  carrito = [];
  olvidarCarrito();
  pintarCarrito();
});

/* El filtro por categoría, delegado en el contenedor porque los botones se vuelven a
   dibujar cada vez que cambia el activo.

   Aquí entra la guarda de `datos.ts`. `boton.dataset.categoria` es texto escrito en un
   atributo del HTML: para el navegador es `string | undefined` y para nosotros tiene que
   ser un `Filtro`. La comprobación es la aduana, y nótese que no es una ceremonia nueva:
   es el `if` que uno escribiría igual. */
filtrosCategoria.addEventListener("click", (evento) => {
  if (!(evento.target instanceof Element)) return;

  const boton = evento.target.closest<HTMLButtonElement>("button[data-categoria]");
  if (!boton) return;

  const valor = boton.dataset.categoria;
  if (valor !== TODAS && !esCategoria(valor)) return;

  categoriaActiva = valor;
  pintarFiltros();
  pintarCatalogo();
});

/* El buscador. `input` se dispara con cada tecla, y también cuando se pega texto o se
   dicta por voz.

   Una línea cambió hoy y conviene mirarla: en la Clase 11 decía
   `termino = evento.target.value`. Eso dejó de compilar, y con razón: `evento.target` es
   `EventTarget | null` y un `EventTarget` no tiene `.value`. La solución no es forzarlo,
   es más simple y además mejor: el campo ya está buscado arriba, con su tipo
   `HTMLInputElement`, así que se le pregunta a él. */
campoBuscar.addEventListener("input", () => {
  termino = campoBuscar.value;
  pintarCatalogo();
});

/* El botón de reintentar, delegado en la zona de estado porque nace y muere con cada
   error. */
estadoCatalogo.addEventListener("click", (evento) => {
  if (!(evento.target instanceof Element)) return;

  const boton = evento.target.closest<HTMLButtonElement>("button[data-accion='reintentar']");
  if (!boton) return;

  cargarCatalogo();
});

/* ============================================================
   8. EL CHECKOUT, Y LA TERCERA ADUANA

   El checkout se escribió y se probó en la Clase 11, en JavaScript, y funciona. Hoy no
   se vuelve a escribir: se tipa. Y al tiparlo aparece lo que el día anterior no se podía
   ver, que es la tercera puerta por donde entran datos de fuera.

   `Object.fromEntries(new FormData(formulario))` devuelve, según el propio editor, un
   objeto cuyas claves son texto y cuyos valores son `FormDataEntryValue`, que a su vez
   es `string | File`, porque un formulario PUEDE tener un campo de archivo. O sea:
   TypeScript no tiene forma de saber que ahí dentro hay un `nombre`, un `email` y un
   `pago`. Y tiene razón: eso depende del HTML, que vive en otro archivo.

   Hay dos salidas. La fácil es escribir `as Cliente` y seguir, que es prometerle al
   compilador algo que nadie comprobó. La honesta es escribir la aduana, que son once
   líneas y no puede mentir. Elegimos la segunda, por el mismo motivo que en las otras
   dos puertas: los tipos dicen qué se ESPERA, y el código de la aduana es el que lo hace
   cumplir.
   ============================================================ */

/* Un ayudante para que el número de pedido quede parejo: 9 pasa a "09". */
const dosDigitos = (numero: number): string => String(numero).padStart(2, "0");

/* El número de pedido, armado con la fecha y la hora: TC-20261010-1430.
   Ojo con `getMonth()`, que cuenta desde cero: enero es 0 y octubre es 9, por eso el +1.
   En una tienda de verdad el número lo da el SERVIDOR, nunca el navegador. */
const numeroDePedido = (fecha: Date): string =>
  `TC-${fecha.getFullYear()}${dosDigitos(fecha.getMonth() + 1)}${dosDigitos(fecha.getDate())}-` +
  `${dosDigitos(fecha.getHours())}${dosDigitos(fecha.getMinutes())}`;

/* El aviso corto, para los dos casos en que el pedido no se puede confirmar. */
const mostrarAviso = (mensaje: string, esError: boolean): void => {
  const aviso = document.createElement("p");
  aviso.textContent = mensaje;
  aviso.classList.add("font-semibold", esError ? "text-error" : "text-exito");
  estadoPedido.replaceChildren(aviso);
};

/* Un campo del formulario, como texto. `typeof valor === "string"` es la comprobación
   que separa el texto del archivo: dentro del `?` del ternario el tipo ya es `string`. */
const textoDe = (datos: Record<string, FormDataEntryValue>, campo: string): string => {
  const valor = datos[campo];
  return typeof valor === "string" ? valor : "";
};

/* La guarda del método de pago. Los tres textos son los `value` que tienen los radios en
   el HTML desde la Clase 1. */
const esMetodoPago = (valor: FormDataEntryValue): valor is MetodoPago =>
  valor === "tarjeta" || valor === "paypal" || valor === "contraentrega";

/* ADUANA 3: el formulario. Entra un objeto sin forma conocida y sale un `Cliente`. */
const leerCliente = (formulario: HTMLFormElement): Cliente => {
  const datos = Object.fromEntries(new FormData(formulario));

  return {
    nombre: textoDe(datos, "nombre"),
    email: textoDe(datos, "email"),
    direccion: textoDe(datos, "direccion"),
    ciudad: textoDe(datos, "ciudad"),
    pais: textoDe(datos, "pais"),
    telefono: textoDe(datos, "telefono"),
    fecha: textoDe(datos, "fecha"),
    notas: textoDe(datos, "notas"),
    pago: esMetodoPago(datos.pago) ? datos.pago : "tarjeta",
  };
};

formularioCompra.addEventListener("submit", (evento) => {
  // Sin esta línea el navegador manda el formulario y RECARGA la página.
  evento.preventDefault();

  if (!formularioCompra.checkValidity()) {
    formularioCompra.reportValidity();
    mostrarAviso("Faltan datos por completar. Revisa los campos marcados.", true);
    return;
  }

  if (carrito.length === 0) {
    mostrarAviso("Tu carrito está vacío: agrega al menos un producto antes de confirmar.", true);
    return;
  }

  const { unidades, subtotal, igv, envio, total } = resumenCarrito(carrito);
  const ahora = new Date();

  // El pedido, con su tipo escrito delante. Mientras se escribe este objeto el editor va
  // ofreciendo los campos que faltan, y si falta uno el aviso sale en esta misma línea.
  const pedido: Pedido = {
    numero: numeroDePedido(ahora),
    fecha: formatearFecha(ahora.toISOString()),
    cliente: leerCliente(formularioCompra),
    lineas: carrito,
    unidades,
    subtotal,
    igv,
    envio,
    total,
  };

  // Primero se arma y se muestra el comprobante, y recién después se vacía el carrito.
  estadoPedido.replaceChildren(resumenPedido(pedido));

  carrito = [];
  olvidarCarrito();
  pintarCarrito();
  formularioCompra.reset();
});

/* ============================================================
   9. EL ARRANQUE

   El carrito se pinta PRIMERO y sin esperar a nadie, porque sus datos ya están en el
   navegador. El catálogo se pide después, y mientras viaja la página ya está de pie.

   `cargarCatalogo()` se llama sin `await`: no devuelve nada que necesitemos. Por dentro
   sigue siendo una promesa, y por eso su `try/catch` está adentro de la función.
   ============================================================ */
pintarCarrito();
cargarCatalogo();
