# 0008 · Publicación en npm con versión única y desde el CI

- **Estado:** Aceptado
- **Fecha:** 2026-11-29
- **Relacionado:** [0007](0007-capas.md) (paquetes por capa), sección "Publicar una versión" de [CONTRIBUTING.md](../../CONTRIBUTING.md#publicar-una-versión)

## Contexto

El kit ya cubre todas las fases de la hoja de ruta y hay que poder usarlo desde otras apps. Eso implica decidir dónde se publica, cómo se numeran las versiones y quién (o qué) publica. Lo que más importa:

1. Que instalarlo sea fácil, sin configurar registros ni tokens.
2. Que lo publicado sea exactamente lo que se revisó, y que se pueda comprobar de dónde salió.
3. Que no haya combinaciones raras de versiones entre `core`, `icons` y `components`.

## Decisión

### Registro: npm público, scope `@frantsiles`

Se publican `@frantsiles/core`, `@frantsiles/icons` y `@frantsiles/components`. `@frantsiles/tokens` queda `private` (sin uso, ver ADR 0007). Las apps (Storybook, playground, e2e) no se publican.

### Una sola versión para los tres paquetes

`nx release` con `projectsRelationship: "fixed"`: los tres suben juntos, aunque uno no haya cambiado. `components` depende de la versión exacta de `core` e `icons` (`workspace:*` se convierte en la versión al empaquetar). Para quien lo usa, "kit 0.3.0" es una sola cosa.

### SemVer desde los commits, empezando en 0.x

- La versión sale de los Conventional Commits (`feat` → minor, `fix` → patch, `!` o `BREAKING CHANGE` → major). Mientras la versión sea 0.x, un cambio que rompe sube la minor (`adjustSemverBumpsForZeroMajorVersion`).
- Se empieza en `0.1.0-beta.0`. Las betas van al dist-tag `next`; las estables, a `latest`. La 1.0.0 llega cuando la API esté estable y revisada con lector de pantalla.
- El `CHANGELOG.md` de la raíz se genera de los mismos commits.

### Dos pasos: preparar en un PR, publicar desde un Release

1. **Preparar** (`pnpm release:prepare`): sube las versiones y escribe el CHANGELOG en un commit, en una rama `release/…`. Entra a `main` por PR como cualquier cambio, con el CI en verde.
2. **Publicar:** se crea un GitHub Release con tag `vX.Y.Z` sobre ese commit. El workflow `publicar.yml` compila desde el tag, revisa los paquetes y los publica tras aprobar el entorno `npm`.

Nadie publica desde su máquina.

### Revisar los paquetes, no solo el código

`tools/release/check-packages.mjs` empaqueta como npm, corre `publint` y `arethetypeswrong`, e instala los `.tgz` en una app Vite + Tailwind aparte (`tools/smoke-app`) que tipa y compila. Corre en cada PR (CI) y antes de publicar. El workflow publica exactamente los `.tgz` que revisó.

### Sin tokens: trusted publishing (OIDC) y procedencia

El job de publicación se identifica con npm por OIDC (`id-token: write`) y cada versión lleva [procedencia](https://docs.npmjs.com/generating-provenance-statements) firmada que la liga al commit y al workflow. npm solo deja configurar trusted publishing en paquetes que ya existen, así que la primera versión se publica con un token granular de vida corta (`NPM_TOKEN`), que se borra después.

## Alternativas descartadas

- **GitHub Packages:** exige un token con `read:packages` y un `.npmrc` incluso para instalar paquetes públicos. Es una barrera para cualquiera que quiera probar el kit.
- **Versiones independientes por paquete:** más exactas, pero obligan a quien lo usa a saber qué versión de `core` va con cuál de `components`, para ganar poco: casi todo cambio toca `components`.
- **Changesets:** buena opción, pero agrega un archivo por PR y otra herramienta. Nx ya trae `nx release` y los commits ya siguen Conventional Commits.
- **Publicar en cada merge a `main` (semantic-release):** quita el control de cuándo sale una versión y mezcla "integrar" con "publicar".
- **Publicar desde la máquina local:** sin procedencia, depende del entorno de cada quien y expone tokens de larga vida.

## Consecuencias

- Los mensajes de commit importan: deciden la versión y el CHANGELOG.
- Una regresión de empaquetado (exports, tipos, CSS que Tailwind no encuentra) rompe el CI del PR, no la app de alguien.
- Publicar pide dos acciones humanas: mergear el PR de versión y aprobar el entorno `npm`.
- Una versión publicada no se puede reemplazar. Si sale mal, se publica otra y se marca la mala con `npm deprecate`.
