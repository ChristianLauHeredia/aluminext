# ARCHITECTURE — Aluminext Portal v2

**Stack:** React 18 · TypeScript · Vite · MUI v9 · react-hook-form · @react-google-maps/api  
**Estado:** Prototipo frontend desconectado (localStorage) → migración a REST API

---

## 1. Stack y justificaciones

| Capa | Tecnología | Motivo |
|---|---|---|
| UI framework | React 18 + TypeScript | Estándar del equipo; tipado estricto evita errores en lógica BOM |
| Build tool | Vite 6 | HMR instantáneo; sin configuración compleja |
| Component library | MUI v9 (light-only) | Design system establecido; dark mode explícitamente fuera de scope v2 |
| Forms | react-hook-form v7 | `watch`/`setValue`/`useEffect` para lógica condicional techo×sistema |
| Maps | @react-google-maps/api + DrawingManager | Único SDK compatible con Places autocomplete + Drawing + Geometry en React |
| Estado global | React Context + useReducer | Sin servidor real aún; Redux sería over-engineering; patrón flux limpio |
| Persistencia temporal | localStorage | Cero backend para prototipo; `LOAD_PROJECT` / `SET_MAP_VIEW` sincronizados en cada dispatch |
| Router | react-router-dom v6 | Convención del equipo |
| Idioma | es-MX por defecto | Target 100% México; internacionalización futura via i18next si se necesita en-US |

---

## 2. Estructura de carpetas

```
src/
├── types/
│   ├── index.ts          # Interfaces y tipos de dominio (Segment, Project, AppState, …)
│   └── constants.ts      # TIPO_TECHO_LABELS, SISTEMAS_POR_TECHO, DEFAULT_MAP_CENTER, …
├── context/
│   ├── ProjectContext.tsx # createContext + Provider + hook useProject
│   └── ProjectReducer.ts  # initialState + reducer puro (sin side effects)
├── hooks/
│   └── (hooks custom reutilizables, ej. useDebounce, useLocalStorage)
├── styles/
│   └── theme.ts           # MUI theme estático (light-only)
├── components/
│   ├── layout/
│   │   ├── MainLayout.tsx     # Flex root: Header + mapa + RightPanel
│   │   ├── Header.tsx         # AppBar con logo, usuario, logout
│   │   └── Toolbar.tsx        # Herramientas del mapa (Pan, Dibujar, Rotar, …)
│   ├── map/
│   │   └── MapContainer.tsx   # GoogleMap + DrawingManager + Polygon overlays
│   ├── panels/
│   │   ├── RightPanel.tsx     # Tabs Diseño / Simulación
│   │   ├── DesignPanel.tsx    # Info segmento activo + lista SegmentCards
│   │   ├── SegmentCard.tsx    # Card de segmento (nombre, tipo, módulos, kW, editar, eliminar)
│   │   └── SimulationPanel.tsx # Fecha, slider de hora, botón Ejecutar
│   └── forms/
│       └── AddSegmentModal.tsx # Modal con lógica condicional completa techo×sistema
├── App.tsx
└── main.tsx
```

**Regla de tamaño:** 200–400 líneas por archivo, máximo 800. Extraer sub-componentes cuando se supere el límite.

---

## 3. Modelo de estado

```
AppState
├── project: Project
│   ├── id, name, msnm, windSpeed
│   ├── mapCenter: LatLng
│   ├── mapZoom: number
│   └── segments: Segment[]
│       ├── id, name, tipoTecho, tipoSistema, categoriaTerrreno, alturaEdificio
│       ├── moduloQuantityMode, moduloQuantity, drawingTool
│       ├── polygon: LatLng[], rotation: number
│       └── [campos condicionales opcionales]: soporteFrontal?, hasInitialHeight?,
│           initialHeight?, sheetGauge?, sloofType?, ceilTilt?, addNxtUp?, seamDistance?
├── ui: UIState
│   ├── isDrawing, drawingMode, activeSegmentId
│   ├── showAddModal, showWindZones
│   ├── activeTab: 'diseno' | 'simulacion'
│   └── mapType: 'satellite' | 'roadmap'
└── simulation: SimulationState
    ├── date, hour, timezone
    └── isRunning
```

