import { Explorador } from "@/components/Explorador";
import { corte, corteFecha, opciones, resumenes } from "@/lib/datos";

export default function Inicio() {
  return <Explorador avisos={resumenes} opciones={opciones} corte={corte} corteFecha={corteFecha} />;
}
