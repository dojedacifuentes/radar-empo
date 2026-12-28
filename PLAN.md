# Radar laboral Empoderatech: plan de trabajo

Documento de arranque para desarrollar en Claude Code y desplegar en Vercel.
Corte de datos: 27 de diciembre de 2026.

## 1. Qué se construye y para quién

Una plataforma web donde los alumnos del curso «IA generativa para entornos laborales» encuentran avisos de trabajo vigentes, los filtran según su situación y llevan el control de sus postulaciones.

Quien la usa está buscando trabajo, entra casi siempre desde el celular, puede tener un plan de datos limitado y no necesariamente tiene formación profesional. De ahí salen tres reglas que mandan sobre todo lo demás:

1. Lenguaje simple. «Guardar aviso», no «añadir a favoritos». «Cierra en 3 días», no «deadline».
2. Liviana. Sin librerías de mapas ni de gráficos; carga inicial bajo 200 KB de JavaScript.
3. Honesta con el dato. Un aviso sin confirmar se muestra como tal; un aviso cerrado no aparece por defecto.

## 2. Decisiones ya tomadas

| Tema | Decisión |
|---|---|
| Audiencia y marca | Curso Empoderatech |
| Actualización | Se reemplaza `data/avisos.xlsx` en el repo; un script regenera el JSON en cada build y Vercel redespliega |
| Funciones para el alumno | Explorar y filtrar, guardar avisos, seguimiento de postulaciones, panel de estadísticas |
| Cuentas de usuario | No. Todo lo personal se guarda en el navegador (`localStorage`) |
| Repositorio | Repo nuevo en GitHub (`dojedacifuentes/radar-laboral`), importado en Vercel |

## 3. Los datos

Fuente: hoja «Avisos» de la planilla (175 filas, 20 columnas). La hoja «Cruce» aporta un identificador estable por oferta. La hoja «Notas» explica cómo leer la tabla, pero su resumen (114 avisos, 48 confirmados) quedó desactualizado: los valores reales son 175 y 98.

| Hallazgo | Consecuencia para la app |
|---|---|
| 98 confirmados abiertos, 77 sin confirmar | Sello visible en tarjeta y ficha; filtro «solo confirmados» |
| Cierres desde el 28 de diciembre hasta marzo de 2027 | El estado (abierto, cierra pronto, cerrado) se calcula en el navegador con la fecha del día, no al compilar |
| 23 avisos sin fecha de cierre | Se muestran como «sin fecha de cierre», nunca como cerrados |
| Sueldo ausente en 89 avisos y en texto libre | Se normaliza a mínimo y máximo mensual; 73 avisos quedan comparables. Los valores por hora y «a convenir» se muestran tal cual y no entran en promedios |
| 127 de 175 vienen de Chiletrabajos | Mostrar resumen propio y derivar al aviso original; no republicar el texto completo |
| 8 avisos sin enlace directo | Botón de postular reemplazado por la nota de dónde se vio el aviso |
| Modalidad solo deducible en 55 avisos | El filtro de modalidad incluye «no indicada» |
| Rubro con 122 variantes | Solo se muestra; no se filtra por rubro |
| Contacto y documentos faltan en más del 80 % | Aparecen en la ficha solo cuando existen |

### Script de datos (ya hecho y probado)

`scripts/build-data.mjs` lee el Excel con `exceljs` y escribe `src/data/avisos.json`. Se entrega junto con este plan. Resultado sobre la planilla actual: 175 avisos, 98 confirmados, identificadores únicos.

Forma de cada aviso:

```ts
type Aviso = {
  id: string;                 // "ep-145092", "bne-1597579", "ct-3919922" o slug
  cargo: string;
  funcion: string;            // 9 valores
  empresa: string | null;
  region: string;             // 16 regiones + "Todo Chile"
  comuna: string | null;
  rubro: string | null;
  sueldo: { original: string | null; min: number | null; max: number | null;
            porHora: boolean; tipo: "líquido" | "bruto" | null };
  jornada: "Completa" | "Parcial" | "Turnos" | "Por horas" | "Otra" | null;
  jornadaDetalle: string | null;
  modalidad: "Presencial" | "Híbrido" | "Remoto" | null;
  ambiente: string | null;
  requisitos: string | null;
  habilidades: string | null;
  experiencia: string | null;
  comoPostular: string | null;
  contacto: string | null;
  documentos: string | null;
  publicado: string | null;   // AAAA-MM-DD
  cierra: string | null;      // AAAA-MM-DD
  confirmado: boolean;
  fuente: string;             // portal | oficial | empresa
  portal: string;             // "Chiletrabajos", "Empleos Públicos"…
  url: string | null;
  notaEnlace: string | null;
};
```

