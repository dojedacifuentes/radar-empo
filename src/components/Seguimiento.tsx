"use client";

import { formatoFecha } from "@/lib/avisos";
import { pasarA, quitar, useGuardados, type AvisoGuardado, type Guardado } from "@/lib/guardados";
import { useHoy } from "@/lib/useHoy";
import { Boton, BotonEnlace } from "./Boton";
import { Icono } from "./Icono";

/** «Postulé el 27 de diciembre». */
export function textoEtapa({ etapa, desde }: Guardado, hoy: string | null): string {
  const fecha = formatoFecha(desde, hoy);
  return { guardado: `Guardado el ${fecha}`, postule: `Postulé el ${fecha}`, entrevista: `En entrevista desde el ${fecha}` }[etapa];
}

/** En la ficha: guardar el aviso o marcar que ya se postuló. */
export function Seguimiento({ aviso }: { aviso: AvisoGuardado }) {
  const hoy = useHoy();
  const guardado = useGuardados()?.find((g) => g.aviso.id === aviso.id);

  if (guardado && guardado.etapa !== "guardado") {
    return (
      <div className="grid gap-3">
        <p className="flex items-center gap-2 font-bold">
          <Icono nombre="check" className="size-5 text-abierto" />
          {textoEtapa(guardado, hoy)}
        </p>
        <BotonEnlace href="/mis-avisos" variante="secundario">
          Ver en Mis avisos
        </BotonEnlace>
      </div>
    );
  }
  return (
    <div className="flex flex-wrap gap-3">
      <Boton
        variante="secundario"
        className="grow"
        onClick={() => (guardado ? quitar(aviso.id) : pasarA("guardado", aviso))}
      >
        <Icono nombre="marcador" relleno={Boolean(guardado)} />
        {guardado ? "Guardado" : "Guardar aviso"}
        {guardado && <span className="sr-only">: quitar de Mis avisos</span>}
      </Boton>
      <Boton variante="secundario" className="grow" onClick={() => pasarA("postule", aviso)}>
        Ya postulé
      </Boton>
    </div>
  );
}
