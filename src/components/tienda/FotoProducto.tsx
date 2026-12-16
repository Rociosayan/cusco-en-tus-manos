import { rutaImagen, type Foto } from "@/lib/catalogo";

type Props = { foto: Foto; alt: string; className?: string; prioridad?: boolean };

/** Shows one exact region of an existing collage without changing the source photo. */
export function FotoProducto({ foto, alt, className = "", prioridad = false }: Props) {
  const recorte = foto.recorte;
  const clase = foto.ancla === "arriba" ? `${className} object-top` : className;
  if (!recorte) return <img src={rutaImagen(foto.ruta)} alt={alt} loading={prioridad ? "eager" : "lazy"} decoding="async" className={clase} />;
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox={`${recorte.x} ${recorte.y} ${recorte.ancho} ${recorte.alto}`}
      preserveAspectRatio={foto.ancla === "arriba" ? "xMidYMin slice" : "xMidYMid slice"}
      className={clase}
    >
      <image href={rutaImagen(foto.ruta)} width={recorte.origenAncho} height={recorte.origenAlto} />
    </svg>
  );
}
