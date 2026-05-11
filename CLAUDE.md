# Aluminext Portal v2 — Guía para Claude Code

## Qué es este proyecto

Portal B2B SaaS para instaladores de paneles solares. Los integradores diseñan layouts de paneles sobre un mapa satelital, configuran sistemas de racking Aluminext por segmento de techo, y generan una Lista de Materiales (BOM) exportable como PDF con branding del integrador.

**Versión de referencia en producción:** portal.aluminext.solar (prod-2.0.73)  
**Estado actual:** Prototipo frontend — Fase 1 Panel Layout MVP (~60% completado, sin backend)

---

## Comandos esenciales

```bash
npm run dev      # Servidor de desarrollo (HMR en localhost:5173)
npm run build    # tsc -b && vite build (TypeScript primero, luego bundle)
npm run lint     # ESLint
```

Requiere `.env` con `VITE_GOOGLE_MAPS_API_KEY`. Copiar desde `.env.example`.

---

## Stack

| Capa | Tecnología |
|---|---|
| UI | React 19 + TypeScript (strict) + Vite 8 |
| Componentes | MUI v9 (light-only — dark mode explícitamente fuera de scope v2) |
| Estado | React Context + useReducer (inmutable, sin Zustand/Redux) |
| Formularios | react-hook-form v7 con Controller |
| Mapas | @react-google-maps/api + DrawingManager + Places (pendiente) |
| Persistencia | localStorage (temporal — migración a REST en Fase 5) |
| Router | react-router-dom v7 |
| Tests | vitest + @testing-library/react (instalados, 0 tests escritos — DEUDA) |
| Validación | zod (instalado, pendiente de uso) |

---

## Estructura de archivos

```
src/
├── types/index.ts          # Interfaces de dominio: Segment, Project, AppState, ProjectAction
├── types/constants.ts      # SISTEMAS_POR_TECHO, labels, DEFAULT_MAP_CENTER, LOCAL_STORAGE_KEY
├── context/ProjectContext.tsx  # Provider + hook useProject
├── context/ProjectReducer.ts   # Reducer puro + initialState + localStorage I/O
├── styles/theme.ts         # MUI theme estático
├── components/
│   ├── layout/             # Header, Sidebar, Toolbar, RightPanel, MainLayout
│   ├── map/MapContainer.tsx
│   ├── panels/             # DesignTab, SegmentCard, SimulationTab
│   └── forms/AddSegmentModal.tsx
docs/
├── INDEX.md                # Mapa de documentación — leer primero
├── PRD.md                  # Spec funcional completa (fuente de verdad para scope)
├── ARCHITECTURE.md         # Decisiones técnicas y patrones
├── ROADMAP.md              # 5 fases de desarrollo
├── TASKS.md                # Sprint actual con tareas T-010 a T-031
├── PROD_REFERENCE.md       # Observación del sistema en producción (API, endpoints, payloads)
└── SPEC_V1.md              # Spec original capturada de UI (referencia histórica)
```

---

## Sprint actual (Fase 1)

**Próxima tarea:** T-010 — EditSegmentModal (prellenar datos, misma lógica condicional que AddSegmentModal)  
**Bloqueadas por T-010:** T-011 (3-tab panel: Techo/Módulo/Grupos), T-012 (Grupos Express tabla)  
**Pendientes independientes:** T-013 (suncalc shadow simulator), T-014 (Undo/Redo)

Ver `docs/TASKS.md` para el listado completo con criterios de aceptación.

---

## Lógica condicional del formulario (la parte más compleja)

La matrix techo × sistema determina qué campos se muestran:

| Techo | Sistema | Campos extra |
|---|---|---|
| Losa de Concreto | NXT-UNIFILAR | `soporteFrontal` (NXT-EFL / NXT-SFA-1) |
| Losa de Concreto | NXT-MULTI FILA / NXT-HORIZONTAL | `hasInitialHeight` checkbox; si activo → `initialHeight` slider (210–1000 mm, step 50) |
| Lámina Trapezoidal | NXT-MINI / NXT-NANO | `sheetGauge` (22/24/26), `sloofType` (un\_agua/dos\_aguas), `ceilTilt` °, `addNxtUp` checkbox |
| Lámina Engargolada | NXT-CLAMP 2.0 / NXT-CLAMP PRO 4.0 | `seamDistance` (16"/18"/20"/22"/24"), `sheetGauge`, `sloofType`, `ceilTilt` ° |
| Carport | — | Sin campos extra (dropdown de sistema vacío — pendiente confirmar con Aluminext) |

Implementado en `AddSegmentModal.tsx`. Al modificar, extraer visibilidad a `useSegmentFormFields` hook (pendiente).

---

## Reglas de código (CRÍTICAS)

1. **Inmutabilidad:** El reducer NUNCA muta estado. Siempre spread operator. Sin `.push()`, sin asignación directa.
2. **Light theme only:** No agregar `darkMode`, no agregar toggle de tema. Fuera de scope v2.
3. **Español:** Todos los labels UI en es-MX. Sin i18n library.
4. **Sin comentarios descriptivos:** Los nombres de variables y funciones son suficientes.
5. **Sin `console.log`** en código de producción.
6. **Archivos ≤ 800 líneas.** `AddSegmentModal.tsx` ya está en 500 — no agregar más sin extraer sub-componentes.
7. **Tests obligatorios** al agregar lógica de negocio (reducer cases, field visibility).

---

## Wire formats de la API (para cuando se conecte)

- **Auth header:** `Authorization: JWT <token>` (no Bearer, no Token — solo JWT)
- **Respuesta API:** `{ code, success, data, pagination? }`
- **custom_inputs JSON:** `type_application`, `system_uid`, `frontal_support`, `has_initial_height`, `initial_height`, `sheet_gauge`, `sloof_type`, `ceil_tilt`, `add_nxt_up`, `seam_distance`, `algorithm`, `building_height`
- **Base URL:** `https://api.portal.aluminext.solar/api/v1/` (trailing slash, Django REST)

Ver `docs/PROD_REFERENCE.md` §2 para todos los endpoints confirmados.

---

## Fuera de scope v2 (no implementar)

Dark mode · Dashboard Kanban · KPIs / activity feed · Importación CSV · Centro de notificaciones · Share-link público de propuesta · Búsqueda global ⌘K · Filtros guardados / acciones masivas · Onboarding checklist · "Duplicar propuesta" · Live PDF preview · Tejado (tipo techo en API, no en UI) · Cierre sesión todos dispositivos · Capa financiera (precios, FX, pagos, facturación) · Apps móviles · Firma electrónica · BOM export a Excel/CSV/DXF

---

## Bloqueadores conocidos

- **BOM engine (Fase 4):** Requiere tabla maestra de SKUs Aluminext. No disponible aún. Escalar con SMEs antes de iniciar Fase 4.
- **Carport sistema:** Dropdown vacío en producción — ¿bug o intencional? Confirmar con Aluminext.

---

## Documentación de referencia — orden de lectura recomendado

1. Este archivo (CLAUDE.md) — contexto inmediato
2. `docs/TASKS.md` — qué hacer ahora
3. `docs/PRD.md` — scope completo y acceptance criteria
4. `docs/PROD_REFERENCE.md` — cuando necesites API shapes, payloads reales, o domain model completo
5. `docs/ARCHITECTURE.md` — cuando necesites entender decisiones de diseño
