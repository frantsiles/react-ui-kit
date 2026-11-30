import { afterEach, expect, inject } from 'vitest';
import { page } from 'vitest/browser';

/*
 * Solo para los tests de historias (ver vite.config.ts): un proyecto de Vitest
 * por tema.
 */
const theme = inject('theme');

// El decorador de preview.tsx aplica este tema y envuelve la historia en
// [data-story-root] para poder capturarla.
globalThis.__UI_TEST_THEME__ = theme;

/*
 * Animaciones (Spinner, Skeleton) en pausa en su primer cuadro y transiciones
 * instantáneas (la entrada de un Popover): así la captura es estable y siempre
 * igual, sin cuadros a medio fundido.
 */
const pauseAnimations = document.createElement('style');
pauseAnimations.textContent =
  '*, *::before, *::after { animation-play-state: paused !important; animation-delay: 0s !important; transition-duration: 0s !important; transition-delay: 0s !important; }';
document.head.append(pauseAnimations);

interface StoryContext {
  story?: {
    parameters?: { visual?: { disable?: boolean }; reflow?: boolean };
  };
}

/*
 * Reflow (WCAG 1.4.10): con `parameters: { reflow: true }` la historia se mide
 * también a 320 px de ancho y falla si la página se desplaza en horizontal.
 * axe no lo detecta. Tamaño por defecto del navegador de Vitest: 414 × 896.
 */
afterEach(async (context) => {
  if (context.task.result?.state === 'fail') return;
  const { story } = context as typeof context & StoryContext;
  if (!story?.parameters?.reflow) return;
  await page.viewport(320, 800);
  try {
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const { scrollWidth, clientWidth } = document.documentElement;
    expect(
      scrollWidth - clientWidth,
      `A 320 px la página se desplaza ${scrollWidth - clientWidth} px en horizontal`,
    ).toBeLessThanOrEqual(0);
  } finally {
    await page.viewport(414, 896);
  }
});

/*
 * Regresión visual: después de render, play y axe, compara una captura de la
 * historia con la de referencia en __screenshots__. Las capturas dependen de
 * las fuentes y del renderizado del sistema, por eso solo se comparan en el CI
 * (las de referencia se generan ahí, ver docs/adr/0006).
 */
afterEach(async (context) => {
  if (!inject('visual') || context.task.result?.state === 'fail') return;
  const { story } = context as typeof context & StoryContext;
  if (!story || story.parameters?.visual?.disable) return;
  const root = document.querySelector('[data-story-root]');
  if (!root) return;
  await expect
    .element(page.elementLocator(root))
    .toMatchScreenshot(`${context.task.name}-${theme}`);
});
