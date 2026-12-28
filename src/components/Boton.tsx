import Link from "next/link";
import type { ComponentProps } from "react";
import { Abriendo } from "./Abriendo";

type Variante = "principal" | "secundario";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 py-2 font-bold " +
  "transition-[background-color,border-color,scale] duration-150 motion-safe:active:scale-[0.97]";

const VARIANTES: Record<Variante, string> = {
  principal: "bg-accion text-accion-texto hover:bg-accion-fuerte",
  secundario: "border border-borde text-texto hover:border-texto hover:bg-linea",
};

const INACTIVO =
  "disabled:cursor-not-allowed disabled:border disabled:border-dashed disabled:border-borde disabled:bg-transparent disabled:text-cerrado";

type Estilo = { variante?: Variante };

export function Boton({ variante = "principal", className = "", ...resto }: ComponentProps<"button"> & Estilo) {
  return <button type="button" {...resto} className={`${BASE} ${VARIANTES[variante]} ${INACTIVO} ${className}`} />;
}

/** Igual que Boton, para lo que lleva a otra página. */
export function BotonEnlace({
  variante = "principal",
  className = "",
  href,
  children,
  ...resto
}: ComponentProps<"a"> & Estilo & { href: string }) {
  const clases = `${BASE} ${VARIANTES[variante]} ${className}`;
  // Dentro del sitio se navega sin recargar; hacia afuera o en la misma página, enlace normal.
  return href.startsWith("/") ? (
    <Link {...resto} href={href} prefetch={false} className={`relative ${clases}`}>
      {children}
      <Abriendo className="absolute inset-0 grid place-items-center text-base" />
    </Link>
  ) : (
    <a {...resto} href={href} className={clases}>
      {children}
    </a>
  );
}
