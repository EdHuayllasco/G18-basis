import { etiquetaCategoria } from "./datos";

export const IGV = 0.18;
export const ENVIO_GRATIS_DESDE = 5000;
export const TODAS = "todas";

export function precioConIgv(precio) {
  return precio * (1 + IGV);
}

export function tarifaPorZona(zona) {
  switch (zona) {
    case "Lima":
      return 0;
    case "Resto del Peru":
      return 9.9;
    case "Internacional":
      return 29.9;
    default:
      return 9.9;
  }
}
export const costoDeEnvio = (total, zona = "Resto del Peru") => total >= ENVIO_GRATIS_DESDE ? 0 : tarifaPorZona(zona);

export const buscar = (items, texto) => {
  const buscado = normalizar(texto.trim());
  if(buscado === "") return items;
  return items.filter(({nombre, marca, categoria}) => normalizar(`${nombre} ${marca} ${etiquetaCategoria[categoria] ?? categoria}`).includes(buscado));
}

export const masCaroDe = (items) => {
  return items.reduce((mayor, item) => (item.precio > mayor.precio ? item : mayor), items[0]);
}

export const agregarProducto = (items, nuevo) => [...items, nuevo];

export const sumar = (...precios) => {
  return precios.reduce((suma, precio) => suma + precio, 0);
}

export const actualizarPrecio = (producto, precio) => {
  return ({...producto, precio})
}

export const filtrarPorCategoria = (items, categoria) => {
  return categoria === TODAS ? items : items.filter((producto) => producto.categoria === categoria);
}

export const normalizar = (texto) => 
  texto
    .normalize("NFD") 
    .replace(/[\u0300-\u036f]/g,"")
    .toLowerCase();