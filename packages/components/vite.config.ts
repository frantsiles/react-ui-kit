/// <reference types='vitest' />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import dts from 'vite-plugin-dts';
import * as path from 'path';

export default defineConfig(() => ({
  root: __dirname,
  cacheDir: '../../node_modules/.vite/packages/components',
  plugins: [
    react(),
    dts({
      entryRoot: 'src',
      tsconfigPath: path.join(__dirname, 'tsconfig.lib.json'),
      // Un solo index.d.ts: sin imports internos sin extensión (fallan con
      // moduleResolution node16) y sin rutas al código de otros paquetes
      rollupTypes: true,
      aliasesExclude: [/^@frantsiles\//],
    }),
  ],
  resolve: {
    alias: {
      '@frantsiles/core': path.resolve(__dirname, '../core/src/index.ts'),
      '@frantsiles/components': path.resolve(__dirname, './src/index.ts'),
      '@frantsiles/icons': path.resolve(__dirname, '../icons/src/index.ts'),
      '@frantsiles/tokens': path.resolve(__dirname, '../tokens/src/index.ts'),
    },
  },
  // Uncomment this if you are using workers.
  // worker: {
  //  plugins: [ nxViteTsPaths() ],
  // },
  // Configuration for building your library.
  // See: https://vitejs.dev/guide/build.html#library-mode
  build: {
    outDir: './dist',
    emptyOutDir: true,
    reportCompressedSize: true,
    commonjsOptions: {
      transformMixedEsModules: true,
    },
    lib: {
      // Could also be a dictionary or array of multiple entry points.
      entry: 'src/index.ts',
      name: '@frantsiles/components',
      fileName: 'index',
      // Change this to the formats you want to support.
      // Don't forget to update your package.json as well.
      formats: ['es' as const],
    },
    rollupOptions: {
      // External packages that should not be bundled into your library.
      // React Aria es dependencia: la instala el consumidor una sola vez (un
      // solo contexto de idioma, sin duplicados en su bundle).
      external: [
        'react',
        'react-dom',
        'react/jsx-runtime',
        /^react-aria-components(\/.*)?$/,
        '@internationalized/date',
        // Paquetes hermanos: son dependencias, no se copian dentro del build
        '@frantsiles/core',
        '@frantsiles/icons',
      ],
    },
  },
  test: {
    watch: false,
    globals: true,
    environment: 'jsdom',
    setupFiles: ['../../vitest.setup.ts'],
    include: ['{src,tests}/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}'],
    reporters: ['default'],
    coverage: {
      reportsDirectory: './test-output/vitest/coverage',
      provider: 'v8' as const,
    },
  },
}));
