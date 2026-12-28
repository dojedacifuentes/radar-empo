import type { Metadata } from "next";
import { MisAvisos } from "@/components/MisAvisos";
import { avisos } from "@/lib/datos";

export const metadata: Metadata = { title: "Mis avisos" };

export default function Pagina() {
  return (
    <>
      <h1 className="font-titular text-3xl font-bold">Mis avisos</h1>
      <p className="mt-2 max-w-prose text-texto-suave">
        Sigue aquí los avisos que guardas y tus postulaciones. Todo queda solo en este navegador.
      </p>
      <MisAvisos
        avisos={avisos.map(({ id, cargo, empresa, region, comuna, cierra }) => ({ id, cargo, empresa, region, comuna, cierra }))}
      />
    </>
  );
}
