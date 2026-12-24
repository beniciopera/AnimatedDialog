# AnimatedDialog for React

![AnimatedDialog showcase: advanced, centered, anchored, custom content, and simple dialogs](https://raw.githubusercontent.com/beniciopera/AnimatedDialog/master/assets/demo.gif)

[Watch the full demo video (MP4)](https://raw.githubusercontent.com/beniciopera/AnimatedDialog/master/assets/promo/animated-dialog-showcase.mp4)

A high-performance native dialog for React. It morphs from its trigger into a centered or anchored panel. Supports React 18.2 and 19.

```sh
npm install animated-dialog-react
```

```tsx
import { AnimatedButton, AnimatedDialog } from 'animated-dialog-react'
import 'animated-dialog-react/style.css'
```

Pair `AnimatedButton` with `AnimatedDialog` using the same `open` state and `onOpenChange` callback. See the [React example and props](https://github.com/beniciopera/AnimatedDialog#react) for a complete setup.

Add `highPerformance` to `AnimatedDialog` to keep the opening and closing transitions while disabling blur on the panel, animated trigger, and backdrop. The prop defaults to `false`.
