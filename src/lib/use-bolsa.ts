import { useEffect, useState } from "react";
import { agregarLinea, CLAVE_BOLSA, fijarCantidad, leerLineas, quitarLinea, tallaDe, type LineaBolsa } from "@/lib/bolsa";
import type { Producto } from "@/lib/catalogo";

export function useBolsa() {
  const [lineas, setLineas] = useState<LineaBolsa[]>([]);
  const [lista, setLista] = useState(false);

  useEffect(() => {
    setLineas(leerLineas(localStorage.getItem(CLAVE_BOLSA)));
    setLista(true);
  }, []);

  useEffect(() => {
    if (!lista) return;
    localStorage.setItem(CLAVE_BOLSA, JSON.stringify(lineas));
  }, [lineas, lista]);

  return {
    lineas,
    agregar(producto: Producto, cantidad = 1) {
      setLineas((actual) => agregarLinea(actual, producto.codigo, tallaDe(producto), cantidad));
    },
    cambiar(codigo: string, talla: string, cantidad: number) {
      setLineas((actual) => fijarCantidad(actual, codigo, talla, cantidad));
    },
    quitar(codigo: string, talla: string) {
      setLineas((actual) => quitarLinea(actual, codigo, talla));
    },
  };
}
