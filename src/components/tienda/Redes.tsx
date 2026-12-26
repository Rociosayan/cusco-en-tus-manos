import urls from "@/data/redes.json";
import { perfil, type Red } from "@/lib/redes";
import { useTextos } from "@/lib/idioma";

const iconos = {
  Instagram: <g fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17" cy="7" r=".5"/></g>,
  Facebook: <path d="M14 22v-9h3l.5-4H14V7c0-1.2.4-2 2-2h2V2h-3c-3.4 0-5 2-5 5v2H7v4h3v9z"/>,
  TikTok: <path d="M13 2h3a6 6 0 0 0 6 6v3a9 9 0 0 1-6-2v7a6.5 6.5 0 1 1-8-6.3V13a3.2 3.2 0 1 0 5 3z"/>,
};

const orden: Red[] = ["Instagram", "TikTok", "Facebook"];

export function Redes({ cabecera = false, pie = false, cuentas = urls }: { cabecera?: boolean; pie?: boolean; cuentas?: Record<Red, string> }) {
  const { en, tr } = useTextos();
  const redes = orden.map(red => ({ red, href: perfil(red, cuentas[red]) }));
  const titulo = redes.every(r => r.href) ? tr("Síguenos") : en ? "Social media" : "Redes sociales";
  return (
    <div className={cabecera ? "order-last flex w-full justify-center pt-1 min-[600px]:order-none min-[600px]:w-auto min-[600px]:flex-1 min-[600px]:pt-0 min-[1620px]:flex-none" : pie ? "mx-auto max-w-6xl px-4 pb-24" : "mt-5 border-t pt-4"}>
      {!cabecera && <p className="text-xs font-semibold uppercase tracking-wider">{titulo}</p>}
      <ul aria-label={titulo} className={cabecera ? "flex items-center gap-3 sm:gap-4" : "mt-3 flex flex-wrap items-center gap-x-5 gap-y-3"}>
        {redes.map(({ red, href }) => {
          const icono = (
            <svg viewBox="0 0 24 24" fill="currentColor" className="size-6" aria-hidden="true">
              {iconos[red]}
            </svg>
          );
          return (
            <li key={red}>
              {href ? (
                <a aria-label={red} href={href} target="_blank" rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-sm hover:underline focus-visible:outline-2">
                  {icono}{red}
                </a>
              ) : (
                <span role="img" aria-label={red} className={cabecera ? "block text-current" : pie ? "block text-background" : "block text-primary"}>
                  {icono}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
