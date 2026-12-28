"use client";

import { useLinkStatus } from "next/link";

/** Va dentro de un enlace del sitio: con internet lento, dice que el toque funcionó y la página viene en camino. */
export function Abriendo({ className = "" }: { className?: string }) {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span aria-hidden="true" className={`abriendo rounded-full bg-linea px-3 py-1 text-sm font-bold text-texto ${className}`}>
      Abriendo…
    </span>
  );
}
