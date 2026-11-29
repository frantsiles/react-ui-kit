# AGENTS.md

Instrucciones para asistentes de IA que trabajan en este repositorio. La guía completa para personas está en [CONTRIBUTING.md](CONTRIBUTING.md); este archivo resume lo imprescindible. Si algo choca, gana CONTRIBUTING.md.

## Qué es

UI kit de React 19 accesible (WCAG 2.2 AA). Monorepo Nx + pnpm. Paquetes: `@frantsiles/core` (tokens, temas, utilidades), `@frantsiles/icons`, `@frantsiles/components`. Documentación en Storybook (`apps/storybook`). Idioma del proyecto: **español** (código en inglés, documentación, commits y textos de UI en español).

## Antes de escribir código

1. Lee [docs/ROADMAP.md](docs/ROADMAP.md). Construye solo lo que corresponde a la fase actual y usa solo componentes de fases anteriores.
2. Revisa los ADR en [docs/adr](docs/adr/README.md). No contradigas una decisión aceptada sin proponer un ADR nuevo.
3. Mira un componente existente parecido y copia su estructura (`packages/components/src/lib/fundamentos/input.tsx` y `field.tsx` son la referencia).

## Comandos

pnpm 9.8.0 (si no está global: `corepack pnpm@9.8.0 <comando>`). Node 24.

```bash
pnpm install --frozen-lockfile
pnpm lint
pnpm test
pnpm typecheck
pnpm build
pnpm build-storybook
pnpm release:check                       # tras pnpm build: empaqueta y prueba los paquetes como se publicarían
pnpm --filter @frantsiles/icons generate   # tras agregar un ícono en scripts/generate-icons.mjs
```

Un proyecto concreto: `pnpm exec nx run <proyecto>:<target>` (p. ej. `@frantsiles/components:test`).

## Reglas que no se rompen

- **Estilos:** solo tokens semánticos con prefijo `ui-` (`bg-ui-surface`, `text-ui-danger`). Nunca colores de la paleta ni hex. Combina con `cn()`, con el `className` del usuario al final.
- **Tokens del resto:** tipografía `text-ui-<rol>` y `font-ui-*`; espaciado de layout `gap-ui-*` / `p-ui-*` (escala `xs`…`2xl`); sombras `shadow-ui-*`; capas `z-(--ui-z-*)`; movimiento `duration-(--ui-duration-*)` y `ease-ui-*`; breakpoints `ui-sm:` (nunca `sm:`) y container queries `@ui-md:`. Nunca `text-sm`, `z-50` ni `duration-200`.
- **Foco:** `focusRing` / `fieldFocusRing` de `@frantsiles/core`. Nunca `outline-none` sin reemplazo ni foco con `box-shadow`.
- **API:** `size` (`sm|md|lg`), `tone`, `variant`, y booleanos con nombre HTML (`disabled`, `required`, `readOnly`, `invalid`). Nunca `isDisabled` en la API pública.
- **`ref`** como prop (React 19), apuntando al elemento interactivo principal. Las props restantes van a ese elemento.
- **Capas:** un componente solo importa de su capa, de capas inferiores y de `internal/`; imports relativos, nunca `@frantsiles/components` dentro del paquete. Lo verifica el lint (ADR 0007).
- **Partes compuestas** como exports con prefijo (`SelectItem`), no `Select.Item`.
- **React Aria:** se envuelve, nunca se reexporta. La API pública es la del kit.
- **Accesibilidad:** elementos nativos primero; patrón ARIA APG citado en la documentación; íconos decorativos por defecto; áreas táctiles ≥ 24 px; color + ícono o texto, nunca color solo; `role="menu"` solo para menús de acciones.
- **Textos internos** desde `useMessages()` (claves en `messages.ts`, en `es` y `en`), nunca strings fijos; siempre sobrescribibles por prop. Propiedades lógicas (`ps-`, `me-`), nunca `left`/`right`.
- **Seguridad:** nunca `dangerouslySetInnerHTML`; nunca loguear ni persistir valores de inputs.
- **Dependencias:** justificar en el PR; no usar versiones publicadas hace menos de 14 días.

## Para dar algo por terminado

Un componente nuevo incluye, en el mismo PR:

- `packages/components/src/lib/<capa>/<nombre>.tsx` y `<nombre>.spec.tsx`, en la carpeta de su fase (`fundamentos`, `acciones`, `layout`, `overlays`, `colecciones`, `navegacion`, `shell`, `datos`, `complementos`) (rol y nombre, teclado, estados, `Field` si aplica, `toHaveNoAxeViolations`).
- Export en `packages/components/src/index.ts` (orden alfabético).
- `apps/storybook/src/stories/<nombre>.stories.tsx` y `<nombre>.mdx` (cuándo usarlo, hacer / evitar, accesibilidad).
- Estado actualizado en `docs/ROADMAP.md`.
- `pnpm lint`, `pnpm test` (incluye cada historia como test, con axe en los tres temas), `pnpm typecheck` y `pnpm build-storybook` en verde.
- Si hay cambios visuales o historias nuevas: etiqueta `actualizar-capturas` en el PR (las capturas de referencia se generan en el CI, nunca en local).

## Git

- Ramas `feat/…`, `fix/…`, `docs/…`, `chore/…` desde `main`. `main` está protegida: todo entra por PR con el CI en verde.
- Commits con Conventional Commits en español (`feat(components): agrega Switch`).
- Versiones y publicación: solo con `pnpm release:prepare` y un GitHub Release (CONTRIBUTING.md, "Publicar una versión"). Nunca edites `version` a mano ni publiques desde tu máquina.
- No hagas commit de `nx.json` si el único cambio es `"analytics": false` (lo agrega la CLI de Nx sola).
