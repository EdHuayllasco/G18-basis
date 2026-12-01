/* ============================================================
   Clase 7 — TechCart empieza a pensar (estado FINAL de la clase).

   Punto de partida: el index.html y el css/styles.css publicados al cerrar la Clase 6
   (la tienda vestida con Tailwind v4, tokens en @theme y cuatro componentes con @apply).

   Hoy el HTML no se toca, salvo una línea: el <script> que enlaza este archivo.
   Todo lo que escribimos aquí sale por la CONSOLA del navegador (F12 → Console).
   Pintar el catálogo en la página es trabajo del DOM, y el DOM es la Clase 9.

   Cómo verlo: abre index.html, aprieta F12, entra a la pestaña Console y recarga.
   ============================================================ */

/* ============================================================
   1. LA CONSOLA, QUE ES LA SALIDA DE HOY
   console.log imprime; console.warn avisa en amarillo; console.error marca en rojo;
   console.table dibuja un arreglo de objetos como tabla. Las cuatro son herramientas
   de trabajo, no adornos: son la forma de VER lo que el programa está pensando.
   ============================================================ */
console.log("TechCart: JavaScript conectado");

/* ============================================================
   2. VARIABLES Y TIPOS
   const = no se puede REASIGNAR (el final de Java). let = sí se puede.
   var no se usa: es la forma vieja, con alcance de función en vez de alcance de bloque.
   En JavaScript no se declara el tipo: lo pone el valor. Es tipado DINÁMICO;
   Java es tipado ESTÁTICO, y esa es la diferencia grande entre los dos.
   ============================================================ */
const MONEDA = "$";
const IGV = 0.18;
const ENVIO_GRATIS_DESDE = 50;
let visitasDeHoy = 0;

visitasDeHoy = visitasDeHoy + 1;
console.log("Visitas:", visitasDeHoy);

// typeof responde de qué tipo es un valor. Los cinco primitivos que usamos hoy:
console.log(typeof "MacBook Pro 14"); // string
console.log(typeof 1999.99);          // number
console.log(typeof true);             // boolean
console.log(typeof undefined);        // undefined
console.log(typeof null);             // object  ← un error del año 1995 que nunca se arregló

// Alcance de BLOQUE: lo declarado con const o let dentro de { } no existe afuera.
{
  const soloAquiAdentro = "vivo dentro de estas llaves";
  console.log(soloAquiAdentro);
}
// Aquí abajo, soloAquiAdentro ya no existe. Con var sí existiría: por eso no se usa.

/* ============================================================
   3. OPERADORES
   Aritméticos, de asignación, de comparación y lógicos, iguales a Java.
   El que cambia es la igualdad: en JavaScript hay dos, y solo una sirve.
   ============================================================ */
const precioMacBook = 1999.99;

// Aritméticos y asignación
console.log(precioMacBook * (1 + IGV));  // el precio con IGV, con todos sus decimales
console.log(7 % 2);                      // 1 → el resto de la división

// Comparación: === compara VALOR Y TIPO. == convierte los tipos a escondidas.
console.log("5" === 5);  // false ← lo correcto
console.log("5" == 5);   // true  ← == convirtió el texto a número por detrás
console.log(5 === 5);    // true

// Lógicos
console.log(precioMacBook > 1000 && precioMacBook < 3000);  // true
console.log(!(precioMacBook > 1000));                       // false

// Ternario: un if/else que elige entre DOS VALORES.
const etiqueta = precioMacBook > 1000 ? "premium" : "accesible";
console.log(etiqueta);  // premium

/* Valores que son falsos por naturaleza (falsy): 0, "", null, undefined y NaN.
   Por eso || y ?? no son lo mismo: || tapa TODO lo falso, ?? tapa solo null y undefined. */
const descuentoAplicado = 0;
console.log(descuentoAplicado ?? "sin descuento");  // 0 ← ?? deja pasar el cero
console.log(descuentoAplicado || "sin descuento");  // sin descuento ← || se lo come

/* Encadenamiento opcional ?. : si lo de la izquierda es null o undefined, no revienta;
   devuelve undefined y sigue. Sirve para datos que pueden no venir. */
const cupon = { codigo: "TECH10", porcentaje: 10 };
const cuponDelVisitante = null;
console.log(cupon?.porcentaje);            // 10
console.log(cuponDelVisitante?.porcentaje);  // undefined

/* ============================================================
   4. ESTRUCTURAS DE CONTROL
   ============================================================ */

// if / else: la decisión de siempre. Aquí, el envío gratis desde $50.
const compraDelVisitante = 39.9;
let costoEnvio;
if (compraDelVisitante >= ENVIO_GRATIS_DESDE) {
  costoEnvio = 0;
} else {
  costoEnvio = 9.9;
}
console.log("Costo de envío:", costoEnvio);  // 9.9

