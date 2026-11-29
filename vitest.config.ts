/// <reference types="vitest" />
/// <reference types="@vitest/browser/providers/playwright" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { playwright } from '@vitest/browser-playwright';
import path from 'node:path';

export default defineConfig({
  resolve: {
    alias: {
      '@frantsiles/core': path.resolve(__dirname, 'packages/core/src'),
      '@frantsiles/components': path.resolve(__dirname, 'packages/components/src'),
      '@frantsiles/icons': path.resolve(__dirname, 'packages/icons/src'),
      '@frantsiles/tokens': path.resolve(__dirname, 'packages/tokens/src'),
    },
  },
  plugins: [react()],
  // En el navegador no hay `process`: react-stately lo lee para saber si está
  // en tests (y entonces el Virtualizer dibuja todo). VIRT_ON pide virtualizar
  // de verdad, como en producción.
  define: {
    'process.env.NODE_ENV': JSON.stringify('test'),
    'process.env.VIRT_ON': JSON.stringify('1'),
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./vitest.setup.ts'],
    css: true,
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.d.ts',
        '**/*.config.*',
        '**/*.stories.*',
        '**/index.ts',
        '**/index.tsx',
        'coverage/',
        '.storybook/',
        'e2e/',
      ],
      thresholds: {
        global: {
          branches: 80,
          functions: 80,
          lines: 80,
          statements: 80,
        },
      },
    },
    include: [
      'packages/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
      'apps/**/*.{test,spec}.{js,mjs,cjs,ts,mts,cts,jsx,tsx}',
    ],
    exclude: [
      '**/node_modules/**',
      'dist/',
      '.nx/',
      'coverage/',
      '**/*.stories.*',
      'e2e/',
    ],
    browser: {
      enabled: true,
      provider: playwright(),
      instances: [
        {
          browser: 'chromium',
        },
      ],
    },
  },
});
