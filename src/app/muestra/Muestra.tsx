"use client";

import { useState, type ReactNode } from "react";
import { Boton, BotonEnlace } from "@/components/Boton";
import { CampoBusqueda, CampoSelector, Interruptor } from "@/components/Campo";
import { SelloConfirmado, SelloEstado } from "@/components/Sello";
import { TarjetaAviso } from "@/components/TarjetaAviso";
import type { Aviso } from "@/lib/avisos";

// Fecha fija, para que cada ejemplo muestre siempre el mismo estado.
const HOY = "2026-12-27";

const base: Aviso = {
  id: "ejemplo",
  cargo: "Asistente administrativo",
  funcion: "Administrativo",
  empresa: "Empresa de ejemplo",
  region: "Maule",
  comuna: "Talca",
  rubro: null,
  sueldo: { original: "$650.000 líquidos", min: 650000, max: 650000, porHora: false, tipo: "líquido" },
  jornada: "Completa",
  jornadaDetalle: "Completa",
  modalidad: null,
  ambiente: null,
  requisitos: null,
  habilidades: null,
  experiencia: null,
  comoPostular: null,
  contacto: null,
  documentos: null,
  publicado: null,
  cierra: "2027-01-20",
  confirmado: true,
  fuente: "portal",
  portal: "Chiletrabajos",
  url: null,
  notaEnlace: null,
};

const sinSueldo: Aviso["sueldo"] = { original: null, min: null, max: null, porHora: false, tipo: null };

const TARJETAS: { estado: string; cambios: Partial<Aviso>; hoy?: string | null; guardado?: boolean }[] = [
  { estado: "Abierto y confirmado", cambios: {} },
  { estado: "Guardado", cambios: {}, guardado: true },
  { estado: "Cierra en 3 días", cambios: { cierra: "2026-12-30" } },
  { estado: "Cierra mañana", cambios: { cierra: "2026-12-28" } },
  { estado: "Cierra hoy", cambios: { cierra: HOY } },
  { estado: "Cerrado", cambios: { cierra: "2026-12-20" } },
  { estado: "Sin fecha de cierre", cambios: { cierra: null } },
  { estado: "Sin confirmar", cambios: { confirmado: false } },
  { estado: "Sin confirmar y cierra pronto", cambios: { confirmado: false, cierra: "2027-01-02" } },
  { estado: "Antes de saber la fecha de hoy", cambios: {}, hoy: null },
  {
    estado: "Rango de sueldo",
    cambios: { sueldo: { original: "$800.000 a $1.000.000", min: 800000, max: 1000000, porHora: false, tipo: null } },
  },
  {
    estado: "Sueldo por hora y jornada parcial",
    cambios: {
      sueldo: { original: "$3.500 por hora", min: null, max: null, porHora: true, tipo: null },
      jornada: "Parcial",
      jornadaDetalle: "Parcial",
    },
  },
  {
    estado: "Faltan datos",
    cambios: { empresa: null, comuna: null, sueldo: sinSueldo, jornada: null, jornadaDetalle: null, cierra: null, confirmado: false },
  },
  {
    estado: "Textos largos",
    cambios: {
      cargo: "Asistente administrativo para Formación y Desarrollo en Gestión de Personas",
      empresa: "Corporación Municipal de Educación, Salud y Atención de Menores de Puente Alto",
      region: "O'Higgins",
      comuna: "Marchigüe, Lolol, Malloa, San Vicente, Requínoa, Rancagua",
      sueldo: {
        original: "Sueldo base + gratificación legal + bono por reseñas (monto no publicado)",
        min: null, max: null, porHora: false, tipo: null,
      },
    },
  },
];

const COLORES = [
  ["bg-fondo", "Fondo"],
  ["bg-superficie", "Superficie"],
  ["bg-linea", "Línea"],
  ["bg-borde", "Borde"],
  ["bg-texto", "Texto"],
  ["bg-texto-suave", "Texto suave y sin confirmar"],
  ["bg-abierto", "Abierto"],
  ["bg-cierra-pronto", "Cierra pronto"],
  ["bg-cerrado", "Cerrado"],
  ["bg-accion", "Acción principal"],
] as const;

function Bloque({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="mb-4 font-titular text-2xl font-semibold">{titulo}</h2>
      {children}
    </section>
  );
}

function Ejemplo({ estado, cambios, hoy = HOY, guardado: inicial = false }: (typeof TARJETAS)[number]) {
  const [guardado, setGuardado] = useState(inicial);
  const id = estado.toLowerCase().replaceAll(" ", "-");
  return (
    <li id={id} className="flex flex-col">
      <p className="mb-2 text-sm text-texto-suave">{estado}</p>
      <div className="grow">
        <TarjetaAviso
          aviso={{ ...base, ...cambios }}
          hoy={hoy}
          href={`#${id}`}
          guardado={guardado}
          onGuardar={() => setGuardado(!guardado)}
        />
      </div>
    </li>
  );
}

export function Muestra({ regiones }: { regiones: string[] }) {
  return (
    <>
      <h1 className="font-titular text-3xl font-bold">Muestra del sistema visual</h1>
      <p className="mt-2 text-texto-suave">Página de trabajo con avisos inventados. No aparece en el menú.</p>

      <Bloque titulo="Tarjeta de aviso">
        <ul className="grid gap-x-5 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {TARJETAS.map((t) => (
            <Ejemplo key={t.estado} {...t} />
          ))}
        </ul>
      </Bloque>

      <Bloque titulo="Sellos">
        <div className="flex flex-wrap items-center gap-3">
          {["2027-01-20", "2026-12-30", null, "2026-12-20"].map((cierra) => (
            <SelloEstado key={cierra} aviso={{ cierra }} hoy={HOY} />
          ))}
          <SelloConfirmado confirmado />
          <SelloConfirmado confirmado={false} />
        </div>
      </Bloque>

      <Bloque titulo="Botones">
        <div className="flex flex-wrap items-center gap-3">
          <Boton>Ver 98 avisos</Boton>
          <Boton variante="secundario">Ya postulé</Boton>
          <Boton disabled>No disponible</Boton>
          <BotonEnlace href="#contenido">Volver arriba</BotonEnlace>
        </div>
      </Bloque>

      <Bloque titulo="Campos de filtro">
        <div className="grid gap-5 md:grid-cols-2">
          <CampoBusqueda etiqueta="Buscar" placeholder="Cargo, empresa o comuna" className="md:col-span-2" />
          <CampoSelector etiqueta="Región" todas="Todas las regiones" opciones={regiones} />
          <CampoSelector
            etiqueta="Jornada"
            todas="Todas las jornadas"
            opciones={["Completa", "Parcial", "Turnos", "Por horas"]}
          />
          <Interruptor etiqueta="Solo confirmados" defaultChecked />
          <Interruptor etiqueta="Mostrar avisos cerrados" />
        </div>
      </Bloque>

      <Bloque titulo="Letras">
        <p className="font-titular text-3xl font-bold">Bricolage Grotesque para titulares y cifras</p>
        <p className="mt-2 max-w-prose">
          Atkinson Hyperlegible para todo lo que se lee. Distingue bien letras y números parecidos: I, l, 1, O, 0, ñ, á.
        </p>
      </Bloque>

      <Bloque titulo="Colores">
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {COLORES.map(([clase, nombre]) => (
            <li key={clase}>
              <div className={`h-14 rounded-xl border border-borde ${clase}`} />
              <p className="mt-1.5 text-sm">{nombre}</p>
            </li>
          ))}
        </ul>
      </Bloque>
    </>
  );
}
