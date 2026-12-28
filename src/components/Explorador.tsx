"use client";

import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { cuantosAbiertos, diasDesde, estaAbierto, type AvisoResumen } from "@/lib/avisos";
import {
  escribirFiltros, filtrar, filtrosActivos, leerFiltros, ordenar, SIN_FILTROS, sugerencias,
  type Filtros, type Opciones, type Orden,
} from "@/lib/filtros";
import { nombreEtapa, pasarA, quitar, useGuardados } from "@/lib/guardados";
import { useHoy } from "@/lib/useHoy";
import { Boton, BotonEnlace } from "./Boton";
import { CampoBusqueda, CampoSelector } from "./Campo";
import { CamposFiltro, FiltrosEnUso, PanelFiltros } from "./Filtros";
import { Radar } from "./Radar";
import { TarjetaAviso } from "./TarjetaAviso";

type Props = {
  avisos: AvisoResumen[];
  opciones: Opciones;
  /** Fecha de los datos, en palabras y como AAAA-MM-DD. */
  corte: string | null;
  corteFecha: string | null;
};

/** Desde cuántos días se advierte que los datos pueden estar atrasados. */
const DIAS_ATRASO = 10;

/** Inicio: cifra del día, radar, buscador, filtros y tarjetas. */
export function Explorador(props: Props) {
  // La página compilada trae la lista sin filtrar. Al abrir el sitio se parte de ella, sin armarla de nuevo,
  // y la dirección se lee apenas carga. Al llegar desde otra página del sitio, la dirección ya se conoce.
  const [compilada] = useState(useSyncExternalStore(() => () => {}, () => false, () => true));
  return compilada ? <ConDireccion {...props} inicial={null} /> : <DesdeElSitio {...props} />;
}

const DesdeElSitio = (props: Props) => <ConDireccion {...props} inicial={useSearchParams().toString()} />;

/** Mantiene los filtros iguales a la dirección, para que un enlace compartido repita la búsqueda. */
function ConDireccion({ inicial, ...props }: Props & { inicial: string | null }) {
  const { opciones } = props;
  const [filtros, setFiltros] = useState(() => leerFiltros(new URLSearchParams(inicial ?? ""), opciones));
  const conocido = useRef(inicial ?? "");

  const alCambiarEnlace = useCallback(
    (enlace: string) => {
      if (enlace === conocido.current) return;
      // En un teléfono lento puede llegar tarde un enlace ya reemplazado: se ignora, para no perder letras.
      if (enlace !== new URLSearchParams(location.search).toString()) return;
      conocido.current = enlace;
      setFiltros(leerFiltros(new URLSearchParams(enlace), opciones));
    },
    [opciones],
  );

  useLayoutEffect(() => {
    if (inicial === null) alCambiarEnlace(new URLSearchParams(location.search).toString());
  }, [inicial, alCambiarEnlace]);

  // Con una pausa breve, para no reescribir la dirección en cada letra.
  useEffect(() => {
    const espera = setTimeout(() => {
      const nuevo = escribirFiltros(filtros);
      if (nuevo === new URLSearchParams(location.search).toString()) return;
      conocido.current = nuevo;
      history.replaceState(null, "", nuevo ? `?${nuevo}` : location.pathname);
    }, 250);
    return () => clearTimeout(espera);
  }, [filtros]);

  return (
    <>
      <Vista {...props} filtros={filtros} onCambiar={(cambio) => setFiltros((f) => ({ ...f, ...cambio }))} />
      <Suspense>
        <Enlace onCambio={alCambiarEnlace} />
      </Suspense>
    </>
  );
}

/** Avisa cuando la dirección cambia desde fuera, por ejemplo al tocar «Avisos» en el menú. */
function Enlace({ onCambio }: { onCambio: (enlace: string) => void }) {
  const enlace = useSearchParams().toString();
  useEffect(() => onCambio(enlace), [enlace, onCambio]);
  return null;
}

