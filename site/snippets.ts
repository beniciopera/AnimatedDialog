import filtersReactSource from './FiltersDemo.tsx?raw'
import { filtersVueSnippet } from './filters-vue-snippet'
import advancedReactSource from './AdvancedDemo.tsx?raw'
import advancedVueSource from './AdvancedDemo.vue?raw'

export type Example = 'centered' | 'high-performance' | 'anchored' | 'custom' | 'simple' | 'advanced'

export const demos = {
  centered: { label: 'Open dialog', title: 'Hello there', body: 'This dialog opens in the center of the screen.' },
  'high-performance': { label: 'Open without blur', title: 'High performance dialog', body: 'Close the dialog to see it morph back into the button.' },
  custom: { label: 'View artwork', title: 'Valley in blue', body: 'A panoramic study of light and distance in a single color.' },
  simple: { label: 'View delivery details', title: 'Delivery details', body: 'Orders usually ship within two business days.' },
}

export function snippet(vue: boolean, example: Example) {
  if (example === 'advanced') {
    return (vue ? advancedVueSource.replace(
      "from '../src/vue/index.js'",
      "from 'animated-dialog-vue'\nimport 'animated-dialog-vue/style.css'",
    ) : advancedReactSource.replace(
      'from "../src/react";',
      'from "animated-dialog-react";\nimport "animated-dialog-react/style.css";',
    )).trimEnd()
  }
  if (example === 'anchored') {
    return vue ? filtersVueSnippet : filtersReactSource.replace(
      'from "../src/react";',
      'from "animated-dialog-react";\nimport "animated-dialog-react/style.css";',
    ).replace(
      'import { useId, useState }',
      '// With a Base UI preset, run: pnpm dlx shadcn@latest add button checkbox field\n' +
      'import { useId, useState }',
    ).trimEnd()
  }
  const { label, title, body } = demos[example]
  const custom = example === 'custom'
  const highPerformance = example === 'high-performance'
  const name = vue ? 'animated-dialog-vue' : 'animated-dialog-react'
  if (example === 'simple') {
    return vue ? `<script setup lang="ts">
// pnpm dlx shadcn-vue@latest add select
import { ref, useId } from 'vue'
import { AnimatedDialog } from '${name}'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import '${name}/style.css'

const animationId = useId()
const open = ref(false)
const animated = ref(true)
</script>

<template>
  <label :for="animationId">animated</label>
  <Select :model-value="String(animated)" @update:model-value="animated = $event === 'true'">
    <SelectTrigger :id="animationId">
      <SelectValue />
    </SelectTrigger>
    <SelectContent position="popper">
      <SelectGroup>
        <SelectItem value="true">true</SelectItem>
        <SelectItem value="false">false</SelectItem>
      </SelectGroup>
    </SelectContent>
  </Select>
  <button type="button" aria-haspopup="dialog" @click="open = true">${label}</button>

  <AnimatedDialog v-model:open="open" :animated="animated" header="${title}">
    <p>${body}</p>
  </AnimatedDialog>
</template>` : `// With a Base UI preset, run: pnpm dlx shadcn@latest add select
import { useId, useState } from 'react'
import { AnimatedDialog } from '${name}'
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import '${name}/style.css'

const animationOptions = [
  { label: 'true', value: 'true' },
  { label: 'false', value: 'false' },
]

export function Example() {
  const animationId = useId()
  const [open, setOpen] = useState(false)
  const [animated, setAnimated] = useState(true)

  return (
    <>
      <label htmlFor={animationId}>animated</label>
      <Select items={animationOptions} value={String(animated)} onValueChange={value => setAnimated(value === 'true')}>
        <SelectTrigger id={animationId}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent alignItemWithTrigger={false}>
          <SelectGroup>
            {animationOptions.map(({ label, value }) => (
              <SelectItem key={value} value={value}>{label}</SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        ${label}
      </button>

      <AnimatedDialog open={open} onOpenChange={setOpen} animated={animated} title="${title}">
        <p>${body}</p>
      </AnimatedDialog>
    </>
  )
}`
  }

  if (vue) return `<script setup lang="ts">
import { ref, useId } from 'vue'
import { AnimatedButton, AnimatedDialog } from '${name}'
import '${name}/style.css'

const open = ref(false)
const trigger = useId()
const dialog = useId()
</script>

<template>
  <AnimatedButton :id="trigger" :dialog-id="dialog" v-model:open="open">
    <button>${label}</button>
  </AnimatedButton>

  <AnimatedDialog
    :id="dialog"
    :trigger-id="trigger"
    v-model:open="open"${highPerformance ? '\n    high-performance' : ''}
    ${custom ? 'aria-label' : 'header'}="${title}"
    dismissable-mask
  >
    ${custom ? `<template #content="{ close }">
      <img src="/valley.jpg" alt="Blue mountain ranges" width="100%" />
      <h2>${title}</h2>
      <p>${body}</p>
      <button @click="close">Done</button>
    </template>` : `<p>${body}</p>`}
  </AnimatedDialog>
</template>`

  return `import { useId, useState } from 'react'
import { AnimatedButton, AnimatedDialog } from '${name}'
import '${name}/style.css'

export function Example() {
  const [open, setOpen] = useState(false)
  const trigger = useId()
  const dialog = useId()
  const state = { open, onOpenChange: setOpen }

  return (
    <>
      <AnimatedButton id={trigger} dialogId={dialog} {...state}>
        <button>${label}</button>
      </AnimatedButton>

      <AnimatedDialog
        id={dialog}
        triggerId={trigger}
        {...state}${highPerformance ? '\n        highPerformance' : ''}
        ${custom ? 'aria-label' : 'title'}="${title}"
        dismissableMask${custom ? `
        content={({ close }) => (
          <>
            <img src="/valley.jpg" alt="Blue mountain ranges" width="100%" />
            <h2>${title}</h2>
            <p>${body}</p>
            <button onClick={close}>Done</button>
          </>
        )}
      />` : `
      >
        <p>${body}</p>
      </AnimatedDialog>`}
    </>
  )
}`
}
