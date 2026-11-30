/// <reference types="vite/client" />
import tokensCss from '../styles/tokens.css?raw';
import corporativoCss from '../styles/brands/corporativo.css?raw';
import creativoCss from '../styles/brands/creativo.css?raw';
import restauranteCss from '../styles/brands/restaurante.css?raw';
import saludCss from '../styles/brands/salud.css?raw';
import tecnologiaCss from '../styles/brands/tecnologia.css?raw';
import { brands, checkBrandPalette, contrastRatio, readBrandPalette, type BrandPalette } from './brand.js';

const presets: Record<(typeof brands)[number], string> = {
  tecnologia: tecnologiaCss,
  restaurante: restauranteCss,
  corporativo: corporativoCss,
  salud: saludCss,
  creativo: creativoCss,
};

describe('marcas', () => {
  it('contrastRatio da los valores de referencia de WCAG', () => {
    expect(contrastRatio([0, 0, 0], [255, 255, 255])).toBeCloseTo(21, 1);
    expect(contrastRatio([255, 255, 255], [255, 255, 255])).toBe(1);
  });

  it('la paleta por defecto cumple en claro y oscuro', () => {
    const reporte = checkBrandPalette(readBrandPalette(tokensCss));
    expect(reporte.failures).toEqual([]);
  });

  it.each(Object.entries(presets))('el preset %s cumple en claro y oscuro', (_name, css) => {
    expect(checkBrandPalette(readBrandPalette(css)).failures).toEqual([]);
  });

  it.each(Object.entries(presets))('el preset %s solo toca lo que una marca define', (name, css) => {
    expect(css).toContain(`[data-brand="${name}"]`);
    // Una marca no redefine tokens semánticos de color (ADR 0009)
    expect(css).not.toMatch(/--ui-color-/);
    expect(css).not.toMatch(/data-theme/);
  });

  it('detecta una paleta demasiado clara', () => {
    const clara = Object.fromEntries(
      Object.keys(readBrandPalette(tokensCss)).map((step) => [step, '200 220 255']),
    ) as BrandPalette;
    const reporte = checkBrandPalette(clara);
    expect(reporte.ok).toBe(false);
    expect(reporte.failures.some((f) => f.theme === 'light')).toBe(true);
  });

  it('avisa si falta un tono o tiene un formato inválido', () => {
    expect(() => readBrandPalette('--color-primary-50: 1 2 3;')).toThrow(/--color-primary-100/);
    const mala = { ...readBrandPalette(tokensCss), '700': '#1d4ed8' };
    expect(() => checkBrandPalette(mala)).toThrow(/--color-primary-700/);
  });

  it('ningún tema redefine la paleta principal', () => {
    const sinComentarios = tokensCss.replace(/\/\*[\s\S]*?\*\//g, '');
    const bloquesDeTema = sinComentarios.match(/[^{}]*\[data-theme[^{]*\{[^}]*\}/g) ?? [];
    expect(bloquesDeTema.length).toBeGreaterThan(0);
    // Definir (--color-primary-700: …), no usar (var(--color-primary-700))
    for (const bloque of bloquesDeTema) expect(bloque).not.toMatch(/--color-primary-\d+\s*:/);
  });
});
