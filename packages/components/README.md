# @frantsiles/components

Componentes de React 19 accesibles (WCAG 2.2 AA), construidos sobre [React Aria](https://react-spectrum.adobe.com/react-aria/) y estilados con Tailwind CSS v4 y tokens semánticos.

**Documentación y ejemplos:** [Storybook](https://frantsiles.github.io/react-ui-kit/)

> Versión `0.x`: la API todavía puede cambiar entre versiones menores.

## Instalación

```bash
npm install @frantsiles/components @frantsiles/core @frantsiles/icons
```

Necesita `react` y `react-dom` 19 y Tailwind CSS v4 en la app.

## Estilos

En la hoja principal de Tailwind de tu app:

```css
@import "tailwindcss";
@import "@frantsiles/core/styles/tokens.css";
@import "@frantsiles/core/styles/theme.css";

/* para que Tailwind genere las clases que usan los componentes */
@source "../node_modules/@frantsiles";
```

El tema se elige con `data-theme` (`light`, `dark`, `high-contrast`) en `<html>`.

## Uso

```tsx
import { Button, Field, Input, LocaleProvider } from '@frantsiles/components';

export function App() {
  return (
    <LocaleProvider locale="es">
      <Field label="Correo">
        <Input type="email" />
      </Field>
      <Button>Guardar</Button>
    </LocaleProvider>
  );
}
```

`LocaleProvider` define el idioma de los textos internos y de los formatos (fechas, números) y la dirección (RTL).

## Licencia

MIT
