// Convierte data/avisos.xlsx en src/data/avisos.json.
// Se ejecuta solo antes de cada build: basta reemplazar el Excel y hacer push.
import ExcelJS from "exceljs";
import { existsSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const ORIGEN = join(raiz, "data", "avisos.xlsx");
const DESTINO = join(raiz, "src", "data", "avisos.json");

const REGIONES = [
  "Arica y Parinacota", "Tarapacá", "Antofagasta", "Atacama", "Coquimbo",
  "Valparaíso", "Metropolitana", "O'Higgins", "Maule", "Ñuble", "Biobío",
  "La Araucanía", "Los Ríos", "Los Lagos", "Aysén", "Magallanes", "Todo Chile",
];

// Columnas que la hoja «Avisos» debe traer, con el nombre exacto.
const COLUMNAS = [
  "Cargo", "Función", "Empresa", "Región", "Comuna o remoto", "Rubro", "Sueldo",
  "Jornada", "Ambiente", "Requisitos", "Habilidades", "Experiencia", "Cómo postular",
  "Contacto para postular", "Documentos", "Fecha del aviso", "Cierra", "Vigente",
  "Fuente", "Enlace",
];

// Detiene el build sin tocar el JSON anterior, para no publicar datos incompletos.
const detener = (mensaje) => {
  console.error(`\nRadar: no se generaron los avisos.\n${mensaje}\n`);
  process.exit(1);
};

const texto = (v) => {
  if (v == null) return "";
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (typeof v === "object") {
    if (v.text) return String(v.text);
    if (v.richText) return v.richText.map((t) => t.text).join("");
    if (v.result != null) return String(v.result);
    if (v.hyperlink) return String(v.hyperlink);
  }
  return String(v).trim();
};

const SIN_DATO = /^(no publicado|no consultado|no leído|no indicad[oa]|sin información)\b/i;
// Aclaraciones entre paréntesis para quien arma la planilla: «(resto no leído)», «(ver Caveats)». No se publican.
const NOTA_INTERNA = /\s*\([^()]*(?:no leído|ver caveats|otra búsqueda|campo de salario|según aviso)[^()]*\)/gi;
// Devuelve null cuando el aviso no trae el dato; la app lo muestra como «No publicado».
const dato = (v) => {
  const t = texto(v).replace(NOTA_INTERNA, "").trim();
  return !t || SIN_DATO.test(t) ? null : t;
};

// «ASISTENTE CONTABLE» se lee mejor como «Asistente Contable». Solo cambia los cargos escritos enteros en mayúsculas.
const SIGLAS = /^(RRHH|TI|TENS|SAP|CRM|[IVX]+)$/;
const sinGritar = (t) =>
  t !== t.toUpperCase()
    ? t
    : t.replace(/[\p{L}]+/gu, (p, i) => {
        if (SIGLAS.test(p)) return p;
        const baja = p.toLowerCase();
        // «Cajero/a», «Vendedor (a)», «de», «y»: van en minúscula, salvo al comienzo.
        return i > 0 && (p.length === 1 || /^(as|os|de|del|la|las|el|los|en|para|con)$/.test(baja)) ? baja : p[0] + baja.slice(1);
      });

const fecha = (v) => {
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  const m = texto(v).match(/(20\d{2})-(\d{2})-(\d{2})/);
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
};

const sinTildes = (s) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const slug = (s) =>
  sinTildes(s).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

function region(v) {
  const t = texto(v).replace(/’/g, "'");
  const primera = t.split("/")[0].trim();
  return REGIONES.find((r) => sinTildes(r).toLowerCase() === sinTildes(primera).toLowerCase()) ?? primera;
}

function sueldo(v) {
  const original = dato(v);
  if (!original) return { original: null, min: null, max: null, porHora: false, tipo: null };
  const montos = [...original.matchAll(/\$\s?([\d.]+)(\s?mil\b)?/g)]
    .map((m) => Number(m[1].replace(/\./g, "")) * (m[2] ? 1000 : 1))
    .filter((n) => Number.isFinite(n) && n > 0);
  const porHora = /por hora|\/ ?hora|la hora/i.test(original);
  // Solo se comparan sueldos mensuales: montos chicos son valores por hora o bonos.
  const mensuales = porHora ? [] : montos.filter((n) => n >= 150000);
  // Si el aviso se contradice («el texto dice…»), se usa solo la cifra principal.
  const cifra = original.split(/[(;]/)[0];
  const nota = original.slice(cifra.length);
  // «Líquido» o «bruto» debe referirse a esa cifra: la nota no cuenta si habla de otro monto o nombra ambos.
  const tipoEn = (t) => {
    const liquido = /l[ií]quid/i.test(t), bruto = /brut/i.test(t);
    return liquido === bruto ? null : liquido ? "líquido" : "bruto";
  };
  const tipo = tipoEn(cifra) ?? (nota.includes("$") ? null : tipoEn(nota));
  const principal = cifra.replace(/(\d+)\s?mil\b/g, "$1.000");
  const enPrincipal = mensuales.filter((n) => principal.includes(n.toLocaleString("es-CL")));
  const base = enPrincipal.length ? enPrincipal : mensuales;
  return {
    original,
    min: base.length ? Math.min(...base) : null,
    max: base.length ? Math.max(...base) : null,
    porHora,
    tipo,
  };
}

function jornada(v) {
  const t = (dato(v) ?? "").toLowerCase();
  if (!t) return null;
  if (t.startsWith("completa")) return "Completa";
  if (t.startsWith("parcial")) return "Parcial";
  if (t.startsWith("turnos")) return "Turnos";
  if (t.startsWith("por horas")) return "Por horas";
  return "Otra";
}

function modalidad(ambiente, comuna) {
  const t = `${texto(ambiente)} ${texto(comuna)}`.toLowerCase();
  if (/h[ií]brid/.test(t)) return "Híbrido";
  if (/remot|teletrabajo|desde casa|home office/.test(t)) return /presencial/.test(t) ? "Híbrido" : "Remoto";
  if (/presencial|terreno|en oficina|en tienda|en local/.test(t)) return "Presencial";
  return null;
}

function enlace(v) {
  const t = texto(v);
  const m = t.match(/^(\S+)\s*(.*)$/s);
  if (!m) return { url: null, nota: null };
  if (!/^https?:|^www\./i.test(m[1])) return { url: null, nota: t };
  let url = m[1];
  if (!/^https?:\/\//i.test(url)) url = /\.[a-z]{2,}/i.test(url) ? `https://${url}` : null;
  const nota = m[2].replace(/^\(|\)$/g, "").trim() || null;
  return { url, nota };
}

const portal = (url) => {
  if (!url) return "Sin enlace";
  const h = new URL(url).hostname.replace(/^www\.|^cl\./, "");
  if (h.includes("chiletrabajos")) return "Chiletrabajos";
  if (h.includes("bne.")) return "Bolsa Nacional de Empleo";
  if (h.includes("empleospublicos")) return "Empleos Públicos";
  if (h.includes("trabajando")) return "Trabajando.com";
  if (h.includes("linkedin")) return "LinkedIn";
  if (h.includes("laborum")) return "Laborum";
  if (h.includes("smartrecruiters")) return "SmartRecruiters";
  if (h.includes("muni")) return "Municipalidad";
  return h;
};

if (!existsSync(ORIGEN)) detener("Falta la planilla data/avisos.xlsx.");
const libro = new ExcelJS.Workbook();
try {
  await libro.xlsx.readFile(ORIGEN);
} catch (e) {
  detener(`No se pudo abrir data/avisos.xlsx. Revisa que sea un Excel (.xlsx) válido.\nDetalle: ${e.message}`);
}
const hoja = libro.getWorksheet("Avisos");
if (!hoja) detener(`La planilla no tiene la hoja «Avisos». Hojas encontradas: ${libro.worksheets.map((h) => h.name).join(", ")}.`);
const encabezados = Array.from(hoja.getRow(1).values, (v) => texto(v));
const faltan = COLUMNAS.filter((c) => !encabezados.includes(c));
if (faltan.length) {
  detener(
    `Columnas que faltan en la hoja «Avisos»: ${faltan.join(", ")}.\n` +
    `Columnas encontradas: ${encabezados.filter(Boolean).join(", ")}.\n` +
    "Los nombres van en la fila 1 y se escriben igual, con tildes y mayúsculas.",
  );
}
const col = (fila, nombre) => fila.getCell(encabezados.indexOf(nombre)).value;

// Identificador estable de cada oferta, tomado de la hoja de cruce si existe.
const ids = new Map();
const cruce = libro.worksheets.find((h) => /^cruce/i.test(h.name));
cruce?.eachRow((f, n) => {
  if (n > 1) ids.set(Number(texto(f.getCell(1).value)), texto(f.getCell(2).value));
});

if (!ids.size) {
  console.warn("Radar: no se encontró la hoja «Cruce». Los identificadores saldrán del cargo y la comuna, y lo que los alumnos guardaron puede dejar de calzar.");
}

const usados = new Set();
const avisos = [];
const corridas = []; // Filas cuyo código de «Cruce» no es el del enlace.
hoja.eachRow((fila, n) => {
  if (n === 1 || !dato(col(fila, "Cargo"))) return;
  const cargo = texto(col(fila, "Cargo"));
  const idCruce = ids.get(n);
  let id = idCruce && /^[a-z]+:\d+$/i.test(idCruce) ? idCruce.replace(":", "-") : slug(`${cargo}-${texto(col(fila, "Comuna o remoto"))}`);
  let unico = id, k = 2;
  while (usados.has(unico)) unico = `${id}-${k++}`;
  usados.add(unico);
  const link = enlace(col(fila, "Enlace"));
  const codigo = idCruce?.match(/^[a-z]+:(\d+)$/i)?.[1];
  if (codigo && link.url && !link.url.includes(codigo)) corridas.push(n);
  avisos.push({
    id: unico,
    cargo: sinGritar(cargo),
    funcion: texto(col(fila, "Función")),
    empresa: dato(col(fila, "Empresa")),
    region: region(col(fila, "Región")),
    comuna: dato(col(fila, "Comuna o remoto")),
    rubro: dato(col(fila, "Rubro")),
    sueldo: sueldo(col(fila, "Sueldo")),
    jornada: jornada(col(fila, "Jornada")),
    jornadaDetalle: dato(col(fila, "Jornada")),
    modalidad: modalidad(col(fila, "Ambiente"), col(fila, "Comuna o remoto")),
    ambiente: dato(col(fila, "Ambiente")),
    requisitos: dato(col(fila, "Requisitos")),
    habilidades: dato(col(fila, "Habilidades")),
    experiencia: dato(col(fila, "Experiencia")),
    comoPostular: dato(col(fila, "Cómo postular")),
    contacto: dato(col(fila, "Contacto para postular")),
    documentos: dato(col(fila, "Documentos")),
    publicado: fecha(col(fila, "Fecha del aviso")),
    cierra: fecha(col(fila, "Cierra")),
    confirmado: /^s[ií]$/i.test(texto(col(fila, "Vigente")).trim()),
    fuente: texto(col(fila, "Fuente")),
    portal: portal(link.url),
    url: link.url,
    notaEnlace: link.nota,
  });
});

if (corridas.length) {
  detener(
    `La hoja «Cruce» no calza con la hoja «Avisos» en ${corridas.length} filas. La primera es la ${corridas[0]}.\n` +
    "Pasa cuando se agregan, quitan u ordenan avisos sin corregir el número de fila en «Cruce».",
  );
}
if (!avisos.length) detener("La hoja «Avisos» tiene las columnas correctas, pero ningún aviso.");
const desconocidas = [...new Set(avisos.map((a) => a.region).filter((r) => !REGIONES.includes(r)))];
if (desconocidas.length) {
  detener(
    `Regiones que el radar no reconoce: ${desconocidas.map((r) => r || "(vacía)").join(", ")}.\n` +
    `Usa uno de estos nombres: ${REGIONES.join(", ")}.`,
  );
}

const corte = (texto(libro.getWorksheet("Notas")?.getCell("A1").value).match(/al (.+)$/i)?.[1] ?? null);
// La misma fecha como AAAA-MM-DD: con ella el sitio advierte cuando los datos están atrasados.
const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
const [, dia, mes, anio] = corte?.toLowerCase().match(/^(\d{1,2}) de (\p{L}+) (?:de |del )?(\d{4})/u) ?? [];
const corteFecha = MESES.includes(mes) ? `${anio}-${String(MESES.indexOf(mes) + 1).padStart(2, "0")}-${dia.padStart(2, "0")}` : null;
if (!corteFecha) console.warn("Radar: la hoja «Notas» no dice la fecha en A1 («Resumen al 27 de diciembre de 2026»). El sitio no podrá avisar si los datos están atrasados.");
mkdirSync(dirname(DESTINO), { recursive: true });
writeFileSync(DESTINO, JSON.stringify({ generado: new Date().toISOString().slice(0, 10), corte, corteFecha, regiones: REGIONES, avisos }, null, 1));
console.log(`Radar: ${avisos.length} avisos → src/data/avisos.json (${avisos.filter((a) => a.confirmado).length} confirmados)`);
