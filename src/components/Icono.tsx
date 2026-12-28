// Íconos de línea propios. Son decorativos: el texto de al lado dice lo mismo.
const TRAZOS = {
  radar: "M7 3h10v18H7zM4 13h16M12 7h.01M10 17h.01M14 17h.01",
  marcador: "M6 4h12v16l-6-4.5L6 20z",
  barras: "M4 5h9M4 12h16M4 19h6",
  reloj: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z",
  check: "M5 12.5l4.5 4.5L19 7.5",
  duda: "M9.2 9a3 3 0 1 1 4.3 2.7c-1 .5-1.5 1.200-1.5 2.300M12 17.500h.01",
  cerrado: "M6 6l12 12M18 6L6 18",
  buscar: "M16 16l4.500 4.500M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z",
  pausa: "M9 6v12M15 6v12",
  seguir: "M8 5l11 7-11 7z",
  filtros: "M4 7h9M17 7h3M4 17h3M11 17h9M15 4.5v5M9 14.5v5",
  volver: "M15 5l-7 7 7 7",
  salir: "M10 5H5v14h14v-5M14 5h5v5M19 5l-8 8",
  descargar: "M12 4v11M7 11l5 5 5-5M5 20h14",
  desplegar: "M6 9l6 6 6-6",
} as const;

export type NombreIcono = keyof typeof TRAZOS;

type Props = { nombre: NombreIcono; relleno?: boolean; className?: string };

export function Icono({ nombre, relleno = false, className = "size-5" }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={`shrink-0 ${className}`}
      fill={relleno ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}
