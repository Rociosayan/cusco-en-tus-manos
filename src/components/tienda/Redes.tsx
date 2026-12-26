import urls from "@/data/redes.json";
import { perfil, type Red } from "@/lib/redes";
import { useTextos } from "@/lib/idioma";

const iconos = {
  Instagram: <g fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".5"/></g>,
  Facebook: <path d="M14 22v-9h3l.5-4H14V7c0-1.2.4-2 2-2h2V2h-3c-3.4 0-5 2-5 5v2H7v4h3v9z"/>,
  TikTok: <path d="M13 2h3a6 6 0 0 0 6 6v3a9 9 0 0 1-6-2v7a6.5 6.5 0 1 1-8-6.3V13a3.2 3.2 0 1 0 5 3z"/>,
};

export function Redes({ pie = false, cuentas = urls }: { pie?: boolean; cuentas?: Record<Red,string> }) {
  const { tr } = useTextos();
  const enlaces = (Object.keys(iconos) as Red[]).flatMap(red => {
    const href = perfil(red, cuentas[red]);
    return href ? [<a key={red} href={href} target="_blank" rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm hover:underline focus-visible:outline-2">
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="size-5">{iconos[red]}</svg>{red}
    </a>] : [];
  });
  if (!enlaces.length) return null;
  return <nav aria-label={tr("Síguenos")} className={pie ? "mx-auto max-w-6xl px-4 pb-24" : "mt-5 border-t pt-4"}>
    <p className="font-semibold">{tr("Síguenos")}</p><div className="flex flex-wrap gap-1">{enlaces}</div>
  </nav>;
}
