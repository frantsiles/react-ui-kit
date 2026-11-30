/**
 * Temas del kit. Los colores de cada tema viven solo en `styles/tokens.css`
 * (`[data-theme="…"]`); aquí solo se elige cuál está activo.
 */
export const themes = ['light', 'dark', 'high-contrast'] as const;

export type Theme = (typeof themes)[number];

export const isTheme = (value: unknown): value is Theme =>
  themes.some((theme) => theme === value);

/**
 * Activa un tema en `<html>`. Claro es el tema por defecto, así que se aplica
 * quitando el atributo.
 *
 * Solo cambia `data-theme`: los colores salen de `tokens.css`. Escribir
 * variables en `style` de `<html>` le ganaría al tema siguiente y a los temas
 * por sección (`<aside data-theme="dark">`).
 */
export const applyTheme = (theme: Theme): void => {
  const root = document.documentElement;
  if (theme === 'light') root.removeAttribute('data-theme');
  else root.setAttribute('data-theme', theme);
};

/** Tema activo en `<html>`. Un valor desconocido cuenta como claro. */
export const getTheme = (): Theme => {
  const value = document.documentElement.getAttribute('data-theme');
  return isTheme(value) ? value : 'light';
};

/** Alterna claro ↔ oscuro. Desde alto contraste pasa a claro. */
export const toggleTheme = (): Theme => {
  const next: Theme = getTheme() === 'light' ? 'dark' : 'light';
  applyTheme(next);
  return next;
};
