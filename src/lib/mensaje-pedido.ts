import { nombreProducto, type Idioma } from "./idioma";
import { buscarProducto, tienePrecio } from "@/lib/catalogo";
import { subtotalLinea, totalBolsa, type LineaBolsa } from "@/lib/bolsa";

export type DatosMensaje = {
  nombre: string;
  ciudad: string;
  observacion: string;
};

function solesMensaje(monto: number): string {
  return `S/ ${monto.toFixed(2).replace(".", ",")}`;
}

function detalleLinea(linea: LineaBolsa): string | null {
  const producto = buscarProducto(linea.codigo);
  if (!producto) return null;
  const talla = linea.talla ? `, talla ${linea.talla}` : "";
  if (!tienePrecio(producto)) {
    const cantidad = linea.cantidad === 1 ? "una" : String(linea.cantidad);
    return `${cantidad} ${producto.nombre}${talla}, con precio por confirmar`;
  }
  const unitario = solesMensaje(producto.precioVentaPen);
  const subtotal = solesMensaje(subtotalLinea(linea));
  if (linea.cantidad === 1) {
    return `una ${producto.nombre}${talla}, a ${unitario}`;
  }
  return `${linea.cantidad} unidades de ${producto.nombre}${talla}, a ${unitario} cada una, subtotal ${subtotal}`;
}

export function armarMensajePedido(datos: DatosMensaje, lineas: LineaBolsa[], idioma: Idioma = "es"): string {
  const nombre = datos.nombre.trim();
  const ciudad = datos.ciudad.trim();
  const observacion = datos.observacion.trim();
  if (idioma === "en") {
    const items = lineas.map(l => {
      const p = buscarProducto(l.codigo);
      if (!p) return "";
      const size = l.talla ? `, size ${l.talla}` : "";
      const price = tienePrecio(p) ? `S/ ${p.precioVentaPen.toFixed(2)} each, subtotal S/ ${subtotalLinea(l).toFixed(2)}` : "price to be confirmed";
      return `${l.cantidad} × ${nombreProducto(p, idioma)}${size}, ${price}`;
    });
    return [`Hello, I’m ${nombre}. I’d like to order:`, ...items,
      `Items total: S/ ${totalBolsa(lineas).toFixed(2)}. Delivery city: ${ciudad}.`,
      observacion && `Note: ${observacion}`, "Could you confirm availability and shipping costs?"].filter(Boolean).join("\n");
  }
  const detalles = lineas.map(detalleLinea).filter((texto): texto is string => !!texto);
  const pedido = detalles.length === 1 ? detalles[0] : detalles.join("; ");
  const total = solesMensaje(totalBolsa(lineas));
  const partes = [
    `Hola, soy ${nombre}.`,
    `Quisiera pedir ${pedido}.`,
    lineas.length === 1 && lineas[0]?.cantidad === 1
      ? `El subtotal y el total son ${total}.`
      : `El total es ${total}.`,
    `La entrega sería en ${ciudad}.`,
  ];
  if (observacion) partes.push(`Observación: ${observacion}.`);
  partes.push("¿Podrían confirmarme la disponibilidad?");
  return partes.join(" ");
}
