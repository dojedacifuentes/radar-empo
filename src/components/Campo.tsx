import type { ComponentProps } from "react";
import { Icono } from "./Icono";

const CAJA =
  "min-h-12 w-full rounded-xl border border-borde bg-fondo px-4 text-texto " +
  "transition-colors duration-150 placeholder:text-texto-suave hover:border-texto";

type Etiqueta = { etiqueta: string };

/** Búsqueda por texto. */
export function CampoBusqueda({ etiqueta, className = "", ...resto }: ComponentProps<"input"> & Etiqueta) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block font-bold">{etiqueta}</span>
      <span className="relative block">
        <Icono nombre="buscar" className="pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2" />
        <input type="search" {...resto} className={`${CAJA} pl-12`} />
      </span>
    </label>
  );
}

type Opcion = string | { valor: string; texto: string };

type PropsSelector = ComponentProps<"select"> & Etiqueta & {
  /** Texto de la primera opción, la de partida: «Todas las regiones». Su valor es vacío. */
  todas: string;
  opciones: readonly Opcion[];
  /** Aclaración breve bajo el campo. */
  ayuda?: string;
};

/** Lista desplegable nativa: en el celular abre el selector del teléfono. */
export function CampoSelector({ etiqueta, todas, opciones, ayuda, className = "", ...resto }: PropsSelector) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1.5 block font-bold">{etiqueta}</span>
      <span className="relative block">
        <select {...resto} className={`${CAJA} appearance-none pr-12 text-ellipsis`}>
          <option value="">{todas}</option>
          {opciones.map((o) => {
            const { valor, texto } = typeof o === "string" ? { valor: o, texto: o } : o;
            return (
              <option key={valor} value={valor}>
                {texto}
              </option>
            );
          })}
        </select>
        <Icono nombre="desplegar" className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2" />
      </span>
      {ayuda && <span className="mt-1.5 block text-sm text-texto-suave">{ayuda}</span>}
    </label>
  );
}

/** Interruptor de sí o no: «Solo confirmados». */
export function Interruptor({ etiqueta, className = "", ...resto }: ComponentProps<"input"> & Etiqueta) {
  return (
    <label className={`relative inline-flex min-h-12 items-center gap-3 font-bold ${className}`}>
      <input type="checkbox" role="switch" {...resto} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="h-7 w-12 shrink-0 rounded-full border border-borde bg-fondo p-1 transition-colors duration-150 peer-checked:border-abierto peer-checked:bg-abierto peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-cierra-pronto [&>span]:bg-texto-suave peer-checked:[&>span]:translate-x-5 peer-checked:[&>span]:bg-fondo"
      >
        <span className="block size-4.5 rounded-full transition-transform duration-150" />
      </span>
      {etiqueta}
    </label>
  );
}
