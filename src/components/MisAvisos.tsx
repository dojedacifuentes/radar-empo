"use client";

import { useState } from "react";
import { type AvisoResumen } from "@/lib/avisos";
import {
  anotar, descargarRespaldo, ETAPAS, LARGO_NOTA, nombreEtapa, pasarA, quitar, recuperarRespaldo, useGuardados,
  type Etapa, type Guardado,
} from "@/lib/guardados";
import { useHoy } from "@/lib/useHoy";
import { Boton, BotonEnlace } from "./Boton";
import { Icono } from "./Icono";
import { textoEtapa } from "./Seguimiento";
import { TarjetaSeguimiento } from "./TarjetaSeguimiento";

/** Lo que dice una columna sin avisos. */
const VACIA: Record<Etapa, string> = {
  guardado: "No tienes avisos guardados por postular.",
  postule: "Cuando postules a un aviso, toca «Ya postulé» y pasará a esta lista.",
  entrevista: "Si te llaman a una entrevista, toca «Tengo entrevista» y el aviso pasará a esta lista.",
};

const PESTANA =
  "relative flex min-h-12 grow cursor-pointer items-center justify-center gap-1.5 border-b-3 border-linea px-1 text-center " +
  "text-texto-suave has-checked:border-accion has-checked:font-bold has-checked:text-texto " +
  "has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-cierra-pronto";

type Props = { avisos: Pick<AvisoResumen, "id" | "cargo" | "empresa" | "region" | "comuna" | "cierra">[] };

export function MisAvisos({ avisos }: Props) {
  const hoy = useHoy();
  const guardados = useGuardados();
  const [pestana, setPestana] = useState<Etapa>("guardado");

  // Antes de leer el navegador no se sabe si hay algo guardado: no se dice nada todavía.
  if (guardados === null) return <p className="mt-6 text-texto-suave">Buscando tus avisos…</p>;

  if (!guardados.length) {
    return (
      <>
        <div className="mt-6 max-w-xl rounded-2xl border border-dashed border-borde p-5">
          <p className="text-lg">Aún no guardas avisos. Explora el radar y guarda los que te interesen.</p>
          <BotonEnlace href="/" className="mt-4">
            Ver los avisos
          </BotonEnlace>
        </div>
        <Respaldo vacio />
      </>
    );
  }

  // Si la planilla cambió un dato, vale el actual; si el aviso ya no está, la copia guardada.
  const actuales = new Map(avisos.map((a) => [a.id, a]));
  const porEtapa = (etapa: Etapa): Guardado[] => {
    const lista = guardados
      .filter((g) => g.etapa === etapa)
      .map((g) => ({ ...g, aviso: actuales.get(g.aviso.id) ?? g.aviso }));
    // Por postular: primero lo que cierra antes, y al final lo ya cerrado. En las demás, lo último que se movió.
    const plazo = ({ aviso }: Guardado) => (hoy && aviso.cierra && aviso.cierra < hoy ? "9" : "") + (aviso.cierra ?? "8");
    return etapa === "guardado" ? lista.sort((a, b) => plazo(a).localeCompare(plazo(b))) : lista;
  };

  return (
    <>
      <p className="mt-1 text-texto-suave">
        <a href="#respaldo" className="text-texto underline underline-offset-4">
          Descarga un respaldo
        </a>{" "}
        para no perderlos.
      </p>

      <div role="radiogroup" aria-label="Etapa" className="mt-6 flex lg:hidden">
        {ETAPAS.map((etapa) => (
          <label key={etapa} className={PESTANA}>
            <input type="radio" name="etapa" checked={pestana === etapa} onChange={() => setPestana(etapa)} className="sr-only" />
            {nombreEtapa[etapa]}
            <span className="tabular-nums">{porEtapa(etapa).length}</span>
          </label>
        ))}
      </div>

      <div className="mt-6 grid items-start gap-6 lg:mt-8 lg:grid-cols-3">
        {ETAPAS.map((etapa) => {
          const lista = porEtapa(etapa);
          return (
            <section key={etapa} aria-labelledby={`titulo-${etapa}`} className={pestana === etapa ? "" : "max-lg:hidden"}>
              <h2 id={`titulo-${etapa}`} className="flex justify-between border-b-3 border-linea pb-2 font-titular text-xl font-semibold max-lg:sr-only">
                {nombreEtapa[etapa]} <span className="tabular-nums">{lista.length}</span>
              </h2>
              {lista.length ? (
                <ul className="grid gap-4 md:max-lg:grid-cols-2 lg:mt-4">
                  {lista.map((g) => (
                    <li key={g.aviso.id}>
                      <TarjetaSeguimiento
                        guardado={g}
                        hoy={hoy}
                        fecha={textoEtapa(g, hoy)}
                        enRadar={actuales.has(g.aviso.id)}
                        largoNota={LARGO_NOTA}
                        onEtapa={(nueva) => pasarA(nueva, g.aviso)}
                        onNota={(nota) => anotar(g.aviso.id, nota)}
                        onQuitar={() => quitar(g.aviso.id)}
                      />
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-texto-suave lg:mt-4">{VACIA[etapa]}</p>
              )}
            </section>
          );
        })}
      </div>
      <Respaldo />
    </>
  );
}

function Respaldo({ vacio = false }: { vacio?: boolean }) {
  return (
    <section id="respaldo" aria-labelledby="titulo-respaldo" className="mt-12 max-w-prose scroll-mt-4 border-t border-linea pt-6">
      <h2 id="titulo-respaldo" className="font-titular text-xl font-semibold">
        {vacio ? "¿Tienes un respaldo?" : "Respaldo"}
      </h2>
      <p className="mt-2 text-texto-suave">
        {vacio
          ? "Si guardaste avisos en otro teléfono o navegador, recupéralos con el archivo que descargaste."
          : "Si borras los datos del navegador o cambias de teléfono, tus avisos se pierden. Con el archivo de respaldo los recuperas."}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        {!vacio && (
          <Boton variante="secundario" onClick={descargarRespaldo}>
            <Icono nombre="descargar" />
            Descargar respaldo
          </Boton>
        )}
        <label className="inline-flex min-h-11 items-center justify-center rounded-full border border-borde px-5 py-2 font-bold hover:border-texto hover:bg-linea has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-cierra-pronto">
          <input
            type="file"
            accept=".json,application/json"
            className="sr-only"
            onChange={async (e) => {
              const campo = e.currentTarget;
              const archivo = campo.files?.[0];
              if (!archivo) return;
              recuperarRespaldo(await archivo.text().catch(() => ""));
              // Permite elegir el mismo archivo otra vez.
              campo.value = "";
            }}
          />
          Recuperar un respaldo
        </label>
      </div>
    </section>
  );
}
