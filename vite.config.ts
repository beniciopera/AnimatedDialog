import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

const entry = (path: string) => fileURLToPath(new URL(path, import.meta.url))
const reactEntry = entry('./src/react/index.ts')

export default defineConfig({
  plugins: [vue(), react()],
  build: {
    lib: {
      entry: {
        react: reactEntry,
        vue: entry('./src/vue/index.ts'),
      },
      formats: ['es'],
    },
    rollupOptions: {
      external: [/^react(?:\/|$)/, 'vue', 'motion-dom', 'motion-utils'],
      output: {
        banner: (chunk) => chunk.facadeModuleId === reactEntry ? "'use client';" : '',
        entryFileNames: '[name].js',
      },
    },
  },
})
