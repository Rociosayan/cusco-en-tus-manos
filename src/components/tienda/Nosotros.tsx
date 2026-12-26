import { useTextos } from "@/lib/idioma";
const bloques = [
  {
    titulo: "Nosotros",
    texto: "Cusco en tus manos es un emprendimiento cusqueño que diseña y vende prendas inspiradas en los textiles andinos: chompas, ponchos, vinchas y chalinas hechas por pedido.",
  },
  {
    titulo: "Historia",
    texto: "Nació para acercar a visitantes y familias el trabajo de tejedoras y tejedores de la región, con prendas hechas por encargo y atención cercana.",
  },
  {
    titulo: "Misión",
    texto: "Ofrecer prendas con identidad andina, hechas por pedido y con atención cercana, que valoren el trabajo de los artesanos de Cusco.",
  },
  {
    titulo: "Visión",
    texto: "Ser una tienda reconocida por llevar el textil cusqueño a clientes del Perú y del mundo, con calidad y comercio justo.",
  },
  {
    titulo: "Valores",
    texto: "Identidad andina · Calidad artesanal · Comercio justo · Atención cercana.",
  },
  {
    titulo: "Compromiso con los artesanos",
    texto: "Trabajamos por encargo para evitar la sobreproducción y reconocer de forma justa el trabajo detrás de cada prenda.",
  },
] as const;

export function Nosotros() {
  const { tr } = useTextos();
  return (
    <section id="nosotros" className="mx-auto max-w-6xl px-4 py-14">
      <div className="mb-6 max-w-2xl sm:mb-8">
        <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">{tr("La empresa")}</p>
        <h2 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">{tr("Nosotros")}</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        {bloques.map((bloque) => (
          <article key={bloque.titulo} className="rounded-lg border border-border bg-card p-5">
            <h3 className="font-display text-xl font-semibold">{tr(bloque.titulo)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground sm:text-base">{tr(bloque.texto)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
