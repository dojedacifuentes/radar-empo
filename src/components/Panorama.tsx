"use client";

import type { ReactNode } from "react";
import { estaAbierto, mayuscula, nombreRegion } from "@/lib/avisos";
import { escribirFiltros, SIN_FILTROS, type Filtros } from "@/lib/filtros";
import { cierresProximos, conSueldo, contar, sueldosPorFuncion, type AvisoPanorama, type Conteo } from "@/lib/panorama";
import { useHoy } from "@/lib/useHoy";
import { Barras } from "./Barras";
import { BotonEnlace } from "./Boton";
import { Sueldos } from "./Sueldos";

/** La lista del inicio con ese filtro puesto. */
const verAvisos = (filtro: Partial<Filtros>) => `/?${escribirFiltros({ ...SIN_FILTROS, ...filtro })}#resultados`;

/** «Hoy», «Mañana», «Martes 29». */
function nombreDia(fecha: string, faltan: number): string {
  if (faltan < 2) return faltan ? "Mañana" : "Hoy";
  const dia = new Intl.DateTimeFormat("es-CL", { timeZone: "UTC", weekday: "long" }).format(new Date(fecha));
  return `${mayuscula(dia)} ${Number(fecha.slice(8))}`;
}

type PropsSeccion = { id: string; titulo: string; texto: ReactNode; className?: string; children: ReactNode };

function Seccion({ id, titulo, texto, className = "", children }: PropsSeccion) {
  return (
    <section aria-labelledby={id} className={className}>
      <div>
        <h2 id={id} className="font-titular text-xl font-semibold">
          {titulo}
        </h2>
        <div className="mt-1 max-w-prose text-texto-suave">{texto}</div>
      </div>
      <div className="mt-4">{children}</div>
    </section>
  );
}

type Props = { avisos: AvisoPanorama[]; corte: string | null };

export function Panorama({ avisos, corte }: Props) {
  const hoy = useHoy();
  const abiertos = avisos.filter((a) => estaAbierto(a, hoy));
  const total = abiertos.length;

  const funciones = contar(abiertos, "funcion");
  const regiones = contar(abiertos, "region", "Todo Chile");
  const jornadas = contar(abiertos, "jornada");
  const cierres = hoy ? cierresProximos(abiertos, hoy) : [];
  const cierran = cierres.reduce((suma, c) => suma + c.total, 0);
  const comparables = conSueldo(abiertos);
  const deTipo = (tipo: "líquido" | "bruto" | null) => comparables.filter((a) => a.sueldo.tipo === tipo).length;

  /** «Administrativo reúne 48 de los 175 avisos.» */
  const primero = ([c]: Conteo[], nombre = (v: string) => v) =>
    c && `${nombre(c.valor)} reúne ${c.total} de los ${total} avisos.`;

  return (
    <>
      <h1 className="font-titular text-3xl font-bold">Panorama</h1>
      <p className="mt-2 max-w-prose text-texto-suave">
        Cómo se reparten los {total} avisos abiertos de este radar, confirmados y sin confirmar. No es todo el mercado
        laboral.{corte && ` Datos al ${corte}.`}
      </p>

      <div className="mt-8 grid gap-x-12 gap-y-12 lg:grid-cols-2">
        <Seccion
          id="cierres"
          titulo="Cierres de los próximos siete días"
          className="lg:col-span-2 lg:grid lg:grid-cols-2 lg:gap-x-12"
          texto={
            <>
              {/* Antes de saber la fecha de hoy no hay nada que contar. */}
              <p>
                {hoy ? `${cierran} de los ${total} avisos cierran` : "Contando los avisos que cierran"} en estos días. Conviene
                partir por ellos.
              </p>
              <BotonEnlace href="/#resultados" variante="secundario" className="mt-4">
                Ver los que cierran primero
              </BotonEnlace>
            </>
          }
        >
          <div className="min-h-76 lg:-mt-4">
            {hoy && (
              <Barras
                titulo="cierres"
                columna="Día"
                color="fill-cierra-pronto"
                filas={cierres.map((c, i) => ({ nombre: nombreDia(c.fecha, i), total: c.total }))}
              />
            )}
          </div>
        </Seccion>

        <div className="grid content-start gap-12">
          <Seccion id="funciones" titulo="Avisos por función" texto={<p>{primero(funciones)} Toca una función para ver los suyos.</p>}>
            <Barras
              titulo="funciones"
              columna="Función"
              filas={funciones.map((c) => ({ nombre: c.valor, total: c.total, href: verAvisos({ funcion: c.valor }) }))}
            />
          </Seccion>
          <Seccion
            id="jornadas"
            titulo="Avisos por jornada"
            texto={<p>{primero(jornadas, (v) => `La jornada ${v.toLowerCase()}`)} Toca una jornada para ver los suyos.</p>}
          >
            <Barras
              titulo="jornadas"
              columna="Jornada"
              filas={jornadas.map((c) => ({ nombre: c.valor, total: c.total, href: verAvisos({ jornada: c.valor }) }))}
            />
          </Seccion>
        </div>

        <Seccion id="regiones" titulo="Avisos por región" texto={<p>{primero(regiones)} Toca una región para ver los suyos.</p>}>
          <Barras
            titulo="regiones"
            columna="Región"
            filas={regiones.map((c) => ({ nombre: nombreRegion(c.valor), total: c.total, href: verAvisos({ region: c.valor }) }))}
          />
        </Seccion>

        <Seccion
          id="sueldos"
          titulo="Sueldos por función"
          className="lg:col-span-2"
          texto={
            <p>
              Solo {comparables.length} de los {total} avisos indican un sueldo mensual que se puede comparar. El sueldo
              del medio parte cada función en dos: la mitad ofrece eso o más, y la otra mitad, eso o menos.
            </p>
          }
        >
          <Sueldos titulo="sueldos" filas={sueldosPorFuncion(abiertos)} />
          <p className="mt-3 max-w-prose text-sm text-texto-suave">
            Compara con cuidado. Una función con pocos avisos dice poco. Además, hay sueldos líquidos ({deTipo("líquido")}), brutos ({deTipo("bruto")}) y otros que no lo
            aclaran ({deTipo(null)}). También hay jornadas parciales ({comparables.filter((a) => a.jornada === "Parcial").length}).
          </p>
        </Seccion>
      </div>
    </>
  );
}
