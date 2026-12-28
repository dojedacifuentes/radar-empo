import Link from "next/link";
import { estadoAviso, formatoSueldo, lugar, textoJornada, type AvisoResumen } from "@/lib/avisos";
import { Abriendo } from "./Abriendo";
import { Boton } from "./Boton";
import { Icono } from "./Icono";
import { SelloConfirmado, SelloEstado } from "./Sello";

type Props = {
  aviso: AvisoResumen;
  hoy: string | null;
  /** Dirección de la ficha. Sin ella, el cargo va como texto. */
  href?: string;
  guardado?: boolean;
  /** «Postulé» o «Entrevista»: el aviso ya está en seguimiento y reemplaza al botón de guardar. */
  etapa?: string;
  /** Sin esta función, la tarjeta no muestra el botón de guardar. */
  onGuardar?: () => void;
};

export function TarjetaAviso({ aviso, hoy, href, guardado = false, etapa, onGuardar }: Props) {
  const cerrado = hoy !== null && estadoAviso(aviso, hoy) === "cerrado";
  return (
    <article
      className={`relative flex h-full flex-col gap-4 rounded-2xl border p-5 ${
        cerrado ? "border-linea" : "border-transparent bg-superficie"
      }`}
    >
      <div>
        <h3 className="font-titular text-xl leading-snug font-semibold text-balance">
          {href ? (
            // El enlace cubre toda la tarjeta. Sin precarga: serían 24 fichas del plan de datos.
            <Link href={href} prefetch={false} className="underline-offset-4 after:absolute after:inset-0 hover:underline">
              {aviso.cargo}
              <Abriendo className="absolute right-5 bottom-6" />
            </Link>
          ) : (
            aviso.cargo
          )}
        </h3>
        <p className="mt-1">{aviso.empresa ?? "Empresa no indicada"}</p>
        <p className="text-texto-suave">{lugar(aviso)}</p>
      </div>

      <div>
        <p className={aviso.sueldo.original ? "text-lg font-bold" : "text-texto-suave"}>
          {formatoSueldo(aviso.sueldo)}
        </p>
        <p className="text-texto-suave">{textoJornada(aviso)}</p>
      </div>

      <div className="mt-auto flex flex-wrap items-center gap-x-3 gap-y-2">
        <SelloEstado aviso={aviso} hoy={hoy} />
        <SelloConfirmado confirmado={aviso.confirmado} />
      </div>

      {etapa ? (
        <Link href="/mis-avisos" prefetch={false} className="relative inline-flex min-h-11 items-center gap-2 self-start font-bold underline-offset-4 hover:underline">
          <Icono nombre="check" className="size-5 text-abierto" />
          {etapa}
          <span className="sr-only">: ver en Mis avisos</span>
        </Link>
      ) : onGuardar && (
        <Boton variante="secundario" onClick={onGuardar} className="relative self-start">
          <Icono nombre="marcador" relleno={guardado} />
          {guardado ? "Guardado" : "Guardar aviso"}
          <span className="sr-only">
            : {aviso.cargo}
            {guardado && ". Quitar de Mis avisos"}
          </span>
        </Boton>
      )}
    </article>
  );
}
