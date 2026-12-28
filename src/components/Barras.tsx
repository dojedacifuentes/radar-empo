import Link from "next/link";
import { Abriendo } from "./Abriendo";

type Fila = {
  nombre: string;
  total: number;
  /** Lleva a esos avisos. */
  href?: string;
};

type Props = {
  /** id del título de la sección, que también nombra la tabla. */
  titulo: string;
  /** Qué hay en la primera columna: «Función», «Región»… */
  columna: string;
  filas: Fila[];
  color?: string;
};

const FILA =
  "relative grid min-h-9 grid-cols-[8.75rem_1fr] items-center px-3 sm:grid-cols-[11.5rem_1fr] " +
  "has-[a]:transition-colors has-[a]:duration-150 has-[a]:hover:bg-linea/50 " +
  "has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-cierra-pronto";

/**
 * Barras horizontales. El gráfico es una tabla: quien usa lector de pantalla recorre nombre y cantidad,
 * y la barra es solo dibujo. Los «role» van escritos porque la grilla se los quita a la tabla en algunos navegadores.
 */
export function Barras({ titulo, columna, filas, color = "fill-abierto" }: Props) {
  const mayor = Math.max(1, ...filas.map((f) => f.total));
  return (
    <table role="table" aria-labelledby={titulo} className="block rounded-2xl bg-superficie py-2">
      <thead role="rowgroup" className="sr-only">
        <tr role="row">
          <th role="columnheader">{columna}</th>
          <th role="columnheader">Avisos abiertos</th>
        </tr>
      </thead>
      <tbody role="rowgroup" className="block">
        {filas.map(({ nombre, total, href }) => (
          <tr key={nombre} role="row" className={FILA}>
            <th role="rowheader" scope="row" className="py-1.5 pr-2 text-left leading-tight font-normal">
              {href ? (
                // El enlace cubre toda la fila.
                <Link href={href} prefetch={false} className="outline-none after:absolute after:inset-0">
                  {nombre}
                  <Abriendo className="absolute top-1/2 right-2 -translate-y-1/2" />
                </Link>
              ) : (
                nombre
              )}
            </th>
            <td role="cell" className="flex items-center gap-2 self-stretch border-l border-borde/60">
              {total > 0 && (
                <svg
                  aria-hidden="true"
                  className={`h-3 shrink-0 ${color}`}
                  // La barra más larga deja espacio para su número.
                  style={{ width: `max(3px, (100% - 2.5rem) * ${total / mayor})` }}
                >
                  <rect width="100%" height="100%" rx="4" />
                  {/* Recta donde nace, redondeada donde termina. */}
                  <rect width="50%" height="100%" />
                </svg>
              )}
              <span className={total > 0 ? "tabular-nums" : "pl-2 text-texto-suave tabular-nums"}>{total}</span>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
