import { MATERIAL_PENDIENTE, precioTexto, tienePrecio, type Producto } from "@/lib/catalogo";
import { FotoPendiente } from "./FotoPendiente";
import { FotoProducto } from "./FotoProducto";

type Props = { producto: Producto; onVer: () => void; onAgregar: () => void; prioridad?: boolean };

export function TarjetaProducto({ producto, onVer, onAgregar, prioridad = false }: Props) {
  const foto = producto.fotografias[0];
  const conPrecio = tienePrecio(producto);
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      <button type="button" onClick={onVer} className="relative block aspect-[4/5] overflow-hidden bg-muted" aria-label={`Ver ficha de ${producto.nombre}`}>
        {foto ? (
          <FotoProducto
            foto={foto}
            alt={producto.nombre}
            prioridad={prioridad}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <FotoPendiente />
        )}
        {producto.fotografias.length > 1 && (
          <span className="absolute top-2 right-2 rounded-full bg-card/90 px-2 py-0.5 text-[11px] font-medium">{producto.fotografias.length} fotos</span>
        )}
      </button>
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        {producto.grupo && <span className="text-[11px] font-medium tracking-[0.14em] text-secondary uppercase">{producto.grupo}</span>}
        <h3 className="font-display text-base leading-tight sm:text-lg">{producto.nombre}</h3>
        <p className={conPrecio ? "text-lg font-bold text-accent" : "text-sm font-medium text-muted-foreground italic"}>{precioTexto(producto)}</p>
        <p className="text-xs text-muted-foreground">
          {[producto.tallas.length ? `Talla ${producto.tallas.join(", ")}` : "", producto.material !== MATERIAL_PENDIENTE ? producto.material : "", "Por pedido"]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-3">
          <button type="button" onClick={onAgregar} className="rounded-md bg-primary px-2 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent">
            Agregar
          </button>
          <button type="button" onClick={onVer} className="rounded-md border border-input px-2 py-2.5 text-sm font-medium transition-colors hover:bg-muted">
            Ver ficha
          </button>
        </div>
      </div>
    </article>
  );
}
