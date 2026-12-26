import { Redes } from "@/components/tienda/Redes";
import { textos, IdiomaContext } from "@/lib/idioma";
import { createIsomorphicFn } from "@tanstack/react-start";
import { getRequestUrl } from "@tanstack/react-start/server";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Bolsa } from "@/components/tienda/Bolsa";
import { Contacto } from "@/components/tienda/Contacto";
import { Ficha } from "@/components/tienda/Ficha";
import { FranjaAndina } from "@/components/tienda/FranjaAndina";
import { Nosotros } from "@/components/tienda/Nosotros";
import { Llamita } from "@/components/tienda/Llamita";
import { TarjetaProducto } from "@/components/tienda/TarjetaProducto";
import { FotoProducto } from "@/components/tienda/FotoProducto";
import { toast } from "sonner";
import { MAX_CANTIDAD, tallaDe, unidades } from "@/lib/bolsa";
import { buscarProducto, precioMinimo, productos, rutaImagen, soles, type Producto } from "@/lib/catalogo";
import { useBolsa } from "@/lib/use-bolsa";
import { useFavoritos } from "@/lib/use-favoritos";

const WHATSAPP = "https://wa.me/message/DBVSXH6HES4EO1";

function normalizarBusqueda(texto: string) {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("es");
}

const portada = [
  { src: "/imagenes/ponchos/01-poncho-portada.jpg", alt: "Poncho crema con llamas y vincha, frente a la iglesia" },
  { src: "/imagenes/chompas/02-chompa-de-llamas.jpg", alt: "Chompa de llamas con vincha, frente a la iglesia" },
  { src: "/imagenes/ponchos/poncho-negro-llamas-varon-web.jpg", alt: "Poncho negro con llamas para varón" },
];

const copia = {
  es: {
    avisos: ["Tejido a mano en Chinchero", "Entrega en tu hotel", "Pedidos por WhatsApp"],
    avisoQuieto: "Tejido a mano en Chinchero · Entrega en tu hotel · Pedidos por WhatsApp",
    nav: [
      ["#chompas", "Chompas"],
      ["#ponchos", "Ponchos"],
      ["#vinchas", "Vinchas"],
      ["#accesorios", "Chalinas"],
      ["#kits", "Ideas para combinar"],
      ["#como-comprar", "Cómo comprar"],
      ["#nosotros", "Nosotros"],
      ["#contacto", "Contáctanos"],
    ],
    pedir: "Pedir por WhatsApp",
    menu: "Abrir menú",
    cerrar: "Cerrar menú",
    titulo: "Llévate los Andes contigo",
    subtitulo: "Chompas, ponchos y vinchas tejidos a mano en Chinchero, hechos a tu pedido",
    ver: "Ver colección",
    como: "Cómo comprar",
  },
  en: {
    avisos: ["Handwoven in Chinchero", "Delivery to your hotel", "Orders on WhatsApp"],
    avisoQuieto: "Handwoven in Chinchero · Delivery to your hotel · Orders on WhatsApp",
    nav: [
      ["#chompas", "Sweaters"],
      ["#ponchos", "Ponchos"],
      ["#vinchas", "Headbands"],
      ["#accesorios", "Scarves"],
      ["#kits", "Outfit ideas"],
      ["#como-comprar", "How to buy"],
      ["#nosotros", "About us"],
      ["#contacto", "Contact us"],
    ],
    pedir: "Order on WhatsApp",
    menu: "Open menu",
    cerrar: "Close menu",
    titulo: "Take the Andes with you",
    subtitulo: "Handwoven sweaters, ponchos and headbands from Chinchero, made to order",
    ver: "See the collection",
    como: "How to buy",
  },
} as const;

const siteOrigin = createIsomorphicFn()
  .server(() => getRequestUrl().origin)
  .client(() => window.location.origin);

const shareAlt = "Cusco en tus manos · Poncho andino y vincha en Cusco";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Cusco en tus manos · Chompas, ponchos y accesorios" },
      { name: "description", content: "Chompas, ponchos y accesorios cusqueños de mezcla de fibras, por pedido. Elige tus prendas y coordina tu pedido." },
      { property: "og:title", content: "Cusco en tus manos" },
      { property: "og:description", content: "Chompas, ponchos y accesorios cusqueños por pedido." },
      { property: "og:type", content: "website" },
      { property: "og:image", content: siteOrigin() + "/cusco-compartir.jpg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: shareAlt },
      { name: "twitter:image", content: siteOrigin() + "/cusco-compartir.jpg" },
      { name: "twitter:image:alt", content: shareAlt },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Tienda,
});

