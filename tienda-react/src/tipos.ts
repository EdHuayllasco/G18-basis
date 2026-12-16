// El contrato de datos de la tienda. Toda pieza que toque un producto, lo cumple.
export interface Producto {
  id: number;
  nombre: string;
  marca: string;
  precio: number;
  imagen: string;
  stock: number;
}
