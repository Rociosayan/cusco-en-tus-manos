import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { buscarProducto, precioTexto, soles, tienePrecio } from "@/lib/catalogo";
import { subtotalLinea, totalBolsa, unidades, type LineaBolsa } from "@/lib/bolsa";
import { Cantidad } from "./Cantidad";

type Props = {
  abierta: boolean;
  onAbrir: (abierta: boolean) => void;
  lineas: LineaBolsa[];
  onCambiar: (codigo: string, talla: string, cantidad: number) => void;
  onQuitar: (codigo: string, talla: string) => void;
};

function irAlPrincipio(intento = 0) {
  window.setTimeout(() => {
    if (document.body.hasAttribute("data-scroll-locked") && intento < 15) {
      irAlPrincipio(intento + 1);
      return;
    }
    history.replaceState(null, "", `${location.pathname}${location.search}#inicio`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 40);
}

export function Bolsa({ abierta, onAbrir, lineas, onCambiar, onQuitar }: Props) {
  const total = totalBolsa(lineas);
  const elegirPrendas = () => {
    onAbrir(false);
    irAlPrincipio();
  };
  return (
    <Sheet open={abierta} onOpenChange={onAbrir}>
      <SheetContent onOpenAutoFocus={(event) => event.preventDefault()} onCloseAutoFocus={(event) => event.preventDefault()} className="flex w-full flex-col gap-0 overflow-hidden bg-[#FBF6EC] p-0 text-[#2E1D17] sm:max-w-md">
        <SheetHeader className="border-b border-[#E1D6C6] px-5 py-5 pr-12 text-left">
          <SheetTitle className="font-display text-2xl text-[#2E1D17]">Bolsa</SheetTitle>
          <SheetDescription className="text-[#2E1D17]/70">
            {unidades(lineas) === 0 ? "Todavía no hay prendas." : `${unidades(lineas)} ${unidades(lineas) === 1 ? "prenda" : "prendas"}`}
          </SheetDescription>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {lineas.length === 0 ? (
            <div className="flex flex-col items-start gap-4">
              <p className="text-sm text-[#2E1D17]/70">La bolsa está vacía.</p>
              <button type="button" onClick={elegirPrendas} className="rounded-full bg-[#7A1E2C] px-5 py-2.5 text-sm font-medium text-[#FBF6EC] transition-colors hover:bg-[#641824]">
                Elegir prendas
              </button>
            </div>
          ) : (
            <ul className="flex flex-col gap-4">
              {lineas.map((linea) => {
                const producto = buscarProducto(linea.codigo);
                if (!producto) return null;
                const subtotal = subtotalLinea(linea);
                return (
                  <li key={`${linea.codigo}-${linea.talla}`} className="border-b border-[#E1D6C6] pb-4">
                    <p className="font-medium">{producto.nombre}</p>
                    {linea.talla && <p className="text-sm text-[#2E1D17]/70">Talla {linea.talla}</p>}
                    <p className="text-sm text-[#2E1D17]/70">{tienePrecio(producto) ? precioTexto(producto) : "Precio por confirmar"}</p>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <Cantidad valor={linea.cantidad} max={99} onCambiar={(n) => onCambiar(linea.codigo, linea.talla, n)} etiqueta={`Cantidad de ${producto.nombre}`} />
                      <p className="font-semibold">{tienePrecio(producto) ? soles(subtotal) : "—"}</p>
                    </div>
                    <button type="button" onClick={() => onQuitar(linea.codigo, linea.talla)} className="mt-2 text-sm font-medium text-[#7A1E2C] underline underline-offset-2">
                      Eliminar
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <div className="border-t border-[#E1D6C6] px-5 py-4">
          <p className="flex items-center justify-between text-lg font-semibold">
            <span>Total</span>
            <span>{soles(total)}</span>
          </p>
          {lineas.length > 0 && (
            <button type="button" onClick={elegirPrendas} className="mt-3 text-sm font-medium text-[#7A1E2C] underline underline-offset-2">
              Elegir prendas
            </button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
