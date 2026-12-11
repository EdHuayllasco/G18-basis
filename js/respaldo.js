export const CLAVE_RESPALDO = "techcart_catalogo";
export const guardarRespaldo = (productos) => {
  try {
    const copia = {
      fecha : new Date().toISOString(),
      productos
    }
    localStorage.setItem(CLAVE_RESPALDO, JSON.stringify(copia));
  } catch (error) {
    console.warn("No se pudo guiardar la copia del catalogo", error.message);
  }
}
export const leerRespaldo = () => {
  try {
    const crudo = localStorage.getItem(CLAVE_RESPALDO);
    if(!crudo) return null;
    const {fecha, productos}= JSON.parse(crudo);
    if(!fecha) return null;
    if(!Array.isArray(productos) || productos.length === 0) return null;
    return {
      fecha,
      productos
    }
  } catch (error) {
    console.warn("La copia guardada del catalogo no se pudo leer.", error.message);    
    return null;
  }
}