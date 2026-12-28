import type { Metadata, Viewport } from "next";
import "@fontsource/atkinson-hyperlegible/latin-400.css";
import "@fontsource/atkinson-hyperlegible/latin-700.css";
import "@fontsource-variable/bricolage-grotesque/wght.css";
import "./globals.css";
import { BarraMensaje } from "@/components/BarraMensaje";
import { Encabezado } from "@/components/Encabezado";
import { NavegacionInferior } from "@/components/Navegacion";
import { IMAGEN_COMPARTIR } from "@/lib/compartir";

// Vercel entrega el dominio al publicar; hace falta para que WhatsApp encuentre la imagen al compartir.
const dominio = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: new URL(dominio ? `https://${dominio}` : "http://localhost:3121"),
  title: { default: "Radar laboral", template: "%s | Radar laboral" },
  description: "Avisos de trabajo en todo Chile, ordenados por región.",
  openGraph: {
    siteName: "Radar laboral",
    locale: "es_CL",
    type: "website",
    title: "Radar laboral",
    description: "Avisos de trabajo en todo Chile, ordenados por región.",
    images: [IMAGEN_COMPARTIR],
  },
};

export const viewport: Viewport = { themeColor: "#00060f", viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL">
      <body className="bg-fondo pb-[calc(4rem+env(safe-area-inset-bottom))] font-sans text-texto md:pb-0">
        <Encabezado />
        <main id="contenido" tabIndex={-1} className="mx-auto max-w-6xl px-4 py-8 outline-none">
          {children}
        </main>
        <BarraMensaje />
        <NavegacionInferior />
      </body>
    </html>
  );
}
