import { useTextos } from "@/lib/idioma";
import { MATERIAL_PENDIENTE, precioTexto, tienePrecio, type Producto } from "@/lib/catalogo";
import { FotoPendiente } from "./FotoPendiente";
import { FotoProducto } from "./FotoProducto";

type Props = { desdeFavoritos?: boolean; producto: Producto; onVer: () => void; onAgregar: () => void; prioridad?: boolean; favorito?: boolean; onFavorito?: () => void };

export function TarjetaProducto({ desdeFavoritos, producto, onVer, onAgregar, prioridad = false, favorito = false, onFavorito }: Props) {
  const { tr, nombre } = useTextos();
  const foto = producto.fotografias[0];
  const conPrecio = tienePrecio(producto);
  return (
    <article className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card">
      <button type="button" onClick={onVer} className="relative block aspect-[4/5] overflow-hidden bg-muted" aria-label={`${tr("Ver ficha de")} ${nombre(producto)}`}>
        {foto ? (
          <FotoProducto
            foto={foto}
            alt={nombre(producto)}
            prioridad={prioridad}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <FotoPendiente />
        )}
        {producto.fotografias.length > 1 && (
          <span className="absolute top-2 right-2 rounded-full bg-card/90 px-2 py-0.5 text-[11px] font-medium">{producto.fotografias.length} {tr("fotos")}</span>
        )}
      </button>
      <div className="flex flex-1 flex-col gap-1 p-3 sm:p-4">
        {producto.grupo && <span className="text-[11px] font-medium tracking-[0.14em] text-secondary uppercase">{tr(producto.grupo)}</span>}
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-base leading-tight sm:text-lg">{nombre(producto)}</h3>
          {onFavorito && (
            <button
              type="button"
              onClick={onFavorito}
              aria-pressed={favorito}
              aria-label={favorito ? tr("Quitar de favoritos") : tr("Agregar a favoritos")}
              className={`grid h-9 w-9 shrink-0 place-items-center rounded-full border text-lg leading-none ${favorito ? "border-primary bg-primary/10 text-primary" : "border-input text-muted-foreground hover:bg-muted"}`}
            >
              <span aria-hidden="true">{favorito ? "♥" : "♡"}</span>
            </button>
          )}
        </div>
        <p className={conPrecio ? "text-lg font-bold text-accent" : "text-sm font-medium text-muted-foreground italic"}>{tr(precioTexto(producto))}</p>
        <p className="text-xs text-muted-foreground">
          {[producto.tallas.length ? `${tr("Talla")} ${producto.tallas.join(", ")}` : "", producto.material !== MATERIAL_PENDIENTE ? tr(producto.material) : "", tr("Por pedido")]
            .filter(Boolean)
            .join(" · ")}
        </p>
        <div className={desdeFavoritos ? "mt-auto grid gap-2 pt-3" : "mt-auto grid grid-cols-2 gap-2 pt-3"}>
          <button type="button" onClick={onAgregar} className="rounded-md bg-primary px-2 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-accent">
            {desdeFavoritos ? tr("Agregar a la bolsa") : tr("Agregar")}
          </button>
          <button type="button" onClick={onVer} className="rounded-md border border-input px-2 py-2.5 text-sm font-medium transition-colors hover:bg-muted">
            {tr("Ver ficha")}
          </button>
        </div>
      </div>
    </article>
  );
}