type PropsVista = Props & { filtros: Filtros; onCambiar: (cambio: Partial<Filtros>) => void };

function Vista({ avisos, opciones, corte, corteFecha, filtros, onCambiar }: PropsVista) {
  const hoy = useHoy();
  const abiertos = avisos.filter((a) => estaAbierto(a, hoy));
  const confirmados = abiertos.filter((a) => a.confirmado).length;

  // El radar muestra dónde están los avisos de la búsqueda; la región solo recorta la lista.
  const sinRegion = { ...filtros, region: null };
  const enRadar = filtrar(abiertos, sinRegion);
  const visibles = ordenar(filtrar(enRadar, { ...SIN_FILTROS, region: filtros.region }), filtros.orden);
  const quitarTodo = () => onCambiar({ ...SIN_FILTROS, orden: filtros.orden });
  const campos = { filtros, opciones, onCambiar };

  return (
    <div className="grid gap-8 lg:grid-cols-[24rem_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-12">
      <div className="lg:col-start-2">
        <h1 className="font-titular text-2xl leading-tight font-semibold text-balance">
          <span className="block text-7xl leading-none font-bold">{confirmados}</span> avisos de trabajo abiertos y
          confirmados
        </h1>
        <p className="mt-3 text-texto-suave">
          {corte && `Revisados el ${corte}: seguían recibiendo postulaciones. `}
          Hay otros {abiertos.length - confirmados} sin confirmar.
        </p>
        {hoy && corteFecha && diasDesde(corteFecha, hoy) > DIAS_ATRASO && (
          <p className="mt-3 border-l-3 border-cierra-pronto pl-3">
            Estos datos tienen más de {DIAS_ATRASO} días. Algunos avisos pueden haber cerrado antes de su fecha: revisa el
            original.
          </p>
        )}
      </div>

      <div className="lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start lg:[@media(min-height:56rem)]:sticky lg:[@media(min-height:56rem)]:top-4">
        <Radar
          abiertos={enRadar}
          filtrado={filtrosActivos(sinRegion).length > 0}
          regiones={opciones.regiones}
          hoy={hoy}
          elegida={filtros.region}
          onElegir={(region) => onCambiar({ region })}
        />
        {filtros.region && visibles.length > 0 && (
          // En pantallas chicas la lista queda bajo el radar: este botón lleva a ella.
          <div className="sticky bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 mt-2 md:bottom-4 lg:hidden">
            <BotonEnlace href="#resultados" className="w-full">
              {visibles.length === 1 ? "Ver el aviso" : `Ver los ${visibles.length} avisos`}
            </BotonEnlace>
          </div>
        )}
      </div>

      <div className="lg:col-start-2">
        <search className="grid gap-4">
          <CampoBusqueda
            etiqueta="Buscar"
            placeholder="Cargo, empresa o comuna"
            enterKeyHint="search"
            value={filtros.buscar}
            onChange={(e) => onCambiar({ buscar: e.target.value })}
            // «Buscar» en el teclado del celular lo cierra y deja ver los resultados.
            onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          />
          <PanelFiltros {...campos} total={visibles.length} onQuitarTodo={quitarTodo} />
          <div className="hidden gap-4 md:grid md:grid-cols-2">
            <CamposFiltro {...campos} />
          </div>
        </search>

        <section id="resultados" aria-labelledby="titulo-resultados" className="mt-8 scroll-mt-4">
          <FiltrosEnUso filtros={filtros} onCambiar={onCambiar} onQuitarTodo={quitarTodo} />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
            <h2 id="titulo-resultados" aria-live="polite" className="font-titular text-2xl font-semibold">
              {cuantosAbiertos(visibles.length)}
            </h2>
            {visibles.length > 1 && (
              <CampoSelector
                className="w-full sm:w-64"
                etiqueta="Ordenar por"
                todas="Cierre más próximo"
                opciones={[
                  { valor: "recientes", texto: "Más recientes" },
                  { valor: "sueldo", texto: "Mayor sueldo" },
                ]}
                value={filtros.orden === "cierre" ? "" : filtros.orden}
                onChange={(e) => onCambiar({ orden: (e.target.value || "cierre") as Orden })}
              />
            )}
          </div>
          {visibles.length > 0 ? (
            <Lista key={escribirFiltros(filtros)} busqueda={escribirFiltros(filtros)} avisos={visibles} hoy={hoy} />
          ) : (
            <SinResultados abiertos={abiertos} filtros={filtros} onCambiar={onCambiar} onQuitarTodo={quitarTodo} />
          )}
        </section>
      </div>
    </div>
  );
}

