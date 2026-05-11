# PROD_REFERENCE — Aluminext Portal prod-2.0.73

**Fuente:** Walk-through en vivo de https://portal.aluminext.solar/ versión prod-2.0.73 el 2026-04-24.  
Incluye inspección de UI, probes de API con JWT, y capturas de payloads JSON.

---

## 1. Arquitectura observada

| Capa | Observación |
|---|---|
| Frontend | SPA React/MUI, español (i18next), light theme solamente |
| API | REST en `https://api.portal.aluminext.solar/api/v1/` con trailing slashes (Django REST) |
| Auth | JWT access+refresh. Header: `Authorization: JWT <access>`. TTL ~60 días. |
| Storage | AWS S3 — datasheets en `aluminext-production.s3.amazonaws.com/media/panels/datasheets/` |
| Maps | Google Maps JS API + Places autocomplete + Static Maps API para PDF |
| Backend | No visible directo; convenciones (error format, trailing slash, JWT header) sugieren Django REST Framework |

**Gotcha de auth:** `Bearer <token>` y `Token <token>` devuelven 401. Solo `JWT <token>` funciona.

---

## 2. Endpoints confirmados

Base URL: `https://api.portal.aluminext.solar/api/v1/`  
Envelope de respuesta: `{ code, success, data, pagination? }`

### Auth / sesión
```
GET  /me/                    — perfil del usuario actual
GET  /companies/me/          — empresa actual (vista single-tenant)
```

### Catálogos globales
```
GET  /core/panels/?page=N    — catálogo global de paneles (~1,600 filas, paginado)
GET  /core/panels/<id>/
GET  /core/roof-types/       — lista fija de 5 tipos de techo (4 visibles en UI)
GET  /panels-catalog/brands/ — marcas de fabricantes
```

### Recursos del tenant
```
GET, POST  /panels-companies/          — paneles importados por la empresa
POST       /panels-companies/          — importar panel al catálogo de la empresa
GET, POST  /branch-offices/
GET        /navbar/branch-offices/
GET, POST  /users/
GET        /countries/
```

### Ciclo de vida de proyectos
```
GET, POST  /projects/                        — soporta ?status=, ?branch_office=, ?search=, ?active=, ?page=
GET, PUT   /projects/<id>/
GET, POST  /contacts/
GET, PUT   /contacts/<id>/
GET, POST  /proposals/
GET, PUT   /proposals/<id>/
GET        /layouts/<layout_id>/             — blob de diseño + segmentos + grupos
```

### Renderizado / preview
```
GET  /preview/<proposal_id>/          — estado del render + payload
GET  /core/contents/<content_id>/     — asset de contenido renderizado
```

### Templates (render time de PDF)
```
GET  /templates/logo-companies-tags/
GET  /templates/currencies/           — USD ($), MXN ($)
GET  /templates/fonts/
```

---

## 3. Payloads reales

### Project (GET /projects/)
```json
{
  "id": "...",
  "name": "...",
  "status": "in_process",
  "state": "...", "city": "...", "address": "...",
  "latitude": 19.42, "longitude": -99.16,
  "wind_speed": 119, "snow_load": 0, "ground_elevation": 2240, "altitude": 2240,
  "tr10": "...", "tr50": "...", "asce_716": "...",
  "country": "MX",
  "contact": {...}, "assigned_to": {...},
  "proposals": 2,
  "created_at": "...", "updated_at": "..."
}
```
`tr10`, `tr50`, `asce_716` son valores estructurales calculados en el servidor al guardar el proyecto.

### custom_inputs (captura real de segmento)
```json
{
  "type_application": "flat_roof",
  "system_uid": "NXT-UNIFILAR",
  "category": "B",
  "building_height": 3,
  "frontal_support": "NXT-SFA-1",
  "has_initial_height": false,
  "initial_height": "",
  "sheet_gauge": "",
  "sloof_type": "",
  "ceil_tilt": 0,
  "add_nxt_up": false,
  "seam_distance": "",
  "algorithm": "dynamic",
  "grid_cols": 1, "grid_rows": 1,
  "grid_selected": {},
  "floor_height": "0",
  "building_heading": null
}
```

---

## 4. Lógica condicional del modal "Añadir segmento"

