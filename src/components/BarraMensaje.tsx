"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cerrarMensaje, deshacer, useMensaje } from "@/lib/guardados";
import { Icono } from "./Icono";

/** Barra al pie: confirma lo que cambió y permite deshacerlo. Queda hasta cerrarla, hacer otro cambio o ir a otra página. */
export function BarraMensaje() {
  const mensaje = useMensaje();
  const ruta = usePathname();
  const caja = useRef<HTMLDivElement>(null);

  useEffect(() => cerrarMensaje, [ruta]);

  // Si el botón que se usó desapareció con su tarjeta, el teclado sigue desde esta barra.
  useEffect(() => {
    if (mensaje && document.activeElement === document.body) caja.current?.querySelector("button")?.focus();
  }, [mensaje]);

  return (
    <div
      ref={caja}
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-20 flex justify-center md:bottom-4"
    >
      {mensaje && (
        <div
          className={`pointer-events-auto flex max-w-xl grow items-center gap-2 rounded-2xl border bg-linea py-1 pr-1 pl-4 shadow-[0_8px_24px_rgb(0_0_0/0.5)] ${
            mensaje.falla ? "border-cierra-pronto" : "border-borde"
          }`}
        >
          <p className="grow py-2 leading-snug">{mensaje.texto}</p>
          {mensaje.previa && (
            <button type="button" onClick={deshacer} className="min-h-11 px-3 font-bold underline underline-offset-4">
              Deshacer
            </button>
          )}
          <button type="button" onClick={cerrarMensaje} aria-label="Cerrar" className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-superficie">
            <Icono nombre="cerrado" />
          </button>
        </div>
      )}
    </div>
  );
}
