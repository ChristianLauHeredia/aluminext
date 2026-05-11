# Aluminext Portal v2

Portal B2B SaaS para instaladores de paneles solares. Permite diseñar instalaciones en mapa satelital, configurar segmentos de techo, generar BOM de materiales Aluminext y exportar propuestas en PDF.

## Requisitos

- Node.js ≥ 20
- Google Maps API Key (con libraries: `drawing`, `geometry`)

## Setup

```bash
cp .env.example .env.local
# Editar .env.local con VITE_GOOGLE_MAPS_API_KEY
npm install
npm run dev
```

## Comandos

| Comando | Descripción |
|---|---|
| `npm run dev` | Servidor de desarrollo (HMR) |
| `npm run build` | Build de producción |
| `npm run preview` | Preview del build |
| `npx tsc --noEmit` | Verificación de tipos sin compilar |

## Stack

React 18 · TypeScript · Vite · MUI v9 · react-hook-form · @react-google-maps/api · react-router-dom v6

Estado: Context + useReducer · Persistencia: localStorage (temporal, migración a REST en Fase 5)

## Documentación

| Archivo | Propósito |
|---|---|
| `CLAUDE.md` | **Punto de entrada para AI** — contexto del proyecto, sprint actual, reglas |
| `docs/INDEX.md` | Índice de todos los documentos |
| `docs/PRD.md` | Especificación funcional completa |
| `docs/ARCHITECTURE.md` | Stack, estructura de carpetas, modelo de estado |
| `docs/ROADMAP.md` | 5 fases de desarrollo con estados |
| `docs/TASKS.md` | Sprint actual — tareas con criterios de aceptación |
| `docs/PROD_REFERENCE.md` | Observación directa de prod-2.0.73: endpoints, payloads, domain model |
| `docs/TECH_DECISIONS.md` | Razonamiento detrás de cada decisión técnica |

## Estado actual

Fase 1 Panel Layout MVP — ~60% completado. Próxima tarea: **T-010** (Modal editar segmento).

Ver `docs/TASKS.md` para el sprint actual y `docs/ROADMAP.md` para el plan completo.
