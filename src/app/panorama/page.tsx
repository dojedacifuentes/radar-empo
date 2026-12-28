import type { Metadata } from "next";
import { Panorama } from "@/components/Panorama";
import { avisos, corte } from "@/lib/datos";

export const metadata: Metadata = { title: "Panorama" };

export default function Pagina() {
  return (
    <Panorama
      corte={corte}
      avisos={avisos.map(({ funcion, region, jornada, cierra, sueldo: { min, max, tipo } }) => ({
        funcion, region, jornada, cierra, sueldo: { min, max, tipo },
      }))}
    />
  );
}
