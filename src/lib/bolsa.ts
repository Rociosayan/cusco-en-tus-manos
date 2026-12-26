import { buscarProducto, tienePrecio, type Producto } from "@/lib/catalogo";

export type LineaBolsa = { codigo: string; talla: string; cantidad: number };

export const MAX_CANTIDAD = 99;
export const CLAVE_BOLSA = "cusco-en-tus-manos-bolsa";

export function tallaDe(producto: Producto): string {
  return producto.tallas[0] ?? "";
}

export function leerLineas(texto: string | null): LineaBolsa[] {
  if (!texto) return [];
  try {
    const datos = JSON.parse(texto) as unknown;
    if (!Array.isArray(datos)) return [];
    return datos.flatMap((item) => {
      if (!item || typeof item !== "object") return [];
      const fila = item as { codigo?: unknown; talla?: unknown; cantidad?: unknown };
      const codigo = typeof fila.codigo === "string" ? fila.codigo : "";
      const talla = typeof fila.talla === "string" ? fila.talla : "";
      const cantidad = typeof fila.cantidad === "number" ? fila.cantidad : 0;
      if (!codigo || !Number.isInteger(cantidad) || cantidad < 1 || !buscarProducto(codigo)) return [];
      return [{ codigo, talla, cantidad: Math.min(MAX_CANTIDAD, cantidad) }];
    });
  } catch {
    return [];
  }
}

export function agregarLinea(lineas: LineaBolsa[], codigo: string, talla: string, n = 1): LineaBolsa[] {
  const suma = Math.min(MAX_CANTIDAD, Math.max(1, Math.floor(n)));
  const i = lineas.findIndex((l) => l.codigo === codigo && l.talla === talla);
  const actual = lineas[i];
  if (!actual) return [...lineas, { codigo, talla, cantidad: suma }];
  const copia = lineas.slice();
  copia[i] = { ...actual, cantidad: Math.min(MAX_CANTIDAD, actual.cantidad + suma) };
  return copia;
}

export function fijarCantidad(lineas: LineaBolsa[], codigo: string, talla: string, n: number): LineaBolsa[] {
  if (!Number.isInteger(n) || n < 1) return lineas;
  return lineas.map((l) => (l.codigo === codigo && l.talla === talla ? { ...l, cantidad: Math.min(MAX_CANTIDAD, n) } : l));
}

export function quitarLinea(lineas: LineaBolsa[], codigo: string, talla: string): LineaBolsa[] {
  return lineas.filter((l) => !(l.codigo === codigo && l.talla === talla));
}

export function unidades(lineas: LineaBolsa[]): number {
  return lineas.reduce((suma, linea) => suma + linea.cantidad, 0);
}

export function subtotalLinea(linea: LineaBolsa): number {
  const producto = buscarProducto(linea.codigo);
  return tienePrecio(producto) ? producto.precioVentaPen * linea.cantidad : 0;
}

export function totalBolsa(lineas: LineaBolsa[]): number {
  return lineas.reduce((suma, linea) => suma + subtotalLinea(linea), 0);
}
