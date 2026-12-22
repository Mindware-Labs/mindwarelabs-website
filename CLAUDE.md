@AGENTS.md

## Trabajo en este repositorio

- Las reglas de `.claude/rules/` se cargan al abrir los archivos a los que afectan. El detalle técnico de cada zona va ahí. Los procedimientos van en skills, como `add-project`.
- Para diseñar o revisar interfaz, usar la skill `impeccable`. Tiene `PRODUCT.md`, `DESIGN.md` y `.impeccable/design.json` como contexto.
- Para ver la página, Playwright está configurado en `.mcp.json`. Medir el desplazamiento sobre la compilación de producción: en desarrollo los tiempos no son representativos.
- Las skills de React Three Fiber no aplican: la escena usa Three.js directamente.
- Responder en español y breve: primero el resultado, luego lo que el equipo deba decidir.
- Delegar en subagentes las búsquedas amplias o una revisión independiente. Lo demás, directamente.
- Commits en inglés con Conventional Commits, por partes con sentido propio. Subir solo cuando se pida. Richard trabaja en `redesign`; el resto va en su propia rama.
