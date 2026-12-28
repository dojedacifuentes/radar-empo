import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { regiones } from "@/lib/datos";
import { Muestra } from "./Muestra";

// Página de trabajo: enseña los componentes en todos sus estados, con avisos inventados. No se publica.
export const metadata: Metadata = { title: "Muestra", robots: { index: false } };

export default function PaginaMuestra() {
  if (process.env.VERCEL) notFound();
  return <Muestra regiones={regiones} />;
}
