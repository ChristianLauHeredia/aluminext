# Índice de documentación — Aluminext Portal v2

## Para trabajar con AI (Claude Code)

**Lee primero:** `../CLAUDE.md` — contexto del proyecto, stack, sprint actual, reglas de código, wire formats, fuera de scope.

---

## Documentos por propósito

### "¿Qué construimos?"
→ **`PRD.md`** — Spec funcional completa: módulos en scope, lógica condicional del formulario, acceptance criteria, out-of-scope explícito, 10 preguntas abiertas para SMEs de Aluminext.

### "¿Cómo está estructurado el código?"
→ **`ARCHITECTURE.md`** — Stack con justificaciones, estructura de carpetas, modelo de estado, flujo de datos, estrategia de migración a API REST, convenciones.

### "¿Qué hago ahora?"
→ **`TASKS.md`** — Sprint actual. Tareas T-010 a T-031 con criterios de aceptación y dependencias.

### "¿Cuál es el plan a mediano plazo?"
→ **`ROADMAP.md`** — 5 fases de desarrollo con tabla de tareas, riesgos y criterios de "listo para producción".

### "¿Qué hace el sistema en producción? ¿Cuál es el shape de la API?"
→ **`PROD_REFERENCE.md`** — Observación directa de portal.aluminext.solar prod-2.0.73. Contiene: arquitectura observada, inventario funcional, jerarquía de propuestas, modal de segmento con lógica condicional completa, custom_inputs JSON real, todos los endpoints confirmados, domain model, riesgos de complejidad, preguntas abiertas.

### "¿Por qué elegimos esta tecnología?"
→ **`ARCHITECTURE.md`** §1 (stack) o **`TECH_DECISIONS.md`** (razonamiento detallado por cada decisión).

### "¿Cómo era la spec original?"
→ **`SPEC_V1.md`** — Spec capturada de la UI en producción antes de que existiera el PRD. Referencia histórica; el PRD es la fuente de verdad actual.

---

## Jerarquía de fuentes de verdad

```
CLAUDE.md           ← contexto inmediato para AI (siempre actualizado)
docs/PRD.md         ← scope y requisitos funcionales (fuente de verdad)
docs/PROD_REFERENCE.md ← shapes de API, payloads reales, domain model
docs/TASKS.md       ← qué construir ahora
docs/ARCHITECTURE.md   ← cómo construirlo
docs/ROADMAP.md     ← cuándo construir qué
```

Cuando hay conflicto entre documentos: PRD > PROD_REFERENCE > SPEC_V1.

---

## Actualizaciones

| Documento | Cuándo actualizar |
|---|---|
| `CLAUDE.md` | Cuando cambia el sprint, se agrega un bloqueador, o se modifica una regla de código |
| `TASKS.md` | Al completar o agregar tareas |
| `ROADMAP.md` | Al completar una fase o cambiar prioridades |
| `PRD.md` | Al acordar cambios de scope con Aluminext |
| `PROD_REFERENCE.md` | Al descubrir nuevos endpoints o comportamientos en producción |
