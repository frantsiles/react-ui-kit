// @vitest-environment jsdom
/// <reference types="vite/client" />
import tokensCss from '../styles/tokens.css?raw';
import { applyTheme, getTheme, isTheme, themes, toggleTheme } from './theme.js';

const root = () => document.documentElement;

describe('temas', () => {
  afterEach(() => {
    root().removeAttribute('data-theme');
    root().removeAttribute('style');
  });

  it('claro quita el atributo y los demás lo ponen', () => {
    applyTheme('dark');
    expect(root().getAttribute('data-theme')).toBe('dark');
    applyTheme('light');
    expect(root().hasAttribute('data-theme')).toBe(false);
  });

  it('cambiar de tema no deja variables pegadas en <html>', () => {
    // Antes, alto contraste → oscuro dejaba el fondo blanco del alto contraste
    for (const theme of ['high-contrast', 'dark', 'light'] as const) applyTheme(theme);
    applyTheme('dark');
    expect(root().getAttribute('style') ?? '').toBe('');
    expect(getTheme()).toBe('dark');
  });

  it('getTheme lee el atributo y trata un valor desconocido como claro', () => {
    root().setAttribute('data-theme', 'high-contrast');
    expect(getTheme()).toBe('high-contrast');
    root().setAttribute('data-theme', 'sepia');
    expect(getTheme()).toBe('light');
  });

  it('toggleTheme alterna claro y oscuro, y sale de alto contraste a claro', () => {
    expect(toggleTheme()).toBe('dark');
    expect(toggleTheme()).toBe('light');
    applyTheme('high-contrast');
    expect(toggleTheme()).toBe('light');
  });

  it('isTheme solo acepta los temas del kit', () => {
    expect(themes.every(isTheme)).toBe(true);
    expect(isTheme('sepia')).toBe(false);
    expect(isTheme(undefined)).toBe(false);
  });

  it('cada tema que no es el claro tiene su bloque en tokens.css', () => {
    for (const theme of themes.filter((t) => t !== 'light')) {
      expect(tokensCss).toContain(`[data-theme="${theme}"]`);
    }
  });
});
