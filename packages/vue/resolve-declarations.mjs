import { readFileSync, writeFileSync } from 'node:fs'

const entry = new URL('./dist/types/vue/index.d.ts', import.meta.url)
const declaration = readFileSync(entry, 'utf8')

// NodeNext resolves the .vue.js specifier to the .vue.d.ts emitted by vue-tsc.
writeFileSync(entry, declaration.replace('./AnimatedDialog.vue', './AnimatedDialog.vue.js'))
