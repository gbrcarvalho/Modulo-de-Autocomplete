import { defineConfig } from 'vite'

export default defineConfig({
  build: {
    lib: {
      entry: './index.ts',
      name: 'main',
      fileName: 'bundle',
      formats: ['iife']
    },
    minify: 'terser',
    terserOptions: {
      keep_classnames: true,
      keep_fnames: true,
      mangle: {
        reserved: []
      }
    },
    rollupOptions: {
      output: {
        inlineDynamicImports: true
      }
    }
  }
})

