// Carga del JSON que genera scripts/build-data.mjs. Usar desde componentes de servidor.
import json from "@/data/avisos.json";
import type { Aviso, AvisoResumen } from "./avisos";
import type { Opciones } from "./filtros";

export const avisos = json.avisos as Aviso[];
export const resumenes: AvisoResumen[] = avisos.map(
  ({ id, cargo, funcion, empresa, region, comuna, sueldo, jornada, jornadaDetalle, modalidad, publicado, cierra, confirmado }) =>
    ({ id, cargo, funcion, empresa, region, comuna, sueldo, jornada, jornadaDetalle, modalidad, publicado, cierra, confirmado }),
);
/** De norte a sur; al final, «Todo Chile». */
export const regiones: string[] = json.regiones;
/** Opciones de los filtros: solo las que tienen algún aviso. */
export const opciones: Opciones = {
  funciones: [...new Set(avisos.map((a) => a.funcion))].sort((a, b) => a.localeCompare(b, "es")),
  regiones,
  jornadas: ["Completa", "Parcial", "Turnos", "Por horas", "Otra"].filter((j) => avisos.some((a) => a.jornada === j)),
  modalidades: ["Presencial", "Híbrido", "Remoto"].filter((m) => avisos.some((a) => a.modalidad === m)),
};
/** Fecha de la planilla, en palabras: «27 de diciembre de 2026». */
export const corte: string | null = json.corte;
/** La misma fecha como AAAA-MM-DD, para saber si los datos están atrasados. */
export const corteFecha: string | null = json.corteFecha;
