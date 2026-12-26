import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  plugins: [vue({ customElement: true })],
  build: {
    emptyOutDir: false,
    copyPublicDir: false,
    lib: {
      entry: 'src/signature.js',
      formats: ['iife'],
      name: 'DamoonSignature',
      fileName: () => 'signature/widget.js',
    },
  },
});
