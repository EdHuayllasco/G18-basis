import { categorias, contarPorCategoria, etiquetaCategoria } from "./datos.js";
import { obtenerProductos } from "./api.js";
import formatearPrecio, { formatearFecha } from "./formato.js";
import { IGV, ENVIO_GRATIS_DESDE, TODAS, buscar, filtrarPorCategoria } from "./tienda.js";
import { avisoCatalogo, avisoError, botonCategoria, esqueletoTarjeta, filaCarrito, tarjetaProducto } from "./ui.js";
import {agregarAlCarrito, faltaParaEnvioGratis, guardarCarrito, leerCarrito, olvidarCarrito, quitarDelCarrito, resumenCarrito} from "./carrito.js";
const grillaCatalogo = document.querySelector("#catalogo-grid");
const resumenCabecera = document.querySelector("#resumen-carrito");
const listaCarrito = document.querySelector("#lista-carrito");
const totalCarrito = document.querySelector("#total-carrito");
const barraEnvio = document.querySelector("#barra-envio");
const mensajeEnvio = document.querySelector("#mensaje-envio");
const botonVaciar = document.querySelector("#vaciar");
const formularioCompra = document.querySelector("#form-compra");
const estadoPedido = document.querySelector("#estado-pedido");
const estadoCatalogo = document.querySelector("#estado-catalogo");
const avisoRespaldo = document.querySelector("#aviso-respaldo");
const filtrosCategoria = document.querySelector("#filtros-categoria");
const campoBuscar = document.querySelector("#buscador");
let carrito = leerCarrito();
let catalogo = [];
let categoriaActiva = TODAS;
let termino = "";
const productosVisibles = () => buscar(filtrarPorCategoria(catalogo,categoriaActiva),termino);
const mostrarOrigen = (origen, fecha) => {
    const esRespaldo = origen === "respaldo"; // true
    avisoRespaldo.hidden = !esRespaldo; // false
    if(esRespaldo) {
        avisoRespaldo.textContent = `No pudimos conectarnos con la tienda. Estas viendo el catalogo guardado` + `el ${formatearFecha(fecha)}, asi que los precios y el stock pueden haber cambiado.`
    }
}
const mensajeDeError = (error) => {
    if(error.name = TypeError) {
        return "No pudimos conectarnos con la tienda. Revisa tu conexion y vuelve a intentarlo."
    }
    if(error.name === "TimeoutError") {
        return "El servidor tardo demasiado en responder."
    }
    return error.message;
}
const pintarFiltros = () => {
    const cuenta = contarPorCategoria(catalogo);
    const botones = [
        botonCategoria(TODAS, "Todas", catalogo.length, categoriaActiva === TODAS),
        ...categorias.map((categoria) => botonCategoria(
            categoria,
            etiquetaCategoria[categoria],
            cuenta[categoria] ?? 0,
            categoria === categoriaActiva
        ))
    ];
    filtrosCategoria.innerHTML = botones.join("");
}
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
    const producto = catalogo.find((producto) => producto.id === id);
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
const pintarCatalogo = () => {
    const cuenta = productosVisibles(catalogo);
    const html = cuenta.map(tarjetaProducto).join("");
    grillaCatalogo.innerHTML = "";
    grillaCatalogo.insertAdjacentHTML("beforeend",html);
    grillaCatalogo.setAttribute("aria-label", `Catalogo con ${cuenta.length} productos`);
    mostrarRecuento(cuenta.length);
}

const mostrarAviso = (mensaje, esError) => {
    estadoPedido.querySelector("p")?.remove();
    const aviso = document.createElement("p");
    aviso.textContent = mensaje;
    aviso.classList.add("font-semibold", esError ? "text-error" : "text-exito");
    estadoPedido.append(aviso);
}

formularioCompra.addEventListener("submit", (evento) => {
    evento.preventDefault();
    if(!formularioCompra.checkValidity()) {
        formularioCompra.reportValidity();
        mostrarAviso("Faltan datos por completar. Revisa los campos marcados", true);
        return;
    }
    if(carrito.length === 0){
        mostrarAviso("Tu carrrio esta vacio: agrega al menos un producto antes de confirmar.", true);
        return;
    }

    const datos = new FormData(formularioCompra);
    const nombre = datos.get("nombre");
    const unidades = Number(formularioCompra.elements.cantidad.value);
    const  {total}= resumenCarrito(carrito);
    mostrarAviso(`
        Gracias, ${nombre}. Tu pedido de ${carrito.length} producto(s) y ${unidades} unidad(es)` + `por ${formatearPrecio(total)} quedo registrado`, false);
    formularioCompra.reset();
});

const mostrarCargando = () => {
    avisoRespaldo.hidden = true;
    grillaCatalogo.innerHTML = esqueletoTarjeta().repeat(8);
    estadoCatalogo.innerHTML = avisoCatalogo("Cargando productos...")
}

const mostrarExito = (lista) => {
    const cuenta = contarPorCategoria(lista);
    const detalle = categorias.map((categoria) => `
     ${categoria} ${cuenta[categoria] ?? 0}
    `).join(" - ");
    estadoCatalogo.innerHTML = avisoCatalogo(`${lista.length} productos - ${detalle}`)
}
//["laptops", "smartphones", "tablets", "mobile-accesories"];
// {
// laptops : 12 , 
// tablets : 13,
// mobile-accesories : 0,
// smartphones : 20
// }
// ['laptops 12' , 'tablets 13' , 'mobile-accesories 0, 'smartphones 20']
// 'laptops 12 - tablets 13 - mobile-accesories 0 - smartphones 20'  

const mostrarVacio = () => {
    grillaCatalogo.innerHTML = "";
    estadoCatalogo.innerHTML = avisoCatalogo("No hay productos para mostrar.")
}
const mostrarError = (error) => {
    grillaCatalogo.innerHTML = "";
    estadoCatalogo.innerHTML = avisoError(mensajeDeError(error));
}

const cargarCatalogo = async () => {
    mostrarCargando();
    try {
        const {productos, origen, fecha} = await obtenerProductos();
        catalogo = productos;
        if (catalogo.length === 0) {
            mostrarVacio();
            return;
        }
        mostrarOrigen(origen,fecha);
        pintarFiltros();
        pintarCatalogo();
        mostrarExito(catalogo);
    } catch (error) {
        console.warn("No se pudo cargar el catalgo.", error.name);
        mostrarError(error);
    } finally {
        console.log("La carga termino, bien o mal. Esta linea corre siempre.");
    }
}
const mostrarRecuento =  (visibles) => {
    console.log(visibles)
    const cuenta = contarPorCategoria(catalogo);
    const detalle = categorias.map((categoria) => `
    ${etiquetaCategoria[cargarCatalogo]} ${cuenta[categoria] ?? 0}`).join(" - ");
    estadoCatalogo.innerHTML = avisoCatalogo(
        visibles === catalogo.length ? `${catalogo.length} productos - ${detalle}` : `${visibles} de ${catalogo.length} productos`
    )
}
estadoCatalogo.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion='reintentar']");
    if(!boton) return;
    cargarCatalogo();
});

filtrosCategoria.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-categoria]");
    if(!boton) return;
    categoriaActiva = boton.dataset.categoria;
    pintarFiltros();
    pintarCatalogo();
})
campoBuscar.addEventListener("input", (evento) => {
    termino = evento.target.value;
    pintarCatalogo();
})
pintarCarrito();
cargarCatalogo();