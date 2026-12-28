# Radar laboral Empoderatech

Sitio con avisos de trabajo de todo Chile para estudiantes del curso «IA generativa para entornos laborales». Los avisos salen de una planilla Excel: al cambiarla, el sitio se actualiza solo.

**Sitio:** https://radar-empo.vercel.app

## Actualizar los avisos

1. Prepara la planilla nueva a partir de la actual, `data/avisos.xlsx`. Conserva:
   - las hojas «Avisos», «Notas» y «Cruce», y los nombres de las columnas de la fila 1;
   - la primera celda de «Notas» con la fecha: «Resumen al 27 de diciembre de 2026». El sitio la muestra y, pasados 10 días, advierte que los datos pueden estar atrasados;
   - en «Cruce», el número de fila de cada aviso. Si agregas, quitas u ordenas filas en «Avisos», corrige también «Cruce»: de ahí sale el código que permite a cada estudiante conservar lo que guardó.
2. Guárdala con el nombre `avisos.xlsx`.
3. En GitHub, abre la carpeta `data`, elige **Add file** y luego **Upload files**, arrastra el archivo y confirma con **Commit changes**.
4. Espera un par de minutos y abre el sitio: la fecha y la cantidad de avisos deben ser las nuevas.

Desde un computador con el proyecto, el paso 3 es:

```
git add data/avisos.xlsx
git commit -m "Avisos al 3 de enero de 2027"
git push
```

### Si el sitio no cambia

La planilla tiene un problema y el sitio sigue mostrando los avisos anteriores, sin publicar datos incompletos. En Vercel, abre el proyecto, entra a **Deployments**, elige el último y lee el mensaje que empieza con «Radar: no se generaron los avisos». Dice qué hoja, columna o región hay que corregir.

## Ver el sitio en un computador

Requiere Node.js 24.

```
npm install
npm run dev
```

Abre http://localhost:3000. Para revisar la planilla sin abrir el sitio: `npm run datos`.

## Qué hay en cada carpeta

| Carpeta o archivo | Contenido |
|---|---|
| `data/avisos.xlsx` | La planilla, única fuente de los avisos |
| `scripts/build-data.mjs` | Lee la planilla y prepara los avisos para el sitio |
| `src/app` | Las páginas |
| `src/components` | Las piezas de cada página |
| `src/lib` | Filtros, fechas, sueldos y avisos guardados |
| `PLAN.md` | El plan del proyecto |
| `CALIDAD.md` | Lo que se revisó antes de publicar |

Lo que cada estudiante guarda en «Mis avisos» queda solo en su navegador. El sitio no tiene cuentas ni recibe datos personales.
