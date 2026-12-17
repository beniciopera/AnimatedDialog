import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'

export default defineConfig(({ command, mode }) => {
  if (command === 'serve') return { plugins: [vue(), react()] }

  if (mode !== 'react' && mode !== 'vue') {
    throw new Error('Use pnpm build to build the React and Vue packages.')
  }

  const isReact = mode === 'react'

  return {
    plugins: [
      isReact ? react() : vue(),
      {
        name: 'animated-dialog-styles',
        generateBundle() {
          this.emitFile({
            type: 'asset',
            fileName: 'style.css',
            source: readFileSync(new URL('./src/style.css', import.meta.url)),
          })
        },
      },
    ],
    build: {
      lib: {
        entry: fileURLToPath(new URL(`./src/${mode}/index.ts`, import.meta.url)),
        formats: ['es'],
        fileName: 'index',
      },
      rollupOptions: {
        external: [isReact ? /^react(?:\/|$)/ : 'vue', 'motion-dom', 'motion-utils'],
        output: {
          banner: isReact ? "'use client';" : undefined,
        },
      },
    },
  }
})
