import { useTextos } from "@/lib/idioma";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { buscarProducto, precioTexto, soles, tienePrecio } from "@/lib/catalogo";
import { subtotalLinea, totalBolsa, type LineaBolsa } from "@/lib/bolsa";
import { armarMensajePedido } from "@/lib/mensaje-pedido";

export type DatosPedido = {
  nombre: string;
  ciudad: string;
  observacion: string;
};

type Errores = Partial<Record<"nombre" | "ciudad", string>>;

type FormularioProps = {
  datos: DatosPedido;
  onCambiar: (datos: DatosPedido) => void;
  onVolver: () => void;
  onVerResumen: () => void;
};

type ResumenProps = {
  datos: DatosPedido;
  lineas: LineaBolsa[];
  onVolverFormulario: () => void;
  onVolverBolsa: () => void;
  onPrepararMensaje: () => void;
};

type MensajeProps = {
  datos: DatosPedido;
  lineas: LineaBolsa[];
  whatsapp: string;
  onVolverResumen: () => void;
};

const campo = "mt-1 w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-hidden focus:border-primary";

export function FormularioPedido({ datos, onCambiar, onVolver, onVerResumen }: FormularioProps) {
  const { tr } = useTextos();
  const [errores, setErrores] = useState<Errores>({});
  const nombreRef = useRef<HTMLInputElement>(null);
  const ciudadRef = useRef<HTMLInputElement>(null);

  const actualizar = (clave: keyof DatosPedido, valor: string) => {
    onCambiar({ ...datos, [clave]: valor });
    if (clave === "nombre" || clave === "ciudad") {
      setErrores((actual) => ({ ...actual, [clave]: undefined }));
    }
  };

  const enviar = (evento: FormEvent<HTMLFormElement>) => {
    evento.preventDefault();
    const siguientes: Errores = {};
    if (!datos.nombre.trim()) siguientes.nombre = tr("Escribe tu nombre.");
    if (!datos.ciudad.trim()) siguientes.ciudad = tr("Escribe la ciudad de entrega.");
    setErrores(siguientes);
    if (siguientes.nombre) {
      nombreRef.current?.focus();
      return;
    }
    if (siguientes.ciudad) {
      ciudadRef.current?.focus();
      return;
    }
    onVerResumen();
  };

  return (
    <form className="flex flex-col gap-4" onSubmit={enviar} noValidate>
      <p className="text-sm text-[#2E1D17]/70">{tr("Completa tus datos para revisar el pedido. Nombre y ciudad son obligatorios.")}</p>
      <div>
        <label htmlFor="pedido-nombre" className="text-sm font-medium">{tr("Nombre")}</label>
        <input
          ref={nombreRef}
          id="pedido-nombre"
          name="nombre"
          autoComplete="name"
          value={datos.nombre}
          onChange={(e) => actualizar("nombre", e.target.value)}
          aria-invalid={!!errores.nombre}
          aria-describedby={errores.nombre ? "pedido-nombre-error" : undefined}
          className={campo}
        />
        {errores.nombre && <p id="pedido-nombre-error" className="mt-1 text-sm text-[#7A1E2C]">{errores.nombre}</p>}
      </div>
      <div>
        <label htmlFor="pedido-ciudad" className="text-sm font-medium">{tr("Ciudad de entrega")}</label>
        <input
          ref={ciudadRef}
          id="pedido-ciudad"
          name="ciudad"
          autoComplete="address-level2"
          value={datos.ciudad}
          onChange={(e) => actualizar("ciudad", e.target.value)}
          aria-invalid={!!errores.ciudad}
          aria-describedby={errores.ciudad ? "pedido-ciudad-error" : undefined}
          className={campo}
        />
        {errores.ciudad && <p id="pedido-ciudad-error" className="mt-1 text-sm text-[#7A1E2C]">{errores.ciudad}</p>}
      </div>
      <div>
        <label htmlFor="pedido-observacion" className="text-sm font-medium">{tr("Observación (opcional)")}</label>
        <textarea
          id="pedido-observacion"
          name="observacion"
          rows={3}
          value={datos.observacion}
          onChange={(e) => actualizar("observacion", e.target.value)}
          className={campo}
        />
      </div>
      <div className="flex flex-col gap-2">
        <button type="submit" className="rounded-full bg-[#7A1E2C] px-5 py-2.5 text-sm font-medium text-[#FBF6EC] transition-colors hover:bg-[#641824]">
          {tr("Ver resumen")}
        </button>
        <button type="button" onClick={onVolver} className="text-sm font-medium text-[#7A1E2C] underline underline-offset-2">
          {tr("Volver a la bolsa")}
        </button>
      </div>
    </form>
  );
}

