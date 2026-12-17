import type { ItemCarrito, Producto } from "./tipos";

// [
//     {
//         id : 1 , -> 2
//         precio : 200.00,
//         cantidad : 50,
//     }   
//{
//         id : 3 , -> 2 
//         precio : 200.00,
//         cantidad : 50,
//     }           
// ]
export function agregarItem (items : ItemCarrito[], producto : Producto) : ItemCarrito[] {
    const existente = items.find( (item) => item.id === producto.id);
    if(existente) {
        return items.map((item) => (
            item.id === producto.id ? {...item, cantidad : item.cantidad + 1} : item
        ))
    }
    return [...items, {
        id: producto.id,
        nombre : producto.nombre,
        precio : producto.precio,
        cantidad : 1
    }] 
}

export function quitarItem (items : ItemCarrito[], id: number) : ItemCarrito[] {
    return items.filter((item) => item.id !== id);
}