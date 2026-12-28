// Recuentos de la página Panorama. Reciben los avisos ya filtrados: aquí no se decide cuáles están abiertos.
import { DIAS_CIERRA_PRONTO, type Aviso } from "./avisos";
import { NO_INDICADA } from "./filtros";

export type AvisoPanorama = Pick<Aviso, "funcion" | "region" | "jornada" | "cierra"> & {
  sueldo: Pick<Aviso["sueldo"], "min" | "max" | "tipo">;
};

export type Conteo = { valor: string; total: number };

/** Cuántos avisos hay por función, región o jornada, de más a menos. Lo de «alFinal» no compite: va último. */
export function contar(
  avisos: readonly AvisoPanorama[],
  campo: "funcion" | "region" | "jornada",
  alFinal: string = NO_INDICADA,
): Conteo[] {
  const totales = new Map<string, number>();
  for (const a of avisos) {
    const valor = a[campo] ?? NO_INDICADA;
    totales.set(valor, (totales.get(valor) ?? 0) + 1);
  }
  return [...totales]
    .map(([valor, total]) => ({ valor, total }))
    .sort(
      (a, b) =>
        Number(a.valor === alFinal) - Number(b.valor === alFinal) ||
        b.total - a.total ||
        a.valor.localeCompare(b.valor, "es"),
    );
}

export type Cierre = { fecha: string; total: number };

/** Cierres por día, desde hoy: los mismos días en que un aviso lleva el sello «cierra pronto». */
export function cierresProximos(avisos: readonly AvisoPanorama[], hoy: string): Cierre[] {
  return Array.from({ length: DIAS_CIERRA_PRONTO + 1 }, (_, dia) => {
    const fecha = new Date(Date.parse(hoy) + dia * 86_400_000).toISOString().slice(0, 10);
    return { fecha, total: avisos.filter((a) => a.cierra === fecha).length };
  });
}

type Rango = { min: number; max: number };

export type SueldosFuncion = Rango & {
  funcion: string;
  /** El sueldo del medio (mediana). En un aviso con rango cuenta el punto medio del rango. */
  medio: number;
  /** El sueldo de cada aviso, de menor a mayor. */
  avisos: Rango[];
};

const punto = ({ min, max }: Rango) => (min + max) / 2;

/** Avisos con un sueldo mensual que se puede comparar. */
export const conSueldo = (avisos: readonly AvisoPanorama[]) =>
  avisos.filter((a) => a.sueldo.min !== null && a.sueldo.max !== null);

/** Rango de sueldos de cada función, desde la que tiene el sueldo del medio más alto. */
export function sueldosPorFuncion(avisos: readonly AvisoPanorama[]): SueldosFuncion[] {
  const grupos = new Map<string, Rango[]>();
  for (const { funcion, sueldo } of conSueldo(avisos)) {
    grupos.set(funcion, [...(grupos.get(funcion) ?? []), { min: sueldo.min!, max: sueldo.max! }]);
  }
  return [...grupos]
    .map(([funcion, rangos]) => {
      const lista = rangos.sort((a, b) => punto(a) - punto(b));
      const mitad = (lista.length - 1) / 2;
      return {
        funcion,
        min: Math.min(...lista.map((r) => r.min)),
        max: Math.max(...lista.map((r) => r.max)),
        // Con una cantidad par de avisos, el promedio de los dos del centro.
        medio: Math.round((punto(lista[Math.floor(mitad)]) + punto(lista[Math.ceil(mitad)])) / 2),
        avisos: lista,
      };
    })
    .sort((a, b) => b.medio - a.medio || a.funcion.localeCompare(b.funcion, "es"));
}
