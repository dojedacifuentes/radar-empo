"use client";

import Link from "next/link";
import type { MouseEvent } from "react";
import { Icono } from "./Icono";

/** Vuelve a la página anterior del sitio, con su búsqueda y su posición. Si se llegó desde afuera, al inicio. */
export function Volver() {
  const volver = (e: MouseEvent) => {
    // Solo cuenta páginas de este mismo sitio. Los navegadores que no la tienen van al inicio.
    const { navigation } = window as { navigation?: { currentEntry: { index: number } | null } };
    if (!navigation?.currentEntry?.index) return;
    e.preventDefault();
    history.back();
  };
  return (
    <Link href="/" prefetch={false} onClick={volver} className="-ml-1 inline-flex min-h-11 items-center gap-1 pr-3 text-texto-suave hover:text-texto">
      <Icono nombre="volver" />
      Volver a los avisos
    </Link>
  );
}
