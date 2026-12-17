export type Example = 'centered' | 'anchored' | 'custom'

export const demos = {
  centered: { label: 'Open dialog', title: 'Hello there', body: 'This dialog opens in the center of the screen.' },
  anchored: { label: 'Delivery details', title: 'Standard delivery', body: 'Your package will arrive in 3–5 business days.' },
  custom: { label: 'View artwork', title: 'Valley in blue', body: 'A panoramic study of light and distance in a single color.' },
}

export function snippet(vue: boolean, example: Example) {
  const { label, title, body } = demos[example]
  const custom = example === 'custom'
  const anchored = example === 'anchored'
  const name = vue ? 'animated-dialog-vue' : 'animated-dialog-react'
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
    v-model:open="open"
    ${custom ? 'aria-label' : 'header'}="${title}"${anchored ? '\n    position="anchored"\n    preferred-direction="down"' : ''}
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
        {...state}
        ${custom ? 'aria-label' : 'title'}="${title}"${anchored ? '\n        position="anchored"\n        preferredDirection="down"' : ''}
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
