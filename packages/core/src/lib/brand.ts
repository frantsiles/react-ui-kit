/**
 * Marcas (ADR 0009): la identidad visual de un sitio, separada de los temas.
 * Una marca define la paleta principal, las fuentes y los radios con
 * `[data-brand="…"]`; el kit decide qué tono usar en cada tema.
 */

/** Presets incluidos en `@frantsiles/core/styles/brands/<nombre>.css`. */
export const brands = ['tecnologia', 'restaurante', 'corporativo', 'salud', 'creativo'] as const;
export type Brand = (typeof brands)[number];

export const paletteSteps = ['50', '100', '200', '300', '400', '500', '600', '700', '800', '900'] as const;
export type PaletteStep = (typeof paletteSteps)[number];

/** Escala de la paleta principal en canales RGB: `{ '700': '29 78 216', … }`. */
export type BrandPalette = Record<PaletteStep, string>;

type Rgb = readonly [number, number, number];

export interface ContrastCheck {
  theme: 'light' | 'dark';
  /** Qué combinación del kit se mide. */
  pair: string;
  ratio: number;
  min: number;
  ok: boolean;
}

export interface BrandReport {
  ok: boolean;
  checks: ContrastCheck[];
  /** Solo las que no llegan al mínimo. */
  failures: ContrastCheck[];
}

/** Superficies del kit que no dependen de la marca (ver tokens.css). */
const surfaces = {
  light: { surface: [255, 255, 255], muted: [245, 245, 245] },
  dark: { surface: [23, 23, 23], muted: [38, 38, 38], raised: [31, 31, 31] },
} satisfies Record<string, Record<string, Rgb>>;

const TEXT = 4.5; // WCAG 1.4.3
const UI = 3; // WCAG 1.4.11: foco y bordes

function parseChannels(value: string, step: string): Rgb {
  const parts = value.trim().split(/[\s,]+/).map(Number);
  if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n) || n < 0 || n > 255)) {
    throw new Error(`--color-primary-${step} no es "R G B" (0–255): "${value}"`);
  }
  return [parts[0], parts[1], parts[2]] as Rgb;
}

function luminance([r, g, b]: Rgb): number {
  const lin = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

/** Contraste WCAG entre dos colores RGB (1 a 21). */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (hi + 0.05) / (lo + 0.05);
}

/** Color con transparencia sobre un fondo opaco. */
function over(color: Rgb, alpha: number, background: Rgb): Rgb {
  return color.map((c, i) => Math.round(c * alpha + (background[i] ?? 0) * (1 - alpha))) as unknown as Rgb;
}

/**
 * Mide las combinaciones que usa el kit con la paleta principal, en claro y
 * oscuro, y dice cuáles no llegan al mínimo de WCAG. En alto contraste la
 * marca no aporta colores, así que no se mide.
 *
 * ```ts
 * const reporte = checkBrandPalette(miPaleta);
 * if (!reporte.ok) console.table(reporte.failures);
 * ```
 */
export function checkBrandPalette(palette: BrandPalette): BrandReport {
  const p = Object.fromEntries(
    paletteSteps.map((step) => [step, parseChannels(palette[step], step)]),
  ) as Record<PaletteStep, Rgb>;
  const { light, dark } = surfaces;

  const checks: ContrastCheck[] = [];
  const add = (theme: ContrastCheck['theme'], pair: string, a: Rgb, b: Rgb, min: number) => {
    const ratio = Math.round(contrastRatio(a, b) * 100) / 100;
    checks.push({ theme, pair, ratio, min, ok: ratio >= min });
  };

  // Claro: --ui-color-primary = 700, foco = 600, suave = 50
  add('light', 'texto principal (700) sobre superficie, y botón sólido', p['700'], light.surface, TEXT);
  add('light', 'texto principal (700) sobre superficie atenuada', p['700'], light.muted, TEXT);
  add('light', 'texto principal (700) sobre fondo suave (50): Tag, Badge', p['700'], p['50'], TEXT);
  add('light', 'anillo de foco (600) sobre superficie', p['600'], light.surface, UI);

  // Oscuro: --ui-color-primary = 300, foco = 400, suave = 900 al 35 %
  add('dark', 'texto principal (300) sobre superficie, y botón sólido', p['300'], dark.surface, TEXT);
  add('dark', 'texto principal (300) sobre superficie atenuada', p['300'], dark.muted, TEXT);
  add('dark', 'texto principal (300) sobre tarjeta elevada', p['300'], dark.raised, TEXT);
  add('dark', 'texto principal (300) sobre fondo suave (900 al 35 %)', p['300'], over(p['900'], 0.35, dark.surface), TEXT);
  add('dark', 'anillo de foco (400) sobre superficie', p['400'], dark.surface, UI);

  const failures = checks.filter((check) => !check.ok);
  return { ok: failures.length === 0, checks, failures };
}

/**
 * Lee la paleta principal (`--color-primary-50` … `900`) de un CSS de marca.
 * Útil en tests: `readBrandPalette(css)` y luego `checkBrandPalette`.
 */
export function readBrandPalette(css: string): BrandPalette {
  const palette = {} as BrandPalette;
  for (const step of paletteSteps) {
    const match = css.match(new RegExp(`--color-primary-${step}:\\s*([^;]+);`));
    if (!match?.[1]) throw new Error(`Falta --color-primary-${step} en la marca`);
    palette[step] = match[1].trim();
  }
  return palette;
}
