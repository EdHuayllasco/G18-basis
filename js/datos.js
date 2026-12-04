export const productos = [
  { 
    id: 1, 
    nombre: "MacBook Pro 14",  
    precio: 1999.99,
    imagen : "URL DE LA IMAGEN", 
    categoria: "laptops",     
    stock: 5, 
    alt : "Texto",
    destacado: true,
    envio: {
      zona: "Lima",
      dias: 5
    }
  },
  { 
    id: 2, 
    nombre: "iPhone 13 Pro",   
    precio: 1099.99, 
    categoria: "smartphones", 
    stock: 8, 
    destacado: false,
    envio: {
      zona: "Arequipa",
      dias: 8
    }
  },
  { id: 3, nombre: "iPad Mini 2021",  precio: 499.99,  categoria: "tablets",     stock: 0, destacado: false },
  { id: 4, nombre: "AirPods Max",     precio: 549.99,  categoria: "audio",       stock: 3, destacado: false },
  { id: 5, nombre: "MacBook Air 13",  precio: 1299.99, categoria: "laptops",     stock: 4, destacado: false },
  { id: 6, nombre: "iPhone 15",       precio: 999.99,  categoria: "smartphones", stock: 0, destacado: false },
];

export const categorias = ["laptops", "smartphones", "tablets", "audio"];