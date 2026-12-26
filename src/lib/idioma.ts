import { createContext, useContext } from "react";
import english from "@/data/en.json";
import type { Producto } from "./catalogo";

export type Idioma = "es" | "en";
export const IdiomaContext = createContext<Idioma>("es");
const traducciones: Record<string,string> = english.strings;
const nombres: Record<string,string> = english.products;
export function nombreProducto(p: Producto, idioma: Idioma) {
  return idioma === "en" ? nombres[p.codigo] ?? p.nombre : p.nombre;
}
export function textos(idioma: Idioma) {
  const en = idioma === "en";
  const tr = (s: string) => en && Object.hasOwn(traducciones,s) ? traducciones[s] ?? s : s;
  const nombre = (p: Producto) => nombreProducto(p, idioma);
  function detalle(p: Producto) {
    if (!en) return p.descripcion;
    if (p.grupo === "Vinchas") return nombre(p) + ". Photo for reference. We’ll confirm availability when you order.";
    if (p.grupo === "Chalinas") return "Made-to-order scarf. We’ll confirm the material when you order.";
    return nombre(p) + ". Made to order in a fiber blend." + (p.fotografias.length > 1 ? " Both photos show the same design." : "");
  }
  return {tr,nombre,detalle,en,idioma};
}
export function useTextos() { return textos(useContext(IdiomaContext)); }
export function Cerrar() {return useTextos().tr("Cerrar");}

