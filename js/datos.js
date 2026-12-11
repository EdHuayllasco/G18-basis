// export const productos = [
//   {
//     id: 1,
//     nombre: "MacBook Pro 14",
//     marca: "Apple",
//     precio: 1999.99,
//     categoria: "laptops",
//     stock: 5,
//     destacado: true,
//     envio: { zona: "Lima", dias: 1 },
//     imagen: "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp",
//     alt: "MacBook Pro 14 pulgadas gris espacial",
//   },
//   {
//     id: 2,
//     nombre: "iPhone 13 Pro",
//     marca: "Apple",
//     precio: 1099.99,
//     categoria: "smartphones",
//     stock: 8,
//     destacado: false,
//     envio: { zona: "Lima", dias: 1 },
//     imagen: "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp",
//     alt: "iPhone 13 Pro",
//   },
//   {
//     id: 3,
//     nombre: "iPad Mini 2021",
//     marca: "Apple",
//     precio: 499.99,
//     categoria: "tablets",
//     stock: 0,
//     destacado: false,
//     envio: { zona: "Resto del Perú", dias: 4 },
//     imagen: "https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/thumbnail.webp",
//     alt: "iPad Mini 2021",
//   },
//   {
//     id: 4,
//     nombre: "AirPods Max",
//     marca: "Apple",
//     precio: 549.99,
//     categoria: "audio",
//     stock: 3,
//     destacado: false,
//     envio: { zona: "Lima", dias: 1 },
//     imagen: "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/thumbnail.webp",
//     alt: "AirPods Max plateados",
//   },
//   {
//     id: 5,
//     nombre: "MacBook Air 13",
//     marca: "Apple",
//     precio: 1299.99,
//     categoria: "laptops",
//     stock: 4,
//     destacado: false,
//     envio: { zona: "Resto del Perú", dias: 4 },
//   },
//   {
//     id: 6,
//     nombre: "iPhone 15",
//     marca: "Apple",
//     precio: 999.99,
//     categoria: "smartphones",
//     stock: 0,
//     destacado: false,
//     envio: { zona: "Internacional", dias: 10 },
//   },
// ];

export const categorias = ["laptops", "smartphones", "tablets", "mobile-accesories"];
// {
//   "laptops" : 12
//   "tablets" : 13, 
//   "mobile-accesories" : 1
// }
export const contarPorCategoria = (items) => items.reduce((cuenta, {categoria}) => ({
  ...cuenta ,
  [categoria] : (cuenta[categoria] ?? 0) + 1  
}),{})