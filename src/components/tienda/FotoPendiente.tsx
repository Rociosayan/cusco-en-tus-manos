import { useTextos } from "@/lib/idioma";
import { MarcaAndina } from "./Marca";

export function FotoPendiente() {
  const { tr } = useTextos();
  return (
    <div role="img" aria-label={tr("Foto pendiente")} className="textura-andina flex h-full w-full flex-col items-center justify-center gap-2 bg-ivory-deep text-muted-foreground">
      <MarcaAndina className="h-10 w-10 opacity-60" />
      <span className="text-sm">{tr("Foto pendiente")}</span>
    </div>
  );
}
