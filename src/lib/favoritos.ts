import { buscarProducto } from "@/lib/catalogo";

export const CLAVE_FAVORITOS = "cusco-en-tus-manos-favoritos";

export function leerFavoritos(texto: string | null): string[] {
  if (!texto) return [];
  try {
    const datos = JSON.parse(texto) as unknown;
    if (!Array.isArray(datos)) return [];
    const vistos = new Set<string>();
    return datos.flatMap((item) => {
      if (typeof item !== "string" || !item || vistos.has(item) || !buscarProducto(item)) return [];
      vistos.add(item);
      return [item];
    });
  } catch {
    return [];
  }
}

export function alternarFavorito(codigos: string[], codigo: string): string[] {
  if (!buscarProducto(codigo)) return codigos;
  return codigos.includes(codigo) ? codigos.filter((actual) => actual !== codigo) : [...codigos, codigo];
}
