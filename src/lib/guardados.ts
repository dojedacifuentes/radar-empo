// Lo que cada persona guarda: queda solo en su navegador (localStorage).
import { useSyncExternalStore } from "react";
import { hoyEnChile, type Aviso } from "./avisos";

export const ETAPAS = ["guardado", "postule", "entrevista"] as const;
export type Etapa = (typeof ETAPAS)[number];

/** Copia mínima del aviso, para reconocerlo aunque ya no esté en el radar. */
export type AvisoGuardado = Pick<Aviso, "id" | "cargo" | "empresa" | "region" | "comuna" | "cierra">;

export type Guardado = {
  aviso: AvisoGuardado;
  etapa: Etapa;
  /** AAAA-MM-DD en que pasó a esta etapa. */
  desde: string;
  nota: string;
};

/** Lo que dice la barra al pie. Con «previa» ofrece deshacer. */
type Mensaje = { texto: string; previa?: Guardado[]; falla?: boolean };

export const LARGO_NOTA = 300;

const CLAVE = "radar-laboral:mis-avisos";
const VERSION = 1;

/** Nombre de la etapa en pantalla. */
export const nombreEtapa: Record<Etapa, string> = {
  guardado: "Guardados",
  postule: "Postulé",
  entrevista: "Entrevista",
};

// ---------- Lectura y escritura ----------

let lista: Guardado[] = [];
let leido: string | null = null;
// Si el navegador no deja guardar (modo privado, sin espacio), se sigue en memoria y se avisa.
let soloMemoria = false;
let fallaAvisada = false;
let mensaje: Mensaje | null = null;

const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((f) => f());

function leer(): Guardado[] {
  if (soloMemoria) return lista;
  let texto: string | null;
  try {
    texto = localStorage.getItem(CLAVE);
  } catch {
    soloMemoria = true;
    return lista;
  }
  // Sin cambios se devuelve la misma lista, para que React no vuelva a dibujar.
  if (texto === leido) return lista;
  leido = texto;
  const previa = texto === null ? [] : interpretar(texto);
  if (previa === null) {
    // Contenido dañado: se aparta una copia antes de empezar de nuevo.
    try {
      localStorage.setItem(`${CLAVE}:ilegible`, texto!);
    } catch {}
  }
  lista = previa ?? [];
  return lista;
}

function escribir(nueva: Guardado[], aviso: Mensaje | null = null) {
  lista = nueva;
  mensaje = aviso;
  const texto = serializar(nueva);
  if (!soloMemoria) {
    try {
      localStorage.setItem(CLAVE, texto);
      leido = texto;
    } catch {
      soloMemoria = true;
    }
  }
  if (soloMemoria && !fallaAvisada) {
    fallaAvisada = true;
    mensaje = {
      texto: "Este navegador no deja guardar. Tus cambios se perderán al cerrar la página: descarga un respaldo en Mis avisos.",
      falla: true,
    };
  }
  avisar();
}

const serializar = (avisos: Guardado[]): string => JSON.stringify({ version: VERSION, avisos });

const esTexto = (v: unknown): v is string => typeof v === "string";
const textoONulo = (v: unknown): string | null => (esTexto(v) ? v : null);
const esFecha = (v: unknown): v is string => esTexto(v) && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));

/** Lee lo guardado o un respaldo; descarta lo que no reconoce. null si el contenido no es de este sitio. */
function interpretar(texto: string): Guardado[] | null {
  let datos: { avisos?: unknown } | null;
  try {
    datos = JSON.parse(texto);
  } catch {
    return null;
  }
  if (!Array.isArray(datos?.avisos)) return null;
  const vistos = new Set<string>();
  return datos.avisos.flatMap((g): Guardado[] => {
    const a = g?.aviso;
    if (!esTexto(a?.id) || !esTexto(a.cargo) || !esTexto(a.region) || !ETAPAS.includes(g.etapa) || vistos.has(a.id)) return [];
    vistos.add(a.id);
    return [
      {
        aviso: {
          id: a.id, cargo: a.cargo, region: a.region,
          empresa: textoONulo(a.empresa), comuna: textoONulo(a.comuna), cierra: esFecha(a.cierra) ? a.cierra : null,
        },
        etapa: g.etapa,
        desde: esFecha(g.desde) ? g.desde : hoyEnChile(),
        nota: esTexto(g.nota) ? g.nota.slice(0, LARGO_NOTA) : "",
      },
    ];
  });
}