const TANDA = 24;

// Cuántas tarjetas había a la vista, para volver de una ficha al mismo punto de la lista.
let vista = { busqueda: "", hasta: TANDA };

type PropsLista = { busqueda: string; avisos: AvisoResumen[]; hoy: string | null };

/** Muestra las tarjetas por tandas, para que la página cargue rápido en teléfonos modestos. */
function Lista({ busqueda, avisos, hoy }: PropsLista) {
  const [hasta, setHasta] = useState(vista.busqueda === busqueda ? vista.hasta : TANDA);
  const etapas = new Map(useGuardados()?.map((g) => [g.aviso.id, g.etapa]));
  const lista = useRef<HTMLUListElement>(null);
  const faltan = avisos.length - hasta;

  const mostrarMas = () => {
    vista = { busqueda, hasta: hasta + TANDA };
    flushSync(() => setHasta(vista.hasta));
    // El foco pasa a la primera tarjeta nueva, para seguir leyendo desde ahí.
    (lista.current?.children[hasta] as HTMLElement | undefined)?.focus();
  };

  return (
    <>
      <ul ref={lista} className="mt-5 grid gap-4 sm:grid-cols-2">
        {avisos.slice(0, hasta).map((a) => {
          const etapa = etapas.get(a.id);
          return (
            <li key={a.id} tabIndex={-1} className="rounded-2xl">
              <TarjetaAviso
                aviso={a}
                hoy={hoy}
                href={`/aviso/${a.id}`}
                guardado={etapa === "guardado"}
                etapa={etapa && etapa !== "guardado" ? nombreEtapa[etapa] : undefined}
                onGuardar={() => (etapa ? quitar(a.id) : pasarA("guardado", a))}
              />
            </li>
          );
        })}
      </ul>
      {faltan > 0 && (
        <Boton variante="secundario" onClick={mostrarMas} className="mt-6 w-full">
          Mostrar más avisos ({faltan === 1 ? "queda 1" : `quedan ${faltan}`})
        </Boton>
      )}
    </>
  );
}

type PropsSinResultados = {
  abiertos: AvisoResumen[];
  filtros: Filtros;
  onCambiar: (cambio: Partial<Filtros>) => void;
  onQuitarTodo: () => void;
};

function SinResultados({ abiertos, filtros, onCambiar, onQuitarTodo }: PropsSinResultados) {
  const ideas = sugerencias(abiertos, filtros);
  return (
    <div className="mt-5 rounded-2xl border border-dashed border-borde p-5">
      <p className="text-lg font-bold">Ningún aviso calza con todo lo que elegiste.</p>
      {ideas.length > 0 ? (
        <>
          <p className="mt-1 text-texto-suave">Prueba quitando uno de estos filtros:</p>
          <ul className="mt-4 grid gap-3">
            {ideas.map(({ texto, quitar, total }) => (
              <li key={texto}>
                <Boton variante="secundario" onClick={() => onCambiar(quitar)}>
                  Quitar {texto} y ver {total === 1 ? "1 aviso" : `${total} avisos`}
                </Boton>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="mt-1 text-texto-suave">Quitar un solo filtro no alcanza. Parte de nuevo con todos los avisos.</p>
          <Boton className="mt-4" onClick={onQuitarTodo}>
            Quitar todo
          </Boton>
        </>
      )}
    </div>
  );
}
