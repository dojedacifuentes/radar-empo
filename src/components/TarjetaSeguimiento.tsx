import Link from "next/link";
import { lugar } from "@/lib/avisos";
import type { Etapa, Guardado } from "@/lib/guardados";
import { Abriendo } from "./Abriendo";
import { Boton } from "./Boton";
import { SelloEstado } from "./Sello";

type Props = {
  guardado: Guardado;
  hoy: string | null;
  /** «Postulé el 27 de diciembre». */
  fecha: string;
  enRadar: boolean;
  largoNota: number;
  onEtapa: (etapa: Etapa) => void;
  onNota: (nota: string) => void;
  onQuitar: () => void;
};

type Paso = { etapa: Etapa; texto: string };

/** El paso que sigue va como botón; el otro cambio posible, como enlace. */
const PASOS: Record<Etapa, { siguiente?: Paso; otra: Paso }> = {
  guardado: { siguiente: { etapa: "postule", texto: "Ya postulé" }, otra: { etapa: "entrevista", texto: "Tengo entrevista" } },
  postule: { siguiente: { etapa: "entrevista", texto: "Tengo entrevista" }, otra: { etapa: "guardado", texto: "Volver a Guardados" } },
  entrevista: { otra: { etapa: "postule", texto: "Volver a Postulé" } },
};

const ENLACE = "min-h-11 text-texto-suave underline underline-offset-4 hover:text-texto";

/** Un aviso en «Mis avisos»: etapa, fecha, nota y quitar. */
export function TarjetaSeguimiento({ guardado, hoy, fecha, enRadar, largoNota, onEtapa, onNota, onQuitar }: Props) {
  const { aviso, etapa, nota } = guardado;
  const { siguiente, otra } = PASOS[etapa];
  return (
    <article className="grid gap-4 rounded-2xl bg-superficie p-5">
      <div>
        <h3 className="font-titular text-lg leading-snug font-semibold text-balance wrap-anywhere">
          {enRadar ? (
            <Link href={`/aviso/${aviso.id}`} prefetch={false} className="underline-offset-4 hover:underline">
              {aviso.cargo}
              <Abriendo className="ml-2 inline-block" />
            </Link>
          ) : (
            aviso.cargo
          )}
        </h3>
        <p className="mt-1">{aviso.empresa ?? "Empresa no indicada"}</p>
        <p className="text-texto-suave">{lugar(aviso)}</p>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        {enRadar ? <SelloEstado aviso={aviso} hoy={hoy} /> : <p className="text-texto-suave">Este aviso ya no está en el radar.</p>}
        <p className="text-sm text-texto-suave">{fecha}</p>
      </div>

      <label className="block">
        <span className="mb-1 block text-sm font-bold">Nota</span>
        <textarea
          rows={1}
          maxLength={largoNota}
          value={nota}
          onChange={(e) => onNota(e.target.value)}
          placeholder="Contacto, fecha de entrevista…"
          className="field-sizing-content min-h-11 w-full resize-none rounded-xl border border-borde bg-fondo px-3 py-2 transition-colors duration-150 placeholder:text-texto-suave hover:border-texto"
        />
      </label>

      <div>
        {siguiente && (
          <Boton variante="secundario" onClick={() => onEtapa(siguiente.etapa)} className="w-full">
            {siguiente.texto}
            <span className="sr-only">: {aviso.cargo}</span>
          </Boton>
        )}
        <div className="-mb-2 flex flex-wrap justify-between gap-x-4">
          <button type="button" onClick={() => onEtapa(otra.etapa)} className={ENLACE}>
            {otra.texto}
            <span className="sr-only">: {aviso.cargo}</span>
          </button>
          <button type="button" onClick={onQuitar} className={ENLACE}>
            Quitar<span className="sr-only">: {aviso.cargo}</span>
          </button>
        </div>
      </div>
    </article>
  );
}
