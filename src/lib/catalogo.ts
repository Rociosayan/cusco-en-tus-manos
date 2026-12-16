import datos from "@/data/catalogo.json";
import ajustes from "@/data/config.json";

export type Foto = { ruta: string; tipo: string; ancla?: "arriba"; recorte?: { x: number; y: number; ancho: number; alto: number; origenAncho: number; origenAlto: number } };
export type Producto = {
  codigo: string;
  nombre: string;
  categoria: "Ponchos" | "Chompas" | "Accesorios";
  grupo?: string;
  coleccion: string;
  material: string;
  precioVentaPen: number | null;
  tallas: string[];
  publicoObjetivo?: string;
  porPedido: boolean;
  fotografias: Foto[];
  descripcion: string;
};
export type ConfigTienda = {
  whatsapp: string;
  enlacePago: string;
  pagosHabilitados: boolean;
  modo: string;
};

export const productos = datos.productos as unknown as Producto[];
export const tienda = ajustes as ConfigTienda;

export const MATERIAL_PENDIENTE = "Material pendiente de confirmar";

export function rutaImagen(ruta: string): string {
  return "/" + ruta.replace(/^public\//, "");
}

export function tienePrecio(p: Producto | undefined): p is Producto & { precioVentaPen: number } {
  return !!p && typeof p.precioVentaPen === "number" && Number.isFinite(p.precioVentaPen) && p.precioVentaPen > 0;
}

export function soles(monto: number): string {
  return `S/ ${monto.toFixed(2)}`;
}

export function precioTexto(p: Producto): string {
  return tienePrecio(p) ? soles(p.precioVentaPen) : "Precio por confirmar";
}

export function buscarProducto(codigo: string, lista: Producto[] = productos): Producto | undefined {
  return lista.find((p) => p.codigo === codigo);
}

export function precioMinimo(categoria: Producto["categoria"], lista: Producto[] = productos): number | null {
  const precios = lista.filter((p) => p.categoria === categoria && tienePrecio(p)).map((p) => p.precioVentaPen as number);
  return precios.length ? Math.min(...precios) : null;
}
