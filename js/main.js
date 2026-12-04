import { categorias , productos } from "./datos.js";
import formatearPrecio, {MONEDA} from "./formato.js";
import { IGV, ENVIO_GRATIS_DESDE, precioConIgv, tarifaPorZona, agregarProducto, sumar, actualizarPrecio } from "./tienda.js";
import { tarjetaProducto } from "./ui.js";

const grillaCatalogo = document.querySelector("#catalogo-grid");

const pintarCatalogo = (lista = productos) => {
    const html = lista.map(tarjetaProducto).join("");
    grillaCatalogo.innerHTML = "";
    grillaCatalogo.insertAdjacentHTML("beforeend",html);
    grillaCatalogo.setAttribute("aria-label", `Catalogo con ${lista.length} productos`);
}
pintarCatalogo();