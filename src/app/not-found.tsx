import type { Metadata } from "next";
import { BotonEnlace } from "@/components/Boton";

export const metadata: Metadata = { title: "No encontramos esta página" };

export default function NoEncontrado() {
  return (
    <>
      <h1 className="font-titular text-3xl font-bold">No encontramos esta página</h1>
      <p className="mt-3 max-w-prose text-texto-suave">
        Si buscabas un aviso, puede que ya haya cerrado y no esté en el radar.
      </p>
      <BotonEnlace href="/" className="mt-6">
        Ver los avisos abiertos
      </BotonEnlace>
    </>
  );
}
