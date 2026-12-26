import { useTextos } from "@/lib/idioma";
import { useEffect, useRef, useState } from "react";

const CLAVE = "cusco-en-tus-manos-llamita-apagada";
export const EVENTO_LLAMITA = "llamita:salta";

export function avisarLlamita() {
  window.dispatchEvent(new Event(EVENTO_LLAMITA));
}

export function Llamita() {
  const { tr } = useTextos();
  const [puede, setPuede] = useState(false);
  const [apagada, setApagada] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const cuerpo = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fino = window.matchMedia("(hover: hover) and (pointer: fine)");
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)");
    const revisar = () => setPuede(fino.matches && !quieto.matches);
    revisar();
    setApagada(localStorage.getItem(CLAVE) === "1");
    fino.addEventListener("change", revisar);
    quieto.addEventListener("change", revisar);
    return () => {
      fino.removeEventListener("change", revisar);
      quieto.removeEventListener("change", revisar);
    };
  }, []);

  const activa = puede && !apagada;

  useEffect(() => {
    if (!activa) return;
    const destino = { x: window.innerWidth - 120, y: window.innerHeight - 120 };
    const pos = { ...destino };
    let mira = 1;
    let frame = 0;
    let tiempoCuriosa = 0;
    const mover = (e: PointerEvent) => {
      destino.x = e.clientX + 22;
      destino.y = e.clientY + 18;
    };
    const sobre = (e: PointerEvent) => {
      const el = e.target instanceof Element ? e.target.closest("button, a") : null;
      if (!el || !cuerpo.current) return;
      window.clearTimeout(tiempoCuriosa);
      cuerpo.current.classList.add("llamita-curiosa");
      tiempoCuriosa = window.setTimeout(() => cuerpo.current?.classList.remove("llamita-curiosa"), 500);
    };
    const saltar = () => {
      const c = cuerpo.current;
      if (!c) return;
      c.classList.remove("llamita-salta");
      void c.offsetWidth;
      c.classList.add("llamita-salta");
    };
    const paso = () => {
      const dx = destino.x - pos.x;
      pos.x += dx * 0.08;
      pos.y += (destino.y - pos.y) * 0.08;
      if (Math.abs(dx) > 2) mira = dx > 0 ? 1 : -1;
      if (caja.current) caja.current.style.transform = `translate3d(${pos.x}px, ${pos.y}px, 0) scaleX(${mira})`;
      frame = requestAnimationFrame(paso);
    };
    window.addEventListener("pointermove", mover, { passive: true });
    document.addEventListener("pointerover", sobre, { passive: true });
    window.addEventListener(EVENTO_LLAMITA, saltar);
    frame = requestAnimationFrame(paso);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(tiempoCuriosa);
      window.removeEventListener("pointermove", mover);
      document.removeEventListener("pointerover", sobre);
      window.removeEventListener(EVENTO_LLAMITA, saltar);
    };
  }, [activa]);

  if (!puede) return null;

  const alternar = () => {
    const nueva = !apagada;
    setApagada(nueva);
    localStorage.setItem(CLAVE, nueva ? "1" : "0");
  };

  return (
    <>
      {activa && (
        <div ref={caja} aria-hidden="true" className="pointer-events-none fixed top-0 left-0 z-[60] will-change-transform">
          <div ref={cuerpo}>
            <svg width="44" height="48" viewBox="0 0 44 48">
              <g className="fill-card stroke-foreground" strokeWidth="1.6" strokeLinejoin="round">
                <path d="M6 26c0-6 5-9 13-9h8v14c0 4-3 6-7 6H12c-4 0-6-4-6-11z" />
                <path d="M10 36v9M15 36v9M21 36v9M25 34v11" fill="none" strokeLinecap="round" />
                <g className="llamita-cabeza">
                  <path d="M24 20V9c0-3 2-5 5-5h3c3 0 5 2 5 5v2l3 2-3 2h-5v5z" />
                  <path d="M28 4l-1-4 3 3M33 4l1-4 2 4" fill="none" />
                  <circle cx="33" cy="9" r="1.2" className="fill-foreground stroke-none" />
                </g>
              </g>
              <path d="M8 24h18M8 28h18" className="stroke-primary" strokeWidth="2" />
              <path d="M10 26l2-2 2 2 2-2 2 2 2-2 2 2 2-2" className="stroke-accent" fill="none" strokeWidth="1.2" />
            </svg>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={alternar}
        aria-pressed={!apagada}
        aria-label={apagada ? tr("Mostrar llamita") : tr("Ocultar llamita")}
        className="fixed bottom-4 left-4 z-40 grid h-12 w-12 place-items-center rounded-full border border-border bg-card/95 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-card"
      >
        <svg viewBox="0 0 44 48" className="h-7 w-7" aria-hidden="true">
          <g className="fill-card stroke-foreground" strokeWidth="1.6" strokeLinejoin="round">
            <path d="M6 26c0-6 5-9 13-9h8v14c0 4-3 6-7 6H12c-4 0-6-4-6-11z" />
            <path d="M10 36v9M15 36v9M21 36v9M25 34v11" fill="none" strokeLinecap="round" />
            <path d="M24 20V9c0-3 2-5 5-5h3c3 0 5 2 5 5v2l3 2-3 2h-5v5z" />
          </g>
          <path d="M8 24h16M8 28h16" className="stroke-primary" strokeWidth="2" />
          {!apagada && <path d="M30 8l10 10M40 8L30 18" className="stroke-accent" strokeWidth="2.4" strokeLinecap="round" />}
        </svg>
      </button>
    </>
  );
}
