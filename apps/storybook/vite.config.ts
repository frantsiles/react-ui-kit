/// <reference types='vitest' />
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import * as path from 'path';

/** Temas en los que corren las historias como tests (ver preview.tsx). */
const themes = ['light', 'dark', 'high-contrast'];

/**
 * Una caché de dependencias de Vite por tema. El plugin de Storybook les da a
 * los tres proyectos la misma carpeta y, con la caché vacía, la escriben a la
 * vez y se pisan ("Failed to fetch dynamically imported module"). Va después
 * del plugin de Storybook (`enforce: 'post'`) para ganarle a su `cacheDir`.
 */
function separateDepsCache(theme: string): Plugin {
  return {
    name: 'my-ui:cache-por-tema',
    enforce: 'post',
    config: () => ({
      cacheDir: path.resolve(
        __dirname,
        `node_modules/.cache/storybook-vitest-${theme}`,
      ),
    }),
  };
}

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/apps/storybook',
  server: {
    port: 4200,
    host: 'localhost',
  },
  preview: {
    port: 4200,
    host: 'localhost',
  },
  plugins: [react()],
  resolve: {
    alias: {
      '@frantsiles/core': path.resolve(
        __dirname,
        '../../packages/core/src/index.ts',
      ),
      '@frantsiles/components': path.resolve(
        __dirname,
        '../../packages/components/src/index.ts',
      ),
      '@frantsiles/icons': path.resolve(
        __dirname,
        '../../packages/icons/src/index.ts',
      ),
    },
  },
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [ nxViteTsPaths() ],
  // },
  /*
   * Cada historia es un test: se renderiza en Chromium real, corre su `play`
   * (si tiene) y pasa axe (parameters.a11y.test = 'error' en preview.tsx), que
   * en el navegador sí mide el contraste. Un proyecto por tema: así el
   * contraste se verifica en claro, oscuro y alto contraste.
   * Va dentro de `projects` para que el plugin no afecte el build de Storybook.
   */
  test: {
    projects: themes.map((theme, index) => ({
      extends: true,
      // En el navegador no hay `process`: react-stately lo lee para saber si
      // está en tests. VIRT_ON pide virtualizar de verdad (historia Virtualizada).
      // Solo en los tests: el build de Storybook usa el NODE_ENV de Vite.
      define: {
        'process.env.NODE_ENV': JSON.stringify('test'),
        'process.env.VIRT_ON': JSON.stringify('1'),
      },
      plugins: [
        storybookTest({ configDir: path.join(__dirname, '.storybook') }),
        separateDepsCache(theme),
      ],
      test: {
        name: `storybook:${theme}`,
        // El primer tema corre solo y los otros dos después, en paralelo: así
        // no arrancan tres preparaciones de dependencias a la vez con la caché vacía
        sequence: { groupOrder: index === 0 ? 0 : 1 },
        // El tema llega en tiempo de ejecución (inject en .storybook/vitest.setup.ts)
        // VISUAL=1 fuerza las capturas fuera del CI (p. ej. para generarlas)
        provide: {
          theme,
          visual: Boolean(process.env['CI'] || process.env['VISUAL']),
        },
        setupFiles: [path.join(__dirname, '.storybook/vitest.setup.ts')],
        browser: {
          enabled: true,
          headless: true,
          provider: playwright(),
          instances: [{ browser: 'chromium' as const }],
        },
      },
    })),
  },
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
  },
}));
