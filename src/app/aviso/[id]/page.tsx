import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Postular, SelloHoy } from "@/components/Postular";
import { Seguimiento } from "@/components/Seguimiento";
import { SelloConfirmado } from "@/components/Sello";
import { Volver } from "@/components/Volver";
import { enPartes, formatoFecha, formatoSueldo, lugar, mayuscula, textoJornada, type Aviso } from "@/lib/avisos";
import { IMAGEN_COMPARTIR } from "@/lib/compartir";
import { avisos, corte } from "@/lib/datos";

type Props = { params: Promise<{ id: string }> };

// Una página por aviso, hecha al compilar. Un aviso que ya no está en la planilla da «no encontrado».
export const dynamicParams = false;
export const generateStaticParams = () => avisos.map(({ id }) => ({ id }));

const buscar = async ({ params }: Props): Promise<Aviso> => {
  const { id } = await params;
  return avisos.find((a) => a.id === id)!;
};

/** Lo que se ve al compartir la ficha por WhatsApp. */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const aviso = await buscar(props);
  const description = [
    aviso.empresa,
    lugar(aviso),
    aviso.sueldo.original && formatoSueldo(aviso.sueldo),
    aviso.jornada && textoJornada(aviso),
    aviso.cierra && `Cierra el ${formatoFecha(aviso.cierra, null)}`,
    !aviso.confirmado && "Sin confirmar: revisa que siga vigente",
  ]
    .filter(Boolean)
    .join(". ")
    .concat(".");
  return {
    title: aviso.cargo,
    description,
    openGraph: {
      siteName: "Radar laboral",
      locale: "es_CL",
      type: "website",
      title: aviso.cargo,
      description,
      url: `/aviso/${aviso.id}`,
      images: [IMAGEN_COMPARTIR],
    },
  };
}

export default async function Ficha(props: Props) {
  const aviso = await buscar(props);
  const { ambiente, modalidad, sueldo } = aviso;

  const datos: [string, string | null][] = [
    ["Jornada", aviso.jornadaDetalle && mayuscula(aviso.jornadaDetalle)],
    ["Modalidad", modalidad],
    ["Función", aviso.funcion],
    ["Rubro", aviso.rubro && mayuscula(aviso.rubro)],
    ["Publicado", aviso.publicado && formatoFecha(aviso.publicado, null)],
    ["Cierra", aviso.cierra ? formatoFecha(aviso.cierra, null) : "Sin fecha de cierre"],
  ];

  // «Presencial» a secas ya está en la modalidad.
  const trabajo = ambiente?.toLowerCase() === modalidad?.toLowerCase() ? null : ambiente;

  return (
    <article>
      <Volver />
      <div className="mt-4 grid gap-8 lg:grid-cols-[1fr_24rem] lg:grid-rows-[auto_1fr] lg:gap-x-12">
        <header>
          <h1 className="font-titular text-3xl leading-tight font-bold text-balance wrap-anywhere md:text-4xl">{aviso.cargo}</h1>
          <p className="mt-3 text-lg">{aviso.empresa ?? "Empresa no indicada"}</p>
          <p className="text-lg text-texto-suave">{lugar(aviso)}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2">
            <SelloHoy aviso={{ cierra: aviso.cierra }} />
            <SelloConfirmado confirmado={aviso.confirmado} />
          </div>
        </header>

        <aside aria-label="Resumen" className="rounded-2xl bg-superficie p-5 lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:self-start">
          <p className={sueldo.original ? "font-titular text-2xl leading-tight font-bold" : "text-lg text-texto-suave"}>
            {formatoSueldo(sueldo)}
          </p>
          <dl className="my-5 border-t border-linea">
            {datos.map(
              ([nombre, valor]) =>
                valor && (
                  <div key={nombre} className="grid grid-cols-[6rem_1fr] gap-3 border-b border-linea py-2.5">
                    <dt className="text-texto-suave">{nombre}</dt>
                    <dd>{valor}</dd>
                  </div>
                ),
            )}
          </dl>
          <Postular
            aviso={{
              cierra: aviso.cierra, funcion: aviso.funcion, confirmado: aviso.confirmado,
              url: aviso.url, portal: aviso.portal,
            }}
            // La nota del enlace es interna: a la página solo pasa lo que sirve para encontrar el aviso.
            vistoEn={aviso.notaEnlace?.match(/[\w-]+\.(?:cl|com)\b/)?.[0]}
            esListado={aviso.notaEnlace?.startsWith("listado")}
          />
          <div className="mt-3">
            <Seguimiento
              aviso={{
                id: aviso.id, cargo: aviso.cargo, empresa: aviso.empresa,
                region: aviso.region, comuna: aviso.comuna, cierra: aviso.cierra,
              }}
            />
          </div>
        </aside>

        <div className="grid max-w-prose content-start gap-8">
          <Bloque titulo="Cómo es el trabajo" partes={trabajo && enPartes(trabajo)} />
          <Bloque titulo="Requisitos" partes={aviso.requisitos && enPartes(aviso.requisitos)} />
          <Bloque titulo="Habilidades" partes={aviso.habilidades && enPartes(aviso.habilidades, ",;")} />
          <Bloque titulo="Experiencia" partes={aviso.experiencia && enPartes(aviso.experiencia)} />
          <Bloque titulo="Cómo postular" partes={aviso.comoPostular && enPartes(aviso.comoPostular)} />
          <Bloque titulo="Contacto" partes={aviso.contacto && [conEnlaces(mayusculaSalvoCorreo(aviso.contacto))]} />
          <Bloque titulo="Documentos que piden" partes={aviso.documentos && enPartes(aviso.documentos)} />
          <p className="border-t border-linea pt-5 text-texto-suave">
            {aviso.cierra &&
              aviso.portal === "Chiletrabajos" &&
              "Cierra el día en que Chiletrabajos retira el aviso, pero la empresa puede cerrarlo antes. "}
            Este es un resumen{corte && ` con datos al ${corte}`}. Lee el aviso original completo antes de postular.
          </p>
        </div>
      </div>
    </article>
  );
}

type PropsBloque = { titulo: string; partes: ReactNode[] | "" | null };

/** Un bloque de la ficha. Sin datos, no aparece. */
function Bloque({ titulo, partes }: PropsBloque) {
  if (!partes || !partes.length) return null;
  return (
    <section>
      <h2 className="font-titular text-xl font-semibold">{titulo}</h2>
      {partes.length === 1 ? (
        <p className="mt-2 wrap-anywhere">{partes[0]}</p>
      ) : (
        <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-borde">
          {partes.map((parte, i) => (
            <li key={i}>{parte}</li>
          ))}
        </ul>
      )}
    </section>
  );
}

const CORREO_O_SITIO = /([\w.+-]+@[\w-]+(?:\.[\w-]+)+|https?:\/\/[^\s)]+)/;

const mayusculaSalvoCorreo = (t: string) => (t.search(CORREO_O_SITIO) === 0 ? t : mayuscula(t));

/** Convierte los correos y direcciones web de un texto en enlaces. */
function conEnlaces(texto: string): ReactNode {
  return texto.split(CORREO_O_SITIO).map((trozo, i) => {
    if (i % 2 === 0) return trozo;
    const correo = trozo.includes("@");
    return (
      <a
        key={i}
        href={correo ? `mailto:${trozo.toLowerCase()}` : trozo}
        {...(!correo && { target: "_blank", rel: "noopener noreferrer" })}
        className="underline underline-offset-4 hover:text-abierto"
      >
        {correo ? trozo.toLowerCase() : trozo}
      </a>
    );
  });
}
