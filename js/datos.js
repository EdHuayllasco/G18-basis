export const categorias = ["laptops", "smartphones", "tablets", "mobile-accessories"];

export const etiquetaCategoria = {
  laptops : "Laptops",
  smartphones : "Telefonos",
  tablets : "Tablets",
  "mobile-accessories" : "Accesorios"
}
// {
//   "laptops" : 12
//   "tablets" : 13, 
//   "mobile-accesories" : 1
// }
export const contarPorCategoria = (items) => items.reduce((cuenta, {categoria}) => ({
  ...cuenta ,
  [categoria] : (cuenta[categoria] ?? 0) + 1  
}),{})