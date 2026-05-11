# PRD — Aluminext Portal v2

**Producto:** Portal B2B SaaS para instaladores de paneles solares  
**Fabricante:** Aluminext (fabricante mexicano de racking solar)  
**Usuarios objetivo:** Empresas integradoras (clientes downstream de Aluminext)  
**Versión de referencia:** prod-2.0.73 (analizada en vivo el 2026-04-24)

---

## 1. Visión del producto

Un integrador solar entra al portal y puede:

1. Gestionar **Contactos** (clientes finales) y **Proyectos** (instalaciones en un sitio).
2. Por cada proyecto crear una o más **Propuestas** que calculan la distribución de paneles y generan automáticamente una **Lista de Materiales (BOM)** de partes de racking Aluminext.
3. Exportar la propuesta como **PDF** con marca del integrador: portada, imagen satelital con layout de paneles, tabla BOM con 5 % de buffer, anexos de normas (UL), y ficha técnica del panel.
4. Opcionalmente ejecutar un **simulador de sombras** sobre el layout.

El portal es **multi-tenant**: una empresa por integrador; cada empresa tiene múltiples Sucursales y Usuarios.

---

## 2. Módulos en scope — v2

### 2.1 Panel Layout — Editor Profesional (`/panel-layout/:proposalId`)
El corazón del producto. Vista de mapa satelital + panel derecho.

**Toolbar:**
- Pan / Selección
- Añadir segmento (abre modal condicional)
- Añadir obstáculo
- Agregar imagen overlay
- Activar/Desactivar módulos (zonas ASCE)
- Alternar capa mapa/satélite
- Info zonas ASCE (popover)
- Rotación ±15° y reset del segmento activo

**Panel derecho — tab Diseño:**
- Info del panel seleccionado (nombre, dimensiones, módulos asignados, kW)
- MSNM y velocidad de viento del proyecto
- Botón Agregar + filtro
- Lista de `SegmentCard` (nombre, tipo techo, sistema, módulos, kW, editar, eliminar)

**Panel derecho — tab Simulación:**
- Fecha, Zona horaria, Slider de hora 0–24 h
- Botón ▶ Ejecutar simulación
- Animación de arco solar + sombras sobre paneles

**Modal "Añadir segmento" — lógica condicional:**

