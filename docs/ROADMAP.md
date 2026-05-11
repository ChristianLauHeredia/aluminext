# ROADMAP — Aluminext Portal v2

**Versión de referencia:** prod-2.0.73  
**Fecha de inicio:** 2026-05-11

---

## Fases de desarrollo

### Fase 1 — Panel Layout MVP ✅ en progreso

Objetivo: editor funcional completo desconectado (localStorage).

| # | Tarea | Estado |
|---|---|---|
| 1.1 | Scaffold Vite + React + MUI + TypeScript | ✅ |
| 1.2 | Tipos de dominio (`Segment`, `Project`, `AppState`) | ✅ |
| 1.3 | ProjectContext + useReducer + localStorage | ✅ |
| 1.4 | Header + MainLayout | ✅ |
| 1.5 | Toolbar (Pan, Dibujar, Rotar ±15°, Reset, Mapa/Satélite, ASCE) | ✅ |
| 1.6 | MapContainer con DrawingManager + Polygon overlays | ✅ |
| 1.7 | AddSegmentModal — lógica condicional completa techo×sistema | ✅ |
| 1.8 | RightPanel tabs Diseño / Simulación | ✅ |
| 1.9 | SegmentCard con editar/eliminar | ✅ |
| 1.10 | Modal editar segmento (datos prellenados, misma lógica condicional) | ⏳ |
| 1.11 | 3 tabs en panel derecho al editar: Techo · Módulo · Grupos | ⏳ |
| 1.12 | Grupos Express tabla (lista de grupos del segmento activo) | ⏳ |
| 1.13 | Simulador de sombras — arco solar con suncalc | ⏳ |
| 1.14 | Undo/Redo Ctrl+Z / Ctrl+Shift+Z | ⏳ |
| 1.15 | Popover info zonas ASCE (colores centro/borde/esquina) | ⏳ |
| 1.16 | Persistencia completa — recarga de página restaura estado | ⏳ |

---

### Fase 2 — Proyectos y Contactos

Objetivo: módulos de gestión de CRM básico.

| # | Tarea |
|---|---|
| 2.1 | Ruta `/projects` — lista con filtros (búsqueda, Estatus, Sucursal) |
| 2.2 | Modal crear/editar proyecto con Google Places autocomplete |
| 2.3 | Detalle de proyecto `/contacts/:contactId/:projectId` |
| 2.4 | Lifecycle de estatus (5 estados, editable inline) |
| 2.5 | Lista de propuestas en detalle de proyecto |
| 2.6 | Ruta `/contacts` — lista con filtros |
| 2.7 | Vista detalle contacto (expediente) |
| 2.8 | Múltiples emails y teléfonos por contacto (arrays con flag `primary`) |

---

### Fase 3 — Catálogo de Paneles y Empresa

Objetivo: configuración de empresa y catálogo de paneles solares.

| # | Tarea |
|---|---|
| 3.1 | Ruta `/panels` — catálogo global con paginación |
| 3.2 | Modal "Agregar panel" con navegación y botón + por fila |
| 3.3 | Drawer de detalle con PDF inline del datasheet |
| 3.4 | Subconjunto de paneles por empresa |
| 3.5 | Ruta `/company` tabs General · Sucursal · Usuario |
| 3.6 | Logo dropzone (jpg/png ≤2 MB) |
| 3.7 | CRUD de sucursales |
| 3.8 | Tabla de usuarios con roles (Propietario/Admin/Mayorista) |

---

### Fase 4 — BOM Engine + PDF

Objetivo: generación automática de lista de materiales y exportación PDF.

| # | Tarea | Notas |
|---|---|---|
| 4.1 | Investigar tabla maestra SKUs Aluminext (open question #10 en PRD) | Bloquea todo lo demás |
| 4.2 | BOM engine: `custom_inputs` + panel count → cantidades SKU | Mayor riesgo técnico |
| 4.3 | BOM preview en panel derecho | |
| 4.4 | Buffer 5 % en cantidades (fijo por ahora, open question #7) | |
| 4.5 | Integración con endpoint PDF (server-side Puppeteer) | |
| 4.6 | Vista `/panel-layout/preview/:proposalId` con polling de estado | |
| 4.7 | Descarga PDF con portada, imagen satelital (Static Maps API), BOM, anexos | |

---

### Fase 5 — API Integration + Auth + Polish

Objetivo: conectar frontend al backend Django/DRF y pulir experiencia.

| # | Tarea |
|---|---|
| 5.1 | axios instance con interceptors JWT (`Authorization: JWT <token>`) |
| 5.2 | Capa de servicios (`src/services/`) reemplazando localStorage |
| 5.3 | Login / Logout (`/auth/`) |
| 5.4 | Mi Perfil: nombre, avatar, cambio de contraseña, idioma, zona horaria |
| 5.5 | Refresh token automático en interceptor |
| 5.6 | Error handling global (toast de errores de API) |
| 5.7 | Google Places autocomplete en formularios de ubicación |
| 5.8 | Carga de altitud MSNM automática vía Elevation API |
| 5.9 | Multi-tenant: scope por `proposalId` en URL |
| 5.10 | Testing: unit + integration + E2E con Playwright (≥80% coverage) |

---

## Dependencias críticas y riesgos

| Riesgo | Impacto | Mitigación |
|---|---|---|
| Tabla maestra SKUs Aluminext no disponible | Bloquea Fase 4 completamente | Escalar con SMEs (open question #10 PRD) |
| BOM engine: lógica de negocio no documentada | Alta complejidad, difícil de testear | Reverse-engineering de prod + validación con Aluminext |
| Google Maps API key con restricciones de dominio | Rompe mapa en staging | Configurar dominios permitidos en GCP Console |
| `carport` sin sistemas disponibles (open question #2) | UX incompleta | Clarificar con Aluminext antes de Fase 2 |

---

## Criterios de "listo para producción"

- [ ] Panel Layout MVP pasa todos los acceptance criteria de PRD §4
- [ ] 0 errores TypeScript en `tsc --noEmit`
- [ ] Coverage ≥ 80% (unit + integration)
- [ ] E2E: flujo crear proyecto → agregar segmento → generar PDF funciona end-to-end
- [ ] No hay `console.log` en el código fuente
- [ ] Sin secretos hardcodeados (API keys en `.env.local` únicamente)
- [ ] Responsive: funcional en 1280px mínimo (desktop-first, no mobile)
