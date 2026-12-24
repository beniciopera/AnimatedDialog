---
name: animated-dialog-react
description: Install and integrate AnimatedDialog and AnimatedButton in React 18.2 or 19. Use when adding a dialog, debugging its trigger or controlled state, or customizing its content, positioning, accessibility, or backdrop performance.
---

## Install

Use `animated-dialog-react` with React 18.2 or 19. Install it with your app's package manager.

```bash
npm install animated-dialog-react
```

To build the package from source, clone [AnimatedDialog](https://github.com/beniciopera/AnimatedDialog) and run these commands from the repository root. `npm pack` runs the package build and prints the generated tarball filename.

```bash
pnpm install --frozen-lockfile
(cd packages/react && npm pack)
```

In the React app, run `npm install /absolute/path/to/package.tgz` using the tarball from `packages/react`. Import `animated-dialog-react/style.css` once where the app loads CSS.

## Connect the trigger and dialog

Share one `open` value and one `onOpenChange` handler. `AnimatedButton.id` must match `AnimatedDialog.triggerId`, and `AnimatedButton.dialogId` must match `AnimatedDialog.id`. Keep the IDs unique per instance and both components mounted so the dialog can animate its exit.

```tsx
import { useId, useState } from 'react'
import { AnimatedButton, AnimatedDialog } from 'animated-dialog-react'
import 'animated-dialog-react/style.css'

export function DeliveryDetails() {
  const id = useId()
  const triggerId = `${id}-trigger`
  const dialogId = `${id}-dialog`
  const [open, setOpen] = useState(false)

  return (
    <>
      <AnimatedButton id={triggerId} dialogId={dialogId} open={open} onOpenChange={setOpen}>
        <button type="button">View delivery details</button>
      </AnimatedButton>
      <AnimatedDialog
        id={dialogId}
        triggerId={triggerId}
        open={open}
        onOpenChange={setOpen}
        title="Delivery details"
        footer={({ close }) => <button type="button" onClick={close}>Done</button>}
      >
        <p>Your order will arrive tomorrow.</p>
      </AnimatedDialog>
    </>
  )
}
```

In a React Server Components app, render the stateful example from a client component. For an existing standalone trigger, give its native button the matching `triggerId` and update `open` from its click handler.

## Accessibility and behavior

- Pass one native button as the `AnimatedButton` child. A custom button component must forward incoming attributes and `onClick` to its native button. Call `event.preventDefault()` in the click handler to cancel opening.
- Give the dialog a `title`. With a custom header or full content, use `aria-labelledby` with your own heading ID or provide an `aria-label`.
- Keep an accessible close action. `closeOnEscape` defaults to `true` and `dismissableMask` defaults to `false`. Backdrop dismissal is useful for dialogs that can safely close on an outside click.
- Check Tab and Shift+Tab inside the dialog, close with Escape, and confirm focus returns to the trigger. The component respects `prefers-reduced-motion` and skips its animations when the preference is enabled.

## Customize

- The default `position` is `centered`. Use `position="anchored"` with `preferredDirection="down"`, `"up"`, `"left"`, `"right"`, or `"auto"` to position the dialog near its trigger. The layout can choose another direction to fit the viewport.
- Style the native button with its own class. Apply a class to `AnimatedDialog` to set CSS tokens for its surface, radius, spacing, and backdrop. Set panel `width` and `height` with React's `style` prop or CSS. The dialog fits the viewport and scrolls its body when needed.
- Use `description`, `actions`, and `closeButton` with the standard header. `header` replaces the header and `content` replaces the panel content. Pass a render function to `body`, `footer`, `header`, or `content` to use the supplied `close` callback.

## Animation performance

Set `highPerformance` on `AnimatedDialog` if you need to disable blur in the transition and on the backdrop. The dialog keeps its fade and morph. This option defaults to `false`.

The backdrop uses a translucent color and has blur disabled by default. Adding `backdrop-filter: blur(...)` makes the browser filter the page behind the dialog and can cause dropped frames, especially over large or moving backgrounds. Keep the translucent color and disable blur if you notice dropped frames. Scope the variables to the dialog with `className="delivery-dialog"`.

```css
.delivery-dialog {
  --animated-dialog-radius: 20px;
  --animated-dialog-body-padding: 1rem 1.5rem;
  --animated-dialog-backdrop: rgb(0 0 0 / 40%);
  --animated-dialog-backdrop-blur: none;
}
```

If a design needs blur, set `--animated-dialog-backdrop-blur: blur(4px)` on that specific dialog and check opening and closing on a representative lower-powered machine.
