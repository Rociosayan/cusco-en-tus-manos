import { useId } from "react";
import urls from "@/data/redes.json";
import { perfil, type Red } from "@/lib/redes";
import { useTextos } from "@/lib/idioma";

const nota = "M13 2h3a6 6 0 0 0 6 6v3a9 9 0 0 1-6-2v7a6.5 6.5 0 1 1-8-6.3V13a3.2 3.2 0 1 0 5 3z";

function IconoSocial({ red }: { red: Red }) {
  const id = useId();
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      {red === "Instagram" && (
        <>
          <defs>
            <radialGradient id={id} cx="22%" cy="107%" r="115%">
              <stop stopColor="#FFDC80" />
              <stop offset=".28" stopColor="#F77737" />
              <stop offset=".55" stopColor="#FD1D1D" />
              <stop offset=".75" stopColor="#C13584" />
              <stop offset="1" stopColor="#833AB4" />
            </radialGradient>
          </defs>
          <rect width="24" height="24" rx="6" fill={`url(#${id})`} />
          <g fill="none" stroke="white" strokeWidth="1.7">
            <rect x="4" y="4" width="16" height="16" rx="4.6" />
            <circle cx="12" cy="12" r="3.9" />
          </g>
          <circle cx="17.2" cy="6.9" r="1.1" fill="white" />
        </>
      )}
      {red === "TikTok" && (
        <>
          <rect width="24" height="24" rx="6" fill="#000000" />
          <g transform="translate(1.3 1.4) scale(.85)">
            <path d={nota} fill="#25F4EE" transform="translate(-1 -1)" />
            <path d={nota} fill="#FE2C55" transform="translate(1 1)" />
            <path d={nota} fill="white" />
          </g>
        </>
      )}
      {red === "Facebook" && (
        <>
          <circle cx="12" cy="12" r="12" fill="#0866FF" />
          <path fill="white" d="M14 23.83V15h2.95l.55-3.5H14V9.35c0-1.06.52-1.95 2.06-1.95H18V4.46A20 20 0 0 0 15.1 4C12 4 10 5.84 10 9.2v2.3H7V15h3v8.83a12 12 0 0 0 4 0Z" />
        </>
      )}
    </svg>
  );
}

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
          const icono = <IconoSocial red={red} />;
          return (
            <li key={red}>
              {href ? (
                <a aria-label={red} href={href} target="_blank" rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-2 text-sm hover:underline focus-visible:outline-2">
                  {icono}{red}
                </a>
              ) : (
                <span role="img" aria-label={red} className="block">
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