// switch: cuando se compara UNA variable contra varios valores fijos.
// Estas son las tres zonas de la tabla de tarifas que ya está en la página.
function tarifaPorZona(zona) {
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
console.log(tarifaPorZona("Internacional"));  // 29.9

const categorias = ["laptops", "smartphones", "tablets", "audio"];

// for clásico: cuando hace falta el índice.
for (let i = 0; i < categorias.length; i++) {
  console.log(i + ": " + categorias[i]);
}

// for...of: cuando NO hace falta el índice. Es el for-each de Java.
for (const categoria of categorias) {
  console.log(categoria);
}

// while: cuando no se sabe cuántas vueltas son, solo cuándo parar.
let unidadesPorDespachar = 3;
while (unidadesPorDespachar > 0) {
  console.log("Despachando unidad " + unidadesPorDespachar);
  unidadesPorDespachar = unidadesPorDespachar - 1;
}

/* ============================================================
   5. FUNCIONES
   Declaración, expresión y flecha. Las tres hacen lo mismo.
   La flecha es la que reciben map, filter y reduce, y la de todo React.
   ============================================================ */

// a) Declaración: la clásica.
function precioConIgv(precio) {
  return precio * (1 + IGV);
}

// b) Expresión: la misma función guardada en una const.
const precioConIgvExpresion = function (precio) {
  return precio * (1 + IGV);
};

// c) Flecha con llaves y return explícito. Parámetro con valor por defecto:
//    si no se pasa el porcentaje, vale 10.
const conDescuento = (precio, porcentaje = 10) => {
  const rebaja = precio * (porcentaje / 100);
  return precio - rebaja;
};

// d) Flecha de una línea: el return es implícito, sin llaves.
const conIgvFlecha = (precio) => precio * (1 + IGV);

// e) Flecha de un solo parámetro: los paréntesis son opcionales.
const formatearPrecio = precio => MONEDA + precio.toFixed(2);

console.log(precioConIgv(1000));           // 1180
console.log(precioConIgvExpresion(1000));  // 1180
console.log(conIgvFlecha(1000));           // 1180
console.log(conDescuento(1000));           // 900  ← usó el 10 por defecto
console.log(conDescuento(1000, 25));       // 750
console.log(formatearPrecio(1999.99));     // $1999.99

/* Las funciones son VALORES: se guardan en variables y se pasan a otras funciones.
   Eso es exactamente lo que hace posible map, filter y reduce. */
function aplicar(precio, transformacion) {
  return transformacion(precio);
}
console.log(aplicar(1000, conDescuento));  // 900
console.log(aplicar(1000, conIgvFlecha));  // 1180

/* ============================================================
   6. ARRAYS Y OBJETOS: EL CATÁLOGO COMO DATOS
   La página tiene los productos escritos a mano en el HTML. Aquí los escribimos
   como DATOS: un arreglo de objetos. Es la forma natural de un catálogo, y es
   la misma forma en la que van a llegar desde la API en la Clase 10.
   ============================================================ */
const productos = [
  { id: 1, nombre: "MacBook Pro 14",  precio: 1999.99, categoria: "laptops",     stock: 5, destacado: true },
  { id: 2, nombre: "iPhone 13 Pro",   precio: 1099.99, categoria: "smartphones", stock: 8, destacado: false },
  { id: 3, nombre: "iPad Mini 2021",  precio: 499.99,  categoria: "tablets",     stock: 0, destacado: false },
  { id: 4, nombre: "AirPods Max",     precio: 549.99,  categoria: "audio",       stock: 3, destacado: false },
];

// Los cuatro de la página. Le sumamos dos que la tienda también vende, para que
// las categorías se repitan y filtrar tenga de dónde elegir. push agrega AL FINAL.
productos.push(
  { id: 5, nombre: "MacBook Air 13",  precio: 1299.99, categoria: "laptops",     stock: 4, destacado: false },
  { id: 6, nombre: "iPhone 15",       precio: 999.99,  categoria: "smartphones", stock: 0, destacado: false },
);

console.log(productos.length);  // 6

// Acceso por índice: se cuenta desde CERO, así que el último es length - 1.
console.log(productos[0].nombre);                   // MacBook Pro 14
console.log(productos[productos.length - 1].nombre);  // iPhone 15

// A las propiedades se llega con punto o con corchetes. Los corchetes sirven
// cuando el nombre de la propiedad está en una variable.
const macbook = productos[0];
console.log(macbook.precio);      // 1999.99
console.log(macbook["precio"]);   // 1999.99
const propiedad = "categoria";
console.log(macbook[propiedad]);  // laptops

// Ojo con lo que pasó más arriba: productos es una const y aun así le agregamos dos
// elementos con push. const congela la VARIABLE, no el contenido. No se puede escribir
// productos = [] otra vez, pero sí se le puede meter mano por dentro.

// Recorrer el arreglo de objetos con for...of
for (const producto of productos) {
  console.log(producto.nombre + " · " + formatearPrecio(producto.precio));
}

// console.table dibuja el catálogo completo como tabla, con sus columnas.
console.table(productos);

/* El carrito, con los cuatro métodos que agregan y quitan.
   push agrega al final · pop saca el último · unshift agrega al inicio · shift saca el primero.
   (splice existe para sacar desde el medio; hoy solo lo nombramos.) */
const carrito = [];
carrito.push("MacBook Pro 14");
carrito.push("AirPods Max");
console.log(carrito.length);   // 2
carrito.pop();
console.log(carrito.length);   // 1
carrito.unshift("iPad Mini 2021");
console.log(carrito[0]);       // iPad Mini 2021
carrito.shift();
console.log(carrito);          // ["MacBook Pro 14"]

/* ============================================================
   7. MAP, FILTER Y REDUCE
   Las tres reciben una función flecha y ninguna de las tres toca el arreglo original.
   map transforma y devuelve un arreglo del MISMO tamaño.
   filter selecciona y devuelve uno MÁS CHICO o igual.
   reduce combina todo en UN SOLO valor.
   ============================================================ */

// map: de cada producto, quédate con el nombre.
const nombres = productos.map(p => p.nombre);
console.log(nombres);

// map: de cada producto, su precio ya formateado.
const preciosFormateados = productos.map(p => formatearPrecio(p.precio));
console.log(preciosFormateados);

// filter: la flecha devuelve true o false. Es una pregunta.
const enStock = productos.filter(p => p.stock > 0);
console.log(enStock.length);  // 4

const laptops = productos.filter(p => p.categoria === "laptops");
console.log(laptops.length);  // 2

const economicos = productos.filter(p => p.precio < 600);
console.log(economicos.map(p => p.nombre));  // filter y map encadenados

// reduce: (acumulador, elemento) y un VALOR INICIAL. Ese valor inicial es el que
// todo el mundo olvida.
const valorDelCatalogo = productos.reduce((suma, p) => suma + p.precio, 0);
console.log(valorDelCatalogo.toFixed(2));  // 6449.94

// reduce con una cuenta adentro: el valor real del inventario, precio × stock.
const valorDelInventario = productos.reduce((suma, p) => suma + p.precio * p.stock, 0);
console.log(valorDelInventario.toFixed(2));  // 25649.80

// El original sigue intacto: map, filter y reduce nunca lo tocan.
console.log(productos.length);  // 6

/* ============================================================
   8. LOS ACOMPAÑANTES: find, some, every, includes y sort
   ============================================================ */

// find devuelve EL PRIMER elemento que cumple, no un arreglo. Si no hay, undefined.
const airpods = productos.find(p => p.nombre === "AirPods Max");
console.log(airpods.precio);  // 549.99

const inexistente = productos.find(p => p.categoria === "televisores");
console.log(inexistente);  // undefined

// some: ¿hay AL MENOS UNO? every: ¿los cumplen TODOS?
console.log(productos.some(p => p.stock === 0));   // true
console.log(productos.every(p => p.precio > 400));  // true

// includes: ¿está este valor en el arreglo? Devuelve true o false.
console.log(categorias.includes("tablets"));      // true
console.log(categorias.includes("televisores"));  // false

// El buscador de la tienda, en una línea: includes sobre el texto del nombre.
const busqueda = "mac";
const resultados = productos.filter(p => p.nombre.toLowerCase().includes(busqueda));
console.log(resultados.map(p => p.nombre));  // los dos MacBook

/* sort SÍ muta el arreglo original, y de fábrica ordena como TEXTO, no como número.
   Por eso van dos precauciones: slice() saca una copia, y la función de comparación
   (a, b) => a - b le dice que son números. */
console.log([10, 9, 100].sort());               // [10, 100, 9] ← ordenó como texto
console.log([10, 9, 100].sort((a, b) => a - b));  // [9, 10, 100] ← ahora sí

const porPrecio = productos.slice().sort((a, b) => a.precio - b.precio);
console.log(porPrecio.map(p => p.nombre));      // del más barato al más caro
console.log(productos[0].nombre);               // MacBook Pro 14 ← el original, intacto

/* ============================================================
   9. TODO JUNTO: EL RESUMEN DE LA TIENDA
   Esto es lo mismo que va a calcular el carrito cuando lo conectemos a los botones.
   ============================================================ */
const disponibles = productos.filter(p => p.stock > 0);

// El más caro, con reduce y un ternario: el acumulador es "el mayor hasta ahora".
const masCaro = productos.reduce((mayor, p) => (p.precio > mayor.precio ? p : mayor), productos[0]);
console.log(masCaro.nombre);  // MacBook Pro 14

const resumen = {
  productos: productos.length,
  disponibles: disponibles.length,
  agotados: productos.length - disponibles.length,
  valorCatalogo: formatearPrecio(valorDelCatalogo),
  valorInventario: formatearPrecio(valorDelInventario),
  masCaro: masCaro.nombre,
  envioGratisDesde: formatearPrecio(ENVIO_GRATIS_DESDE),
};
console.table(resumen);

// console.warn avisa sin romper nada: aquí, los productos agotados.
for (const producto of productos) {
  if (producto.stock === 0) {
    console.warn("Sin stock: " + producto.nombre);
  }
}

// console.error marca en rojo lo que sí es un problema.
const pedido = productos.find(p => p.id === 99);
if (!pedido) {
  console.error("No existe un producto con id 99");
}

console.log("Fin del recorrido de la Clase 7");
