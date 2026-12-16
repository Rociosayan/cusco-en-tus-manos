import { MarcaAndina } from "./Marca";

export function FotoPendiente() {
  return (
    <div role="img" aria-label="Foto pendiente" className="textura-andina flex h-full w-full flex-col items-center justify-center gap-2 bg-ivory-deep text-muted-foreground">
      <MarcaAndina className="h-10 w-10 opacity-60" />
      <span className="text-sm">Foto pendiente</span>
    </div>
  );
}
