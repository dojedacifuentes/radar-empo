import Link from "next/link";
import { NavegacionSuperior } from "./Navegacion";

export function Encabezado() {
  return (
    <header className="border-b border-linea">
      <a
        href="#contenido"
        className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:left-2 focus:z-20 focus:bg-fondo focus:px-4 focus:py-3 focus:font-bold"
      >
        Ir al contenido
      </a>
      <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-6 px-4 py-2">
        <Link href="/" className="flex min-h-11 items-center gap-4">
          {/* El manual pide 120 px de ancho mínimo y aire alrededor del logo. */}
          <img src="/marca/etech-logo.svg" alt="Empoderatech" width={126} height={35} />
          <span className="relative -top-0.5 font-titular text-lg font-semibold">Radar laboral</span>
        </Link>
        <NavegacionSuperior />
      </div>
    </header>
  );
}
