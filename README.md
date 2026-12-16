# AnimatedDialog

A native dialog that morphs from a button into a centered or anchored panel. React and Vue share the same animation, positioning, and styles.

## Work on the component

```sh
pnpm install
pnpm dev:react
# In a separate terminal
pnpm dev:vue
```

Each playground has a centered dialog, an anchored dialog, and a dialog with a regular button as its trigger. You can change the anchored direction and try Escape and backdrop dismissal.

The shared browser code lives in `src/core/`. The framework adapters in `src/react/` and `src/vue/` connect controlled state and content to that engine. For visual changes shared by both adapters, edit `src/style.css`.

```sh
pnpm typecheck
pnpm exec playwright install chromium webkit
pnpm test
```

## Install a local build

Run `npm pack` from this project to build `animated-dialog-0.1.0.tgz`. Copy the tarball into the consuming app and install it using your package manager.

```sh
npm install ./animated-dialog-0.1.0.tgz
pnpm add ./animated-dialog-0.1.0.tgz
yarn add animated-dialog@file:./animated-dialog-0.1.0.tgz
bun add ./animated-dialog-0.1.0.tgz
```

The package supports React 18.2 and 19, or Vue 3.5+. Import the entry for your framework and load `animated-dialog/style.css` once in your app.

## React

```tsx
import { useId, useState } from 'react'
import { AnimatedButton, AnimatedDialog } from 'animated-dialog/react'
import 'animated-dialog/style.css'

export function Details() {
  const id = useId()
  const triggerId = `${id}-trigger`
  const dialogId = `${id}-dialog`
  const [open, setOpen] = useState(false)

  return (
    <>
      <AnimatedButton id={triggerId} dialogId={dialogId} open={open} onOpenChange={setOpen}>
        <button>View details</button>
      </AnimatedButton>

      <AnimatedDialog
        id={dialogId}
        triggerId={triggerId}
        open={open}
        onOpenChange={setOpen}
        position="anchored"
        title="Delivery details"
      >
        {({ close }) => <button type="button" onClick={close}>Done</button>}
      </AnimatedDialog>
    </>
  )
}
```

Use `title`, `description`, `actions`, and `closeButton` to customize the standard header. `children` and the `body`, `footer`, `header`, and `content` props accept a node or a render function that receives `{ close }`. `header` replaces the standard header. `content` replaces the entire panel content.

## Vue

```vue
<script setup lang="ts">
import { ref, useId } from 'vue'
import { AnimatedButton, AnimatedDialog } from 'animated-dialog/vue'
import 'animated-dialog/style.css'

const id = useId()
const triggerId = `${id}-trigger`
const dialogId = `${id}-dialog`
const open = ref(false)
</script>

<template>
  <AnimatedButton :id="triggerId" :dialog-id="dialogId" v-model:open="open">
    <button>View details</button>
  </AnimatedButton>

  <AnimatedDialog :id="dialogId" :trigger-id="triggerId" v-model:open="open" position="anchored">
    <template #title>Delivery details</template>
    <template #body="{ close }">
      <button type="button" @click="close">Done</button>
    </template>
  </AnimatedDialog>
</template>
```

Use the `title`, `description`, `actions`, and `close` slots to customize the standard header. The default slot and the `body`, `footer`, `header`, `close`, and `content` slots receive `{ close }`. `header` replaces the standard header. `content` replaces the entire panel content.

## Behavior and styling

- `AnimatedButton` wraps a single button. A custom button component should forward attributes and click events to its native button. Use `event.preventDefault()` in the click handler to cancel activation. For a standalone trigger, give your own button an ID and pass that ID to the dialog as `triggerId` in React or `trigger-id` in Vue. Update the controlled state from the trigger's click handler.
- The default position is `centered`. For `anchored`, use `preferredDirection` or `preferred-direction` to select `auto`, `left`, `right`, `up`, or `down`. The panel fits the viewport and can choose a different direction if space is limited.
- Escape closes the dialog by default. Set `closeOnEscape` or `close-on-escape` to false to disable it. Set `dismissableMask` or `dismissable-mask` to enable backdrop dismissal. The page accepts input again when the exit animation starts. With reduced motion, the dialog opens and closes immediately.
- A standard title and description are linked to the native dialog automatically. When a custom header renders its own title, use `aria-label` or `aria-labelledby` to name the dialog.

Set `width` and `height` on `AnimatedDialog` to size the panel in either position. Use `style={{ width: 560, height: 360 }}` in React, `style="width: 560px; height: 360px"` in Vue, or set both properties in a CSS class. The panel fits the viewport and scrolls when its content exceeds the available height.

Set CSS custom properties on the dialog or an ancestor. Available properties are `--animated-dialog-width`, `--animated-dialog-height`, `--animated-dialog-radius`, `--animated-dialog-border`, `--animated-dialog-surface`, `--animated-dialog-text`, `--animated-dialog-backdrop`, and `--animated-dialog-backdrop-blur`.
