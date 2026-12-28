"use client";

import { useRef } from "react";
import { nombreRegion, pesos } from "@/lib/avisos";
import { filtrosActivos, NO_INDICADA, SUELDOS, type Filtros, type Opciones } from "@/lib/filtros";
import { Boton } from "./Boton";
import { CampoSelector, Interruptor } from "./Campo";
import { Icono } from "./Icono";

export type PropsFiltros = {
  filtros: Filtros;
  opciones: Opciones;
  onCambiar: (cambio: Partial<Filtros>) => void;
};

/** Los campos, iguales en la página y en el panel. */
export function CamposFiltro({ filtros, opciones, onCambiar }: PropsFiltros) {
  return (
    <>
      <CampoSelector
        etiqueta="Función"
        todas="Todas las funciones"
        opciones={opciones.funciones}
        value={filtros.funcion ?? ""}
        onChange={(e) => onCambiar({ funcion: e.target.value || null })}
      />
      {/* En pantallas anchas el radar está al lado y cumple esta función. */}
      <CampoSelector
        className="lg:hidden"
        etiqueta="Región"
        todas="Todas las regiones"
        opciones={opciones.regiones.map((r) => ({ valor: r, texto: nombreRegion(r) }))}
        value={filtros.region ?? ""}
        onChange={(e) => onCambiar({ region: e.target.value || null })}
      />
      <CampoSelector
        etiqueta="Jornada"
        todas="Todas las jornadas"
        opciones={[...opciones.jornadas, NO_INDICADA]}
        value={filtros.jornada ?? ""}
        onChange={(e) => onCambiar({ jornada: e.target.value || null })}
      />
      <CampoSelector
        etiqueta="Modalidad"
        todas="Todas las modalidades"
        opciones={[...opciones.modalidades, NO_INDICADA]}
        value={filtros.modalidad ?? ""}
        onChange={(e) => onCambiar({ modalidad: e.target.value || null })}
      />
      <CampoSelector
        etiqueta="Sueldo mínimo"
        todas="Cualquier sueldo"
        opciones={SUELDOS.map((s) => ({ valor: String(s), texto: `Desde ${pesos(s)}` }))}
        ayuda={filtros.sueldo ? "Deja fuera los avisos que no indican su sueldo." : undefined}
        value={filtros.sueldo ?? ""}
        onChange={(e) => onCambiar({ sueldo: Number(e.target.value) || null })}
      />
      <Interruptor
        className="self-start md:mt-7"
        etiqueta="Solo confirmados"
        checked={filtros.confirmados}
        onChange={(e) => onCambiar({ confirmados: e.target.checked })}
      />
    </>
  );
}

type PropsPanel = PropsFiltros & { total: number; onQuitarTodo: () => void };

/** Celular: botón «Filtrar» que abre los mismos campos en un panel al pie de la pantalla. */
export function PanelFiltros({ total, onQuitarTodo, ...campos }: PropsPanel) {
  const panel = useRef<HTMLDialogElement>(null);
  const enUso = filtrosActivos({ ...campos.filtros, buscar: "" }).length;
  const cerrar = () => panel.current?.close();

  return (
    <>
      <Boton variante="secundario" aria-haspopup="dialog" onClick={() => panel.current?.showModal()} className="w-full md:hidden">
        <Icono nombre="filtros" />
        Filtrar
        {enUso > 0 && (
          <span className="rounded-full bg-abierto px-2 text-sm text-fondo">
            {enUso}
            <span className="sr-only"> en uso</span>
          </span>
        )}
      </Boton>

      <dialog
        ref={panel}
        aria-labelledby="titulo-filtros"
        // Un toque fuera del panel lo cierra: ese clic llega al propio <dialog>.
        onClick={(e) => e.target === e.currentTarget && cerrar()}
        className="fixed inset-x-0 top-auto bottom-0 mx-auto mb-0 max-h-[85dvh] w-full max-w-xl flex-col rounded-t-2xl bg-superficie text-texto backdrop:bg-fondo/80 open:flex motion-safe:transition-transform motion-safe:duration-200 motion-safe:open:starting:translate-y-full"
      >
        <div className="flex items-center justify-between border-b border-linea py-2 pr-2 pl-5">
          <h2 id="titulo-filtros" className="font-titular text-xl font-semibold">
            Filtrar avisos
          </h2>
          <button type="button" onClick={cerrar} aria-label="Cerrar" className="grid size-11 place-items-center rounded-full hover:bg-linea">
            <Icono nombre="cerrado" />
          </button>
        </div>
        <div className="grid gap-5 overflow-y-auto overscroll-contain p-5">
          <CamposFiltro {...campos} />
        </div>
        <div className="flex gap-3 border-t border-linea p-4 pb-[calc(1rem+env(safe-area-inset-bottom))]">
          {enUso > 0 && (
            <Boton variante="secundario" onClick={onQuitarTodo}>
              Quitar todo
            </Boton>
          )}
          <Boton
            className="grow"
            onClick={() => {
              cerrar();
              document.getElementById("resultados")?.scrollIntoView();
            }}
          >
            {total === 1 ? "Ver 1 aviso" : `Ver ${total} avisos`}
          </Boton>
        </div>
      </dialog>
    </>
  );
}

type PropsActivos = Pick<PropsFiltros, "filtros" | "onCambiar"> & { onQuitarTodo: () => void };

/** Los filtros en uso; cada uno se quita con un toque. */
export function FiltrosEnUso({ filtros, onCambiar, onQuitarTodo }: PropsActivos) {
  const activos = filtrosActivos(filtros);
  if (!activos.length) return null;
  return (
    <ul aria-label="Filtros en uso" className="flex flex-wrap items-center gap-2">
      {activos.map(({ texto, quitar }) => (
        <li key={texto}>
          <button
            type="button"
            onClick={() => onCambiar(quitar)}
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-linea px-4 text-left hover:bg-borde/60"
          >
            <span className="sr-only">Quitar </span>
            {texto}
            <Icono nombre="cerrado" className="size-4" />
          </button>
        </li>
      ))}
      {activos.length > 1 && (
        <li>
          <button type="button" onClick={onQuitarTodo} className="min-h-11 px-2 underline underline-offset-4">
            Quitar todo
          </button>
        </li>
      )}
    </ul>
  );
}
