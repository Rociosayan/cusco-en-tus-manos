import { useTextos } from "@/lib/idioma";
type Props = { valor: number; onCambiar: (n: number) => void; max: number; etiqueta: string };

export function Cantidad({ valor, onCambiar, max, etiqueta }: Props) {
  const { tr } = useTextos();
  const boton = "grid h-10 w-10 place-items-center text-lg transition-colors hover:bg-muted disabled:opacity-40";
  return (
    <div role="group" aria-label={etiqueta} className="inline-flex shrink-0 items-center rounded-md border border-input bg-card">
      <button type="button" className={boton} onClick={() => onCambiar(valor - 1)} disabled={valor <= 1} aria-label={tr("Quitar una")}>−</button>
      <input
        type="number"
        inputMode="numeric"
        min={1}
        max={max}
        value={valor}
        aria-label={tr("Cantidad")}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isInteger(n) && n >= 1) onCambiar(Math.min(max, n));
        }}
        className="h-10 w-12 [appearance:textfield] bg-transparent text-center font-medium outline-hidden [&::-webkit-inner-spin-button]:appearance-none"
      />
      <button type="button" className={boton} onClick={() => onCambiar(valor + 1)} disabled={valor >= max} aria-label={tr("Agregar una")}>+</button>
    </div>
  );
}
