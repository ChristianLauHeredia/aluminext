# Decisiones Técnicas — Aluminext Portal v2

Razonamiento detrás de cada elección de stack para el módulo `/panel-layout/:projectId`.

---

## Stack Principal

### React 18 + TypeScript + Vite

**React 18:** Estándar del equipo; ecosistema más maduro para mapas, formularios y UI interactiva.

**TypeScript:** El módulo maneja lógica condicional compleja (techo × sistema), tipos de acciones de reducer, y estructuras de Google Maps. Sin tipos estáticos, estos contratos se rompen silenciosamente — TypeScript convierte errores de runtime en errores de compilación.

**Vite vs CRA vs Next.js:**
- CRA está abandonado. Vite es 10–40× más rápido en desarrollo (HMR instantáneo).
- Next.js está optimizado para SSR/SSG. Este módulo es una herramienta interactiva de cliente (mapas, dibujo, simulación). No hay beneficio de SSR y añadiría complejidad innecesaria.

---

## UI: Material UI v9

**Por qué MUI:** El portal de referencia (`portal.aluminext.solar`) sigue Material Design: cards, tabs, iconos de Google, dialogs. MUI replica ese patrón y acelera componentes complejos (Slider, Select, Tabs, Popover).

**Por qué v9:** Versión publicada al iniciar el proyecto. Introduce `slotProps` en lugar de `InputProps`/`InputLabelProps` (API más consistente). Mejor compatibilidad con React 18.

**Trade-off:** v9 rompe compatibilidad con snippets de v5 (el más documentado online). Se resolvió con `build-error-resolver`. Costo puntual; beneficio = sin deuda técnica de versión desde inicio.

---

## Estado: React Context + useReducer

**vs Redux Toolkit:** RTK añade ~15KB y una capa de abstracción (slices, thunks) que no se justifica para un módulo con un solo árbol de estado.

**vs Zustand:** Excelente, pero introduce una dependencia externa para algo que React resuelve nativamente. Para este scope, Context + useReducer es suficiente.

**Por qué useReducer (no useState múltiples):** El estado tiene transiciones complejas — `ADD_SEGMENT` debe actualizar `project.segments`, activar el segmento nuevo, y disparar el modo de dibujo simultáneamente. Un reducer centraliza todas las transiciones en un lugar auditable.

**Patrón inmutable (CRÍTICO):** Todos los casos del reducer retornan nuevos objetos con spread operator. Nunca se muta el estado existente. Permite comparación por referencia para optimizar re-renders y es compatible con React DevTools.

---

## Formularios: react-hook-form

El modal de segmento tiene ~10+ campos con lógica condicional (campos aparecen según techo × sistema):

- **Uncontrolled por defecto:** Solo re-renderiza el campo que cambió, no todo el formulario.
- **`watch()`:** Observar `tipoTecho` y condicionar otros campos sin setState adicional.
- **`Controller`:** Envuelve cualquier input de MUI limpiamente.

**vs Formik:** Formik re-renderiza todo el formulario en cada keystroke. Con campos condicionales, esto se nota. react-hook-form es 2–5× más eficiente en renders.

---

## Mapas: @react-google-maps/api

**Por qué Google Maps:** El sistema de referencia usa Google Maps. Las coordenadas de segmentos son polígonos lat/lng que deben reproducirse sobre el mismo fondo satelital.

**vs API pura:** `@react-google-maps/api` provee hooks de React (`useLoadScript`) para carga asíncrona, componentes declarativos (`<GoogleMap>`, `<Polygon>`, `<DrawingManager>`), y cleanup automático de listeners al desmontar.

**DrawingManager:** Herramienta nativa de Google Maps incluida en la library `drawing` (sin dependencia extra). Provee UX profesional: snap, cierre de polígono, handles de edición.

---

## Persistencia: localStorage

En esta etapa, el backend no está definido. localStorage permite desarrollo completamente offline y evita que el usuario pierda trabajo al recargar.

**Estrategia de migración:** El `ProjectContext` tiene una sola función de save/load. Cuando el backend esté listo, se reemplaza por llamadas fetch. El resto del código (reducers, componentes) no cambia.

**Trade-off:** Datos no sincronizados entre dispositivos. Aceptable en la etapa actual.

---

## Routing: react-router-dom v6

La URL `/panel-layout/:projectId` requiere routing con parámetros dinámicos. Estándar de la industria para SPAs React. `useParams()` extrae el `projectId` limpiamente. Permite agregar más rutas (proyectos, contactos, empresa) al mismo BrowserRouter sin refactorizar.

---

## Internacionalización: ES-MX hardcodeado

El sistema es exclusivamente para mercado mexicano (coordenadas default en CDMX, normas ASCE en México, unidades en km/h y metros). Añadir i18n sería complejidad sin beneficio. Los strings están en constantes (`TIPO_TECHO_LABELS`) para facilitar búsqueda si se necesita en el futuro.

---

## Resumen

| Decisión | Elegido | Descartado | Razón |
|---|---|---|---|
| Build tool | Vite | CRA, Next.js | Velocidad dev; no necesita SSR |
| UI Library | MUI v9 | Tailwind, Chakra | Paridad visual con sistema actual |
| Estado | Context + useReducer | Zustand, Redux | Sin dependencias extra; suficiente para este scope |
| Formularios | react-hook-form | Formik | Performance con campos condicionales |
| Mapas | @react-google-maps/api | Mapbox, Leaflet | Sistema de referencia usa Google Maps |
| Persistencia | localStorage | API REST, IndexedDB | Backend no definido; migración trivial después |
| Routing | react-router-dom v6 | TanStack Router | Estándar del equipo |
| Lenguaje | TypeScript estricto | JavaScript | Contratos en formularios y reducer son complejos |
