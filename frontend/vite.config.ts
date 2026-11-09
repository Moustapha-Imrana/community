import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(({ mode }) => {
  return {
    plugins: [react(), tailwindcss()],
    build: {
      sourcemap: mode !== 'production',
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/node_modules/react-dom/') || id.includes('/node_modules/react/')) {
              return 'vendor-react';
            }
            if (id.includes('/node_modules/react-markdown/')) {
              return 'vendor-react-markdown';
            }
            if (
              id.includes('/node_modules/@tanstack/react-query/') ||
              id.includes('/node_modules/@tanstack/query-core/')
            ) {
              return 'vendor-tanstack-query';
            }
          },
        },
      },
    },
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