`null` significa que el aviso no publica ese dato. La interfaz lo escribe como «No publicado».

## 4. Stack y estructura

- Next.js 15 (App Router) con TypeScript, generación estática completa.
- Tailwind CSS 4 con los colores y tipografías definidos como variables en `@theme`.
- Fuentes autoalojadas con `@fontsource` (sin llamadas a Google Fonts).
- Gráficos y mapa en SVG y CSS propios.
- Sin base de datos ni variables de entorno.

```
data/avisos.xlsx              planilla fuente (se reemplaza para actualizar)
scripts/build-data.mjs        Excel → JSON
src/data/avisos.json          generado; se versiona
src/lib/avisos.ts             tipos, carga y utilidades (estado, días al cierre, formato de sueldo)
src/lib/guardados.ts          lectura y escritura en localStorage, con try/catch
src/app/page.tsx              radar + explorador
src/app/aviso/[id]/page.tsx   ficha (generateStaticParams)
src/app/mis-avisos/page.tsx   guardados y seguimiento
src/app/panorama/page.tsx     estadísticas
src/components/               Radar, Filtros, TarjetaAviso, SelloEstado, Barra…
```

`package.json`: `"build": "node scripts/build-data.mjs && next build"`.

## 5. Dirección visual

La idea que distingue a esta plataforma: Chile es un país largo, así que el radar no es un círculo. Es una franja vertical de norte a sur, de Arica a Magallanes, con una línea de barrido que la recorre. Cada región es una fila y cada aviso abierto es un punto encendido en ella. En el celular la franja ocupa el ancho completo y funciona además como filtro: tocar una región muestra sus avisos.

Ese es el único elemento llamativo. Todo lo demás se mantiene sobrio para que los avisos se lean bien.

```
ESCRITORIO                                   CELULAR
┌──────────────┬───────────────────────┐     ┌─────────────────┐
│ Arica    ··  │ 98 avisos abiertos    │     │ 98 avisos       │
│ Tarapacá ··  │ confirmados hoy       │     │ abiertos hoy    │
│ Antof.   ··· │                       │     ├─────────────────┤
│ ───barrido── │ [buscar cargo…]       │     │ Arica      ··   │
│ Valpo ······ │ [función][jornada]…   │     │ ──barrido────   │
│ RM ········· │                       │     │ RM  ·········   │
│ Maule  ····  │ ┌───────┐ ┌───────┐   │     ├─────────────────┤
│ …            │ │ aviso │ │ aviso │   │     │ [Filtrar]       │
│ Magallanes · │ └───────┘ └───────┘   │     │ aviso / aviso…  │
└──────────────┴───────────────────────┘     └─────────────────┘
```

Tokens definidos en la fase 1 con el manual de marca Empoderatech 1.0 (viven en `src/app/globals.css`):

| Rol | Valor |
|---|---|
| Fondo | `#00060F` (noche) |
| Superficie | `#0C1C38` |
| Texto | `#EEF3FA` |
| Señal: aviso abierto | `#9FD0FA` (celeste claro) |
| Señal: cierra pronto (7 días o menos) | `#FFC86B` (ámbar) |
| Señal: sin confirmar | `#B9C5D5` con borde punteado |
| Acción principal | `#BE3455` (frambuesa) con texto blanco |

El color se reserva para comunicar estado. El estado nunca depende solo del color: siempre lleva texto («Cierra en 3 días»).

Tipografía: Bricolage Grotesque para titulares y cifras; Atkinson Hyperlegible para todo el texto de lectura, elegida por su legibilidad en pantallas chicas y para personas con baja visión. Alineación a la izquierda en todo el sitio.

Movimiento: solo el barrido del radar y la respuesta a acciones del usuario (guardar, abrir filtros). Con `prefers-reduced-motion` el barrido se detiene.

Evitar: fondo negro con acento verde ácido, tipografía monoespaciada para etiquetas, rótulos en mayúsculas, tarjetas idénticas con sombra gris, flechas en los botones.

## 6. Pantallas

**Inicio (`/`).** Radar vertical, cifra de avisos abiertos confirmados, fecha de la última actualización. Debajo, el explorador: búsqueda por texto (cargo, empresa, comuna), filtros de función, región, jornada, modalidad y sueldo mínimo, interruptor «solo confirmados», orden por cierre más próximo, más recientes o mayor sueldo. Los filtros viven en la URL (`?funcion=Ventas&region=Maule`) para poder compartir una búsqueda. En el celular los filtros se abren en un panel inferior con el botón «Ver N avisos».

**Tarjeta de aviso.** Cargo, empresa, comuna y región, sueldo o «Sueldo no publicado», jornada, sello de estado, botón guardar.

