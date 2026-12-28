"use client";

import { estadoAviso, formatoFecha, type Aviso } from "@/lib/avisos";
import { useHoy } from "@/lib/useHoy";
import { BotonEnlace } from "./Boton";
import { Icono } from "./Icono";
import { SelloEstado } from "./Sello";

/** Sello de estado con la fecha del día, para páginas compiladas. */
export function SelloHoy({ aviso }: { aviso: Pick<Aviso, "cierra"> }) {
  return <SelloEstado aviso={aviso} hoy={useHoy()} />;
}

type Props = {
  aviso: Pick<Aviso, "cierra" | "funcion" | "confirmado" | "url" | "portal">;
  /** Sitio donde se vio un aviso sin enlace directo: «empleosconproposito.cl». */
  vistoEn?: string;
  /** El enlace no abre el aviso, sino la lista de avisos del sitio. */
  esListado?: boolean;
};

/** Botón para postular; cambia si el aviso ya cerró, no está confirmado o no tiene enlace. */
export function Postular({ aviso, vistoEn, esListado }: Props) {
  const hoy = useHoy();
  const { url, portal, cierra } = aviso;

  if (hoy && cierra && estadoAviso(aviso, hoy) === "cerrado") {
    return (
      <div className="grid gap-3">
        <p>Este aviso cerró el {formatoFecha(cierra, hoy)}.</p>
        <BotonEnlace href={`/?${new URLSearchParams({ funcion: aviso.funcion })}`}>
          Ver avisos abiertos de {aviso.funcion.toLowerCase()}
        </BotonEnlace>
        {url && <HaciaAfuera url={url} variante="secundario" texto="Ver el aviso original" />}
      </div>
    );
  }

  return (
    <div className="grid gap-3">
      {!url && (
        <p>
          No tenemos el enlace directo.
          {vistoEn && ` Vimos este aviso en ${vistoEn}: búscalo ahí por el nombre del cargo.`} Revisa que siga vigente antes
          de postular.
        </p>
      )}
      {url && !aviso.confirmado && <p>No pudimos abrir este aviso. Revisa que siga vigente antes de postular.</p>}
      {url && (
        <HaciaAfuera
          url={url}
          texto={portal === "Municipalidad" ? "Ver en el sitio municipal" : `Postular en ${portal.replace(/^Bolsa/, "la Bolsa")}`}
        />
      )}
      {url && esListado && (
        <p className="text-texto-suave">El enlace abre un listado: busca ahí el nombre del cargo.</p>
      )}
      {!url && vistoEn && <HaciaAfuera url={`https://${vistoEn}`} variante="secundario" texto={`Ir a ${vistoEn}`} />}
    </div>
  );
}

type PropsAfuera = { url: string; texto: string; variante?: "principal" | "secundario" };

function HaciaAfuera({ url, texto, variante }: PropsAfuera) {
  return (
    <BotonEnlace href={url} variante={variante} target="_blank" rel="noopener noreferrer">
      {texto}
      <Icono nombre="salir" />
      <span className="sr-only">(se abre en otra pestaña)</span>
    </BotonEnlace>
  );
}
