import { defineConfig } from 'vite'

export default defineConfig({
  base: './',
  build: { rollupOptions: {
    input: { dashboard: 'index.html', popup: 'popup.html', worker: 'src/worker.ts' },
    output: { entryFileNames: chunk => chunk.name === 'worker' ? 'worker.js' : 'assets/[name]-[hash].js' },
  }},
})
