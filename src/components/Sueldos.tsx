import Link from "next/link";
import { pesos } from "@/lib/avisos";
import { escribirFiltros, SIN_FILTROS } from "@/lib/filtros";
import type { SueldosFuncion } from "@/lib/panorama";
import { Abriendo } from "./Abriendo";

type Props = {
  /** id del título de la sección, que también nombra la tabla. */
  titulo: string;
  filas: SueldosFuncion[];
};

const COLUMNAS = "grid grid-cols-3 px-3 lg:grid-cols-[11rem_4rem_1fr_6.5rem_6.5rem_6.5rem] lg:items-center";
const MARCAS = [500_000, 1_000_000, 1_500_000];

/** Rango de sueldos por función: un punto por aviso, con el más bajo, el del medio y el más alto en números. */
export function Sueldos({ titulo, filas }: Props) {
  // Todas las filas usan la misma escala, desde $0.
  const tope = Math.ceil(Math.max(1, ...filas.map((f) => f.max)) / 100_000) * 100_000;
  const x = (monto: number) => `${(monto / tope) * 100}%`;
  const marcas = MARCAS.filter((m) => m < tope);

  return (
    <>
      <table role="table" aria-labelledby={titulo} className="block rounded-2xl bg-superficie py-3">
        <thead role="rowgroup" className="block text-sm text-texto-suave">
          <tr role="row" className={`${COLUMNAS} pb-2`}>
            <th role="columnheader" className="text-left font-normal max-lg:sr-only">Función</th>
            <th role="columnheader" className="text-right font-normal max-lg:sr-only">Avisos</th>
            <td aria-hidden="true" className="relative mx-6 h-5 max-lg:hidden">
              {marcas.map((m) => (
                <span key={m} className="absolute -translate-x-1/2 tabular-nums" style={{ left: x(m) }}>
                  {pesos(m)}
                </span>
              ))}
            </td>
            <th role="columnheader" className="text-left font-normal lg:text-right">Más bajo</th>
            <th role="columnheader" className="text-center font-normal lg:text-right">Del medio</th>
            <th role="columnheader" className="text-right font-normal">Más alto</th>
          </tr>
        </thead>
        <tbody role="rowgroup" className="block">
          {filas.map(({ funcion, min, medio, max, avisos }) => (
            <tr key={funcion} role="row" className={`${COLUMNAS} border-t border-linea py-3 lg:py-0`}>
              <th role="rowheader" scope="row" className="col-span-2 text-left leading-tight font-normal lg:col-span-1">
                <Link
                  href={`/?${escribirFiltros({ ...SIN_FILTROS, funcion, orden: "sueldo" })}#resultados`}
                  prefetch={false}
                  className="inline-block py-1 underline decoration-borde underline-offset-4 hover:decoration-texto"
                >
                  {funcion}
                  <Abriendo className="ml-2 inline-block" />
                </Link>
              </th>
              <td role="cell" className="self-center text-right text-texto-suave tabular-nums">
                {avisos.length}
                <span className="lg:hidden">{avisos.length === 1 ? " aviso" : " avisos"}</span>
              </td>
              <td aria-hidden="true" className="col-span-3 mx-1 my-1 lg:col-span-1 lg:mx-6 lg:my-0">
                <svg className="block h-6 w-full overflow-visible lg:h-12">
                  {marcas.map((m) => (
                    <line key={m} x1={x(m)} x2={x(m)} y2="100%" className="stroke-linea max-lg:hidden" />
                  ))}
                  <svg y="50%" overflow="visible">
                    <line x1={x(min)} x2={x(max)} strokeWidth="12" strokeLinecap="round" className="stroke-linea" />
                    {avisos.map((a, i) => (
                      <line
                        key={i}
                        x1={x(a.min)}
                        x2={x(a.max)}
                        strokeWidth="8"
                        strokeLinecap="round"
                        className="stroke-abierto opacity-70 hover:opacity-100"
                      >
                        <title>{a.min === a.max ? pesos(a.min) : `${pesos(a.min)} a ${pesos(a.max)}`}</title>
                      </line>
                    ))}
                    <line x1={x(medio)} x2={x(medio)} y1="-10" y2="10" strokeWidth="2" className="stroke-texto" />
                  </svg>
                </svg>
              </td>
              <td role="cell" className="tabular-nums lg:text-right">{pesos(min)}</td>
              <td role="cell" className="text-center font-bold tabular-nums lg:text-right">{pesos(medio)}</td>
              <td role="cell" className="text-right tabular-nums">{pesos(max)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-texto-suave">
        <li className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-abierto opacity-70" /> Un aviso
        </li>
        <li className="flex items-center gap-2">
          <span className="h-2 w-5 rounded-full bg-abierto opacity-70" /> Un aviso con rango
        </li>
        <li className="flex items-center gap-2">
          <span className="h-4 w-0.5 bg-texto" /> Sueldo del medio
        </li>
      </ul>
    </>
  );
}