| Techo | Sistema | Campos extra |
|---|---|---|
| Losa de Concreto | NXT-UNIFILAR | Soporte frontal (NXT-EFL / NXT-SFA-1) |
| Losa de Concreto | NXT-MULTI FILA / NXT-HORIZONTAL | Checkbox "Altura inicial"; si activo → Largo (210–1000 mm, step 50) |
| Lámina Trapezoidal | NXT-MINI / NXT-NANO | Calibre lámina (22/24/26), Tipo inclinación (un agua/dos aguas), Inclinación °, Checkbox NXT-UP |
| Lámina Engargolada | NXT-CLAMP 2.0 / NXT-CLAMP PRO 4.0 | Distancia engargolado (16"/18"/20"/22"/24"), Calibre, Tipo inclinación, Inclinación ° |
| Carport | — | (sin campos extra) |

Siempre visibles: Tipo de techo, Tipo de sistema (filtrado por techo), Categoría de terreno (B/C/D), Altura del edificio.  
Siempre al fondo: Selector cantidad módulos (U/KW/Fill), Herramienta de dibujo (polígono/rectángulo).

**Editor de detalle de segmento (3 tabs en panel derecho al seleccionar Editar):**
- **Techo:** nombre + campos condicionales (misma lógica que AddSegmentModal)
- **Módulo:** override de panel por segmento (Marca, Panel, dimensiones, Potencia W, Orientación)
- **Grupos:** campo Inclinación ° global para todos los grupos del segmento

**Grupos Express (tabla en panel izquierdo "Lista de grupos"):**
- Columnas: Techo · Sistema · Orientación · Fila · Columna · Repeticiones · Panel
- Se activa al hacer Editar en un SegmentCard
- Botón "+" para agregar fila de grupo

**Placement de paneles (modo Profesional):**
- Herramienta "Colocar panel" en toolbar
- Paneles como overlays sobre el polígono del segmento
- Conteo automático de módulos según placement
- Respeto de área libre alrededor de obstáculos

**Undo/Redo:**
- Ctrl+Z / Ctrl+Shift+Z
- Historial de acciones sobre segmentos y grupos

### 2.2 Proyectos (`/projects`)

**Lista:**
- Filtros: búsqueda, Estatus, Sucursal
- Columnas: Nombre · Asignado a · Contacto · Estatus · Propuestas · País · Estado · Creado

**Estatus lifecycle (5 estados, editables inline):**
- `in_process` (azul), `in_review` (amarillo), `completed` (morado), `cancelled` (rojo), `installed` (verde)

**Modal crear/editar proyecto:**
- Nombre, Sucursal, Contacto (con "Nuevo contacto" inline), Asignado a
- Ubicación (Google Places autocomplete) + Lat/Lng + auto-detect + picker Mapa/Satélite
- Altitud (MSNM), Velocidad de viento, Carga de nieve

**Detalle de proyecto (`/contacts/:contactId/:projectId`):**
- Columna izquierda: card de contacto (editable)
- Columna derecha: breadcrumb, estatus, datos del proyecto, ubicación, Cargas y viento, lista de Propuestas

### 2.3 Contactos (`/contacts`)

- Lista con filtros: búsqueda, Asignado a, Sucursal, Activo
- Columnas: Nombre · Teléfono · Correo · Usuario · Proyectos · Sucursal · Antigüedad
- Múltiples emails y teléfonos por contacto (arrays con flag `primary`)
- Vista detalle = Expediente de contacto (compartido con detalle de proyecto)

### 2.4 Panel Catalog (`/panels`)

- Catálogo global Aluminext: ~1,600 paneles con ficha técnica PDF (S3)
- Subconjunto por empresa (paneles importados)
- Modal "Agregar panel" que navega catálogo global con botón + por fila
- Drawer de detalle con PDF inline del datasheet

### 2.5 Empresa (`/company`)

**Tabs: General · Sucursal · Usuario**

- **General:** nombre comercial, actividad, web, email, razón social, RFC, teléfono, WhatsApp. Logo dropzone (jpg/png ≤2 MB). Dirección con Places autocomplete.
- **Sucursal:** tabla CRUD. Cada sucursal tiene su propia dirección y branding.
- **Usuario:** tabla: Nombre · Rol · Teléfono · Sucursal. Roles: Propietario, Admin, Mayorista.

### 2.6 Auth

- Login / Logout
- JWT access+refresh. Header: `Authorization: JWT <token>`. Exp ~60 días.
- Mi Perfil: nombre, apellido, fecha de nacimiento, correo, avatar. Cambio de contraseña. Idioma (es-MX / en-US), Zona horaria.

### 2.7 PDF Preview (`/panel-layout/preview/:proposalId`)

- Vista previa PDF a pantalla completa (lado izquierdo)
- Panel derecho: Descarga (PDF), info Propuesta, BOM, Anexos PDFs (UL 467, UL 2703, Manual UNIFILAR), Ficha técnica
- Chip de estado: Generada / Generando / Error (UI hace polling)
- PDF generado server-side (probablemente Puppeteer) con: portada, imagen satelital (Static Maps API), tabla BOM con 5 % buffer, anexos, datasheet

---

## 3. Fuera de scope — v2

Los siguientes ítems existen en v1 o fueron solicitados pero están **explícitamente excluidos**:

- Dashboard Kanban con drag-and-drop
- KPIs / feed de actividad
- Importación CSV de contactos
- Centro de notificaciones (campana)
- Share-link de propuesta (solo lectura, pública)
- Búsqueda global ⌘K
- Filtros guardados / acciones masivas en tablas
- Dark mode
- Onboarding checklist
- "Duplicar propuesta"
- Live preview de PDF en settings de branding
- Tipo de techo "Tejado" (en API pero no expuesto en UI)
- Cierre de sesión en todos los dispositivos
- Notificaciones en Mi Perfil
- Drawer "Ver detalles" en BOM card
- Capa financiera (precios, costos, márgenes, FX, pagos, financiamiento, facturación)
- Apps móviles nativas
- Firma electrónica en propuestas
- BOM export a Excel/CSV/DXF (solo PDF)

---

## 4. Criterios de aceptación — módulo Panel Layout (MVP)

- [ ] Se puede agregar un segmento con cualquier combinación (techo × sistema) y los campos condicionales correctos aparecen y se guardan
- [ ] El segmento dibujado como polígono o rectángulo aparece como overlay en el mapa con color diferenciado cuando está activo
- [ ] Se puede editar un segmento existente (edit modal con datos prellenados)
- [ ] Se puede eliminar un segmento (con confirmación)
- [ ] Los tabs Techo/Módulo/Grupos del detalle de segmento funcionan correctamente
- [ ] La tabla de Grupos Express permite agregar/editar/eliminar filas
- [ ] El simulador de sombras anima el arco solar al ejecutar
- [ ] Las herramientas de rotación (±15°, reset) afectan el segmento activo
- [ ] La info de zonas ASCE en el popover es correcta (colores centro/borde/esquina)
- [ ] Al recargar la página el estado del proyecto persiste (localStorage)

---

## 5. Open questions — validar con SMEs de Aluminext

1. **Tejado roof type:** En la API (`core/roof-types/`) pero nunca aparece en la UI de ningún editor. ¿Deprecado, futuro, o admin-only?
2. **Carport sistema:** El dropdown está vacío en ambos editores. ¿Bug o es intencional? ¿Usa un sistema default al renderizar el BOM?
3. **`algorithm` en `custom_inputs`:** Solo se observó `dynamic`. ¿Hay otros valores (static, manual)? ¿El usuario elige o se deriva?
4. **Wire format de `sloof_type`:** ¿`"un_agua"` / `"dos_aguas"`? ¿Y `seam_distance`: `"16"`, `"16in"`, `"406mm"`?
5. **`floor_height` vs `building_height`:** Ambos aparecen en `custom_inputs`. ¿Cuál consume cuál regla del BOM engine?
6. **`building_heading`:** ¿Se captura vía orientación en el mapa (Profesional) o siempre es null?
7. **Cantidad Sugerida 105 %:** ¿El 5 % de buffer es fijo, configurable por empresa, o por tipo de parte?
8. **Anexo PDFs:** ¿Los UL PDFs se sirven desde S3? ¿Hay un admin UI de upload que no vimos?
9. **`devices/` endpoint:** Relacionado con financiamiento que está out of scope; confirmar que es 100 % ignorable.
10. **Catálogo de partes NXT:** Necesitamos la tabla maestra de SKUs con descripciones para implementar el BOM engine.