export function ResumenPedido({ datos, lineas, onVolverFormulario, onVolverBolsa, onPrepararMensaje }: ResumenProps) {
  const { tr, nombre, en } = useTextos();
  const total = totalBolsa(lineas);
  const observacion = datos.observacion.trim();

  useEffect(() => {
    if (lineas.length === 0) onVolverBolsa();
  }, [lineas.length, onVolverBolsa]);

  return (
    <div className="flex flex-col gap-4">
      <dl className="grid gap-2 text-sm">
        <div>
          <dt className="text-[#2E1D17]/70">{tr("Nombre")}</dt>
          <dd className="font-medium">{datos.nombre.trim()}</dd>
        </div>
        <div>
          <dt className="text-[#2E1D17]/70">{tr("Ciudad de entrega")}</dt>
          <dd className="font-medium">{datos.ciudad.trim()}</dd>
        </div>
        {observacion && (
          <div>
            <dt className="text-[#2E1D17]/70">{tr("Observación")}</dt>
            <dd className="font-medium">{observacion}</dd>
          </div>
        )}
      </dl>
      <ul className="flex flex-col gap-3">
        {lineas.map((linea) => {
          const producto = buscarProducto(linea.codigo);
          if (!producto) return null;
          const unitario = tienePrecio(producto) ? producto.precioVentaPen : null;
          return (
            <li key={`${linea.codigo}-${linea.talla}`} className="border-b border-[#E1D6C6] pb-3 text-sm">
              <p className="font-medium">{nombre(producto)}</p>
              {linea.talla && <p className="text-[#2E1D17]/70">{tr("Talla")} {linea.talla}</p>}
              <p>{tr("Cantidad:")} {linea.cantidad}</p>
              <p>{tr("Precio unitario:")} {unitario !== null ? soles(unitario) : tr(precioTexto(producto))}</p>
              <p className="font-semibold">Subtotal: {unitario !== null ? soles(subtotalLinea(linea)) : "—"}</p>
            </li>
          );
        })}
      </ul>
      <p className="flex items-center justify-between text-lg font-semibold">
        <span>{tr("Total de prendas")}</span>
        <span>{soles(total)}</span>
      </p>
      <p className="text-sm text-muted-foreground">{en ? "Shipping is not included. Confirm the cost and date via WhatsApp." : "El envío se calcula aparte. Confirma el costo y la fecha por WhatsApp."}</p>
      <div className="flex flex-col gap-2">
        <button type="button" onClick={onPrepararMensaje} className="rounded-full bg-[#7A1E2C] px-5 py-2.5 text-sm font-medium text-[#FBF6EC] transition-colors hover:bg-[#641824]">
          {tr("Preparar mensaje")}
        </button>
        <button type="button" onClick={onVolverFormulario} className="text-sm font-medium text-[#7A1E2C] underline underline-offset-2">
          {tr("Volver al formulario")}
        </button>
        <button type="button" onClick={onVolverBolsa} className="text-sm font-medium text-[#7A1E2C] underline underline-offset-2">
          {tr("Volver a la bolsa")}
        </button>
      </div>
    </div>
  );
}

export function MensajePedido({ datos, lineas, whatsapp, onVolverResumen }: MensajeProps) {
  const { tr, en } = useTextos();
  const texto = armarMensajePedido(datos, lineas, en ? "en" : "es");
  const [copiado, setCopiado] = useState(false);
  const [avisoCopia, setAvisoCopia] = useState("");
  const campoRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    setCopiado(false);
    setAvisoCopia("");
  }, [texto]);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(texto);
      setCopiado(true);
      setAvisoCopia("");
    } catch {
      setCopiado(false);
      setAvisoCopia(tr("No se pudo copiar automáticamente. Selecciona el texto y cópialo con Ctrl+C."));
      campoRef.current?.focus();
      campoRef.current?.select();
    }
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-[#2E1D17]/70">{tr("Copia este texto, pégalo en el chat de WhatsApp y decide si lo envías.")}</p>
      <div>
        <label htmlFor="pedido-mensaje" className="text-sm font-medium">{tr("Mensaje del pedido")}</label>
        <textarea
          ref={campoRef}
          id="pedido-mensaje"
          readOnly
          rows={8}
          value={texto}
          className="mt-1 w-full rounded-md border border-input bg-card px-3 py-2.5 text-sm outline-hidden focus:border-primary"
        />
      </div>
      {copiado && <p className="text-sm font-medium text-[#7A1E2C]">{tr("Pedido copiado")}</p>}
      {avisoCopia && <p className="text-sm text-[#7A1E2C]">{avisoCopia}</p>}
      <div className="flex flex-col gap-2">
        <button type="button" onClick={copiar} className="rounded-full bg-[#7A1E2C] px-5 py-2.5 text-sm font-medium text-[#FBF6EC] transition-colors hover:bg-[#641824]">
          {tr("Copiar pedido")}
        </button>
        <a
          href={whatsapp}
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center justify-center rounded-full border border-[#7A1E2C] px-5 py-2.5 text-sm font-medium text-[#7A1E2C]"
        >
          {tr("Abrir WhatsApp")}
        </a>
        <button type="button" onClick={onVolverResumen} className="text-sm font-medium text-[#7A1E2C] underline underline-offset-2">
          {tr("Volver al resumen")}
        </button>
      </div>
    </div>
  );
}
