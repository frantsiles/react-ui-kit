# @frantsiles/core

Tokens de diseño (variables CSS), temas y utilidades de accesibilidad del UI kit [`@frantsiles/components`](https://www.npmjs.com/package/@frantsiles/components).

**Documentación:** [Storybook](https://frantsiles.github.io/react-ui-kit/)

## Estilos

```css
@import "tailwindcss";
@import "@frantsiles/core/styles/tokens.css";
@import "@frantsiles/core/styles/theme.css";
@source "../node_modules/@frantsiles";
```

- `tokens.css`: los valores de cada tema (`light`, `dark`, `high-contrast`) como variables CSS.
- `theme.css`: los expone a Tailwind con el prefijo `ui-` (`bg-ui-surface`, `text-ui-fg`…), sin chocar con el tema de tu app.

## Utilidades

```ts
import { cn, focusRing } from '@frantsiles/core';
```

- `cn()`: combina clases de Tailwind resolviendo conflictos.
- `focusRing`, `fieldFocusRing`: el anillo de foco del kit.

## Licencia

MIT
