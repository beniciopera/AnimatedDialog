---
name: animated-dialog-vue
description: Install and integrate AnimatedDialog and AnimatedButton in Vue 3.5 or later. Use when adding a dialog, debugging its trigger or v-model binding, or customizing its slots, positioning, accessibility, or backdrop performance.
---

## Install

Use `animated-dialog-vue` with Vue 3.5 or later. Install it with your app's package manager.

```bash
npm install animated-dialog-vue
```

To build the package from source, clone [AnimatedDialog](https://github.com/beniciopera/AnimatedDialog) and run these commands from the repository root. `npm pack` runs the package build and prints the generated tarball filename.

```bash
pnpm install --frozen-lockfile
(cd packages/vue && npm pack)
```

In the Vue app, run `npm install /absolute/path/to/package.tgz` using the tarball from `packages/vue`. Import `animated-dialog-vue/style.css` once where the app loads CSS.

## Connect the trigger and dialog

Bind the same `ref` to `v-model:open` on both components. The button's `id` must match the dialog's `trigger-id`, and the button's `dialog-id` must match the dialog's `id`. Keep the IDs unique per instance and both components mounted so the dialog can animate its exit.

```vue
<script setup lang="ts">
import { ref, useId } from 'vue'
import { AnimatedButton, AnimatedDialog } from 'animated-dialog-vue'
import 'animated-dialog-vue/style.css'

const id = useId()
const triggerId = `${id}-trigger`
const dialogId = `${id}-dialog`
const open = ref(false)
</script>

<template>
  <AnimatedButton :id="triggerId" :dialog-id="dialogId" v-model:open="open">
    <button type="button">View delivery details</button>
  </AnimatedButton>
  <AnimatedDialog :id="dialogId" :trigger-id="triggerId" v-model:open="open" header="Delivery details">
    <p>Your order will arrive tomorrow.</p>
    <template #footer="{ close }">
      <button type="button" @click="close">Done</button>
    </template>
  </AnimatedDialog>
</template>
```

The dialog also accepts `v-model:visible`. Use one binding on the dialog and keep `v-model:open` on `AnimatedButton`. For a standalone trigger, give its native button the matching ID and update `open` in its click handler.

## Accessibility and behavior

- Put one native button in the `AnimatedButton` slot. A custom button component must forward incoming attributes and click events to its native button. Call `event.preventDefault()` in the click handler to cancel opening.
- Use the `header` prop or the `#title` slot to name the dialog. When replacing the whole header or content, point `aria-labelledby` at your own heading ID or supply an `aria-label`.
- Keep an accessible close action. `close-on-escape` defaults to `true` and `dismissable-mask` defaults to `false`. Backdrop dismissal is useful for dialogs that can safely close on an outside click.
- Check Tab and Shift+Tab inside the dialog, close with Escape, and confirm focus returns to the trigger. The component respects `prefers-reduced-motion` and skips its animations when the preference is enabled.

## Customize

- The default `position` is `centered`. Use `position="anchored"` with `preferred-direction="down"`, `"up"`, `"left"`, `"right"`, or `"auto"` to position the dialog near its trigger. The layout can choose another direction to fit the viewport.
- Style the native button with its own class. Apply a class to `AnimatedDialog` to set CSS tokens for its surface, radius, spacing, and backdrop. Set panel `width` and `height` with the `style` attribute or CSS. The dialog fits the viewport and scrolls its body when needed.
- Use `#description`, `#actions`, and `#close` to customize the standard header. `#header` replaces the header and `#content` replaces the panel content. Use the scoped `close` callback in slots such as `#body`, `#footer`, `#header`, or `#content`.

## Animation performance

Set `high-performance` on `AnimatedDialog` if you need to disable blur in the transition and on the backdrop. The dialog keeps its fade and morph. This option defaults to `false`.

The backdrop uses a translucent color and has blur disabled by default. Adding `backdrop-filter: blur(...)` makes the browser filter the page behind the dialog and can cause dropped frames, especially over large or moving backgrounds. Keep the translucent color and disable blur if you notice dropped frames. Scope the variables to the dialog with `class="delivery-dialog"`.

```css
.delivery-dialog {
  --animated-dialog-radius: 20px;
  --animated-dialog-body-padding: 1rem 1.5rem;
  --animated-dialog-backdrop: rgb(0 0 0 / 40%);
  --animated-dialog-backdrop-blur: none;
}
```

If a design needs blur, set `--animated-dialog-backdrop-blur: blur(4px)` on that specific dialog and check opening and closing on a representative lower-powered machine.
