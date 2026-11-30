# 0009 · Marcas: identidad visual separada de los temas

- **Estado:** Aceptado
- **Fecha:** 2026-11-30
- **Relacionado:** amplía el [ADR 0001](0001-tailwind-y-tokens-semanticos.md) (tokens semánticos y `data-theme`)

## Contexto

El kit tiene tres **temas** (claro, oscuro y alto contraste) con el contraste verificado. Cada sitio que lo use necesita además su propia **identidad**: una empresa de tecnología, una pizzería y una clínica no deberían verse iguales. Hoy la única forma de lograrlo es sobrescribir variables sueltas sin saber cuáles son seguras, y dos detalles lo impiden del todo:

- Los componentes usan los radios de Tailwind (`rounded-md`), sin token del kit: una identidad no los puede cambiar sin tocar el tema de Tailwind de la app.
- La paleta principal se redeclara en `[data-theme="light"]`, así que una sección con tema claro dentro de una página con otra paleta la reinicia.

Si cada identidad fuera un tema más, se multiplicarían: 3 identidades × 3 temas = 9 combinaciones, cada una con su revisión de contraste y sus capturas.

## Decisión

Dos ejes independientes en el HTML:

```html
<html data-theme="dark" data-brand="tecnologia">
```

- **Tema** (`data-theme`): cómo se usan los colores para que haya contraste. Lo controla el kit y no cambia.
- **Marca** (`data-brand`): la identidad. La escribe cualquiera con CSS.

### Qué define una marca

| Define | Variables |
| --- | --- |
| Paleta principal, escala 50–900 | `--color-primary-50` … `--color-primary-900` (canales RGB, `29 78 216`) |
| Fuentes | `--ui-font-sans`, `--ui-font-heading`, `--ui-font-mono` |
| Radios | `--ui-radius-xs` … `--ui-radius-xl` |

Una marca **no** toca los tokens semánticos (`--ui-color-*`): el kit decide qué tono de la paleta cumple cada rol en cada tema (700 para texto en claro, 300 en oscuro, 600 y 400 para el foco). Así quien crea una marca solo elige colores, y los tres temas salen solos.

En **alto contraste** la marca solo aporta fuentes y radios: los colores de ese tema son fijos, porque existe por accesibilidad.

### Presets

El kit trae marcas listas en `@frantsiles/core/styles/brands/`. Se importan solo si se usan y sirven de ejemplo para escribir una propia. Hoy son `tecnologia`, `restaurante`, `corporativo`, `salud` y `creativo`. La marca por defecto es la de siempre y no necesita atributo.

### Verificación

`checkBrandPalette(paleta)` de `@frantsiles/core` calcula el contraste de cada combinación que usa el kit en claro y oscuro (texto principal sobre superficie, botón sólido, tag suave, foco) y dice cuáles no llegan al mínimo de WCAG. Los presets del kit pasan por esa función en los tests; quien escribe su marca la puede usar en los suyos.

### Cambios que habilita

- Radios del kit como tokens `--ui-radius-*`, con utilidades `rounded-ui-*`. Los componentes dejan de usar `rounded-sm|md|lg`. Mismos valores que antes, sin cambio visual.
- `--ui-font-heading` (por defecto, la misma sans) y `Heading` la usa.
- La paleta principal se declara solo en `:root`: ningún tema la redefine, así que una sección con tema propio conserva la marca.
- El fondo suave del principal en oscuro sale de la paleta (`--color-primary-900`), no de un color fijo.

## Alternativas descartadas

- **Cada identidad como un tema más:** multiplica combinaciones, revisiones y capturas, y obliga a quien crea una marca a pensar en el contraste del oscuro.
- **Que la marca defina los tokens semánticos:** más libertad, pero cualquiera puede romper el contraste sin darse cuenta.
- **Generar la escala desde un solo color (OKLCH):** más cómodo, pero el resultado varía entre tonos y hay que revisarlo igual. Se puede agregar como ayuda más adelante; la escala completa sigue siendo el contrato.
- **Incluir los archivos de las fuentes:** licencias y peso. Cada preset declara la familia con alternativas del sistema y la documentación explica cómo cargarla.

## Consecuencias

- Quien consume el kit importa la marca **después** de `tokens.css` y pone `data-brand` en `<html>` o en una sección.
- Para que la fuente de la marca llegue al texto, la app aplica `font-ui-sans` en `<body>` (el kit no impone estilos globales).
- Las capturas de referencia siguen en los tres temas con la marca por defecto. Cada preset nuevo se prueba con `checkBrandPalette` y se revisa en Storybook con el selector de marca; no suma capturas.
- Se pueden agregar más presets (restaurante, corporativo, salud, creativo) sin cambiar el mecanismo.
