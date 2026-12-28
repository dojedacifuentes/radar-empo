import { useSyncExternalStore } from "react";
import { hoyEnChile } from "./avisos";

// Al volver a una pestaña que quedó abierta desde ayer, la fecha se revisa de nuevo.
const suscribir = (revisar: () => void) => {
  document.addEventListener("visibilitychange", revisar);
  return () => document.removeEventListener("visibilitychange", revisar);
};

/** Fecha de hoy en Chile según el navegador; null en la página ya compilada, antes de cargar. */
export const useHoy = (): string | null =>
  useSyncExternalStore<string | null>(suscribir, () => hoyEnChile(), () => null);
