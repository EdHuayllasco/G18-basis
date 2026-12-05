import { categorias , productos } from "./datos.js";
import formatearPrecio, {MONEDA} from "./formato.js";
import { IGV, ENVIO_GRATIS_DESDE, precioConIgv, tarifaPorZona, agregarProducto, sumar, actualizarPrecio } from "./tienda.js";
import { filaCarrito, tarjetaProducto } from "./ui.js";
import {agregarAlCarrito, faltaParaEnvioGratis, guardarCarrito, leerCarrito, olvidarCarrito, quitarDelCarrito, resumenCarrito} from "./carrito.js";
const grillaCatalogo = document.querySelector("#catalogo-grid");
const resumenCabecera = document.querySelector("#resumen-carrito");
const listaCarrito = document.querySelector("#lista-carrito");
const totalCarrito = document.querySelector("#total-carrito");
const barraEnvio = document.querySelector("#barra-envio");
const mensajeEnvio = document.querySelector("#mensaje-envio");
const botonVaciar = document.querySelector("#vaciar");

let carrito = leerCarrito();

const pintarCarrito = () => {
    const {unidades, subTotal, igv, envio, total}= resumenCarrito(carrito);
    resumenCabecera.textContent = unidades === 0 ? "Carrito vacio" : `${unidades} producto(s) - ${formatearPrecio(total)}`;
    
    listaCarrito.innerHTML = carrito.map(filaCarrito).join("");

    totalCarrito.textContent = unidades === 0 ? "Todavia no agregaste nada" : `SubTotal ${formatearPrecio(subTotal)} + IGV ${formatearPrecio(IGV)} + Envio ${formatearPrecio(envio)} : Total ${formatearPrecio(total)}`

    botonVaciar.classList.toggle("hidden", unidades === 0);

    const avance = Math.min(subTotal / ENVIO_GRATIS_DESDE * 100, 100);
    barraEnvio.style.width = `${avance}%`;

    const falta = faltaParaEnvioGratis(subTotal);
    mensajeEnvio.textContent = falta === 0 ? "Tu pedido ya tiene envio gratis." : `Te faltan ${formatearPrecio(falta)} para el envio gratis.`
}
grillaCatalogo.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion='agregar']");
    if(!boton) return;
    const id = Number(boton.dataset.id);
    const producto = productos.find((producto) => producto.id === id);
    if(!producto) return;
    carrito = agregarAlCarrito(carrito, producto);
    guardarCarrito(carrito);
    pintarCarrito();
})
listaCarrito.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion='quitar']");
    if(!boton) return;
    const posicion = Number(boton.dataset.posicion);
    carrito = quitarDelCarrito(carrito, posicion);
    guardarCarrito(carrito);
    pintarCarrito();
})

botonVaciar.addEventListener("click",() => {
    carrito = [];
    olvidarCarrito();
    pintarCarrito();
})
const pintarCatalogo = (lista = productos) => {
    const html = lista.map(tarjetaProducto).join("");
    grillaCatalogo.innerHTML = "";
    grillaCatalogo.insertAdjacentHTML("beforeend",html);
    grillaCatalogo.setAttribute("aria-label", `Catalogo con ${lista.length} productos`);
    pintarCarrito();
}
pintarCatalogo();