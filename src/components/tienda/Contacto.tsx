import { useState, type FormEvent } from "react";

type Campos = { nombre: string; correo: string; mensaje: string };
type Errores = Partial<Record<keyof Campos, string>>;

const vacio: Campos = { nombre: "", correo: "", mensaje: "" };

function correoValido(correo: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo);
}

export function Contacto({ whatsapp }: { whatsapp: string }) {
  const [campos, setCampos] = useState<Campos>(vacio);
  const [errores, setErrores] = useState<Errores>({});
  const [borrador, setBorrador] = useState("");

  const actualizar = (campo: keyof Campos, valor: string) => {
    setCampos((actual) => ({ ...actual, [campo]: valor }));
    setErrores((actual) => ({ ...actual, [campo]: undefined }));
    setBorrador("");
  };

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const siguientes: Errores = {};
    if (!campos.nombre.trim()) siguientes.nombre = "Escribe tu nombre.";
    if (!campos.correo.trim()) siguientes.correo = "Escribe tu correo.";
    else if (!correoValido(campos.correo.trim())) siguientes.correo = "El correo debe tener un formato válido.";
    if (!campos.mensaje.trim()) siguientes.mensaje = "Escribe tu mensaje.";
    setErrores(siguientes);
    if (Object.keys(siguientes).length > 0) {
      setBorrador("");
      return;
    }
    setBorrador(`Hola, soy ${campos.nombre.trim()}. Mi correo es ${campos.correo.trim()}.\n${campos.mensaje.trim()}`);
  };

  const campo = "mt-1 w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-hidden focus:border-primary";

  return (
    <section id="contacto" className="mx-auto max-w-6xl px-4 py-14">
      <div className="mb-6 max-w-2xl sm:mb-8">
        <p className="text-xs font-medium tracking-[0.18em] text-primary uppercase">Escríbenos</p>
        <h2 className="font-display mt-1 text-3xl font-semibold sm:text-4xl">Contáctanos</h2>
      </div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,18rem)_1fr]">
        <div className="rounded-lg border border-border bg-card p-5">
          <p className="text-xs font-medium tracking-[0.16em] text-secondary uppercase">Dirección</p>
          <p className="mt-1 font-medium">San Jerónimo, Cusco, Perú.</p>
          <p className="mt-4 text-xs font-medium tracking-[0.16em] text-secondary uppercase">Horario</p>
          <p className="mt-1 font-medium">Lunes a sábado, de 9:00 a 18:00.</p>
        </div>
        <form className="rounded-lg border border-border bg-card p-5" onSubmit={enviar} noValidate>
          <p className="mb-4 text-sm">Prepara tu mensaje aquí. Tú decides cuándo enviarlo por WhatsApp.</p>
          <div className="grid gap-4">
            <label className="block text-sm font-medium">
              Nombre
              <input className={campo} name="nombre" autoComplete="name" value={campos.nombre} onChange={(e) => actualizar("nombre", e.target.value)} aria-invalid={!!errores.nombre} aria-describedby={errores.nombre ? "error-nombre" : undefined} />
              {errores.nombre && <span id="error-nombre" className="mt-1 block text-sm text-primary">{errores.nombre}</span>}
            </label>
            <label className="block text-sm font-medium">
              Correo
              <input className={campo} name="correo" type="email" autoComplete="email" value={campos.correo} onChange={(e) => actualizar("correo", e.target.value)} aria-invalid={!!errores.correo} aria-describedby={errores.correo ? "error-correo" : undefined} />
              {errores.correo && <span id="error-correo" className="mt-1 block text-sm text-primary">{errores.correo}</span>}
            </label>
            <label className="block text-sm font-medium">
              Mensaje
              <textarea className={`${campo} min-h-28 resize-y`} name="mensaje" value={campos.mensaje} onChange={(e) => actualizar("mensaje", e.target.value)} aria-invalid={!!errores.mensaje} aria-describedby={errores.mensaje ? "error-mensaje" : undefined} />
              {errores.mensaje && <span id="error-mensaje" className="mt-1 block text-sm text-primary">{errores.mensaje}</span>}
            </label>
          </div>
          <button type="submit" className="mt-5 rounded-md bg-primary px-5 py-3 font-medium text-primary-foreground transition-colors hover:bg-accent">
            Preparar consulta
          </button>
          {borrador && (
            <div className="mt-4 space-y-3" role="status">
              <p>Tu consulta está lista. Copia el texto, abre WhatsApp y pégalo en el chat para enviarlo.</p>
              <textarea aria-label="Consulta para WhatsApp" readOnly value={borrador} className={campo} rows={4} onFocus={(e) => e.target.select()} />
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className="inline-block font-semibold text-primary underline">Abrir WhatsApp</a>
            </div>
          )}
        </form>
      </div>
    </section>
  );
}
