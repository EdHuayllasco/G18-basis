// Un solo lugar para el formato de moneda (Intl, como en fundamentos).
const formato = new Intl.NumberFormat('es-PE', { style: 'currency', currency: 'PEN' });

export default function formatearPrecio(monto: number): string {
  return formato.format(monto);
}
