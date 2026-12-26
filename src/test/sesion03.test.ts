import { expect, it } from "vitest";
import { productos } from "@/lib/catalogo";
import { agregarLinea, fijarCantidad, quitarLinea, totalBolsa, tallaDe, CLAVE_BOLSA } from "@/lib/bolsa";
import { alternarFavorito, leerFavoritos, CLAVE_FAVORITOS } from "@/lib/favoritos";

it("guarda solo códigos válidos y permite desmarcar sin afectar la bolsa", () => {
  const codigo = productos[0]!.codigo;
  expect(String(CLAVE_FAVORITOS)).not.toBe(CLAVE_BOLSA);
  expect(leerFavoritos("incompleto")).toEqual([]);
  expect(leerFavoritos(JSON.stringify([codigo, codigo, "inexistente", null]))).toEqual([codigo]);
  expect(alternarFavorito(alternarFavorito([], codigo), codigo)).toEqual([]);
});

it("verifica el recorrido 120, 60 y 0 con la Chompa de llamas", () => {
  const prenda = productos.find(p => p.nombre === "Chompa de llamas")!;
  const talla = tallaDe(prenda);
  const dos = agregarLinea([], prenda.codigo, talla, 2);
  const una = fijarCantidad(dos, prenda.codigo, talla, 1);
  expect([dos, una, quitarLinea(una, prenda.codigo, talla)].map(totalBolsa)).toEqual([120, 60, 0]);
});
