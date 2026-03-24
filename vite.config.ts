import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { cpSync, mkdirSync, existsSync } from 'fs';

function chromeExtensionPlugin() {
  return {
    name: 'chrome-extension-build',
    writeBundle() {
      const dist = resolve(__dirname, 'dist');

      if (!existsSync(resolve(dist, 'icons'))) {
        mkdirSync(resolve(dist, 'icons'), { recursive: true });
      }
      cpSync(resolve(__dirname, 'public/manifest.json'), resolve(dist, 'manifest.json'));
      cpSync(resolve(__dirname, 'public/icons'), resolve(dist, 'icons'), { recursive: true });
    },
  };
}

export default defineConfig({
  plugins: [react(), chromeExtensionPlugin()],
  base: './',
  build: {
    outDir: 'dist',
    emptyDirFirst: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, 'popup.html'),
        results: resolve(__dirname, 'results.html'),
        content: resolve(__dirname, 'src/content/index.ts'),
        'service-worker': resolve(__dirname, 'src/background/service-worker.ts'),
      },
      output: {
        entryFileNames: (chunkInfo) => {
          if (chunkInfo.name === 'content' || chunkInfo.name === 'service-worker') {
            return '[name].js';
          }
          return 'assets/[name]-[hash].js';
        },
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]',
      },
    },
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});
