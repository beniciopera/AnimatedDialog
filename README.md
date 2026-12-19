# AnimatedDialog

A high-performance native dialog for React and Vue. It morphs from a button into a centered or anchored panel and plays its transitions through the browser’s Web Animations API.

[Documentation](https://animated-dialog.vercel.app) · [React on npm](https://www.npmjs.com/package/animated-dialog-react) · [Vue on npm](https://www.npmjs.com/package/animated-dialog-vue)

![AnimatedDialog showcase: advanced, centered, anchored, custom content, and simple dialogs](assets/demo.gif)

[Watch the full demo video (MP4)](assets/promo/animated-dialog-showcase.mp4)

## Install

| Manager | React 18.2 or 19 | Vue 3.5+ |
| --- | --- | --- |
| npm | `npm install animated-dialog-react` | `npm install animated-dialog-vue` |
| pnpm | `pnpm add animated-dialog-react` | `pnpm add animated-dialog-vue` |
| Yarn | `yarn add animated-dialog-react` | `yarn add animated-dialog-vue` |
| Bun | `bun add animated-dialog-react` | `bun add animated-dialog-vue` |

Import the components and `style.css` from the package for your framework, as shown below.

## Documentation site

To deploy the documentation, import this repository into Vercel with the root directory set to the repository root. The `vercel.json` configuration installs the pnpm workspace, runs `pnpm build:site`, and serves the generated `site/dist` directory.

## Work on the component

```sh
pnpm install
pnpm dev:react
# In a separate terminal
pnpm dev:vue
```

Each playground has a centered dialog, an anchored dialog, a custom trigger example, and a dialog opened by a regular button through state alone. You can change the anchored direction and try Escape and backdrop dismissal.

The shared browser code lives in `src/core/`. The framework adapters in `src/react/` and `src/vue/` connect controlled state and content to that engine. For visual changes shared by both adapters, edit `src/style.css`.

The workspace builds Vue declarations against Vue 3.5.0 so they support the package's minimum Vue version.

```sh
pnpm typecheck
pnpm build
pnpm exec playwright install chromium webkit
pnpm test
```

## React

```tsx
import { useId, useState } from 'react'
import { AnimatedButton, AnimatedDialog } from 'animated-dialog-react'
import 'animated-dialog-react/style.css'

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

Control `AnimatedDialog` with `open` and `onOpenChange` or with `visible` and `onVisibleChange`. When both values are supplied, the `open` pair takes precedence. `AnimatedButton` takes the shared state through `open` and `onOpenChange`.

## Vue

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
    <button>View details</button>
  </AnimatedButton>

  <AnimatedDialog :id="dialogId" :trigger-id="triggerId" v-model:visible="open" position="anchored" header="Delivery details">
    <p>Delivery and tracking information.</p>
    <template #footer="{ close }">
      <button type="button" @click="close">Done</button>
    </template>
  </AnimatedDialog>
</template>
```

Use the `title`, `description`, `actions`, and `close` slots to customize the standard header. The default slot and the `body`, `footer`, `header`, `close`, and `content` slots receive `{ close }`. `header` replaces the standard header. `content` replaces the entire panel content.

`AnimatedDialog` accepts `v-model:open` and `v-model:visible`. When both bindings are supplied, `open` takes precedence. Use the `header` prop for a text title, the `#title` slot for custom title content, or the `#header` slot for the full header. `AnimatedButton` uses `v-model:open`.

## Behavior and styling

- `AnimatedButton` wraps a single button. A custom button component should forward attributes and click events to its native button. Use `event.preventDefault()` in the click handler to cancel activation. With a regular button, update the controlled state from its click handler. Pass its ID as `triggerId` in React or `trigger-id` in Vue to animate from that button. Omit the ID for a fade, or set `animated={false}` in React or `:animated="false"` in Vue to open and close immediately.
- The default position is `centered`. For `anchored`, use `preferredDirection` or `preferred-direction` to select `auto`, `left`, `right`, `up`, or `down`. The panel fits the viewport and can choose a different direction if space is limited.
- Escape closes the dialog by default. Set `closeOnEscape` or `close-on-escape` to false to disable it. Set `dismissableMask` or `dismissable-mask` to enable backdrop dismissal. The page accepts input again when the exit animation starts. With reduced motion, the dialog opens and closes immediately.
- A standard title and description are linked to the native dialog automatically. When a custom header renders its own title, use `aria-label` or `aria-labelledby` to name the dialog.
- Set `showHeader` (`show-header` in Vue) to false to hide the header. The standard title and description remain available to assistive technology. Set `closable` to false to hide the close control in the standard header. A custom header can provide its own controls.

Set `width` and `height` on `AnimatedDialog` to size the panel in either position. Use `style={{ width: 560, height: 360 }}` in React, `style="width: 560px; height: 360px"` in Vue, or set both properties in a CSS class. The panel fits the viewport. The body scrolls when its content exceeds the available height, with the header and footer kept in view. Full custom content also uses the scrollable body. Use the dedicated header and footer sections for controls that should stay in view.

### CSS tokens

Set CSS custom properties on the dialog or an ancestor. Each padding token accepts the CSS `padding` shorthand, including `0`.

```css
.compact-dialog {
  --animated-dialog-header-padding: 1rem 1.5rem;
  --animated-dialog-body-padding: 0 1.5rem;
  --animated-dialog-footer-padding: 0.75rem 1.5rem;
  --animated-dialog-footer-display: flex;
  --animated-dialog-footer-gap: 0.5rem;
}
```

All token names in the table use the `--animated-dialog-` prefix.

| Area | Token suffixes |
| --- | --- |
| Panel | `width`, `height`, `max-width`, `max-height`, `radius`, `border`, `surface`, `text`, `shadow` |
| Section spacing | `header-padding`, `body-padding`, `footer-padding`, `section-gap` |
| Custom content | `panel-padding` overrides `body-padding` for `content` or `#content` |
| Section appearance | `header-background`, `body-background`, `footer-background`, `header-border`, `footer-border` |
| Header and footer layout | `header-gap`, `footer-display`, `footer-gap` |
| Title | `title-font-size`, `title-font-weight` |
| Default close button | `close-button-size`, `close-button-padding`, `close-button-radius`, `close-button-font-size`, `close-button-background`, `close-button-color` |
| Close button states | `close-button-hover-background`, `close-button-hover-color`, `close-button-active-background`, `close-button-active-color`, `close-button-focus-outline`, `close-button-focus-offset` |
| Backdrop | `backdrop`, `backdrop-blur` |

`header-border` styles the bottom separator. `footer-border` styles the top separator. Set `footer-display` to `flex` or `grid` to use `footer-gap`.

## Publish to npm

Publish a GitHub Release with a tag such as `v0.2.0`. [The publish workflow](.github/workflows/publish.yml) tests and builds both packages, sets their version from the release tag, and publishes them to npm through trusted publishing. Prerelease tags such as `v0.2.0-beta.1` are published under the `next` npm dist-tag. Stable releases use `latest`.

Configure a GitHub Actions trusted publisher in the npm settings for both `animated-dialog-react` and `animated-dialog-vue` with owner `beniciopera`, repository `AnimatedDialog`, workflow filename `publish.yml`, and direct publishing enabled. No repository secret is required. See the [npm trusted publishing documentation](https://docs.npmjs.com/trusted-publishers/).

To preview both packages locally before release, install the workspace and run `npm pack` in each package directory.

```sh
pnpm install --frozen-lockfile
(cd packages/react && npm pack --dry-run)
(cd packages/vue && npm pack --dry-run)
```

If one package fails to publish, rerun the failed job in GitHub Actions. If the workflow itself needs a fix, use **Run workflow** and enter the existing release tag. Versions already present in the npm registry are skipped.
