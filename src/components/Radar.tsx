"use client";

import { useState } from "react";
import { cuantosAbiertos, estadoAviso, nombreRegion, type AvisoResumen } from "@/lib/avisos";
import { Icono } from "./Icono";

type Props = {
  /** Los avisos abiertos que calzan con la búsqueda: cada uno es un punto. */
  abiertos: AvisoResumen[];
  /** Si hay otros filtros en uso, el radar lo dice. */
  filtrado: boolean;
  /** De norte a sur. */
  regiones: readonly string[];
  hoy: string | null;
  elegida: string | null;
  onElegir: (region: string | null) => void;
};

type Punto = { id: string; pronto: boolean; confirmado: boolean };

// La forma repite lo que dice el color: rombo es cierra pronto; hueco es sin confirmar.
function Marca({ pronto, confirmado }: Omit<Punto, "id">) {
  const forma = pronto ? "size-2 rotate-45 scale-[0.85] rounded-[1px]" : "size-2 rounded-full";
  const color = pronto
    ? confirmado ? "bg-cierra-pronto" : "border-[1.5px] border-cierra-pronto"
    : confirmado ? "bg-abierto" : "border-[1.5px] border-abierto";
  return <span className={`block shrink-0 ${forma} ${color}`} />;
}

const FILA =
  "relative grid min-h-9 cursor-pointer grid-cols-[8.75rem_1fr_2rem] items-center px-3 " +
  "transition-colors duration-150 hover:bg-linea/50 " +
  "has-checked:bg-linea has-checked:font-bold has-checked:shadow-[inset_4px_0_0_var(--color-accion)] " +
  "has-focus-visible:outline-3 has-focus-visible:-outline-offset-3 has-focus-visible:outline-cierra-pronto";

type PropsFila = {
  nombre: string;
  total: number;
  detalle?: string;
  /** Sin puntos, el nombre ocupa todo el ancho. */
  puntos?: Punto[];
  atenuada?: boolean;
  marcada: boolean;
  onMarcar: () => void;
  /** Al tocar de nuevo la región elegida se vuelve a todas. */
  onRepetir?: () => void;
};

function Fila({ nombre, total, detalle, puntos, atenuada, marcada, onMarcar, onRepetir }: PropsFila) {
  return (
    <label className={FILA}>
      <input
        type="radio"
        name="region"
        checked={marcada}
        onChange={onMarcar}
        onClick={marcada ? onRepetir : undefined}
        className="sr-only"
      />
      <span className={`pr-2 leading-tight ${puntos ? "" : "col-span-2"}`}>{nombre}</span>
      {puntos && (
        <span
          aria-hidden="true"
          className={`flex min-h-9 flex-wrap content-center items-center gap-1 border-l border-borde/60 py-1.5 pl-3 transition-opacity duration-150 ${
            atenuada ? "opacity-40" : ""
          }`}
        >
          {puntos.map((p) => (
            <Marca key={p.id} pronto={p.pronto} confirmado={p.confirmado} />
          ))}
        </span>
      )}
      <span className="text-right tabular-nums">
        <span aria-hidden="true">{total}</span>
        <span className="sr-only">
          : {cuantosAbiertos(total)}
          {detalle}
        </span>
      </span>
    </label>
  );
}

export function Radar({ abiertos, filtrado, regiones, hoy, elegida, onElegir }: Props) {
  const [barrido, setBarrido] = useState(true);

  const porRegion = new Map<string, Punto[]>(regiones.map((r) => [r, []]));
  for (const a of abiertos) {
    porRegion.get(a.region)?.push({
      id: a.id,
      pronto: hoy !== null && estadoAviso(a, hoy) === "cierra-pronto",
      confirmado: a.confirmado,
    });
  }
  // Primero lo urgente y lo confirmado, para que los puntos iguales queden juntos.
  const peso = (p: Punto) => (p.pronto ? 0 : 2) + (p.confirmado ? 0 : 1);

  return (
    <section aria-labelledby="titulo-radar">
      <h2 id="titulo-radar" className="font-titular text-xl font-semibold">
        Avisos por región, de norte a sur
      </h2>
      <p className="mt-1 text-texto-suave">
        {filtrado ? "Solo los avisos que calzan con tu búsqueda." : "Toca una región para ver sus avisos."}
      </p>

      <div
        role="radiogroup"
        aria-labelledby="titulo-radar"
        className="relative isolate mt-4 overflow-hidden rounded-2xl bg-superficie py-2"
      >
        <Fila
          nombre="Todas las regiones"
          total={abiertos.length}
          marcada={elegida === null}
          onMarcar={() => onElegir(null)}
        />
        {regiones.map((region) => {
          const puntos = porRegion.get(region)!.sort((a, b) => peso(a) - peso(b));
          const confirmados = puntos.filter((p) => p.confirmado).length;
          const pronto = puntos.filter((p) => p.pronto).length;
          return (
            <Fila
              key={region}
              nombre={nombreRegion(region)}
              total={puntos.length}
              detalle={`. Confirmados: ${confirmados}. Cierran pronto: ${pronto}`}
              puntos={puntos}
              atenuada={elegida !== null && elegida !== region}
              marcada={elegida === region}
              onMarcar={() => onElegir(region)}
              onRepetir={() => onElegir(null)}
            />
          );
        })}
        {barrido && (
          <span aria-hidden="true" className="barrido pointer-events-none absolute inset-0 motion-reduce:hidden" />
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-5 gap-y-1 text-sm text-texto-suave">
        <ul className="flex flex-wrap gap-x-4 gap-y-1">
          <li className="flex items-center gap-2">
            <Marca pronto={false} confirmado /> Abierto
          </li>
          <li className="flex items-center gap-2">
            <Marca pronto confirmado /> Cierra pronto
          </li>
          <li className="flex items-center gap-2">
            <Marca pronto={false} confirmado={false} /> Hueco: sin confirmar
          </li>
        </ul>
        <button
          type="button"
          onClick={() => setBarrido(!barrido)}
          className="-ml-1 inline-flex min-h-11 items-center gap-1.5 px-1 underline-offset-4 hover:text-texto hover:underline motion-reduce:hidden"
        >
          <Icono nombre={barrido ? "pausa" : "seguir"} className="size-4" />
          {barrido ? "Detener animación" : "Activar animación"}
        </button>
      </div>
    </section>
  );
}
