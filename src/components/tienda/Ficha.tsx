import { useTextos } from "@/lib/idioma";
import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MATERIAL_PENDIENTE, precioTexto, productos, tienePrecio, type Producto } from "@/lib/catalogo";
import { FotoPendiente } from "./FotoPendiente";
import { Cantidad } from "./Cantidad";
import { FotoProducto } from "./FotoProducto";
import { MAX_CANTIDAD, tallaDe, type LineaBolsa } from "@/lib/bolsa";

type Props = { lineas: LineaBolsa[]; onVerBolsa: () => void; idioma: "es" | "en"; producto: Producto | null; onCerrar: () => void; onAgregar: (producto: Producto, cantidad: number) => void };

export function Ficha({ producto, onCerrar, onAgregar, lineas, onVerBolsa, idioma }: Props) {
  const { tr, nombre, detalle, en } = useTextos();
  const [aviso, setAviso] = useState("");
  function agregar(item: Producto, unidades: number) {
    const anterior = lineas.find(l => l.codigo === item.codigo && l.talla === tallaDe(item))?.cantidad ?? 0;
    const suma = Math.min(unidades, MAX_CANTIDAD - anterior);
    if (suma > 0) onAgregar(item, suma);
  
    const titulo = suma > 0 ? (en ? "✓ Added to bag" : "✓ Agregaste a la bolsa") : (en ? "Quantity limit reached" : "Límite alcanzado");
    setAviso(titulo + " · " + nombre(item) + " × " + (anterior + suma));
  }
  const [foto, setFoto] = useState(0);
  const [cantidad, setCantidad] = useState(1);
  const [ampliada, setAmpliada] = useState(false);
  useEffect(() => {
    setAviso("");
    setFoto(0);
    setCantidad(1);
    setAmpliada(false);
  }, [producto?.codigo]);

  const actual = producto?.fotografias[foto];
  const esAccesorio = producto?.categoria === "Accesorios";
  const sugerirVinchas = producto?.publicoObjetivo === "mujer" && (producto.categoria === "Chompas" || producto.categoria === "Ponchos");
  const vinchas = productos.filter((p) => p.grupo === "Vinchas");

  return (
    <Dialog open={!!producto} onOpenChange={(o) => !o && onCerrar()}>
      <DialogContent className="max-h-[92dvh] w-[calc(100%-1.5rem)] max-w-4xl overflow-y-auto p-0 sm:rounded-xl">
        {producto && (
          <div className="grid md:grid-cols-2">
            <div className="bg-muted">
              <div className="relative aspect-[4/5]">
                {actual ? (
                  <button type="button" onClick={() => setAmpliada(true)} className="block h-full w-full cursor-zoom-in" aria-label={tr("Ampliar foto")}>
                    <FotoProducto foto={actual} alt={`${nombre(producto)}, ${tr("foto")} ${foto + 1}`} className="h-full w-full object-cover" />
                  </button>
                ) : (
                  <FotoPendiente />
                )}
              </div>
              {producto.fotografias.length > 1 && (
                <div className="flex gap-2 p-3">
                  {producto.fotografias.map((f, i) => (
                    <button
                      key={f.ruta}
                      type="button"
                      onClick={() => setFoto(i)}
                      aria-label={`${tr("Ver foto")} ${i + 1}`}
                      aria-pressed={i === foto}
                      className={`h-16 w-14 overflow-hidden rounded border-2 ${i === foto ? "border-primary" : "border-transparent opacity-70"}`}
                    >
                      <FotoProducto foto={f} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="flex flex-col gap-4 p-5 sm:p-7">
              <div>
                <p className="text-xs font-medium tracking-[0.16em] text-secondary uppercase">{tr(producto.grupo ?? producto.categoria)}</p>
                <DialogTitle className="font-display mt-1 text-2xl leading-tight font-semibold sm:text-3xl">{nombre(producto)}</DialogTitle>
                <p className={`mt-2 ${tienePrecio(producto) ? "text-2xl font-bold text-accent" : "text-lg text-muted-foreground italic"}`}>{tr(precioTexto(producto))}</p>
              </div>
              <DialogDescription className="text-base text-foreground/85">{detalle(producto)}</DialogDescription>
              <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 rounded-lg bg-muted/60 p-4 text-sm">
                <dt className="text-muted-foreground">Material</dt>
                <dd>{producto.material === MATERIAL_PENDIENTE ? tr("Por confirmar") : tr(producto.material)}</dd>
                <dt className="text-muted-foreground">{tr("Talla")}</dt>
                <dd>{producto.tallas.length ? producto.tallas.join(", ") : tr("Se confirma al coordinar")}</dd>
                <dt className="text-muted-foreground">{tr("Modalidad")}</dt>
                <dd>{tr("Por pedido, según el diseño de la foto")}</dd>
              </dl>
              {esAccesorio && producto.grupo !== "Vinchas" && <p className="text-sm text-muted-foreground">{tr("Si hay varios modelos o colores en la foto, indica cuál quieres en la nota del pedido.")}</p>}
              <div className="mt-auto flex flex-col gap-3 sm:flex-row sm:items-center">
                <Cantidad valor={cantidad} onCambiar={setCantidad} max={MAX_CANTIDAD} etiqueta={`${tr("Cantidad de")} ${nombre(producto)}`} />
                <button
                  type="button"
                  onClick={() => agregar(producto, cantidad)}
                  className="flex-1 rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground transition-colors hover:bg-accent"
                >
                  {tr("Agregar a la bolsa")}
                </button>
              </div>
              <p className="text-sm text-foreground">{tr("Entrega en tu hotel en Cusco. Coordinamos el día por WhatsApp.")}</p>
              <p className="text-xs text-muted-foreground">{tr("Agregar a la bolsa no reserva la prenda ni confirma la compra. La disponibilidad, el pago y el envío se confirman al coordinar el pedido.")}</p>
              {sugerirVinchas && vinchas.length > 0 && (
                <div className="rounded-lg border border-border bg-muted/40 p-4">
                  <p className="font-display text-lg font-semibold">{tr("Completa tu conjunto con una vincha")}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{tr("Es opcional y se agrega por separado a la bolsa.")}</p>
                  <div className="mt-3 grid gap-2">
                    {vinchas.slice(0, 4).map((vincha) => (
                      <div key={vincha.codigo} className="flex items-center gap-3 rounded-md bg-card p-2">
                        {vincha.fotografias[0] && <FotoProducto foto={vincha.fotografias[0]} alt="" className="h-14 w-14 rounded object-cover" />}
                        <div className="min-w-0 flex-1 text-sm"><p className="font-medium">{nombre(vincha)}</p><p className="text-muted-foreground">{tr(precioTexto(vincha))}</p></div>
                        <button type="button" onClick={() => agregar(vincha, 1)} className="rounded-md border border-primary px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10" aria-label={en ? `Add ${nombre(vincha)} separately` : `Agregar ${nombre(vincha)} por separado`}>{tr("Agregar")}</button>
                      </div>
                    ))}
                  </div>
                  <a href="#vinchas" onClick={onCerrar} className="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-2">{tr("Ver todas las vinchas")}</a>
                </div>
              )}
              {actual && <p className="text-xs text-muted-foreground">{tr("Imagen de referencia del diseño.")}</p>}
            </div>
          </div>
        )}
        {aviso && (
          <div className="sticky bottom-0 z-10 flex items-center justify-between gap-3 border-t border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-950">
            <span role="status" aria-live="polite" aria-atomic="true">{aviso}</span>
            <button type="button" onClick={onVerBolsa} className="shrink-0 rounded-lg bg-emerald-800 px-3 py-3 text-white hover:bg-emerald-900">
              {idioma === "en" ? "View bag" : "Ver bolsa"}
            </button>
          </div>
        )}
        {ampliada && actual && producto && (
          <button type="button" onClick={() => setAmpliada(false)} aria-label={tr("Cerrar foto ampliada")} className="fixed inset-0 z-[70] flex cursor-zoom-out items-center justify-center bg-foreground/90 p-4">
            <FotoProducto foto={actual} alt={nombre(producto)} className="max-h-full max-w-full object-contain" />
          </button>
        )}
      </DialogContent>
    </Dialog>
  );
}
