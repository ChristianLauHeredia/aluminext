# TASKS — Sprint actual (Fase 1 Panel Layout MVP)

Última actualización: 2026-05-11

---

## En progreso

### T-010 — Modal editar segmento
**Descripción:** Al hacer clic en "Editar" en un `SegmentCard`, abrir un modal con los datos del segmento prellenados. Misma lógica condicional que `AddSegmentModal`.  
**Criterio:** Datos guardados correctamente; campos condicionales muestran valores previos.  
**Archivos involucrados:** `SegmentCard.tsx`, `AddSegmentModal.tsx` (reusar o crear `EditSegmentModal.tsx`)  
**Bloquea:** T-011

---

## Pendientes (Fase 1)

### T-011 — 3 tabs de detalle de segmento en panel derecho
**Descripción:** Al seleccionar "Editar" en SegmentCard, el panel derecho muestra 3 tabs:
- **Techo:** nombre + campos condicionales (igual que AddSegmentModal)
- **Módulo:** override de panel por segmento (Marca, Panel, dimensiones, Potencia W, Orientación)
- **Grupos:** campo Inclinación ° global para todos los grupos del segmento  

**Archivos involucrados:** `RightPanel.tsx`, `DesignPanel.tsx`, nuevos sub-componentes por tab  
**Depende de:** T-010

---

### T-012 — Grupos Express (tabla en panel izquierdo)
**Descripción:** Cuando un segmento está en modo edición, mostrar tabla "Lista de grupos" en la columna izquierda.  
**Columnas:** Techo · Sistema · Orientación · Fila · Columna · Repeticiones · Panel  
**Acciones:** Botón "+" para agregar fila; editar inline; eliminar fila  
**Tipos nuevos necesarios:** `SegmentGroup` interface en `types/index.ts`  
**Depende de:** T-011

---

### T-013 — Simulador de sombras
**Descripción:** Tab "Simulación" en panel derecho funcional:
- Inputs: fecha (DatePicker), zona horaria (select), slider de hora 0–24 h
- Botón ▶ Ejecutar simulación
- Animación del arco solar sobre el mapa; sombras proyectadas sobre los polígonos de segmentos  

**Librería:** `suncalc` (calcular posición solar por lat/lng/fecha/hora)  
**Archivos involucrados:** `SimulationPanel.tsx`, `MapContainer.tsx` (capa de sombras)

---

### T-014 — Undo / Redo
**Descripción:** Ctrl+Z / Ctrl+Shift+Z para deshacer/rehacer acciones sobre segmentos y grupos.  
**Implementación sugerida:** Historial en el estado (array de snapshots de `project.segments`) con índice de cursor. Máximo 50 entradas para no saturar memoria.  
**Archivos involucrados:** `ProjectReducer.ts` (nuevas acciones `UNDO`, `REDO`; estado extra `history`, `historyIndex`), keyboard listener en `MainLayout.tsx`

---

### T-015 — Popover info zonas ASCE
**Descripción:** Al hacer clic en botón "Info ASCE" del Toolbar, mostrar popover con mapa de colores de zona de viento:
- Centro del techo (zona inferior)
- Bordes
- Esquinas (zona más alta)  

**Implementación:** `Popover` MUI + SVG o imagen del diagrama. Contenido estático basado en ASCE 7.

---

### T-016 — Persistencia completa al recargar
**Descripción:** Al recargar la página, todo el estado del proyecto (segmentos, posición del mapa, zoom, segmento activo, tab activo) debe restaurarse desde localStorage.  
**Verificar:** `LOAD_PROJECT` action se dispara en mount del Provider; `mapCenter`/`mapZoom` guardados en cada `SET_MAP_VIEW`.  
**Archivos involucrados:** `ProjectContext.tsx`, `ProjectReducer.ts`

---

## Backlog (Fase 2+)

### T-020 — Google Places autocomplete en formulario de proyecto
**Descripción:** Campo de ubicación con autocompletado de Google Places. Al seleccionar, auto-fill lat/lng y dispara Elevation API para obtener MSNM.  
**Requiere:** library `places` en `useLoadScript` + componente `Autocomplete` de `@react-google-maps/api`

---

### T-021 — Lista de proyectos `/projects`
**Descripción:** Tabla con filtros (búsqueda, Estatus, Sucursal). Columnas: Nombre · Asignado a · Contacto · Estatus · Propuestas · País · Estado · Creado.  
**Lifecycle de estatus:** `in_process` / `in_review` / `completed` / `cancelled` / `installed` — editables inline con Select.

---

### T-022 — Lista de contactos `/contacts`
**Descripción:** Tabla con filtros. Múltiples emails/teléfonos por contacto con flag `primary`.

---

### T-030 — Capa de servicios REST
**Descripción:** `src/services/api.ts` con axios + interceptor JWT. Servicios por módulo: `segments.ts`, `projects.ts`, `proposals.ts`.  
**Depende de:** credenciales de API del backend Aluminext

---

### T-031 — Investigar tabla maestra SKUs (blocker BOM)
**Descripción:** Conseguir con SMEs de Aluminext la tabla de SKUs con descripciones. Ver open question #10 en PRD.  
**Acción:** Escalar a Aluminext antes de iniciar Fase 4.

---

## Definición de "done" para cada tarea

- [ ] TypeScript sin errores (`tsc --noEmit`)
- [ ] Comportamiento visual revisado en el browser (no solo compilación)
- [ ] Tests unitarios para lógica de negocio (reducer actions, field visibility logic)
- [ ] Sin `console.log` ni código comentado
- [ ] Committed con mensaje convencional (`feat:`, `fix:`, etc.)
