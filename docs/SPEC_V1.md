# SPEC_V1 — Especificación inicial capturada de UI

**Origen:** Especificación capturada de la UI de producción antes de que existiera el PRD.  
**Estado:** Referencia histórica. El PRD (`docs/PRD.md`) es la fuente de verdad actual.  
**Cuándo usar esto:** Para entender el alcance inicial del módulo `/panel-layout/:projectId` y comparar con la implementación actual.

---

## Solar Panel Layout Tool — Full Feature Specification

### Overview
- **Application:** Aluminext — Sembrado de Paneles (Panel Layout)
- **Stack:** React + Material UI (MUI), Google Maps API (satellite layer), Spanish-language UI
- **Purpose:** Editor de layout de paneles solares sobre mapa satelital con configuración por segmento de techo y simulador de sombras.

---

## 1. Application Layout

### 1.1 Top Navigation Bar (Header)
- Logo: "///A" (top-left) — links to home
- Page title: project icon, project name ("Test"), ← Regresar button
- Breadcrumb: `lau / Test / Sembrado de paneles`
- Primary CTA: **Generar Reporte** — large blue button, top-right
- Nav items: Proyecto · Contacto · Panel · Empresa · User avatar dropdown

### 1.2 Left Sidebar Navigation
Narrow vertical rail, icon-only with hover tooltips:

| Icon | Tooltip | Section |
|---|---|---|
| Briefcase | Proyecto | Projects |
| People | Contacto | Contacts |
| Solar panel | Panel | Panel catalog (active) |
| Building/grid | Empresa | Company |

Collapse toggle (>) at top.

### 1.3 Map Area (Center)
- Google Maps satellite view via API
- Segments rendered as polygons on top of satellite imagery
- Controls: fullscreen toggle, camera controls, scale indicator
- Attribution: Imagery ©2026 Airbus, Maxar Technologies

### 1.4 Right Panel
- Always visible, two tabs: **Diseño** and **Simulación**

---

## 2. Toolbar (Above Map)

### Left Tool Group
| Position | Tooltip | Function |
|---|---|---|
| 1 | Selecciona | Selection/pointer mode |
| 2 | Añadir segmento | Opens Add Segment modal |
| 3 | Añadir obstáculo | Obstacle drawing mode |
| 4 | Agregar imagen | Upload/add reference image |
| 5 | Activar/Desactivar módulos | Toggle panel module visibility |
| 6 | Alternar capas | Toggle satellite/road map |
| 7 | ℹ️ Info | Opens ASCE zone legend popup |

### Right Tool Group (Rotation)
| Tooltip | Function |
|---|---|
| Girar en sentido antihorario | Rotate CCW |
| Girar en sentido horario | Rotate CW |
| Restaurar rotación | Reset rotation |

---

## 3. Design Tab (Diseño)

### Empty State
- Shows MSNM (e.g., 2240) and Velocidad de viento (e.g., 119 km/h)
- Illustration + message: "Parece que aún no tienes segmentos ¡Añade uno!"
- Button: **Añadir Segmento +**

### Segments List State
- List of SegmentCards: nombre, tipo de techo, sistema, número de paneles, kW
- Clicking a card selects it on map and loads detail

---

## 4. "Añadir Segmento" Modal

### Fields
1. **Tipo de techo** — Required dropdown
   - 🏢 Losa de Concreto
   - 〰 Techo de Lámina Trapezoidal
   - 〰 Techo de Lámina Engargolada
   - ⊤ Carport

2. **Tipo de sistema** — Disabled until techo selected; options vary by techo:
   - Losa: NXT-UNIFILAR · NXT-MULTI FILA · NXT-HORIZONTAL
   - Trapezoidal: NXT-MINI · NXT-NANO
   - Engargolada: NXT-CLAMP 2.0 · NXT-CLAMP PRO 4.0

3. **Categoría de terreno** — dropdown
   - 🏭 B — Urbanas y Suburbanas
   - 🏘 C — Campo abierto con obstrucciones dispersas
   - 🌊 D — Áreas costeras y terreno sin obstrucciones

4. **Soporte frontal** — Conditional: only when NXT-UNIFILAR selected
   - NXT-EFL / NXT-SFA-1

5. **Altura del edificio** — numeric, unit: m, default: 0

6. **Module quantity selector** — three-way toggle + input
   - U (units) · KW (kilowatts) · Fill

7. **Herramienta de dibujo** — two-button toggle
   - Polygon (default) · Rectangle

### Conditional Logic (original spec — partial)
- "Tipo de sistema" disabled until techo selected
- NXT-UNIFILAR → shows "Soporte frontal"
- _(Note: Full conditional matrix in `docs/PROD_REFERENCE.md` §4)_

### Drawing Flow (on Aceptar)
1. Modal closes
2. Selected drawing tool activates
3. User draws polygon/rectangle on map
4. Segment created, appears in right panel list

---

## 5. ASCE Info Popup (ℹ️)

Shows two aerial photo examples (Un Agua / Dos Aguas) plus legend:
- Centro: zona incolora
- Bordes: zona amarilla (crítica)
- Esquinas: zona roja (más crítica)
- Flechas azules: orientación de drenaje

---

## 6. Simulation Tab (Simulación)

Title: "Simulador de sombras"

| Field | Type | Default |
|---|---|---|
| Fecha | Date picker | Current date |
| Zona horaria | Dropdown | (UTC-6) Hora Estándar Central |
| Time slider | Range 0–24h | 8:00 hrs |
| Simulación ▶ | Primary button | — |

Behavior: Renders sun arc animation + shadows on map canvas overlay at selected date/time.

---

## 7. Data Model (original spec)

```typescript
Segment {
  id: UUID
  name: string
  tipoTecho: 'losa_concreto' | 'lamina_trapezoidal' | 'lamina_engargolada' | 'carport'
  tipoSistema: 'NXT_UNIFILAR' | 'NXT_MULTI_FILA' | 'NXT_HORIZONTAL'
  categoriaTerrreno: 'B' | 'C' | 'D'
  soporteFrontal?: 'NXT_EFL' | 'NXT_SFA_1'   // solo NXT_UNIFILAR
  alturaEdificio: number
  moduloQuantityMode: 'U' | 'KW' | 'FILL'
  moduloQuantity: number
  drawingTool: 'POLYGON' | 'RECTANGLE'
  polygon: GeoJSON coordinates
  rotation: number
}
```
_(Nota: El modelo real en prod es más rico — ver `docs/PROD_REFERENCE.md` §5)_

---

## 8. Technical Notes (original spec)

- Framework: React + MUI v5 (actual v2 usa MUI v9)
- Map: @react-google-maps/api · satellite mode · DrawingManager
- Language: es-MX
- Date format: DD/MM/YYYY
- Route: `/panel-layout/:projectId`
- Intercom widget integrado

---

## 9. Pages/Navigation Structure (inferred at time of spec)

| Route | Description |
|---|---|
| / | Home / Dashboard |
| /projects | Proyectos — list |
| /contacts | Contactos |
| /panels | Catálogo de paneles |
| /company | Empresa settings |
| /panel-layout/:id | Este módulo |