### Flujo de datos

```
Usuario → componente → dispatch(action) → ProjectReducer (puro, inmutable)
                                         → nuevo AppState
                                         → ProjectContext re-renderiza suscriptores
                                         → localStorage.setItem (side effect en Provider)
```

**Invariante de inmutabilidad:** El reducer NUNCA muta el estado. Siempre retorna objetos nuevos con spread operator.

---

## 4. Lógica condicional del formulario (techo × sistema)

La matrix completa está en `AddSegmentModal.tsx` y se deriva de constantes en `types/constants.ts`:

```
tipoTecho → SISTEMAS_POR_TECHO[tipoTecho] → filtra opciones de tipoSistema
tipoSistema → derivaciones booleanas:
  showSoporteFrontal   = losa_concreto + NXT_UNIFILAR
  showInitialHeight    = losa_concreto + (NXT_MULTI_FILA | NXT_HORIZONTAL)
  showTrapezoidal      = lamina_trapezoidal + (NXT_MINI | NXT_NANO)
  showEngargolada      = lamina_engargolada + (NXT_CLAMP_2_0 | NXT_CLAMP_PRO_4_0)
```

`useEffect(() => setValue('tipoSistema', ''), [tipoTecho])` garantiza que al cambiar techo, sistema se resetea y campos condicionales desaparecen.

---

## 5. Integración con Google Maps

- API Key: `VITE_GOOGLE_MAPS_API_KEY` en `.env`
- Libraries cargadas: `['drawing', 'geometry']`
- `DrawingManager` activo solo cuando `drawingMode !== null` (evita conflictos con pan)
- Al completar polígono/rectángulo: `polygon.setMap(null)` + dispatch `UPDATE_SEGMENT_POLYGON` al segmento pendiente (el que tiene `polygon.length === 0`)
- `gestureHandling: drawingMode ? 'none' : 'auto'` — evita que el scroll del mapa interfiera con el dibujo
- Places autocomplete: **pendiente** (necesita library `places` + `Autocomplete` component)

---

## 6. Estrategia de migración a API REST

### Fase actual: localStorage (prototipo)
```typescript
// En ProjectContext.tsx, después de cada dispatch:
localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newState.project));
```

### Fase siguiente: API calls
La migración se hará módulo por módulo sin cambiar la arquitectura de estado:

1. **Crear capa de servicios** (`src/services/`)
   ```
   src/services/
   ├── api.ts           # axios instance con interceptors JWT
   ├── segments.ts      # createSegment, updateSegment, deleteSegment
   ├── projects.ts      # getProject, updateProject
   └── proposals.ts     # getProposal, ...
   ```

2. **Patrón de llamada en componentes:**
   ```typescript
   // Dispatch optimista + llamada API en paralelo
   dispatch({ type: 'ADD_SEGMENT', payload: segment });
   await segmentsService.create(proposalId, segment); // fire-and-forget o con error handling
   ```

3. **JWT:** Header `Authorization: JWT <token>`. El token vive en localStorage con TTL ~60 días. El interceptor de axios lo adjunta automáticamente.

4. **Multi-tenant:** El `proposalId` en la URL (`/panel-layout/:proposalId`) delimita el scope de todos los endpoints de segmentos.

---

## 7. Convenciones de código

- **Componentes:** PascalCase, un componente por archivo
- **Hooks:** camelCase con prefijo `use`
- **Tipos/interfaces:** PascalCase en `src/types/index.ts`
- **Constantes:** SCREAMING_SNAKE_CASE en `src/types/constants.ts`
- **No comentarios descriptivos** — nombres de variables/funciones son suficientes
- **No console.log** en código de producción
- **Sin mutación** — spread operator en reducer, `setValue` en formularios
- **Archivos max 800 líneas** — extraer sub-componentes o utilities cuando se exceda

---

## 8. Variables de entorno

```bash
VITE_GOOGLE_MAPS_API_KEY=   # Requerido para mapa satelital y dibujo
VITE_API_BASE_URL=          # Futuro: base URL del backend Django/DRF
```

Crear `.env.local` (no comitear) a partir de `.env.example`.
