"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icono, type NombreIcono } from "./Icono";

const SECCIONES: { href: string; nombre: string; icono: NombreIcono }[] = [
  { href: "/", nombre: "Avisos", icono: "radar" },
  { href: "/mis-avisos", nombre: "Mis avisos", icono: "marcador" },
  { href: "/panorama", nombre: "Panorama", icono: "barras" },
];

// La ficha de un aviso (/aviso/…) pertenece a la sección «Avisos».
const esActiva = (href: string, ruta: string) =>
  href === "/" ? ruta === "/" || ruta.startsWith("/aviso/") : ruta.startsWith(href);

/** Menú del encabezado, desde 768 px. */
export function NavegacionSuperior() {
  const ruta = usePathname();
  return (
    <nav aria-label="Secciones" className="hidden md:block">
      <ul className="flex gap-2">
        {SECCIONES.map(({ href, nombre }) => {
          const activa = esActiva(href, ruta);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                className={`flex min-h-11 items-center border-b-3 px-3 ${
                  activa ? "border-accion font-bold" : "border-transparent text-texto-suave hover:text-texto"
                }`}
              >
                {nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Barra fija al pie de la pantalla, solo en celular. */
export function NavegacionInferior() {
  const ruta = usePathname();
  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-linea bg-fondo pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-3">
        {SECCIONES.map(({ href, nombre, icono }) => {
          const activa = esActiva(href, ruta);
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={activa ? "page" : undefined}
                className={`-mt-px flex h-16 flex-col items-center justify-center gap-1 border-t-3 text-sm ${
                  activa ? "border-accion font-bold" : "border-transparent text-texto-suave"
                }`}
              >
                <Icono nombre={icono} />
                {nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
