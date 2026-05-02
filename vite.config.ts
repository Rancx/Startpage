import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig(({ mode }) => {
  const isExtension = mode === 'extension';
  return {
    plugins: [react()],
    resolve: {
      alias: { '@': path.resolve(__dirname, './src') },
    },
    define: {
      __RUNTIME__: JSON.stringify(isExtension ? 'extension' : 'web'),
    },
    build: isExtension ? {
      outDir: 'dist-extension',
      rollupOptions: {
        input: { newtab: path.resolve(__dirname, 'src/entries/newtab.html') },
        output: { entryFileNames: 'newtab.js', assetFileNames: 'assets/[name].[ext]' },
      },
    } : {
      outDir: 'dist',
    },
  };
});