### Tipos de techo (wire keys → UI label)
| key | UI label |
|---|---|
| `flat_roof` | Losa de Concreto |
| `trapezoidal_metal_roof` | Techo de Lámina Trapezoidal |
| `standing_seam_metal` | Techo de Lámina Engargolada |
| `carport` | Carport |
| `tile_roof` | Tejado — en API pero NO visible en UI (ver open question #1) |

### Sistemas por techo
| Techo | Sistemas disponibles |
|---|---|
| Losa de Concreto | NXT-UNIFILAR, NXT-MULTI FILA, NXT-HORIZONTAL |
| Trapezoidal | NXT-MINI, NXT-NANO |
| Engargolada | NXT-CLAMP 2.0, NXT-CLAMP PRO 4.0 |
| Carport | (vacío — ver open question #2) |

### Campos condicionales por combinación
| Techo | Sistema | Campos extra |
|---|---|---|
| Losa | NXT-UNIFILAR | `frontal_support` (NXT-EFL / NXT-SFA-1) |
| Losa | NXT-MULTI FILA / NXT-HORIZONTAL | `has_initial_height` checkbox; si true → `initial_height` slider (210–1000mm step 50) |
| Trapezoidal | NXT-MINI / NXT-NANO | `sheet_gauge` (22/24/26), `sloof_type` (un agua/dos aguas), `ceil_tilt` °, `add_nxt_up` checkbox |
| Engargolada | NXT-CLAMP 2.0 / NXT-CLAMP PRO 4.0 | `seam_distance` (16"/18"/20"/22"/24"), `sheet_gauge`, `sloof_type`, `ceil_tilt` ° (sin NXT-UP) |
| Carport | — | Ninguno |

---

## 5. Modelo de dominio

```
Company (tenant)
├── Branding (logo, monogram, loading image, colores) — 1:1
├── BranchOffice 1:N
│   └── User N:N (role: Propietario | Admin | Mayorista)
├── Contact 1:N
│   └── Email[], Telephone[] (arrays con flag primary)
├── Project (bajo Contact + BranchOffice + assigned User) 1:N
│   ├── address/lat/long/altitude/wind_speed/snow_load/tr10/tr50/asce_716
│   ├── status ∈ {in_process, in_review, completed, cancelled, installed}
│   └── Proposal 1:N
│       ├── is_bom_express: bool  ← discriminador Express vs Profesional
│       ├── panel (FK; default de la propuesta)
│       └── Layout 1:1
│           └── Segment[] 1:N
│               ├── type (0=Segmento, 1=Obstáculo, 2=Imagen)
│               ├── custom_inputs JSON
│               ├── panel (FK; override por segmento)
│               ├── solar_characterization 1:1
│               ├── Group[] 1:N          — Express solamente
│               ├── FieldSegmentPoint[] 1:N  — Profesional solamente (vértices)
│               └── PanelModule[] 1:N    — Profesional solamente (paneles colocados)

Global (propiedad de Aluminext):
├── Panel (~1,600) — brand, code, dimensions, max_power, data_sheet URL
└── RoofType (5 keys, 4 en UI)
```

### Segment server model (keys)
```
id, name, type,
solar_characterization { orientation, col_spacing, row_spacing, azimuth, tilt,
                         frame_cols_number, frame_rows_number, ... },
solar_modules, panel_modules, solar_modules_number,
line_segments, field_segment_points,
total_area, height, opacity, rotate, image,
system, groups, quantity, zindex,
custom_inputs, asce_metadata,
segment_color, segment_stroke_color, panel
```

`field_segment_points[].{x_coordinate (lon), y_coordinate (lat), zoom_level}` — vértices para Profesional.

---

## 6. BOM engine — SKUs observados en PDFs

```
NXT-UNIFILAR  NXT-LFOOT    NXT-RXCAP-4   NXT-EFL       NXT-ARL-1020
NXT-ARL-1530  NXT-SFA-1    NXT-RS-1      NXT-CLIP-5    NXT-AR-2000
NXT-AR-4000   NXT-RX-4200  NXT-RX-4800   NXT-TB-M8x25  NXT-AUACAP30
NXT-AUACAP35  NXT-AUA 30/46  NXT-GC
```

BOM renderizado tiene columnas: **Código · Descripción · Cantidad · Cantidad Sugerida 105%** (buffer fijo de 5%).  
Las reglas de mapeo (custom_inputs + panel count → cantidades SKU) **no están documentadas** — viven en SMEs de Aluminext. Mayor riesgo técnico del proyecto.

---

## 7. Riesgos de complejidad

| # | Riesgo | Impacto |
|---|---|---|
| 1 | BOM rule engine — conocimiento tribal, no documentado | Bloquea Fase 4 |
| 2 | Editor Profesional — 6 herramientas de mapa + undo/redo/autosave + obstáculos | Alta complejidad |
| 3 | Pipeline de PDF — branding por tenant, polling de estado, Puppeteer server-side | Confiabilidad |
| 4 | Aislamiento multi-tenant | Difícil de retrofit; hacerlo desde el inicio |
| 5 | Simulador de sombras — suncalc + ray casting + animación | Performance |
| 6 | Formulario condicional de segmento — 8+ estados | Ya implementado en v2 |

---

## 8. Open questions para SMEs de Aluminext

1. **Tejado** (`tile_roof`): ¿está en API pero no en UI? ¿Deprecated, futuro, o admin-only?
2. **Carport sistema**: dropdown vacío en ambos editores. ¿Bug o intencional?
3. **`algorithm` field** en custom_inputs: solo se observó `dynamic`. ¿Hay otros valores?
4. **Wire format** de `sloof_type` ("un_agua"/"dos_aguas"?) y `seam_distance` (16", 406mm, otra cosa?)
5. **`floor_height` vs `building_height`**: ¿cuál consume qué regla del BOM?
6. **`building_heading`**: ¿viene del mapa en Profesional o siempre null?
7. **Buffer 5%** en Cantidad Sugerida: ¿fijo, configurable por empresa, o por tipo de parte?
8. **Campos financieros** en `companies/me/` (branding, dollar_price, is_freemium, etc.): ¿OK excluirlos de v2?
9. **Endpoint `devices/`** (error `'User' has no attribute 'financier'`): ¿fuera de scope v2 completamente?
10. **Anexo PDFs** (UL 467, UL 2703, Manual UNIFILAR): ¿fuente canónica? ¿S3 bucket, admin upload, hardcoded?

---

## 9. Fuera de scope v2 (confirmado)

Kanban dashboard · KPI cards · CSV import · Notificaciones in-app · Share link público · ⌘K search · Vistas de filtro guardadas · Bulk actions · Dark mode · Onboarding checklist · "Duplicar propuesta" button · Live PDF preview en branding settings · `tile_roof` en UI · "Cierre de sesión en todos los dispositivos" · Capa financiera (precios, márgenes, FX, pagos) · Apps móviles nativas · E-signature · BOM export Excel/CSV/DXF
