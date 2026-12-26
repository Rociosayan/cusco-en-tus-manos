import { expect, it } from "vitest";
import { agregarLinea, fijarCantidad, leerLineas, quitarLinea, totalBolsa } from "@/lib/bolsa";
import { productos, tienePrecio } from "@/lib/catalogo";
import { armarMensajePedido } from "@/lib/mensaje-pedido";

it("acumula sin modificar la bolsa anterior y distingue tallas", () => {
  const inicial = agregarLinea([], "A", "M");
  const doble = agregarLinea(inicial, "A", "M");
  expect(inicial[0]?.cantidad).toBe(1);
  expect(doble).toEqual([{ codigo: "A", talla: "M", cantidad: 2 }]);
  const dos = agregarLinea(doble, "A", "L");
  expect(quitarLinea(dos, "A", "L")).toEqual(doble);
  expect(agregarLinea(doble, "A", "M", 100)[0]?.cantidad).toBe(99);
  expect(fijarCantidad(doble, "A", "M", 0)).toEqual(doble);
});

it("restaura dos productos y conserva el total y los datos en el mensaje", () => {
  const [a, b] = productos.filter(tienePrecio);
  if (!a || !b) throw new Error("Faltan productos con precio");
  const bolsa = agregarLinea(agregarLinea([], a.codigo, "M"), b.codigo, "L");
  const pedido = fijarCantidad(leerLineas(JSON.stringify(bolsa)), a.codigo, "M", 2);
  const total = a.precioVentaPen * 2 + b.precioVentaPen;
  expect(totalBolsa(pedido)).toBe(total);
  const texto = armarMensajePedido({ nombre: "Ana", ciudad: "Cusco", observacion: "Por la tarde" }, pedido);
  for (const dato of [a.nombre, b.nombre, "Ana", "Cusco", "Por la tarde", total.toFixed(2).replace(".", ",")]) {
    expect(texto).toContain(dato);
  }
});