**Ficha (`/aviso/[id]`).** Resumen arriba; luego requisitos, habilidades, experiencia, cómo postular, contacto y documentos, cada bloque solo si hay dato. Botón principal «Postular en [portal]» que abre el aviso original en otra pestaña. Si el aviso está sin confirmar: «No pudimos abrir este aviso. Revisa que siga vigente antes de postular.» Botón «Ya postulé», que lo pasa al seguimiento.

**Mis avisos (`/mis-avisos`).** Tres columnas en escritorio y pestañas en celular: Guardados, Postulé, Entrevista. Cada aviso admite una nota corta y registra la fecha del cambio de estado. Vacío: «Aún no guardas avisos. Explora el radar y guarda los que te interesen.» Aviso visible de que los datos quedan solo en este navegador, con botón para descargar un respaldo.

**Panorama (`/panorama`).** Avisos por función y por región, rango de sueldos por función (solo con los 73 comparables y diciendo cuántos avisos respaldan cada cifra), cierres de los próximos siete días, reparto por jornada. Barras horizontales en SVG.

## 7. Fases

Cada fase termina con `npm run build` sin errores y revisión en 360 px, 768 px y 1280 px.

| Fase | Tareas | Listo cuando |
|---|---|---|
| 0. Base | Crear proyecto Next.js, Tailwind 4, fuentes, copiar `data/` y `scripts/`, `src/lib/avisos.ts` con tipos y utilidades | El build genera el JSON y una página lista los 175 cargos |
| 1. Sistema visual | Tokens en `@theme`, componentes base (botón, sello de estado, tarjeta, campo de filtro), encabezado y navegación inferior en celular | Una página de muestra enseña todos los estados de una tarjeta |
| 2. Radar | Componente de franja norte-sur con puntos por región, barrido, selección de región, versión sin movimiento | Tocar una región filtra; se navega con teclado |
| 3. Explorador | Búsqueda, filtros en URL, orden, panel inferior en celular, estado vacío con sugerencia de qué filtro quitar | Compartir la URL reproduce la misma búsqueda |
| 4. Ficha | Páginas estáticas por aviso, bloques condicionales, avisos sin enlace, metadatos para compartir por WhatsApp | Las 175 fichas se generan; ninguna muestra un bloque vacío |
| 5. Mis avisos | `localStorage` con try/catch, tres estados, notas, respaldo descargable | Guardar, mover y borrar persiste tras recargar |
| 6. Panorama | Agregaciones en `src/lib`, barras SVG, tabla equivalente para lectores de pantalla | Las cifras coinciden con un recuento manual del JSON |
| 7. Calidad | Foco visible, contraste AA, Lighthouse en celular sobre 90, prueba con datos lentos, revisión de textos | Lista de verificación completa |
| 8. Publicación | Repo en GitHub, importar en Vercel, README con el paso a paso de actualización | URL pública y un ciclo de actualización probado |

## 8. Cómo se actualiza

1. Reemplazar `data/avisos.xlsx` por la planilla nueva, conservando los nombres de las hojas y de las columnas.
2. `git add data/avisos.xlsx && git commit -m "Avisos al [fecha]" && git push`.
3. Vercel compila, el script regenera el JSON y el sitio queda al día en un par de minutos.

Si falta una columna, el script debe fallar con un mensaje claro en vez de publicar datos incompletos (pendiente de agregar en la fase 0).

## 9. Riesgos

- **Datos vencidos.** Sin actualización semanal el radar pierde valor rápido. Mostrar siempre la fecha de corte y, pasados 10 días, un aviso de que la información puede estar desactualizada.
- **Términos de uso de los portales.** Enlazar al original y resumir; no copiar la descripción completa.
- **Pérdida de lo guardado.** `localStorage` se borra al limpiar el navegador o cambiar de teléfono. Por eso el respaldo descargable.
- **Identificadores que cambian.** Los avisos sin código de portal usan un slug de cargo y comuna; si la planilla cambia el nombre del cargo, lo guardado por el alumno queda huérfano. Mostrar «Este aviso ya no está en el radar» en vez de fallar.

## 10. Primera instrucción para Claude Code

> Lee `PLAN.md` completo. Ejecuta la fase 0: crea el proyecto Next.js 15 con TypeScript y Tailwind 4 en esta carpeta, conserva `data/avisos.xlsx` y `scripts/build-data.mjs`, agrega al script la validación de columnas descrita en la sección 8 y crea `src/lib/avisos.ts` con el tipo `Aviso` y las utilidades de estado. Termina con `npm run build` y dime qué quedó hecho antes de pasar a la fase 1.
