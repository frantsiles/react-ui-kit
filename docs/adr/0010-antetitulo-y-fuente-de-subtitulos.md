# 0010 · Antetítulo en PageHeader y fuente de subtítulos por marca

- **Estado:** Propuesto
- **Fecha:** 2026-11-30
- **Relacionado:** amplía el [ADR 0009](0009-marcas.md) (qué define una marca)

## Contexto

El portafolio que usa el kit con la marca `tecnologia` resolvió dos cosas por su cuenta, con CSS y componentes locales:

1. **Número de sección sobre cada título** ("01 ——" encima de "Experiencia"). Es un antetítulo (*eyebrow*): una línea corta, en el color principal, que ubica el título dentro de la página. El kit no tiene dónde ponerlo: `PageHeader` acepta `breadcrumbs`, pero un antetítulo no es una ruta de navegación, y `Heading` renderiza un solo `h1`…`h6`.
2. **Subtítulos en la sans.** La marca `tecnologia` pone `--ui-font-heading` en monoespaciada, y `Heading` la usa en todos los tamaños. En títulos grandes funciona; en títulos de tarjeta (`sm`, `md`) la monoespaciada se lee peor en bloques cortos. El portafolio lo fuerza con `h3, h4 { font-family: var(--ui-font-sans) }`, que depende del nivel y no del tamaño, y que pisa estilos globales que el kit evita imponer.

Ambas cosas cambian la API pública o el contrato de las marcas, así que se proponen aquí antes de implementarlas.

## Decisión propuesta

### 1. `eyebrow` en `PageHeader`

```tsx
<PageHeader
  headingLevel={2}
  eyebrow="Servicios"
  title="Lo que ofrezco"
  description="…"
/>

// Número de sección sin significado propio: decorativo
<PageHeader headingLevel={2} eyebrow={<span aria-hidden="true">02</span>} title="Experiencia" />
```

- Nueva prop `eyebrow?: ReactNode`, que se renderiza encima del título y debajo de `breadcrumbs`, con `text-ui-label font-ui-semibold text-ui-primary` y la fuente de los títulos.
- Es **contenido**, no decoración: va como `<p>` antes del encabezado y se lee en orden ("Servicios", luego "Lo que ofrezco"). Un número de sección sin significado propio ("01") lo marca decorativo quien lo pasa, con `aria-hidden`.
- No se agrega a `Heading`: su contrato es "un solo elemento `h*` con el `ref` y las props", y envolverlo en un contenedor lo rompería.
- `PageHeader` ya admite `headingLevel`, así que sirve también para la cabecera de una sección (`h2`). Si la cabecera de sección necesita otro espaciado, se evalúa un `SectionHeader` aparte en lugar de sumar props.

El texto no lleva `uppercase` forzado ni números generados: el kit no numera secciones por su cuenta, porque no sabe el orden del documento.

### 2. Token `--ui-font-subheading`

- Nueva variable de marca `--ui-font-subheading`, por defecto `var(--ui-font-heading)`: sin cambio visual en la marca por defecto ni en los presets que no la definan.
- Utilidad `font-ui-subheading`.
- `Heading` elige la fuente **por tamaño**, no por nivel: `lg`, `xl` y `display` usan `font-ui-heading`; `sm` y `md`, `font-ui-subheading`. Así un `h2` que se ve como `sm` dentro de una tarjeta se comporta igual que un `h3`.
- El preset `tecnologia` la define como `var(--ui-font-sans)`. Los demás presets se revisan uno por uno.

La tabla "Qué define una marca" del ADR 0009 suma una fila: *Fuentes: `--ui-font-sans`, `--ui-font-heading`, `--ui-font-subheading`, `--ui-font-mono`*.

## Alternativas descartadas

- **`eyebrow` en `Heading`:** obliga a envolver el `h*` en un contenedor y cambia a qué elemento apuntan el `ref` y las props.
- **Antetítulo como `breadcrumbs`:** funciona visualmente, pero anuncia una navegación que no existe.
- **Elegir la fuente por nivel (`h3` en adelante):** el nivel lo decide la estructura del documento, no el aspecto; un `h2` pequeño quedaría en monoespaciada.
- **Que cada app lo resuelva con CSS global:** es lo que hace hoy el portafolio; se repite en cada sitio y choca con la regla de no imponer estilos globales.

## Consecuencias

- Un componente visual nuevo en `PageHeader` y una historia más: requiere capturas nuevas (etiqueta `actualizar-capturas`).
- El cambio de `Heading` es visual solo en marcas que definan `--ui-font-subheading` distinto de `--ui-font-heading`; las capturas de referencia (marca por defecto) no cambian.
- El portafolio puede borrar su regla `h3, h4` y su `NumeroSeccion` local al actualizar el kit.
