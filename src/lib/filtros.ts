// Búsqueda, filtros y orden de los avisos, y su traducción a la dirección de la página.
import { nombreRegion, pesos, type AvisoResumen } from "./avisos";

export type Orden = "cierre" | "recientes" | "sueldo";

export type Filtros = {
  buscar: string;
  funcion: string | null;
  region: string | null;
  jornada: string | null;
  modalidad: string | null;
  /** Sueldo mensual mínimo. */
  sueldo: number | null;
  confirmados: boolean;
  orden: Orden;
};

export type Opciones = {
  funciones: readonly string[];
  /** De norte a sur. */
  regiones: readonly string[];
  jornadas: readonly string[];
  modalidades: readonly string[];
};

export const SIN_FILTROS: Filtros = {
  buscar: "",
  funcion: null,
  region: null,
  jornada: null,
  modalidad: null,
  sueldo: null,
  confirmados: false,
  orden: "cierre",
};

/** Opción para los avisos que no publican su jornada o modalidad. */
export const NO_INDICADA = "No indicada";

export const SUELDOS = [500_000, 600_000, 700_000, 800_000, 1_000_000] as const;

/** Lee la dirección. Lo que no corresponde a una opción real se ignora. */
export function leerFiltros(params: { get(nombre: string): string | null }, opciones: Opciones): Filtros {
  const una = (nombre: string, validas: readonly string[]) => {
    const valor = params.get(nombre);
    return valor !== null && validas.includes(valor) ? valor : null;
  };
  const sueldo = Number(params.get("sueldo"));
  const orden = params.get("orden");
  return {
    buscar: params.get("buscar") ?? "",
    funcion: una("funcion", opciones.funciones),
    region: una("region", opciones.regiones),
    jornada: una("jornada", [...opciones.jornadas, NO_INDICADA]),
    modalidad: una("modalidad", [...opciones.modalidades, NO_INDICADA]),
    sueldo: (SUELDOS as readonly number[]).includes(sueldo) ? sueldo : null,
    confirmados: params.get("confirmados") === "si",
    orden: orden === "recientes" || orden === "sueldo" ? orden : "cierre",
  };
}

/** «funcion=Ventas&region=Maule»; vacío cuando no hay nada elegido. */
export function escribirFiltros(f: Filtros): string {
  const p = new URLSearchParams();
  if (f.buscar.trim()) p.set("buscar", f.buscar.trim());
  if (f.funcion) p.set("funcion", f.funcion);
  if (f.region) p.set("region", f.region);
  if (f.jornada) p.set("jornada", f.jornada);
  if (f.modalidad) p.set("modalidad", f.modalidad);
  if (f.sueldo) p.set("sueldo", String(f.sueldo));
  if (f.confirmados) p.set("confirmados", "si");
  if (f.orden !== "cierre") p.set("orden", f.orden);
  return p.toString();
}

const palabras = (texto: string): string[] =>
  texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .split(/[^a-z0-9]+/)
    .filter(Boolean);

const SIN_PESO = new Set(["de", "del", "la", "las", "el", "los", "en", "y", "o", "a", "para", "con"]);

// «Vendedora» o «vendedores» deben encontrar «Vendedor/a»: se compara sin género ni plural.
const raiz = (palabra: string): string => (palabra.length < 5 ? palabra : palabra.replace(/(as|os|es|a|o|e)$/, ""));

const calzaTexto = (a: AvisoResumen, buscadas: string[]): boolean => {
  if (!buscadas.length) return true;
  const propias = palabras(`${a.cargo} ${a.empresa ?? ""} ${a.comuna ?? ""}`);
  return buscadas.every((b) => propias.some((p) => p.startsWith(b)));
};

export function filtrar(avisos: readonly AvisoResumen[], f: Filtros): AvisoResumen[] {
  const buscadas = palabras(f.buscar).filter((p) => !SIN_PESO.has(p)).map(raiz);
  return avisos.filter(
    (a) =>
      (!f.funcion || a.funcion === f.funcion) &&
      (!f.region || a.region === f.region) &&
      (!f.jornada || (a.jornada ?? NO_INDICADA) === f.jornada) &&
      (!f.modalidad || (a.modalidad ?? NO_INDICADA) === f.modalidad) &&
      // En un rango cuenta el tope: «$550.000 a $610.000» sí llega a $600.000.
      (!f.sueldo || (a.sueldo.max ?? 0) >= f.sueldo) &&
      (!f.confirmados || a.confirmado) &&
      calzaTexto(a, buscadas),
  );
}

/** Los avisos sin el dato por el que se ordena quedan al final. */
export function ordenar(avisos: readonly AvisoResumen[], orden: Orden): AvisoResumen[] {
  const comparar: Record<Orden, (a: AvisoResumen, b: AvisoResumen) => number> = {
    cierre: (a, b) => (a.cierra ?? "9999").localeCompare(b.cierra ?? "9999"),
    recientes: (a, b) => (b.publicado ?? "").localeCompare(a.publicado ?? ""),
    sueldo: (a, b) => (b.sueldo.max ?? 0) - (a.sueldo.max ?? 0),
  };
  return [...avisos].sort(comparar[orden]);
}

export type FiltroActivo = { texto: string; quitar: Partial<Filtros> };

/** Los filtros en uso, con el cambio que quita cada uno. */
export function filtrosActivos(f: Filtros): FiltroActivo[] {
  const lista: FiltroActivo[] = [];
  if (f.buscar.trim()) lista.push({ texto: `«${f.buscar.trim()}»`, quitar: { buscar: "" } });
  if (f.region) lista.push({ texto: nombreRegion(f.region), quitar: { region: null } });
  if (f.funcion) lista.push({ texto: f.funcion, quitar: { funcion: null } });
  if (f.jornada) lista.push({ texto: `Jornada: ${f.jornada.toLowerCase()}`, quitar: { jornada: null } });
  if (f.modalidad) lista.push({ texto: `Modalidad: ${f.modalidad.toLowerCase()}`, quitar: { modalidad: null } });
  if (f.sueldo) lista.push({ texto: `Desde ${pesos(f.sueldo)}`, quitar: { sueldo: null } });
  if (f.confirmados) lista.push({ texto: "Solo confirmados", quitar: { confirmados: false } });
  return lista;
}

/** Para una lista vacía: qué filtro conviene quitar y cuántos avisos aparecerían. */
export function sugerencias(avisos: readonly AvisoResumen[], f: Filtros): (FiltroActivo & { total: number })[] {
  return filtrosActivos(f)
    .map((activo) => ({ ...activo, total: filtrar(avisos, { ...f, ...activo.quitar }).length }))
    .filter(({ total }) => total > 0)
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);
}
