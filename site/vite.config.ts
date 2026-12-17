import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { frameworks, pages, pagePath, pageTitle } from './routes'

export default defineConfig({
  // Keep the docs optimizer cache independent from the playground servers.
  cacheDir: fileURLToPath(new URL('../node_modules/.vite-site', import.meta.url)),
  resolve: { alias: { '@': fileURLToPath(new URL('.', import.meta.url)) } },
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'framework-pages',
      enforce: 'post',
      generateBundle(_, bundle) {
        // Directory indexes keep deep links usable on static hosts without rewrites.
        const page = bundle['index.html']
        if (page.type !== 'asset') this.error('Missing site entry')
        for (const framework of frameworks) {
          for (const destination of pages) {
            const title = pageTitle(framework, destination)
            this.emitFile({
              type: 'asset',
              fileName: pagePath(framework, destination).slice(1) + '/index.html',
              source: String(page.source).replace('<title>AnimatedDialog for React</title>', `<title>${title}</title>`),
            })
          }
        }
      },
    },
  ],
})
