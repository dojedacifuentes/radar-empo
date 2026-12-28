import { estadoAviso, formatoFecha, textoEstado, type Aviso, type Estado } from "@/lib/avisos";
import { Icono, type NombreIcono } from "./Icono";

const BASE = "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold";

const ESTADOS: Record<Estado, { estilo: string; icono: NombreIcono }> = {
  abierto: { estilo: "border-abierto text-abierto", icono: "reloj" },
  "cierra-pronto": { estilo: "border-cierra-pronto bg-cierra-pronto text-fondo", icono: "reloj" },
  "sin-fecha": { estilo: "border-borde text-texto-suave", icono: "reloj" },
  cerrado: { estilo: "border-cerrado text-cerrado", icono: "cerrado" },
};

type PropsEstado = {
  aviso: Pick<Aviso, "cierra">;
  /** Fecha de hoy en el navegador. Con null (antes de saberla) muestra solo la fecha de cierre. */
  hoy: string | null;
};

export function SelloEstado({ aviso, hoy }: PropsEstado) {
  if (hoy === null) {
    return (
      <span className={`${BASE} ${ESTADOS["sin-fecha"].estilo}`}>
        <Icono nombre="reloj" className="size-4" />
        {aviso.cierra ? `Cierra el ${formatoFecha(aviso.cierra, null)}` : "Sin fecha de cierre"}
      </span>
    );
  }
  const { estilo, icono } = ESTADOS[estadoAviso(aviso, hoy)];
  return (
    <span className={`${BASE} ${estilo}`}>
      <Icono nombre={icono} className="size-4" />
      {textoEstado(aviso, hoy)}
    </span>
  );
}

export function SelloConfirmado({ confirmado }: Pick<Aviso, "confirmado">) {
  return confirmado ? (
    <span className="inline-flex items-center gap-1.5 py-1 text-sm text-texto-suave">
      <Icono nombre="check" className="size-4" />
      Confirmado
    </span>
  ) : (
    <span className={`${BASE} border-dashed border-sin-confirmar text-sin-confirmar`}>
      <Icono nombre="duda" className="size-4" />
      Sin confirmar
    </span>
  );
}
