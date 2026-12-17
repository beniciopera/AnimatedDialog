import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { frameworks, pagePath } from './routes'

export default defineConfig({
  plugins: [
    react(),
    {
      name: 'framework-pages',
      enforce: 'post',
      generateBundle(_, bundle) {
        // Directory indexes keep deep links usable on static hosts without rewrites.
        const page = bundle['index.html']
        if (page.type !== 'asset') this.error('Missing site entry')
        for (const framework of frameworks) {
          const name = framework === 'vue' ? 'Vue' : 'React'
          for (const destination of ['docs', 'examples'] as const) {
            const title = destination === 'examples' ? `Examples for ${name} · AnimatedDialog` : `AnimatedDialog for ${name}`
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
