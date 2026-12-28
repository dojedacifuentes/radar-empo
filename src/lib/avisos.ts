// Tipos y utilidades de los avisos. No importa el JSON: así los componentes del
// navegador pueden usar estas funciones sin cargar los 175 avisos. Los datos están en datos.ts.

export type Aviso = {
  id: string;
  cargo: string;
  funcion: string;
  empresa: string | null;
  region: string;
  comuna: string | null;
  rubro: string | null;
  sueldo: {
    original: string | null;
    min: number | null;
    max: number | null;
    porHora: boolean;
    tipo: "líquido" | "bruto" | null;
  };
  jornada: "Completa" | "Parcial" | "Turnos" | "Por horas" | "Otra" | null;
  jornadaDetalle: string | null;
  modalidad: "Presencial" | "Híbrido" | "Remoto" | null;
  ambiente: string | null;
  requisitos: string | null;
  habilidades: string | null;
  experiencia: string | null;
  comoPostular: string | null;
  contacto: string | null;
  documentos: string | null;
  /** AAAA-MM-DD */
  publicado: string | null;
  /** AAAA-MM-DD. El aviso sigue abierto durante todo ese día. */
  cierra: string | null;
  confirmado: boolean;
  fuente: string;
  portal: string;
  url: string | null;
  notaEnlace: string | null;
};

/** Lo que necesitan el radar y la lista. Es lo único que viaja al navegador en el inicio. */
export type AvisoResumen = Pick<
  Aviso,
  | "id" | "cargo" | "funcion" | "empresa" | "region" | "comuna" | "sueldo"
  | "jornada" | "jornadaDetalle" | "modalidad" | "publicado" | "cierra" | "confirmado"
>;

export type Estado = "abierto" | "cierra-pronto" | "cerrado" | "sin-fecha";

/** Desde cuántos días antes del cierre un aviso se marca como «cierra pronto». */
export const DIAS_CIERRA_PRONTO = 7;

/** Fecha de hoy en Chile (AAAA-MM-DD). Se llama en el navegador, no al compilar. */
export function hoyEnChile(ahora: Date = new Date()): string {
  const partes = new Intl.DateTimeFormat("en-US", {
    timeZone: "America/Santiago",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(ahora);
  const valor = (tipo: string) => partes.find((p) => p.type === tipo)!.value;
  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}

/** Días que han pasado desde una fecha; negativo si aún no llega. */
export const diasDesde = (fecha: string, hoy: string): number =>
  Math.round((Date.parse(hoy) - Date.parse(fecha)) / 86_400_000);

/** Días que faltan para el cierre: 0 es hoy, negativo es que ya cerró, null es sin fecha. */
export const diasAlCierre = (aviso: Pick<Aviso, "cierra">, hoy: string): number | null =>
  aviso.cierra ? diasDesde(hoy, aviso.cierra) : null;

export function estadoAviso(aviso: Pick<Aviso, "cierra">, hoy: string): Estado {
  const dias = diasAlCierre(aviso, hoy);
  if (dias === null) return "sin-fecha";
  if (dias < 0) return "cerrado";
  return dias <= DIAS_CIERRA_PRONTO ? "cierra-pronto" : "abierto";
}

/** Un aviso sin fecha de cierre cuenta como abierto. Mientras no se sabe la fecha de hoy, todos cuentan. */
export const estaAbierto = (aviso: Pick<Aviso, "cierra">, hoy: string | null): boolean =>
  hoy === null || estadoAviso(aviso, hoy) !== "cerrado";

/** «11 de marzo»; agrega el año si faltan más de diez meses o no se sabe la fecha de hoy. */
export function formatoFecha(fecha: string, hoy: string | null): string {
  const cerca = hoy !== null && Math.abs(Date.parse(fecha) - Date.parse(hoy)) < 300 * 86_400_000;
  return new Intl.DateTimeFormat("es-CL", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: cerca ? undefined : "numeric",
  }).format(new Date(fecha));
}

/** Texto del sello de estado. El color nunca va solo: siempre lo acompaña esta frase. */
export function textoEstado(aviso: Pick<Aviso, "cierra">, hoy: string): string {
  const dias = diasAlCierre(aviso, hoy);
  if (dias === null) return "Sin fecha de cierre";
  if (dias < 0) return "Cerrado";
  if (dias === 0) return "Cierra hoy";
  if (dias === 1) return "Cierra mañana";
  if (dias <= DIAS_CIERRA_PRONTO) return `Cierra en ${dias} días`;
  return `Cierra el ${formatoFecha(aviso.cierra!, hoy)}`;
}

/** Nombre de la región en pantalla. «Todo Chile» son avisos para postular desde cualquier parte. */
export const nombreRegion = (region: string): string => (region === "Todo Chile" ? "Cualquier región" : region);

/** «1 aviso abierto», «15 avisos abiertos». */
export const cuantosAbiertos = (n: number): string => (n === 1 ? "1 aviso abierto" : `${n} avisos abiertos`);

/** «Talca, Maule»; sin repetir cuando la comuna se llama igual que la región. */
export function lugar({ comuna, region }: Pick<Aviso, "comuna" | "region">): string {
  if (region === "Todo Chile") return /remoto/i.test(comuna ?? "") ? "Remoto, desde cualquier región" : nombreRegion(region);
  if (!comuna || comuna === region) return region;
  return `${mayuscula(comuna)}, ${region}`;
}

export function textoJornada({ jornada, jornadaDetalle }: Pick<Aviso, "jornada" | "jornadaDetalle">): string {
  switch (jornada) {
    case "Completa":
      return "Jornada completa";
    case "Parcial":
      return "Jornada parcial";
    case "Turnos":
      return "Por turnos";
    case "Por horas":
      return "Por horas";
    case "Otra":
      return jornadaDetalle ?? "Otra jornada";
    default:
      return "Jornada no indicada";
  }
}

export const mayuscula = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1);

/** Separa «título técnico; manejo de Excel» en sus partes, sin cortar dentro de paréntesis o comillas. */
export const enPartes = (texto: string, separador: ";" | ",;" = ";"): string[] =>
  texto
    .split(new RegExp(`[${separador}]\\s*(?![^()]*\\))(?![^«»]*»)`))
    .map((p) => mayuscula(p.trim()))
    .filter(Boolean);

export const pesos = (n: number) => `$${String(n).replace(/\B(?=(\d{3})+$)/g, ".")}`;

/** Sueldo mensual normalizado; lo que no se puede comparar se muestra como lo escribió el aviso. */
export function formatoSueldo({ original, min, max, tipo }: Aviso["sueldo"]): string {
  if (!original) return "Sueldo no indicado";
  if (min === null || max === null) return original;
  const monto = min === max ? pesos(min) : `${pesos(min)} a ${pesos(max)}`;
  return tipo ? `${monto} ${tipo}` : monto;
}