const kits = [
  { nombre: "Chompa con cierre, vincha gruesa y chalina", imagen: "/imagenes/kits/kit-vincha-gruesa-chompa-chalina-web.jpg", piezas: ["Chompa con cierre", "Vincha gruesa", "Chalina"] },
  { nombre: "Chompa crema, vincha tejida y chalina", imagen: "/imagenes/kits/kit-vincha-tejida-chompa-chalina-web.jpg", piezas: ["Chompa crema con llamas", "Vincha tejida", "Chalina"] },
];

const pasos = [
  { t: "Elige tus prendas", d: "Mira las fichas y agrega a tu bolsa las chompas, ponchos o accesorios que te gusten." },
  { t: "Revisa tu bolsa", d: "Ajusta cantidades. Las vinchas y la chalina de S/ 10 se suman al total; los artículos sin precio confirmado van aparte." },
  { t: "Prepara el pedido", d: "Completa tus datos y envía o copia el pedido para mandarlo a la tienda." },
  { t: "Coordinamos contigo", d: "Agregar a la bolsa no reserva ni cobra. Disponibilidad, pago y envío se confirman al coordinar el pedido." },
];

function Tienda() {
  const [idioma, cambiar] = useState<keyof typeof copia>("es");
  useEffect(() => {
    try { if (localStorage.getItem("cusco-idioma") === "en") cambiar("en"); } catch { /* Private browsing */ }
  }, []);
  useEffect(() => {
    document.documentElement.lang = idioma;
    document.title = idioma === "en" ? "Cusco en tus manos · Sweaters, ponchos and accessories" : "Cusco en tus manos · Chompas, ponchos y accesorios";
  }, [idioma]);
  function setIdioma(valor: keyof typeof copia) {
    if (valor !== idioma) { setBusqueda(""); toast.dismiss("bolsa-catalogo"); }
    cambiar(valor);
    try { localStorage.setItem("cusco-idioma", valor); } catch { /* Session only */ }
  }
  const { tr, nombre, en } = textos(idioma);
  const bolsa = useBolsa();

  function agregarDesdeCatalogo(...seleccion: Producto[]) {
    const piezas = seleccion.map((producto) => {
      const cantidad = bolsa.lineas.find(
        (linea) => linea.codigo === producto.codigo && linea.talla === tallaDe(producto),
      )?.cantidad ?? 0;
      return { producto, cantidad };
    });
    const limite = piezas.some(({ cantidad }) => cantidad >= MAX_CANTIDAD);
    if (!limite) {
      piezas.forEach(({ producto }) => bolsa.agregar(producto));
    }
    const titulo = limite
      ? (en ? "Quantity limit reached. Nothing added." : "Límite alcanzado. No se agregó nada.")
      : piezas.length === 2
        ? (en ? "Both items added to bag" : "Agregaste las dos piezas a la bolsa")
        : (en ? "Added to bag" : "Agregaste a la bolsa");
    const avisar = limite ? toast.warning : toast.success;
    avisar(titulo, {
      id: "bolsa-catalogo",
      duration: piezas.length === 2 ? 6000 : 4500,
      description: (
        <span className="grid gap-1">
          {piezas.map(({ producto, cantidad }) => (
            <span key={producto.codigo}>{nombre(producto)} × {limite ? cantidad : cantidad + 1}</span>
          ))}
        </span>
      ),
      style: limite ? {} : { background: "#ecfdf5", color: "#064e3b", borderColor: "#a7f3d0" },
      action: {
        label: en ? "View bag" : "Ver bolsa",
        onClick: () => setBolsaAbierta(true),
      },
      actionButtonStyle: { background: "#065f46", color: "white", whiteSpace: "nowrap" },
    });
  }
  const favoritos = useFavoritos();
  const [bolsaAbierta, setBolsaAbierta] = useState(false);
  const [ficha, setFicha] = useState<Producto | null>(null);
  const [publico, setPublico] = useState<"" | "hombre" | "mujer">("");
  const [prendaCombo, setPrendaCombo] = useState<string | null>(null);
  const [vinchaCombo, setVinchaCombo] = useState<string | null>(null);

  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);
  const [aviso, setAviso] = useState(0);
  const [fotoHero, setFotoHero] = useState(0);
  const [quieto, setQuieto] = useState(false);
  const [busqueda, setBusqueda] = useState("");
  const texto = copia[idioma];
  const solido = scrolled || menu;

  useEffect(() => {
    const alScroll = () => setScrolled(window.scrollY > 8);
    alScroll();
    window.addEventListener("scroll", alScroll, { passive: true });
    return () => window.removeEventListener("scroll", alScroll);
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const aplicar = () => setQuieto(mq.matches);
    aplicar();
    mq.addEventListener("change", aplicar);
    return () => mq.removeEventListener("change", aplicar);
  }, []);

  useEffect(() => {
    if (quieto) return;
    const id = window.setInterval(() => setAviso((n) => (n + 1) % 3), 4000);
    return () => window.clearInterval(id);
  }, [quieto]);

  useEffect(() => {
    if (quieto) return;
    const id = window.setInterval(() => setFotoHero((n) => (n + 1) % portada.length), 5000);
    return () => window.clearInterval(id);
  }, [quieto]);

  function coincideBusqueda(p: Producto, q: string) {
    return [nombre(p), tr(p.categoria), tr(p.grupo ?? "")].some(valor => normalizarBusqueda(valor).includes(q));
  }
  const consulta = normalizarBusqueda(busqueda.trim());
  const chompas = productos.filter((p) => p.categoria === "Chompas" && coincideBusqueda(p, consulta));
  const ponchos = productos.filter((p) => p.categoria === "Ponchos");
  const ponchosVisibles = ponchos.filter((p) => (!publico || p.publicoObjetivo === publico) && coincideBusqueda(p, consulta));
  const accesorios = productos.filter((p) => p.categoria === "Accesorios");
  const todasLasVinchas = accesorios.filter((p) => p.grupo === "Vinchas");
  const vinchas = todasLasVinchas.filter((p) => coincideBusqueda(p, consulta));
  const prendasMujer = productos.filter((p) => p.publicoObjetivo === "mujer" && (p.categoria === "Chompas" || p.categoria === "Ponchos"));
  const prendaElegida = prendasMujer.find((p) => p.codigo === prendaCombo);
  const vinchaElegida = todasLasVinchas.find((p) => p.codigo === vinchaCombo);
  const chalinas = accesorios.filter((p) => p.grupo === "Chalinas" && coincideBusqueda(p, consulta));
  const productosFavoritos = favoritos.codigos.flatMap((codigo) => {
    const producto = buscarProducto(codigo);
    return producto ? [producto] : [];
  });
  const sinResultados = consulta.length > 0 && chompas.length + ponchosVisibles.length + vinchas.length + chalinas.length === 0;
  const minChompa = precioMinimo("Chompas");
  const minPoncho = precioMinimo("Ponchos");

  const rejilla = (lista: Producto[], prioridad = false, desdeFavoritos = false) => (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
      {lista.map((p, i) => (
        <TarjetaProducto desdeFavoritos={desdeFavoritos} key={p.codigo} producto={p} prioridad={prioridad && i < 2} favorito={favoritos.tiene(p.codigo)} onFavorito={() => favoritos.alternar(p.codigo)} onVer={() => setFicha(p)} onAgregar={() => agregarDesdeCatalogo(p)} />
      ))}
    </div>
  );

  const encabezado = (eyebrow: string, titulo: string, texto: string) => (
    <div className="mb-6 max-w-2xl sm:mb-8">
      <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">{eyebrow}</p>
      <h2 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">{titulo}</h2>
      <p className="mt-2 text-muted-foreground">{texto}</p>
    </div>
  );

  const enlace = "relative whitespace-nowrap text-sm transition-colors duration-300 after:absolute after:-bottom-1.5 after:left-0 after:h-0.5 after:w-full after:origin-left after:scale-x-0 after:bg-[#D9A441] after:transition-transform after:duration-300 hover:after:scale-x-100";

  return (
    <IdiomaContext.Provider value={idioma}>
    <div className="min-h-screen bg-background text-foreground">
      <p className="bg-[#7A1E2C] px-4 py-2 text-center text-xs text-[#FBF6EC]">
        {quieto ? texto.avisoQuieto : (
          <span key={`${idioma}-${aviso}`} className="aviso-entra inline-block">{texto.avisos[aviso]}</span>
        )}
      </p>
      <header className={`sticky top-0 z-40 transition-colors duration-300 ${solido ? "bg-[#FBF6EC] text-[#2E1D17] shadow-[0_8px_24px_rgba(46,29,23,0.08)]" : "bg-transparent text-white"}`}>
        <div className="mx-auto flex max-w-[106rem] flex-wrap min-[600px]:flex-nowrap items-center gap-1 px-2 py-3 sm:gap-3 sm:px-4">
          <a href="#inicio" className="flex min-w-0 items-center gap-1 sm:shrink-0 sm:gap-2 sm:whitespace-nowrap" aria-label={tr("Cusco en tus manos, inicio")} onClick={() => setMenu(false)}>
            <svg viewBox="0 0 16 16" className="h-3.5 w-3.5 shrink-0" aria-hidden="true">
              <path d="M8 1.1 14.9 8 8 14.9 1.1 8Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
              <path d="M8 4.4 11.6 8 8 11.6 4.4 8Z" fill="#D9A441" />
            </svg>
            <span className="font-display text-sm leading-tight font-medium tracking-wide sm:text-lg">Cusco en tus manos</span>
          </a>
          <nav aria-label={tr("Secciones")} className="hidden min-w-0 flex-1 items-center justify-center gap-3 min-[1620px]:flex">
            {texto.nav.map(([href, t]) => (
              <a key={href} href={href} onClick={() => { setBusqueda(""); setPublico(""); }} className={enlace}>{t}</a>
            ))}
          </nav>
          <Redes cabecera />
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-3">
            <div className="flex items-center gap-1 text-xs font-medium tracking-wide">
              <button type="button" onClick={() => setIdioma("es")} aria-pressed={idioma === "es"} className={idioma === "es" ? "text-[#D9A441]" : "opacity-75 transition-opacity hover:opacity-100"}>ES</button>
              <span className="opacity-40">/</span>
              <button type="button" onClick={() => setIdioma("en")} aria-pressed={idioma === "en"} className={idioma === "en" ? "text-[#D9A441]" : "opacity-75 transition-opacity hover:opacity-100"}>EN</button>
            </div>
            <a href="#favoritos" onClick={() => setBusqueda("")} aria-label={`${tr("Favoritos")}, ${favoritos.codigos.length}`} className="inline-flex items-center gap-1 rounded-full border border-current/30 px-2.5 py-2 text-sm font-medium">
              <span aria-hidden="true">♥</span>
              <span>{favoritos.codigos.length}</span>
            </a>
            <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setBolsaAbierta(true)} aria-label={`${tr("Abrir bolsa")}, ${unidades(bolsa.lineas)} ${unidades(bolsa.lineas) === 1 ? (en ? "item" : "artículo") : tr("artículos")}`} className="inline-flex items-center gap-2 rounded-full bg-[#7A1E2C] px-3 py-2 text-sm font-medium text-[#FBF6EC] transition-colors duration-300 hover:bg-[#641824]">
              <span className="hidden sm:inline">{tr("Bolsa")}</span>
              <svg className="size-4 sm:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 7h16l1 14H3L4 7Zm4 0V5a4 4 0 0 1 8 0v2" /></svg>
              <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#FBF6EC] px-1.5 text-xs font-bold text-[#7A1E2C]">{unidades(bolsa.lineas)}</span>
            </button>
            <a href={WHATSAPP} target="_blank" rel="noreferrer" className="hidden items-center gap-2 rounded-full bg-[#7A1E2C] px-4 py-2 text-sm font-medium text-[#FBF6EC] transition-colors duration-300 hover:bg-[#641824] min-[1620px]:inline-flex">
              <IconoWhatsapp />
              {texto.pedir}
            </a>
            <button type="button" className="grid h-10 w-10 place-items-center rounded-full border border-current/30 min-[1620px]:hidden" aria-expanded={menu} aria-label={menu ? texto.cerrar : texto.menu} onClick={() => setMenu((v) => !v)}>
              {menu ? <IconoCerrar /> : <IconoMenu />}
            </button>
          </div>
        </div>
        {menu && (
          <nav aria-label={tr("Secciones")} className="absolute inset-x-0 top-full border-t border-[#E1D6C6] bg-[#FBF6EC] px-4 py-3 text-[#2E1D17] shadow-lg min-[1620px]:hidden">
            <div className="mx-auto flex max-w-6xl flex-col gap-1">
              {texto.nav.map(([href, t]) => (
                <a key={href} href={href} className="rounded-md px-2 py-2.5 text-base hover:bg-[#F3E6D2]" onClick={() => { setBusqueda(""); setPublico(""); setMenu(false); }}>{t}</a>
              ))}
              <a href="#favoritos" className="rounded-md px-2 py-2.5 text-base hover:bg-[#F3E6D2]" onClick={() => { setMenu(false); setBusqueda(""); }}>{tr("Mis favoritos (")}{favoritos.codigos.length})</a>
              <a href={WHATSAPP} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#7A1E2C] px-4 py-3 text-sm font-medium text-[#FBF6EC]" onClick={() => setMenu(false)}>
                <IconoWhatsapp />
                {texto.pedir}
              </a>
            </div>
          </nav>
        )}
      </header>

      <main id="inicio">
        <section className="relative -mt-16 min-h-[34rem] overflow-hidden md:min-h-[40rem]">
          {portada.map((foto, i) => (
            <img key={foto.src} src={foto.src} alt={tr(foto.alt)} fetchPriority={i === 0 ? "high" : "low"} className={`absolute inset-0 h-full w-full object-cover object-top transition-opacity duration-1000 ${i === fotoHero ? "opacity-100" : "opacity-0"}`} />
          ))}
          <div className="absolute inset-0 bg-gradient-to-r from-[#14080b]/90 via-[#14080b]/55 to-[#14080b]/20" />
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-[#14080b]/60 to-transparent" />
          <div className="relative z-10 mx-auto flex min-h-[34rem] max-w-6xl items-center px-4 pt-16 pb-16 md:min-h-[40rem] md:pt-20">
            <div className="max-w-xl text-white">
              <h1 className="font-display text-5xl leading-[1.02] font-semibold sm:text-6xl lg:text-7xl">{texto.titulo}</h1>
              <p className="mt-4 max-w-md text-lg text-white/90">{texto.subtitulo}</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href="#catalogo" className="rounded-full bg-[#7A1E2C] px-6 py-3 font-medium text-[#FBF6EC] transition-colors duration-300 hover:bg-[#641824]">{texto.ver}</a>
                <a href="#como-comprar" className="rounded-full border border-white px-6 py-3 font-medium text-white transition-colors duration-300 hover:bg-white/15">{texto.como}</a>
              </div>
            </div>
          </div>
          <div className="absolute inset-x-0 bottom-5 z-10">
            <div className="mx-auto flex max-w-6xl items-center gap-2 px-4" role="group" aria-label={tr("Fotos de la portada")}>
              {portada.map((foto, i) => (
                <button key={foto.src} type="button" aria-label={tr(foto.alt)} aria-current={i === fotoHero ? "true" : undefined} onClick={() => setFotoHero(i)} className="flex h-8 items-center">
                  <span className={`block h-0.5 rounded-full transition-all duration-300 ${i === fotoHero ? "w-9 bg-white" : "w-4 bg-white/50"}`} />
                </button>
              ))}
            </div>
          </div>
        </section>
        <FranjaAndina />

        <section aria-label={tr("Secciones de la tienda")} className="mx-auto grid max-w-6xl grid-cols-3 gap-2 px-4 pb-12 sm:gap-4">
          {[
            { href: "#chompas", t: tr("Chompas"), s: minChompa ? `${tr("Desde")} ${soles(minChompa)}` : "", img: "/imagenes/chompas/02-chompa-de-llamas.jpg" },
            { href: "#ponchos", t: "Ponchos", s: minPoncho ? `${tr("Desde")} ${soles(minPoncho)}` : "", img: "/imagenes/ponchos/poncho-verde-crema-referencia-web.jpg" },
            { href: "#vinchas", t: tr("Vinchas"), s: tr("S/ 10.00 cada una"), img: "/imagenes/accesorios/vinchas-gruesas-referencia-web.jpg" },
          ].map((c) => (
            <a key={c.href} href={c.href} className="group relative aspect-[3/4] overflow-hidden rounded-lg">
              <img src={c.img} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105" />
              <div className="absolute inset-0 bg-linear-to-t from-foreground/80 via-foreground/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-2.5 text-background sm:p-4">
                <p className="font-display text-base font-semibold sm:text-2xl">{c.t}</p>
                <p className="text-[11px] opacity-90 sm:text-sm">{c.s}</p>
              </div>
            </a>
          ))}
        </section>

        <FranjaAndina />
        <section id="catalogo" aria-label={tr("Buscar productos")} className="mx-auto max-w-6xl px-4 pt-10">
          <label htmlFor="buscar-productos" className="block text-sm font-medium">{tr("Buscar productos")}</label>
          <input
            id="buscar-productos"
            type="search"
            value={busqueda}
            onChange={(e) => { setBusqueda(e.target.value); setPublico(""); }}
            className="mt-2 w-full rounded-md border border-input bg-card px-3 py-2 text-base"
          />
          {consulta && (
            <div className="mt-4">
              {sinResultados && <p role="status">{tr("No encontramos productos con esa búsqueda")}</p>}
              <button type="button" onClick={() => setBusqueda("")} className="mt-3 rounded-md border border-primary px-4 py-2 text-sm font-medium text-primary">
                {tr("Limpiar búsqueda")}
              </button>
            </div>
          )}
        </section>
        <section hidden={!!consulta} id="favoritos" className="mx-auto max-w-6xl px-4 pt-10">
          {encabezado(tr("Favoritos"), tr("Mis favoritos"), productosFavoritos.length ? tr("Estas son las prendas que marcaste.") : tr("Todavía no marcaste prendas."))}
          {productosFavoritos.length > 0 && rejilla(productosFavoritos, false, true)}
        </section>
        {!sinResultados && chompas.length > 0 && (
        <section id="chompas" className="mx-auto max-w-6xl px-4 py-12">
          {encabezado(tr("Sección"), tr("Chompas"), en ? "Fiber blend, size M/L. Choose your favorite and add it to your bag." : `${chompas.length} diseños en mezcla de fibras, talla M/L. Elige el que te guste y súmalo a tu bolsa.`)}
          {rejilla(chompas, true)}
        </section>
        )}

        {!sinResultados && ponchosVisibles.length > 0 && (
        <>
        <FranjaAndina />
        <section id="ponchos" className="bg-ivory-deep py-12">
          <div className="mx-auto max-w-6xl px-4">
            {encabezado(tr("Sección"), "Ponchos", en ? "Fiber blend, size M/L. Filter by style below." : `${ponchos.length} diseños en mezcla de fibras, talla M/L. Filtra por público si lo prefieres.`)}
            <div role="group" aria-label={tr("Filtrar ponchos")} className="mb-6 flex gap-2">
              {([["", tr("Todos")], ["hombre", tr("Para hombre")], ["mujer", tr("Para mujer")]] as const).map(([v, t]) => (
                <button key={v} type="button" onClick={() => setPublico(v)} aria-pressed={publico === v} className={`rounded-full border px-4 py-2 text-sm font-medium transition-colors ${publico === v ? "border-secondary bg-secondary text-secondary-foreground" : "border-border bg-card hover:bg-muted"}`}>
                  {t}
                </button>
              ))}
            </div>
            {rejilla(ponchosVisibles)}
          </div>
        </section>
        </>
        )}

        {!sinResultados && vinchas.length > 0 && (
        <>
        <FranjaAndina />
        <section id="vinchas" className="mx-auto max-w-6xl px-4 py-12">
          {encabezado(tr("Sección"), tr("Vinchas"), en ? "S/ 10.00 each. We’ll confirm availability when you order." : `${vinchas.length} diseños de referencia para elegir por separado, a S/ 10.00 cada uno. La disponibilidad se confirma al coordinar el pedido.`)}
          {rejilla(vinchas)}
        </section>
        </>
        )}

        {!sinResultados && chalinas.length > 0 && (
        <>
        <FranjaAndina />
        <section id="accesorios" className="mx-auto max-w-6xl px-4 py-12">
          {encabezado(tr("Sección"), tr("Chalinas"), tr("Chalina tejida por pedido, a S/ 10.00. El material se confirma al coordinar."))}
          {rejilla(chalinas)}
        </section>
        </>
        )}

        <FranjaAndina />
        <section id="kits" className="bg-secondary py-14 text-secondary-foreground">
          <div className="mx-auto max-w-6xl px-4">
            <p className="text-xs font-medium tracking-[0.18em] uppercase opacity-80">{tr("Inspiración")}</p>
            <h2 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">{tr("Ideas para combinar")}</h2>
            <p className="mt-2 max-w-2xl opacity-85">{tr("Las fotos son inspiración. Arma tu conjunto eligiendo una prenda de mujer y una vincha concreta. La chalina del catálogo cuesta S/ 10.")}</p>
            <div className="mt-8 rounded-xl bg-background p-4 text-foreground sm:p-6">
              <h3 className="font-display text-2xl font-semibold">{tr("Arma tu conjunto")}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{tr("Cada pieza se agrega por separado; no hay descuento ni precio de combo.")}</p>
              <div className="mt-6">
                <h4 className="font-display text-lg font-semibold">{tr("1. Elige una chompa o un poncho para mujer")}</h4>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                  {prendasMujer.map((p) => (
                    <button key={p.codigo} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setPrendaCombo(p.codigo)} aria-pressed={prendaCombo === p.codigo} className={`overflow-hidden rounded-lg border-2 bg-card text-left ${prendaCombo === p.codigo ? "border-primary ring-2 ring-primary/20" : "border-border"}`}>
                      {p.fotografias[0] && <img src={rutaImagen(p.fotografias[0].ruta)} alt="" className={`aspect-[4/3] w-full object-cover ${p.fotografias[0].ancla === "arriba" ? "object-top" : ""}`} />}
                      <span className="block p-2 text-sm font-medium">{nombre(p)}<span className="block text-accent">{soles(p.precioVentaPen ?? 0)}</span></span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="mt-6">
                <h4 className="font-display text-lg font-semibold">{tr("2. Elige una vincha")}</h4>
                {!prendaElegida ? <p className="mt-2 text-sm text-muted-foreground">{tr("Primero selecciona una prenda para ver las vinchas.")}</p> : (
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
                    {todasLasVinchas.map((p) => (
                      <button key={p.codigo} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => setVinchaCombo(p.codigo)} aria-pressed={vinchaCombo === p.codigo} className={`overflow-hidden rounded-lg border-2 bg-card text-left ${vinchaCombo === p.codigo ? "border-primary ring-2 ring-primary/20" : "border-border"}`}>
                        {p.fotografias[0] && <FotoProducto foto={p.fotografias[0]} alt="" className="aspect-[4/3] w-full object-cover" />}
                        <span className="block p-2 text-sm font-medium">{nombre(p)}<span className="block text-accent">S/ 10.00</span></span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <div className="mt-6 flex flex-col gap-3 border-t border-border pt-5 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm">{prendaElegida && vinchaElegida ? `${nombre(prendaElegida)} + ${nombre(vinchaElegida)} = ${soles((prendaElegida.precioVentaPen ?? 0) + 10)}` : tr("Elige las dos piezas para ver el total.")}</p>
                <button type="button" disabled={!prendaElegida || !vinchaElegida} onMouseDown={(e) => e.preventDefault()} onClick={() => { if (prendaElegida && vinchaElegida) { agregarDesdeCatalogo(prendaElegida, vinchaElegida); } }} className="rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50">{tr("Agregar las dos piezas a la bolsa")}</button>
              </div>
              <p className="mt-3 text-xs text-muted-foreground">{tr("Diseños de referencia. La disponibilidad se confirma al coordinar el pedido.")}</p>
            </div>
            <div className="mt-8 flex snap-x gap-4 overflow-x-auto pb-2 md:grid md:grid-cols-2 md:overflow-visible">
              {kits.map((k) => (
                <figure key={k.imagen} className="w-[78%] shrink-0 snap-start overflow-hidden rounded-lg bg-background text-foreground md:w-auto">
                  <img src={k.imagen} alt={`${tr("Propuesta visual")}: ${tr(k.nombre)}`} loading="lazy" className="aspect-[2/3] w-full object-cover" />
                  <figcaption className="p-4">
                    <p className="font-display text-lg font-semibold leading-tight">{tr(k.nombre)}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{k.piezas.map(tr).join(" · ")}</p>
                    <p className="mt-3 rounded-md bg-muted p-2 text-xs text-muted-foreground">{tr("Las vinchas y la chalina del catálogo cuestan S/ 10. Las fotos son referenciales. Cada pieza se vende por separado.")}</p>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        <FranjaAndina />
        <section id="como-comprar" className="mx-auto max-w-6xl px-4 py-14">
          {encabezado(tr("Paso a paso"), tr("Cómo comprar"), tr("Primero armas tu pedido; después lo coordinamos contigo."))}
          <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pasos.map((p, i) => (
              <li key={tr(p.t)} className="rounded-lg border border-border bg-card p-5">
                <span className="font-display grid h-10 w-10 place-items-center rounded-md bg-primary text-lg font-semibold text-primary-foreground">{i + 1}</span>
                <h3 className="font-display mt-3 text-lg font-semibold">{tr(p.t)}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{tr(p.d)}</p>
                {i === 0 && <a href="#inicio" className="mt-3 inline-block text-sm font-medium text-primary underline underline-offset-2">{tr("Elegir prendas")}</a>}
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm text-muted-foreground">{tr("El pago en línea todavía no está disponible en esta página.")}</p>
        </section>
        <FranjaAndina />
        <Nosotros />
        <FranjaAndina />
        <Contacto whatsapp={WHATSAPP} />
      </main>

      <footer className="bg-foreground text-background">
        <FranjaAndina />
        <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 pt-8 pb-5 text-sm sm:flex-row sm:justify-between">
          <span className="font-display text-lg font-semibold">Cusco en tus manos</span>
          <span className="opacity-75">{tr("Chompas, ponchos y accesorios · Prendas por pedido")}</span>
        </div>
        <Redes pie />
      </footer>

      <a
        href={WHATSAPP}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={idioma === "es" ? "Chatear por WhatsApp" : "Chat on WhatsApp"}
        title="WhatsApp"
        className="fixed right-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-40 grid size-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lg ring-2 ring-white transition-colors hover:bg-[#128C57] focus-visible:outline-4 focus-visible:outline-offset-4 focus-visible:outline-black sm:right-6 [&_svg]:size-10"
      >
        <IconoWhatsapp />
      </a>

      <Ficha producto={ficha} idioma={idioma} lineas={bolsa.lineas} onVerBolsa={() => { setFicha(null); setBolsaAbierta(true); }} onCerrar={() => setFicha(null)} onAgregar={(producto, cantidad) => bolsa.agregar(producto, cantidad)} />
      <Bolsa abierta={bolsaAbierta} onAbrir={setBolsaAbierta} lineas={bolsa.lineas} onCambiar={bolsa.cambiar} onQuitar={bolsa.quitar} whatsapp={WHATSAPP} />
      <Llamita />
    </div>
    </IdiomaContext.Provider>
  );
}

function IconoWhatsapp() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true" fill="currentColor">
      <path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.7-1.2A9 9 0 1 0 12 3zm0 2a7 7 0 0 1 6.1 10.4l-.2.4.7 2.7-2.8-.7-.4.2A7 7 0 0 1 12 19a7 7 0 0 1 0-14zm-2.2 3.2c-.2 0-.5.1-.7.4-.3.3-1 1-1 2.4s1 2.8 1.2 3 2 3.1 4.8 4.2c.6.2 1 .2 1.4.1.4-.1 1.2-.5 1.4-1 .2-.4.2-.8.1-.9l-1.5-.7c-.2-.1-.4 0-.6.2l-.5.6c-.1.1-.3.2-.5.1a6 6 0 0 1-2.3-1.4 6.5 6.5 0 0 1-1.5-2c-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.2-.5 0-.2-.1-.4-.1-.5L10.4 8c-.2-.4-.4-.4-.6-.4z" />
    </svg>
  );
}

function IconoMenu() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

function IconoCerrar() {
  return (
    <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
