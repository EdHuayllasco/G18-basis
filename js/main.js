import { categorias , productos } from "./datos.js";
import formatearPrecio, {MONEDA} from "./formato.js";
import { IGV, ENVIO_GRATIS_DESDE, precioConIgv, tarifaPorZona, agregarProducto, sumar, actualizarPrecio } from "./tienda.js";

const macbook = productos[0];
const nombre = macbook.nombre;
// const precio = macbook.precio;
// const stock = macbook.stock;

const {nombre : titulo, precio, stock, categoria : rubro} = macbook;
const {descuento = 0, destacado = false} = macbook;

const {envio : {zona, dias}} = macbook;
console.log(zona, dias);

const {envio : {zona : zonaIphone, dias : diasIphone, transportista = "por asignar"}} = productos[1];
console.log(zonaIphone, diasIphone, transportista);
console.log(descuento, destacado);

const {id, ...macbookSinId} = macbook;

console.log(macbookSinId);
console.log(`${titulo} esta en la categoria ${rubro}`);
console.log(`${titulo} cuesta ${formatearPrecio(precio)}`)
console.log(`Con IGV queda en ${formatearPrecio(precioConIgv(macbook.precio))}`)
console.log(`${macbook.nombre} ${stock > 0 ? "esta disponible" : "esta agotado"}`);
console.log(`El IGV de la tienda es ${IGV * 100}%`)

const ficha = `
    Producto : ${macbook.nombre}
    Categoria : ${macbook.categoria}
    Precio : ${formatearPrecio(macbook.precio)}
    Con IGV : ${formatearPrecio(precioConIgv(macbook.precio))}
    Stock : ${macbook.stock} unidades
`
console.log(ficha);
for(let i = 0; i < categorias.length; i++){
    console.log(`${i}: ${categorias[i]}`)
}

for(const producto of productos) {
    console.log(`${producto["nombre"]} - ${formatearPrecio(producto.precio)}`)
}
// 0 - 1 de categorias
const [primera, segunda] = categorias;
console.log(primera, segunda);

const [, , , cuarta] = categorias;
console.log(cuarta);

const [principal, ...demasCategorias] = categorias;
console.log(demasCategorias);
const [, , , , quinta = "sin categoria"] = categorias;
console.log(quinta);

const etiqueta = ({nombre, precio, stock}) => {
    return `${nombre} - ${formatearPrecio(precio)} - ${stock > 0 ? `${stock} en stock` : "agotado"}`
};
console.log(etiqueta(macbook));

const conBadge = ({nombre, badge = "Nuevo"}) => `${badge} : ${nombre}`;
console.log(conBadge({nombre: "Airpods Pro2", badge: "Oferta"}));



const copiaCategoria = [...categorias, "accesorios"];
const [principal1, ...copiaCategoria2] = categorias;

console.log(copiaCategoria);
console.log(copiaCategoria2);
console.log(categorias);

console.log(["ofertas", ...categorias]);
console.log([...categorias, ...["gaming", "smartwatch"]]);

const conAirdPodsPro = agregarProducto(productos, {
    id: 7,
    nombre : "AirPods Pro 2",
    precio: 249.99,
    categoria: "audio",
    stock : 12, 
    destacado : false, 
    envio : {
        zona : "Lima",
        dias: 1
    }
});
console.log(conAirdPodsPro.length, productos.length);

const porPrecio = [...productos].sort((a,b) => a.precio - b.precio);
console.log(porPrecio.map(({nombre}) => nombre));
console.log(productos[0].nombre);

const precios = productos.map(({precio}) => precio);
console.log(sumar(...precios).toFixed(2));
console.log(sumar(1,2,3,4,5,7,8,9,10));

const recibo = (cliente, ...items) => {
    return `${cliente} lleva ${items.length} producto(s): ${items.join(", ")}`;
}
console.log(recibo("Brenda Salazar", "Macbook Pro 14", "Airpods Max", "Macbook M5 Air"));
const macbookEnOferta = actualizarPrecio(macbook, 1799.99);
console.log(macbookEnOferta);

const preferencias = {
    moneda : MONEDA,
    zona : "Lima"
};
console.log(preferencias);
const preferenciasDelVisitante = { ... preferencias, zona : "Internacional"};
console.log(preferenciasDelVisitante);


const original = { 
    nombre : "Ipad Mini", 
    envio : {
        zona: "Resto del Peru",
        dias : 4
    }
};
const copia = {...original};
copia.nombre = "IMac Pro";
copia.envio.dias = 99;

console.log(original.nombre);
console.log(copia.nombre);
console.log(copia.envio.dias);
console.log(original.envio.dias);

const copiaCompleta = {
    ...original,
    envio : {
        ...original.envio
    }
};

copiaCompleta.envio.dias = 1;
console.log(original.envio.dias);
console.log(copiaCompleta.envio.dias);

const campo = "total";
const lineaDelPedido = {[campo]: sumar(199,100)};
console.log(lineaDelPedido);