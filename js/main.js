import { categorias , productos } from "./datos.js";
import formatearPrecio, {MONEDA} from "./formato.js";
import { IGV, ENVIO_GRATIS_DESDE, precioConIgv, tarifaPorZona, agregarProducto, sumar, actualizarPrecio } from "./tienda.js";

console.log("document es un", document.nodeName, " .si titulo es:", document.title);

console.log("El <h1> de la cabecera dice:", document.querySelector("h1").textContent);

console.log("Por id, la forma de siempre:", document.getElementById("catalogo").tagName);

const tarjetasAlCargar = document.querySelectorAll(".tarjeta");
console.log("Tarjetas en la pagina recien cargada: ", tarjetasAlCargar.length);

console.log("querySelectorAll devuelve un arreglo?", Array.isArray(tarjetasAlCargar));
console.log("Devuelve un: ", tarjetasAlCargar.constructor.name);
// console.log(tarjetasAlCargar.map(tarjeta => tarjeta.querySelector("h3").textContent));
console.log(
    "Convertida,ya se puede recorrer con un map",
    Array.from(tarjetasAlCargar).map(tarjeta => tarjeta.querySelector("h3").textContent)
)

document.querySelector("h1").textContent = "<b>TechCart<b>";
document.querySelector("h1").innerHTML = "<b>TechCart<b>";

const primerBeneficio = document.querySelector(".tarjeta h3");
console.log("Textcontent del primer beneficio", primerBeneficio.textContent);
console.log("Su tarjeta lleva la clase text-center?", 
    primerBeneficio.closest(".tarjeta").classList.contains("text-center")
)

const enlaceDummy = document.querySelector('a[target=_blank]');
console.log("getAttribute('href'):", enlaceDummy.getAttribute("href"));
console.log("la propiedad .href:", enlaceDummy.href);