// ---------- Acciones ----------

const FRASE: Record<Etapa, string> = { guardado: "Volvió a Guardados.", postule: "Pasó a Postulé.", entrevista: "Pasó a Entrevista." };

/** Guarda el aviso o lo cambia de etapa. Lo último que se mueve queda primero. */
export function pasarA(etapa: Etapa, { id, cargo, empresa, region, comuna, cierra }: AvisoGuardado) {
  const previa = leer();
  const actual = previa.find((g) => g.aviso.id === id);
  if (actual?.etapa === etapa) return;
  const nuevo: Guardado = {
    aviso: { id, cargo, empresa, region, comuna, cierra },
    etapa,
    desde: hoyEnChile(),
    nota: actual?.nota ?? "",
  };
  // Al guardar basta con que cambie el botón; al mover, el aviso cambia de lugar y conviene decirlo.
  const aviso = etapa === "guardado" && !actual ? null : { texto: FRASE[etapa], previa };
  escribir([nuevo, ...previa.filter((g) => g !== actual)], aviso);
}

export function quitar(id: string) {
  const previa = leer();
  const quedan = previa.filter((g) => g.aviso.id !== id);
  if (quedan.length < previa.length) escribir(quedan, { texto: "Quitamos el aviso de Mis avisos.", previa });
}

export function anotar(id: string, nota: string) {
  escribir(leer().map((g) => (g.aviso.id === id ? { ...g, nota: nota.slice(0, LARGO_NOTA) } : g)));
}

export function deshacer() {
  if (mensaje?.previa) escribir(mensaje.previa);
}

export function cerrarMensaje() {
  if (!mensaje) return;
  mensaje = null;
  avisar();
}

// ---------- Respaldo ----------

/** Descarga lo guardado como archivo. */
export function descargarRespaldo() {
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(new Blob([serializar(leer())], { type: "application/json" }));
  enlace.download = `mis-avisos-${hoyEnChile()}.json`;
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  // Algunos celulares leen el archivo un momento después del clic.
  setTimeout(() => URL.revokeObjectURL(enlace.href), 60_000);
}

/** Suma un respaldo a lo que ya hay. Si un aviso está en ambos, queda el movimiento más reciente y ninguna nota se pierde. */
export function recuperarRespaldo(texto: string) {
  const previa = leer();
  const respaldo = interpretar(texto);
  if (!respaldo?.length) {
    mensaje = { texto: "Ese archivo no es un respaldo de Mis avisos. Busca uno que se llame «mis-avisos» y termine en .json.", falla: true };
    avisar();
    return;
  }
  const deAntes = new Map(respaldo.map((g) => [g.aviso.id, g]));
  const juntos = previa.map((actual) => {
    const otro = deAntes.get(actual.aviso.id);
    if (!otro) return actual;
    deAntes.delete(actual.aviso.id);
    const reciente = otro.desde > actual.desde ? otro : actual;
    return { ...reciente, nota: reciente.nota || actual.nota || otro.nota };
  });
  const n = respaldo.length;
  escribir([...juntos, ...deAntes.values()], {
    texto: n === 1 ? "Recuperamos 1 aviso del respaldo." : `Recuperamos ${n} avisos del respaldo.`,
    previa,
  });
}

// ---------- Uso en los componentes ----------

const suscribir = (f: () => void) => {
  oyentes.add(f);
  // «storage» avisa los cambios hechos en otra pestaña.
  window.addEventListener("storage", f);
  return () => {
    oyentes.delete(f);
    window.removeEventListener("storage", f);
  };
};

/** Lo guardado; null en la página ya compilada, antes de leer el navegador. */
export const useGuardados = (): Guardado[] | null => useSyncExternalStore<Guardado[] | null>(suscribir, leer, () => null);

export const useMensaje = (): Mensaje | null => useSyncExternalStore<Mensaje | null>(suscribir, () => mensaje, () => null);
